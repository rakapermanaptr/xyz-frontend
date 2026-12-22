import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { StockOpnameDetail } from '../../../pages/inventory/StockOpnameDetail';
import { StockOpnameList } from '../../../pages/inventory/StockOpnameList';
import { StockOpnameNew } from '../../../pages/inventory/StockOpnameNew';
import { formatDecimal, formatLocalDate, formatQty, formatRupiah, localDateOf, toDec, type ApprovalAction } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { ApprovalActions, ApprovalHistory, lastRejection, RejectionNotice, stepRows, timeline, useApprovalCommand, useApprovalHistory } from '../../approval';
import {
  canCreateInventoryDoc,
  opnameBadge,
  opnamePermissions,
  opnamePreview,
  opnameSteps,
  OPNAME_FILTERS,
  signedQty,
  type CountEdits,
  type Opname,
} from '../domain/inventory';
import { BRANCH_NAME, BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL, PAGE_SIZE, statusPills, useInventory, usePostableWarehouses, useStockRefresh } from './common';
import { opnameKeys, stockKeys } from './keys';

const OPN_PILLS = OPNAME_FILTERS.map((key) => ({ key: key as string, label: opnameBadge(key).label }));

const varColor = (v: string) => (toDec(v).isZero() ? '#16A34A' : toDec(v).isPositive() ? '#0369A1' : '#DC2626');
const signedRupiah = (v: string) => (toDec(v).isZero() ? formatRupiah('0') : (toDec(v).isPositive() ? '+' : '−') + formatRupiah(toDec(v).abs().toString()));
const selStyle = (counted: boolean, variance: string) =>
  "font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; text-align:right; color:" + (!counted ? '#CBD5E1' : varColor(variance)) + ';';
const countStyle = (has: boolean, bad: boolean) =>
  "width:90px; box-sizing:border-box; font-family:'JetBrains Mono',monospace; font-size:13px; text-align:right; padding:8px 8px; border:1px solid " +
  (bad ? '#DC2626' : has ? '#C7D2FE' : '#E2E8F0') +
  '; border-radius:8px; background:' +
  (bad ? '#FEF2F2' : '#fff') +
  '; color:#1E293B;';

/** Table rows (count input + variance preview) shared by the new and detail views. */
function countRows(preview: ReturnType<typeof opnamePreview>, onCount: (code: string, value: string) => void, editable: boolean) {
  return preview.rows.map((r, i) => ({
    code: r.itemCode,
    name: r.itemName,
    uom: r.uom,
    sysQty: formatQty(r.qtySystem),
    phys: r.counted ? formatQty(r.count) : '—',
    count: r.count,
    editable,
    selFmt: r.counted ? signedQty(r.variance) : '—',
    valFmt: r.counted && !toDec(r.variance).isZero() ? signedRupiah(r.varianceValue) : '—',
    rowStyle: 'border-top:1px solid #F1F5F9; background:' + (r.counted && !toDec(r.variance).isZero() ? '#FEFCF5' : i % 2 ? '#FCFDFE' : '#fff') + ';',
    selStyle: selStyle(r.counted, r.variance),
    countStyle: countStyle(r.counted, r.invalid),
    onCount: (e: FieldEvent) => onCount(r.itemCode, e.target.value),
  }));
}

