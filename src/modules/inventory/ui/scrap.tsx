import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { ScrapList } from '../../../pages/inventory/ScrapList';
import { formatDecimal, formatLocalDate, formatQty, formatRupiah, localDateOf, Money, statusBadge, type ApprovalAction } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { css } from '../../../lib/css';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import {
  ApprovalActions,
  ApprovalHistory,
  approvalSteps,
  lastRejection,
  RejectionNotice,
  stepRows,
  timeline,
  useApprovalCommand,
  useApprovalHistory,
} from '../../approval';
import {
  canCreateInventoryDoc,
  onHandIn,
  scrapPermissions,
  scrapToForm,
  scrapValue,
  SCRAP_FILTERS,
  type Scrap,
  type ScrapForm,
} from '../domain/inventory';
import { BRANCH_NAME, BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL, MONO, PAGE_SIZE, statusPills, useInventory, usePostableWarehouses, useStockRefresh } from './common';
import { scrapKeys, stockKeys } from './keys';
import { Glyph } from '../../../shared/ui/Icon';

const SCRAP_PILLS = SCRAP_FILTERS.map((key) => ({ key: key as string, label: statusBadge({ status: key }).label }));

export function ScrapListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const inventory = useInventory();
  const can = useCan();
  const actor = useActor();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.scrapQuery.trim());
  const status = logic.state.scrapStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: scrapKeys.list({ ...filter, page }),
    queryFn: () => inventory.listScraps({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: scrapKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([inventory.countScraps(base), ...SCRAP_FILTERS.map((s) => inventory.countScraps({ ...base, status: s }))]);
      // Written-off value: approved scraps (max 200 per page — far above a period's volume).
      const approved = await inventory.listScraps({ ...base, status: 'approved', pageSize: 200 });
      const value = Money.sum(approved.data.map((s) => Money.of(s.value))).toString();
      return { counts: { all, ...Object.fromEntries(SCRAP_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>, value };
    },
  });
  const c = counts.data?.counts;
  const rows = (list.data?.data ?? []).map((s, i) => ({
    code: s.code,
    date: formatLocalDate(s.date),
    name: s.itemName,
    itemCode: s.itemCode,
    reason: s.reason,
    loc: s.location,
    by: s.by ?? '—',
    qty: formatQty(s.qty),
    value: formatRupiah(s.value),
    statusLabel: statusBadge(s).label,
    badgeStyle: sx.badge(statusBadge(s)),
    rowStyle: sx.row(i),
    onDetail: () => logic.navigate('scrap_detail', { scrapSelected: s.code }),
  }));

  return (
    <>
      <ErrorBanner error={list.error ?? counts.error} />
      <ScrapList
        v={{
          ...v,
          scrapQuery: logic.state.scrapQuery,
          scrapStats: [
            { label: 'Nilai Scrap Disetujui', value: formatRupiah(counts.data?.value ?? '0'), note: 'dihapus dari stok @ HPP' },
            { label: 'Total Pengajuan', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
            { label: 'Menunggu Approval', value: formatDecimal(c?.waiting_spv ?? 0), note: 'butuh persetujuan SPV' },
            { label: 'Disetujui', value: formatDecimal(c?.approved ?? 0), note: 'stok & jurnal sudah diposting' },
          ],
          scrapPills: statusPills(SCRAP_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ scrapStatus: key });
          }),
          scrapRows: rows,
          scrapListEmpty: !list.isLoading && rows.length === 0,
          scrapCanCreate: canCreateInventoryDoc(actor, can('opname_scrap', 'edit')),
          onScrapQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ scrapQuery: e.target.value });
          },
          onAddScrap: () => logic.navigate('scrap_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

/** Stock of the scrap's warehouse, for the item dropdown and the "available" check. */
function useWarehouseStock(warehouse: string) {
  const inventory = useInventory();
  return useQuery({ queryKey: stockKeys.list({ warehouse }), queryFn: () => inventory.stock({ warehouse }), enabled: !!warehouse });
}

function ScrapFields({ form, set, errors, warehouseName }: { form: ScrapForm; set: (p: Partial<ScrapForm>) => void; errors: Record<string, string>; warehouseName: string }) {
  const stock = useWarehouseStock(form.warehouse);
  const rows = (stock.data ?? []).filter((r) => r.code === form.itemCode || (r.isActive && onHandIn(r, form.warehouse) !== '0'));
  const item = stock.data?.find((r) => r.code === form.itemCode);
  const available = onHandIn(item, form.warehouse);
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, alignItems: 'start' } as const;
  return (
    <div style={grid}>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={LABEL}>
          Item <span style={{ color: '#DC2626' }}>*</span>
        </label>
        <select value={form.itemCode} onChange={(e) => set({ itemCode: e.target.value })} style={invalid(INPUT, !!errors.itemCode)}>
          <option value="">Pilih item…</option>
          {rows.map((r) => (
            <option key={r.code} value={r.code}>
              {r.code} · {r.name} (tersedia {formatQty(onHandIn(r, form.warehouse))} {r.uom})
            </option>
          ))}
        </select>
        <FieldError msg={errors.itemCode} />
      </div>
      <div>
        <label style={LABEL}>Gudang</label>
        <input value={warehouseName} disabled style={{ ...INPUT, background: '#F8FAFC', color: '#64748B' }} />
      </div>
      <div>
        <label style={LABEL}>
          Qty <span style={{ color: '#DC2626' }}>*</span>
        </label>
        <input
          value={form.qty}
          onChange={(e) => set({ qty: e.target.value })}
          inputMode="decimal"
          placeholder="0"
          style={invalid({ ...INPUT, textAlign: 'right', fontFamily: MONO }, !!errors.qty)}
        />
        <FieldError msg={errors.qty} />
        {item && !errors.qty && (
          <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
            Tersedia {formatQty(available)} {item.uom} · nilai ≈ {formatRupiah(scrapValue(form.qty, item.avgCost))}
          </div>
        )}
      </div>
      <div>
        <label style={LABEL}>Tanggal</label>
        <input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} style={invalid(INPUT, !!errors.date)} />
        <FieldError msg={errors.date} />
      </div>
      <div style={{ gridColumn: '1 / -1' }}>
        <label style={LABEL}>
          Alasan <span style={{ color: '#DC2626' }}>*</span>
        </label>
        <input value={form.reason} onChange={(e) => set({ reason: e.target.value })} placeholder="cth. Kadaluarsa / rusak saat penyimpanan" style={invalid(INPUT, !!errors.reason)} />
        <FieldError msg={errors.reason} />
      </div>
    </div>
  );
}

