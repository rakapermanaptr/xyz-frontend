import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { CreditNoteDetail } from '../../../pages/credit-notes/CreditNoteDetail';
import { CreditNoteList } from '../../../pages/credit-notes/CreditNoteList';
import { CreditNoteNew } from '../../../pages/credit-notes/CreditNoteNew';
import { formatDecimal, formatLocalDate, formatQty, formatRupiah, isDecimalString, localDateOf, Money } from '../../../shared/domain';
import { CARD, INPUT, invalid, MONO } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import {
  allowsReturnLines,
  balanceEffect,
  CREDIT_NOTE_REASONS,
  creditNoteToForm,
  newCreditNoteForm,
  typeLabel,
  type CreditNote,
  type CreditNoteForm,
  type CreditNoteType,
} from '../domain/credit-notes';
import { cnKeys, POST_EFFECTS } from './keys';

const PAGE_SIZE = 20;
const TYPE_COLOR: Record<CreditNoteType, string> = { AR: '#0369A1', AP: '#B45309' };

function useCreditNotes() {
  return useApp().services.creditNotes;
}

const typeStyle = (t: CreditNoteType, size: 11 | 12 = 11) =>
  'display:inline-block; font-size:' + size + 'px; font-weight:600; padding:4px ' + (size === 11 ? 9 : 11) + 'px; border-radius:20px; background:' + TYPE_COLOR[t] + '1A; color:' + TYPE_COLOR[t] + ';';
const statusStyle = (posted: boolean, size: 11 | 12 = 11) =>
  'display:inline-block; font-size:' + size + 'px; font-weight:600; padding:4px ' + (size === 11 ? 9 : 11) + 'px; border-radius:20px; background:' + (posted ? '#DCFCE7; color:#16A34A;' : '#F1F5F9; color:#64748B;');
const pill = (active: boolean) =>
  'display:flex; align-items:center; gap:6px; border:none; font-family:inherit; font-size:12px; font-weight:600; padding:6px 12px; border-radius:8px; cursor:pointer; white-space:nowrap; background:' +
  (active ? '#3B5BF6' : 'transparent') +
  '; color:' +
  (active ? '#fff' : '#64748B') +
  ';';
const pillCount = (active: boolean) =>
  "font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; padding:1px 6px; border-radius:20px; background:" +
  (active ? 'rgba(255,255,255,.22)' : '#F1F5F9') +
  '; color:' +
  (active ? '#fff' : '#94A3B8') +
  ';';