export function StockOpnameListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const inventory = useInventory();
  const can = useCan();
  const actor = useActor();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.opnQuery.trim());
  const status = logic.state.opnStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: opnameKeys.list({ ...filter, page }),
    queryFn: () => inventory.listOpnames({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: opnameKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([inventory.countOpnames(base), ...OPNAME_FILTERS.map((s) => inventory.countOpnames({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(OPNAME_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });
  const c = counts.data;
  const rows = (list.data?.data ?? []).map((o, i) => ({
    code: o.code,
    date: formatLocalDate(o.date),
    wh: o.warehouse + ' · ' + (BRANCH_NAME[o.branch] ?? o.branch),
    by: o.by ?? '—',
    counted: formatDecimal(o.itemsCounted) + ' / ' + formatDecimal(o.itemsTotal),
    varCnt: formatDecimal(o.itemsWithVariance),
    varFmt: o.itemsCounted ? signedRupiah(o.varianceValue) : '—',
    varStyle: "font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; color:" + (o.itemsCounted ? varColor(o.varianceValue) : '#CBD5E1') + ';',
    statusLabel: opnameBadge(o.status).label,
    rowStyle: sx.row(i),
    badgeStyle: sx.badge(opnameBadge(o.status)),
    onDetail: () => logic.navigate('opname_detail', { opnSelected: o.code }),
  }));

  return (
    <>
      <ErrorBanner error={list.error} />
      <StockOpnameList
        v={{
          ...v,
          opnQuery: logic.state.opnQuery,
          opnStats: [
            { label: 'Total Sesi', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
            { label: 'Selesai', value: formatDecimal(c?.completed ?? 0), note: 'disetujui & diposting' },
            { label: 'Berlangsung', value: formatDecimal(c?.in_progress ?? 0), note: 'sedang dihitung' },
            { label: 'Menunggu Approval', value: formatDecimal(c?.waiting_spv ?? 0), note: 'butuh persetujuan SPV' },
          ],
          opnStatusPills: statusPills(OPN_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ opnStatus: key });
          }),
          opnListRows: rows,
          opnListEmpty: !list.isLoading && rows.length === 0,
          opnCanCreate: canCreateInventoryDoc(actor, can('opname_scrap', 'edit')),
          onOpnQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ opnQuery: e.target.value });
          },
          gotoOpnNew: () => logic.navigate('opname_new', { opnCount: {}, opnNote: '', opnBranch: '' }),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

export function StockOpnameNewPage({ v }: ViewProps) {
  const { logic } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const inventory = useInventory();
  const warehouses = usePostableWarehouses();
  const warehouse = warehouses.some((w) => w.code === logic.state.opnBranch) ? logic.state.opnBranch : (warehouses[0]?.code ?? '');
  const edits: CountEdits = logic.state.opnCount;
  const note = logic.state.opnNote;
  const stock = useQuery({ queryKey: stockKeys.list({ warehouse }), queryFn: () => inventory.stock({ warehouse }), enabled: !!warehouse });

  // Same item set the API snapshots on start: active items, plus inactive ones still in stock.
  const lines = (stock.data ?? [])
    .map((r) => ({ r, qty: r.warehouses.find((w) => w.warehouse === warehouse)?.onHand ?? '0' }))
    .filter(({ r, qty }) => r.isActive || toDec(qty).gt(0))
    .map(({ r, qty }) => ({ itemCode: r.code, itemName: r.name, uom: r.uom, qtySystem: qty, qtyCounted: null, unitCost: r.avgCost }));
  const preview = opnamePreview(lines, edits);
  const form = { warehouse, date: localDateOf(new Date()), note };

  const done = (code: string, msg: string) => {
    void qc.invalidateQueries({ queryKey: opnameKeys.all });
    logic.navigate('opname_detail', { opnSelected: code, opnCount: {}, opnNote: '' });
    feedback.toast(msg, 'success');
  };
  const saveDraft = useSubmit(() => inventory.createOpname(form), {
    feedback,
    values: form,
    onSuccess: (o) => done(o.code, o.code + ' disimpan sebagai Draft — mulai hitung dari halaman detail'),
  });
  const start = useSubmit(() => inventory.createAndStartOpname(form, edits), {
    feedback,
    values: form,
    onSuccess: ({ opname, failure }) => {
      if (failure) {
        void qc.invalidateQueries({ queryKey: opnameKeys.all });
        logic.navigate('opname_detail', { opnSelected: opname.code, opnCount: {}, opnNote: '' });
        feedback.toast(opname.code + ' dibuat, tetapi langkah berikutnya gagal — lanjutkan dari halaman detail', 'error');
        return;
      }
      done(opname.code, opname.code + ' berlangsung — ' + opname.summary.counted + ' item tersimpan');
    },
  });

  const confirmStart = () =>
    logic.setState({
      modal: {
        icon: '✓',
        tone: 'primary',
        title: 'Mulai Stock Opname',
        intro: 'Sesi opname dibuat untuk ' + (warehouses.find((w) => w.code === warehouse)?.name ?? warehouse) + '. Tindakan ini:',
        lines: [
          { text: 'Mengunci stok sistem saat ini sebagai pembanding (' + lines.length + ' item)' },
          { text: 'Menyimpan ' + preview.summary.counted + ' hasil hitung yang sudah diisi' },
          { text: 'Stok belum berubah — penyesuaian diposting setelah disetujui SPV' },
        ],
        confirmLabel: 'Ya, Mulai Opname',
        onConfirm: () => {
          logic.closeModal();
          void start.run();
        },
      },
    });
  const confirmDraft = () => {
    if (preview.summary.counted === 0) return void saveDraft.run();
    logic.setState({
      modal: {
        icon: '!',
        tone: 'primary',
        title: 'Simpan sebagai Draft',
        intro: 'Draft belum mengunci stok sistem, jadi hasil hitung yang sudah diisi tidak ikut disimpan.',
        lines: [{ text: preview.summary.counted + ' hasil hitung akan dibuang' }, { text: 'Pilih "Mulai Opname" untuk menyimpannya' }],
        confirmLabel: 'Tetap Simpan Draft',
        onConfirm: () => {
          logic.closeModal();
          void saveDraft.run();
        },
      },
    });
  };

  const value = preview.summary.varianceValue;
  return (
    <>
      <ErrorBanner error={saveDraft.banner ?? start.banner ?? stock.error} onClose={saveDraft.banner ? saveDraft.clearBanner : start.clearBanner} />
      <FieldSummary errors={{ ...saveDraft.errors, ...start.errors }} />
      <StockOpnameNew
        v={{
          ...v,
          opnBranchOptions: warehouses.map((w) => ({ value: w.code, label: w.name })),
          opnBranch: warehouse,
          onOpnBranch: (e: FieldEvent) => logic.setState({ opnBranch: e.target.value, opnCount: {} }),
          opnNote: note,
          onOpnNote: (e: FieldEvent) => logic.setState({ opnNote: e.target.value }),
          opnNewRows: countRows(preview, (code, val) => logic.setOpnCount(code, val), true),
          opnNewCountedFmt: formatDecimal(preview.summary.counted) + ' / ' + formatDecimal(lines.length),
          opnNewVarCntFmt: formatDecimal(preview.summary.withVariance),
          opnNewVarFmt: signedRupiah(value),
          opnNewVarColor: varColor(value),
          opnDraft: confirmDraft,
          opnSubmit: confirmStart,
          opnBusy: saveDraft.busy || start.busy,
          gotoOpnList: () => logic.navigate('opname'),
        }}
      />
    </>
  );
}

export function StockOpnameDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const inventory = useInventory();
  const code = logic.state.opnSelected;
  const detail = useQuery({ queryKey: opnameKeys.detail(code), queryFn: () => inventory.getOpname(code), enabled: !!code });
  const back = () => logic.navigate('opname');
  // Lives above the version-keyed view: saving counts before submit remounts it.
  const approval = useApprovalCommand({ onDone: useStockRefresh() });

  if (detail.isLoading) return <PageMessage text="Memuat stock opname…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: unsaved counts and the header form start from the newest saved data.
  return <OpnameDetail key={detail.data.version} v={v} o={detail.data} approval={approval} onBack={back} onReload={() => void detail.refetch()} />;
}

function OpnameDetail({
  v,
  o,
  approval,
  onBack,
  onReload,
}: ViewProps & { o: Opname; approval: ReturnType<typeof useApprovalCommand>; onBack: () => void; onReload: () => void }) {
  const qc = useQueryClient();
  const feedback = useFeedback();
  const inventory = useInventory();
  const actor = useActor();
  const can = useCan();
  const history = useApprovalHistory('OPN', o.code);
  const [edits, setEdits] = useState<CountEdits>({});
  const [header, setHeader] = useState({ date: o.date, note: o.note });

  const editable = can('opname_scrap', 'edit');
  const perms = actor && editable ? opnamePermissions(o, actor) : { start: false, editHeader: false, count: false, actions: [] as ApprovalAction[] };
  const dirty = Object.keys(edits).length > 0;
  const headerDirty = header.date !== o.date || header.note !== o.note;
  const preview = opnamePreview(o.lines, edits);

  const saved = (next: Opname, msg: string) => {
    qc.setQueryData(opnameKeys.detail(o.code), next);
    void qc.invalidateQueries({ queryKey: opnameKeys.all });
    feedback.toast(msg, 'success');
  };
  const start = useSubmit(() => inventory.startOpname(o.code), {
    feedback,
    onSuccess: (n) => saved(n, o.code + ' dimulai — stok sistem ' + n.lines.length + ' item dikunci'),
    refetch: onReload,
  });
  const saveCounts = useSubmit(() => inventory.saveCounts(o, edits), {
    feedback,
    onSuccess: (n) => saved(n, 'Hasil hitung ' + o.code + ' disimpan'),
    refetch: onReload,
  });
  const saveHeader = useSubmit(() => inventory.updateOpnameHeader(o.code, header, o.version), {
    feedback,
    onSuccess: (n) => saved(n, 'Perubahan ' + o.code + ' disimpan'),
    refetch: onReload,
  });

  const doc = { type: 'OPN' as const, code: o.code, status: o.approvalStatus };
  // Submitting sends what is saved: unsaved counts are saved first.
  const act = async (a: ApprovalAction) => {
    if ((a === 'submit' || a === 'resubmit') && dirty) {
      const next = await saveCounts.run();
      if (!next) return;
    }
    approval.open(doc, a);
  };
  const events = history.data ?? [];
  const varValue = preview.summary.varianceValue;

  const panel =
    perms.start || perms.editHeader ? (
      <div style={CARD}>
        {perms.start && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: perms.editHeader ? 16 : 0 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Mulai hitung fisik</div>
              <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>Stok sistem {o.warehouse} saat ini dikunci sebagai pembanding hasil hitung.</div>
            </div>
            <button disabled={start.busy} style={{ ...BTN_PRIMARY, opacity: start.busy ? 0.6 : 1 }} onClick={() => void start.run()}>
              Mulai Hitung
            </button>
          </div>
        )}
        {perms.editHeader && (
          <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 180px 1fr auto)', gap: 16, alignItems: 'end' }}>
            <div>
              <label style={LABEL}>Tanggal Opname</label>
              <input type="date" value={header.date} onChange={(e) => setHeader((h) => ({ ...h, date: e.target.value }))} style={invalid(INPUT, !!saveHeader.errors.date)} />
              <FieldError msg={saveHeader.errors.date} />
            </div>
            <div>
              <label style={LABEL}>Catatan</label>
              <input value={header.note} onChange={(e) => setHeader((h) => ({ ...h, note: e.target.value }))} placeholder="cth. Opname rutin akhir bulan" style={invalid(INPUT, !!saveHeader.errors.note)} />
              <FieldError msg={saveHeader.errors.note} />
            </div>
            <button disabled={!headerDirty || saveHeader.busy} style={{ ...BTN_SECONDARY, opacity: !headerDirty || saveHeader.busy ? 0.5 : 1 }} onClick={() => void saveHeader.run()}>
              Simpan
            </button>
          </div>
        )}
      </div>
    ) : null;

  const actions = (
    <>
      {perms.count && (
        <button disabled={!dirty || saveCounts.busy} style={{ ...BTN_SECONDARY, opacity: !dirty || saveCounts.busy ? 0.5 : 1 }} onClick={() => void saveCounts.run()}>
          Simpan Hitungan
        </button>
      )}
      <ApprovalActions actions={perms.actions} onAction={(a) => void act(a)} approveLabel="Setujui & Posting (SPV)" disabled={approval.busy || saveCounts.busy} />
    </>
  );

  const opnD = {
    code: o.code,
    statusLabel: opnameBadge(o.status).label,
    wh: o.warehouse + ' · ' + (BRANCH_NAME[o.branch] ?? o.branch),
    date: formatLocalDate(o.date) + (o.note ? ' · ' + o.note : ''),
    by: o.createdBy ?? '—',
    branch: BRANCH_NAME[o.branch] ?? o.branch,
    badgeStyle: sx.badge(opnameBadge(o.status), 'md'),
    rows: countRows(preview, (c, val) => setEdits((e) => ({ ...e, [c]: val })), perms.count),
    isEmpty: o.lines.length === 0,
    countedFmt: formatDecimal(preview.summary.counted) + ' / ' + formatDecimal(o.lines.length),
    varCntFmt: formatDecimal(preview.summary.withVariance),
    varValFmt: signedRupiah(varValue),
    varValColor: varColor(varValue),
    actions,
    panel,
    notice: <RejectionNotice rejection={o.approvalStatus === 'rejected' ? lastRejection(events) : null} />,
    steps: stepRows(opnameSteps(o.status)),
    history: <ApprovalHistory entries={timeline(events, { by: o.createdBy, date: o.date, at: o.createdAt })} loading={history.isLoading} />,
  };

  const failed = start.banner ?? saveCounts.banner ?? saveHeader.banner ?? approval.banner;
  return (
    <>
      <ErrorBanner error={failed} onClose={approval.banner ? approval.clearBanner : saveCounts.banner ? saveCounts.clearBanner : start.banner ? start.clearBanner : saveHeader.clearBanner} />
      <FieldSummary errors={saveCounts.errors} />
      <StockOpnameDetail v={{ ...v, opnD, gotoOpnList: onBack }} />
    </>
  );
}