/** Available stock of the form's item, or null while unknown (the server re-checks on approval). */
function useAvailable(form: ScrapForm): string | null {
  const stock = useWarehouseStock(form.warehouse);
  if (!stock.data || !form.itemCode) return null;
  return onHandIn(stock.data.find((r) => r.code === form.itemCode), form.warehouse);
}

function Back({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#64748B', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, marginBottom: 16 }}
    >
      ← {label}
    </button>
  );
}

export function ScrapNewPage() {
  const { logic } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const inventory = useInventory();
  const warehouses = usePostableWarehouses();
  const [draft, setDraft] = useState<ScrapForm | null>(null);
  const form: ScrapForm = draft ?? { itemCode: '', warehouse: warehouses[0]?.code ?? '', qty: '', reason: '', date: localDateOf(new Date()) };
  const available = useAvailable(form);
  const save = useSubmit(() => inventory.createScrap(form, available), {
    feedback,
    values: form,
    onSuccess: (s) => {
      void qc.invalidateQueries({ queryKey: scrapKeys.all });
      feedback.toast(s.code + ' dibuat sebagai Draft — submit untuk approval SPV', 'success');
      logic.navigate('scrap_detail', { scrapSelected: s.code });
    },
  });
  const back = () => logic.navigate('scrap');

  return (
    <div>
      <Back onClick={back} label="Kembali ke daftar" />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Ajukan Scrap</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>Stok baru dikurangi setelah disetujui SPV · nomor dibuat otomatis</p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button disabled={save.busy} onClick={() => void save.run()} style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }}>
            Simpan Draft
          </button>
        </div>
      </div>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <div style={CARD}>
        <ScrapFields
          form={form}
          set={(p) => setDraft({ ...form, ...p })}
          errors={save.errors}
          warehouseName={warehouses.find((w) => w.code === form.warehouse)?.name ?? '—'}
        />
      </div>
    </div>
  );
}

export function ScrapDetailPage() {
  const { logic } = useApp();
  const inventory = useInventory();
  const code = logic.state.scrapSelected ?? '';
  const detail = useQuery({ queryKey: scrapKeys.detail(code), queryFn: () => inventory.getScrap(code), enabled: !!code });
  const approval = useApprovalCommand({ onDone: useStockRefresh() });
  const back = () => logic.navigate('scrap');

  if (detail.isLoading) return <PageMessage text="Memuat scrap…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <ScrapDetail key={detail.data.version} s={detail.data} approval={approval} onBack={back} onReload={() => void detail.refetch()} />;
}