export function CreditNoteListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const notes = useCreditNotes();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.cnQuery.trim());
  const type = logic.state.cnTypeFilter;
  const filter = { q: q || undefined, type: type === 'all' ? undefined : type, branch };
  const list = useQuery({
    queryKey: cnKeys.list({ ...filter, page }),
    queryFn: () => notes.list({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const summary = useQuery({
    queryKey: cnKeys.counts({ q, branch }),
    queryFn: async () => {
      // Totals by type over every note of the search (200 per page is far above a branch's volume).
      const all = (await notes.list({ q: q || undefined, branch, pageSize: 200 })).data;
      const sum = (t: CreditNoteType) => Money.sum(all.filter((c) => c.type === t).map((c) => Money.of(c.amount))).toString();
      return {
        all: all.length,
        AR: all.filter((c) => c.type === 'AR').length,
        AP: all.filter((c) => c.type === 'AP').length,
        drafts: all.filter((c) => c.status === 'draft').length,
        arTotal: sum('AR'),
        apTotal: sum('AP'),
      };
    },
  });
  const s = summary.data;
  const rows = (list.data?.data ?? []).map((c, i) => ({
    code: c.code,
    date: formatLocalDate(c.date),
    type: typeLabel(c.type),
    ref: c.ref,
    party: c.party,
    reason: c.reason,
    amount: formatRupiah(c.amount),
    status: c.status === 'posted' ? 'Diposting' : 'Draft',
    rowStyle: sx.row(i),
    typeStyle: typeStyle(c.type),
    statusStyle: statusStyle(c.status === 'posted'),
    onDetail: () => logic.navigate('cn_detail', { cnSelected: c.code }),
  }));
  const pick = (key: string) => {
    setPage(1);
    logic.setState({ cnTypeFilter: key });
  };

  return (
    <>
      <ErrorBanner error={list.error ?? summary.error} />
      <CreditNoteList
        v={{
          ...v,
          cnStats: [
            { label: 'Total Nota Kredit', value: formatDecimal(s?.all ?? 0) + ' NK', note: (s?.drafts ?? 0) + ' menunggu posting' },
            { label: 'Koreksi Piutang (AR)', value: formatRupiah(s?.arTotal ?? '0'), note: 'mengurangi outstanding AR' },
            { label: 'Koreksi Utang (AP)', value: formatRupiah(s?.apTotal ?? '0'), note: 'mengurangi outstanding AP' },
            { label: 'Total Nilai Koreksi', value: formatRupiah(Money.of(s?.arTotal ?? '0').add(Money.of(s?.apTotal ?? '0')).toString()), note: 'draft + diposting' },
          ],
          cnPills: [
            { key: 'all', label: 'Semua' },
            { key: 'AR', label: 'Piutang (AR)' },
            { key: 'AP', label: 'Utang (AP)' },
          ]
            .filter((p) => p.key === 'all' || p.key === type || (s?.[p.key as CreditNoteType] ?? 0) > 0)
            .map((p) => ({
              label: p.label,
              count: p.key === 'all' ? (s?.all ?? 0) : (s?.[p.key as CreditNoteType] ?? 0),
              style: pill(type === p.key),
              countStyle: pillCount(type === p.key),
              onClick: () => pick(p.key),
            })),
          cnRows: rows,
          cnListEmpty: !list.isLoading && rows.length === 0,
          cnQuery: logic.state.cnQuery,
          onCnQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ cnQuery: e.target.value });
          },
          canAddCn: can('invoice_ap', 'edit'),
          onAddCn: () => logic.navigate('cn_new', { cnEditCode: '' }),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

export function CreditNoteDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const notes = useCreditNotes();
  const code = logic.state.cnSelected ?? '';
  const detail = useQuery({ queryKey: cnKeys.detail(code), queryFn: () => notes.get(code), enabled: !!code });
  const back = () => logic.navigate('cn');
  if (detail.isLoading) return <PageMessage text="Memuat nota kredit…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <CreditNoteDetailView key={detail.data.code + ':' + detail.data.version} v={v} cn={detail.data} onReload={() => void detail.refetch()} />;
}

function CreditNoteDetailView({ v, cn, onReload }: ViewProps & { cn: CreditNote; onReload: () => void }) {
  const { logic } = useApp();
  const notes = useCreditNotes();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const can = useCan();
  const ref = useQuery({ queryKey: cnKeys.target(cn.type, cn.ref), queryFn: () => notes.target(cn.type, cn.ref) });
  const post = useSubmit(() => notes.post(cn.code), {
    feedback,
    onSuccess: (r) => {
      for (const key of POST_EFFECTS) void qc.invalidateQueries({ queryKey: key });
      feedback.toast(cn.code + ' diposting · jurnal ' + r.journal.code + (r.restocked ? ' · barang retur masuk stok' : ''), 'success');
    },
    refetch: onReload,
  });
  const draft = cn.status === 'draft';
  const editable = draft && can('invoice_ap', 'edit');
  const effect = ref.data ? balanceEffect(cn, ref.data.remaining) : null;
  const journal = cn.journal
    ? cn.journal.lines.map((l) => ({ acc: l.account, dr: Money.of(l.debit).isZero() ? '' : formatRupiah(l.debit), cr: Money.of(l.credit).isZero() ? '' : formatRupiah(l.credit) }))
    : [{ acc: 'Jurnal dibuat otomatis saat nota kredit diposting', dr: '', cr: '' }];

  return (
    <>
      <ErrorBanner error={post.banner ?? ref.error} onClose={post.clearBanner} />
      <CreditNoteDetail
        v={{
          ...v,
          cnDetail: {
            code: cn.code,
            date: formatLocalDate(cn.date),
            by: cn.by ?? '—',
            reason: cn.reason,
            note: cn.note || '—',
            ref: cn.ref,
            party: cn.party,
            typeLabel: typeLabel(cn.type, true),
            typeStyle: typeStyle(cn.type, 12),
            statusLabel: draft ? 'Draft' : 'Diposting' + (cn.journal ? ' · ' + cn.journal.code : ''),
            isDraft: draft,
            badgeStyle: statusStyle(!draft, 12),
            amount: formatRupiah(cn.amount),
            refTotal: ref.data ? formatRupiah(ref.data.total) : '—',
            balance: (effect ?? balanceEffect(cn, '0')).map((r) => ({ label: r.label, value: effect ? formatRupiah(r.value) : '—' })),
            journalTitle: cn.journal ? 'Jurnal Koreksi · ' + cn.journal.code : 'Jurnal Koreksi (Preview)',
            journal,
            canEdit: editable,
            canPost: editable,
            posting: post.busy,
            onEdit: () => logic.navigate('cn_new', { cnEditCode: cn.code }),
            onPost: () => void post.run(),
            onGotoRef: () => (cn.type === 'AR' ? logic.navigate('ar_detail', { arSelected: cn.ref }) : logic.navigate('ap_detail', { apSelected: cn.ref })),
          },
          gotoCnList: () => logic.navigate('cn'),
        }}
      />
      {cn.lines.length > 0 && (
        <div style={{ ...CARD, marginTop: 16, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', fontSize: 14, fontWeight: 600, borderBottom: '1px solid #F1F5F9' }}>
            Barang Retur {cn.restock && <span style={{ fontSize: 12, fontWeight: 500, color: '#94A3B8' }}>· {draft ? 'masuk stok saat diposting' : 'sudah masuk stok'}</span>}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <tbody>
              {cn.lines.map((l, i) => (
                <tr key={l.itemCode} style={{ borderTop: i ? '1px solid #F1F5F9' : undefined }}>
                  <td style={{ padding: '10px 20px' }}>
                    <span style={{ fontFamily: MONO, color: '#64748B', marginRight: 8 }}>{l.itemCode}</span>
                    {l.itemName}
                  </td>
                  <td style={{ padding: '10px 20px', textAlign: 'right', fontFamily: MONO }}>{formatQty(l.qty)}</td>
                  <td style={{ padding: '10px 20px', textAlign: 'right', color: '#64748B' }}>HPP {formatRupiah(l.unitCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Create a credit note, or edit a draft (`cnEditCode` set by the detail page). */
export function CreditNoteFormPage({ v }: ViewProps) {
  const { logic } = useApp();
  const notes = useCreditNotes();
  const code = logic.state.cnEditCode;
  const detail = useQuery({ queryKey: cnKeys.detail(code), queryFn: () => notes.get(code), enabled: !!code });
  if (code && detail.isLoading) return <PageMessage text="Memuat nota kredit…" />;
  if (code && (detail.error || !detail.data)) return <PageMessage error={detail.error} onBack={() => logic.navigate('cn')} />;
  return <CreditNoteFormView key={code || 'new'} v={v} cn={code ? detail.data! : null} onReload={() => void detail.refetch()} />;
}

function CreditNoteFormView({ v, cn, onReload }: ViewProps & { cn: CreditNote | null; onReload: () => void }) {
  const { logic } = useApp();
  const notes = useCreditNotes();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const branch = useBranchParam();
  const [form, setForm] = useState<CreditNoteForm>(() => (cn ? creditNoteToForm(cn) : newCreditNoteForm(localDateOf(new Date()))));
  const targets = useQuery({ queryKey: cnKeys.targets(form.type, branch), queryFn: () => notes.creditableTargets(form.type, branch), enabled: !cn });
  const current = useQuery({ queryKey: cnKeys.target(form.type, form.ref), queryFn: () => notes.target(form.type, form.ref), enabled: !!form.ref });
  const returns = allowsReturnLines(form) && !!form.ref;
  const lines = useQuery({ queryKey: cnKeys.invoiceLines(form.ref), queryFn: () => notes.invoiceLines(form.ref), enabled: returns });
  // Editing: this note's own amount is not yet deducted from the document (still draft).
  const remaining = current.data?.remaining ?? null;
  const save = useSubmit(() => (cn ? notes.update(cn.code, form, cn.version, remaining) : notes.create(form, remaining)), {
    feedback,
    values: form,
    onSuccess: (n) => {
      qc.setQueryData(cnKeys.detail(n.code), n);
      void qc.invalidateQueries({ queryKey: cnKeys.all });
      feedback.toast(cn ? 'Perubahan ' + n.code + ' disimpan' : n.code + ' dibuat sebagai Draft — posting untuk mengurangi sisa tagihan', 'success');
      logic.navigate('cn_detail', { cnSelected: n.code, cnEditCode: '' });
    },
    refetch: onReload,
  });
  const set = (p: Partial<CreditNoteForm>) => setForm({ ...form, ...p });
  const setType = (t: CreditNoteType) => (cn || t === form.type ? undefined : set({ type: t, ref: '', returns: {}, reason: t === 'AP' && form.reason === 'Retur Barang' ? 'Kesalahan Harga' : form.reason }));
  const amount = isDecimalString(form.amount) ? form.amount : '0';
  const after = remaining != null ? Money.of(remaining).sub(Money.of(amount)) : null;
  const tabOn = 'border:none; font-family:inherit; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer; background:#fff; color:#1E293B; box-shadow:0 1px 2px rgba(15,23,42,.08); flex:1;';
  const tabOff = 'border:none; font-family:inherit; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:' + (cn ? 'not-allowed' : 'pointer') + '; background:transparent; color:#64748B; flex:1;';
  const refOptions = cn
    ? [{ value: cn.ref, label: cn.ref + ' — ' + cn.party + (remaining ? ' (sisa ' + formatRupiah(remaining) + ')' : '') }]
    : [
        { value: '', label: targets.isLoading ? 'Memuat dokumen…' : (targets.data ?? []).length ? 'Pilih dokumen referensi…' : 'Tidak ada dokumen dengan sisa tagihan' },
        ...(targets.data ?? []).map((t) => ({ value: t.code, label: t.code + ' — ' + t.party + ' (sisa ' + formatRupiah(t.remaining) + ')' })),
      ];

  return (
    <>
      <ErrorBanner error={save.banner ?? targets.error ?? current.error} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <CreditNoteNew
        v={{
          ...v,
          cnFormTitle: cn ? 'Edit Nota Kredit' : 'Buat Nota Kredit',
          cnNewCode: cn ? cn.code : 'dibuat otomatis',
          cnForm: { type: form.type, ref: form.ref, reason: form.reason, amount: form.amount, note: form.note },
          cnH: {
            ref: (e: FieldEvent) => set({ ref: e.target.value, returns: {} }),
            reason: (e: FieldEvent) => set({ reason: e.target.value }),
            amount: (e: FieldEvent) => set({ amount: e.target.value }),
            note: (e: FieldEvent) => set({ note: e.target.value }),
          },
          cnRefOptions: refOptions,
          cnReasonOptions: CREDIT_NOTE_REASONS.filter((r) => form.type === 'AR' || r !== 'Retur Barang'),
          cnSetTypeAr: () => setType('AR'),
          cnSetTypeAp: () => setType('AP'),
          cnTypeArStyle: form.type === 'AR' ? tabOn : tabOff,
          cnTypeApStyle: form.type === 'AP' ? tabOn : tabOff,
          cnPreview: [
            { label: 'Sisa Saat Ini', value: remaining != null ? formatRupiah(remaining) : '—', color: '#1E293B' },
            { label: 'Jumlah Koreksi', value: formatRupiah(amount), color: '#DC2626' },
            { label: 'Sisa Setelah NK', value: after ? formatRupiah(after.isNegative() ? '0' : after.toString()) : '—', color: after?.isNegative() ? '#DC2626' : '#16A34A' },
            { label: 'Status Awal', value: 'Draft', color: '#64748B' },
          ],
          saveCn: () => {
            if (!save.busy) void save.run();
          },
          gotoCnList: () => (cn ? logic.navigate('cn_detail', { cnSelected: cn.code, cnEditCode: '' }) : logic.navigate('cn')),
        }}
      />
      <div style={{ ...CARD, marginTop: 16, display: 'grid', gridTemplateColumns: 'var(--stack-sm, 200px 1fr)', gap: 16, alignItems: 'start' }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>Tanggal Nota Kredit</label>
          <input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} style={invalid(INPUT, !!save.errors.date)} />
          <FieldError msg={save.errors.date} />
        </div>
        <div style={{ fontSize: 13, color: '#64748B', paddingTop: 28 }}>Tanggal jurnal saat diposting · harus berada di periode yang masih terbuka.</div>
      </div>
      {returns && (
        <div style={{ ...CARD, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9' }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Barang Retur (opsional)</div>
            <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>Isi qty barang yang dikembalikan — stok masuk kembali @ HPP pengiriman saat nota kredit diposting.</div>
          </div>
          {lines.isLoading && <div style={{ padding: '16px 20px', fontSize: 13, color: '#94A3B8' }}>Memuat baris invoice…</div>}
          <ErrorBanner error={lines.error} />
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <tbody>
              {(lines.data ?? []).map((l) => {
                const err = save.errors[`returns.${l.itemCode}`];
                return (
                  <tr key={l.itemCode} style={{ borderTop: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '10px 20px' }}>
                      <span style={{ fontFamily: MONO, color: '#64748B', marginRight: 8 }}>{l.itemCode}</span>
                      {l.itemName}
                    </td>
                    <td style={{ padding: '10px 20px', color: '#64748B', whiteSpace: 'nowrap' }}>
                      ditagih {formatQty(l.qty)} {l.uom}
                    </td>
                    <td style={{ padding: '8px 20px', width: 160 }}>
                      <input
                        value={form.returns[l.itemCode] ?? ''}
                        inputMode="decimal"
                        placeholder="0"
                        onChange={(e) => set({ returns: { ...form.returns, [l.itemCode]: e.target.value } })}
                        style={invalid({ ...INPUT, textAlign: 'right', fontFamily: MONO }, !!err)}
                      />
                      <FieldError msg={err} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