function ScrapDetail({ s, approval, onBack, onReload }: { s: Scrap; approval: ReturnType<typeof useApprovalCommand>; onBack: () => void; onReload: () => void }) {
  const qc = useQueryClient();
  const feedback = useFeedback();
  const inventory = useInventory();
  const actor = useActor();
  const can = useCan();
  const history = useApprovalHistory('SCR', s.code);
  const [form, setForm] = useState<ScrapForm | null>(null);
  const available = useAvailable(form ?? scrapToForm(s));
  const perms = actor && can('opname_scrap', 'edit') ? scrapPermissions(s, actor) : { edit: false, actions: [] as ApprovalAction[] };
  const editing = form !== null;

  const save = useSubmit(() => inventory.updateScrap(s.code, form!, s.version, available), {
    feedback,
    values: form,
    onSuccess: (n) => {
      qc.setQueryData(scrapKeys.detail(s.code), n);
      void qc.invalidateQueries({ queryKey: scrapKeys.all });
      feedback.toast('Perubahan ' + s.code + ' disimpan', 'success');
    },
    refetch: onReload,
  });

  const events = history.data ?? [];
  const badge = statusBadge(s);
  const steps = stepRows(approvalSteps('SCR', s.approvalStatus));
  const fields = [
    { label: 'Item', value: s.itemCode + ' · ' + s.itemName },
    { label: 'Gudang', value: s.location + ' · ' + (BRANCH_NAME[s.branch] ?? s.branch) },
    { label: 'Qty', value: formatQty(s.qty) },
    { label: 'Tanggal', value: formatLocalDate(s.date) },
    { label: s.approvalStatus === 'approved' ? 'HPP / unit (diposting)' : 'HPP / unit (rata-rata saat ini)', value: formatRupiah(s.unitCost) },
    { label: 'Nilai', value: formatRupiah(s.value) },
    { label: 'Alasan', value: s.reason },
    { label: 'Diajukan oleh', value: s.by ?? '—' },
  ];
  const doc = { type: 'SCR' as const, code: s.code, status: s.approvalStatus };

  return (
    <div>
      <Back onClick={onBack} label="Kembali ke daftar" />
      <ErrorBanner error={save.banner ?? approval.banner} onClose={save.banner ? save.clearBanner : approval.clearBanner} />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, fontFamily: MONO }}>{s.code}</h1>
            <span style={css(sx.badge(badge, 'md'))}>{badge.label}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Scrap · {s.itemName} · {formatLocalDate(s.date)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {editing ? (
            <>
              <button style={BTN_SECONDARY} onClick={() => setForm(null)}>
                Batal
              </button>
              <button disabled={save.busy} style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }} onClick={() => void save.run()}>
                Simpan Perubahan
              </button>
            </>
          ) : (
            <>
              {perms.edit && (
                <button style={BTN_SECONDARY} onClick={() => setForm(scrapToForm(s))}>
                  Edit
                </button>
              )}
              <ApprovalActions actions={perms.actions} onAction={(a) => approval.open(doc, a)} approveLabel="Setujui & Posting (SPV)" disabled={approval.busy} />
            </>
          )}
        </div>
      </div>
      <RejectionNotice rejection={s.approvalStatus === 'rejected' ? lastRejection(events) : null} />
      <div className="stepper" style={{ ...CARD, display: 'flex', alignItems: 'center' }}>
        {steps.map((st, i) => (
          <div key={i} style={{ ...css(st.wrapStyle), display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={css(st.circleStyle)}><Glyph ch={st.icon} /></span>
            <span style={css(st.labelStyle)}>{st.label}</span>
            {st.hasConnector && <span className="stepper-line" style={css(st.connectorStyle)} />}
          </div>
        ))}
      </div>
      <div style={CARD}>
        {form ? (
          <ScrapFields form={form} set={(p) => setForm({ ...form, ...p })} errors={save.errors} warehouseName={s.location} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px 24px' }}>
            {fields.map((f) => (
              <div key={f.label}>
                <div style={{ fontSize: 12, color: '#94A3B8' }}>{f.label}</div>
                <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4 }}>{f.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      {s.approvalStatus === 'approved' && (
        <div style={{ ...CARD, fontSize: 13, color: '#475569' }}>Stok keluar dan jurnal Beban Scrap / Persediaan sudah diposting saat disetujui.</div>
      )}
      <ApprovalHistory entries={timeline(events, { by: s.by, date: s.date, at: s.createdAt })} loading={history.isLoading} />
    </div>
  );
}
