import { useState, type ReactNode } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { JournalList } from '../../../pages/accounting/JournalList';
import { formatDecimal, formatInstant, formatLocalDate, formatRupiah, localDateOf, Money, statusBadge, type ApprovalAction } from '../../../shared/domain';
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
  canCreateJournal,
  emptyJournalLine,
  isApprovable,
  JOURNAL_FILTERS,
  journalPermissions,
  journalToForm,
  journalTotals,
  journalTypeLabel,
  newJournalForm,
  sourceCode,
  type Journal,
  type JournalForm,
  type JournalLineForm,
} from '../domain/accounting';
import { BackLink, BRANCH_NAME, BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL, MONO, PAGE_SIZE, statusPills, useAccounting, useLedgerRefresh } from './common';
import { accountOptionKeys, journalKeys } from './keys';
import { Glyph } from '../../../shared/ui/Icon';

const JE_PILLS = JOURNAL_FILTERS.map((key) => ({ key: key as string, label: statusBadge({ status: key }).label }));

const typeStyle = (manual: boolean) =>
  'display:inline-block; font-size:11px; font-weight:600; padding:2px 8px; border-radius:6px; white-space:nowrap; background:' +
  (manual ? '#F1F5F9' : '#EEF2FF') +
  '; color:' +
  (manual ? '#64748B' : '#3B5BF6') +
  ';';

export function JournalListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const accounting = useAccounting();
  const can = useCan();
  const actor = useActor();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.jeQuery.trim());
  const status = logic.state.jeStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: journalKeys.list({ ...filter, page }),
    queryFn: () => accounting.listJournals({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: journalKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, manual, ...each] = await Promise.all([
        accounting.countJournals(base),
        accounting.countJournals({ ...base, kind: 'manual' }),
        ...JOURNAL_FILTERS.map((s) => accounting.countJournals({ ...base, status: s })),
      ]);
      return { all, manual, ...Object.fromEntries(JOURNAL_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });
  const c = counts.data;
  const waiting = (c?.waiting_spv ?? 0) + (c?.waiting_manager ?? 0);
  const rows = (list.data?.data ?? []).map((j, i) => {
    const badge = statusBadge(j);
    return {
      code: j.code,
      date: formatLocalDate(j.date),
      desc: j.description,
      src: j.source ?? '—',
      type: journalTypeLabel(j),
      drFmt: formatRupiah(j.total),
      crFmt: formatRupiah(j.total),
      statusLabel: badge.label,
      // Posting goes through approval on the detail page; the list has no shortcut.
      isDraft: false,
      rowStyle: sx.row(i),
      badgeStyle: sx.badge(badge),
      typeStyle: typeStyle(j.kind === 'manual'),
      onDetail: () => logic.navigate('jurnal_detail', { jeSelected: j.code }),
      onPost: () => logic.navigate('jurnal_detail', { jeSelected: j.code }),
    };
  });

  return (
    <>
      <ErrorBanner error={list.error ?? counts.error} />
      <JournalList
        v={{
          ...v,
          jeStats: [
            { label: 'Total Jurnal', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
            { label: 'Sudah Posted', value: formatDecimal(c?.posted ?? 0), note: 'masuk buku besar' },
            { label: 'Menunggu Approval', value: formatDecimal(waiting), note: 'jurnal manual SPV → Manager' },
            { label: 'Jurnal Manual', value: formatDecimal(c?.manual ?? 0), note: 'sisanya otomatis dari dokumen' },
          ],
          jeStatusPills: statusPills(JE_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ jeStatus: key });
          }),
          jeListRows: rows,
          jeListEmpty: !list.isLoading && rows.length === 0,
          jeQuery: logic.state.jeQuery,
          jeCanCreate: canCreateJournal(actor, can('accounting', 'edit')),
          onJeQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ jeQuery: e.target.value });
          },
          gotoJeNew: () => logic.navigate('jurnal_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

function usePostableAccounts() {
  const accounting = useAccounting();
  return useQuery({ queryKey: accountOptionKeys.postable, queryFn: () => accounting.postableAccounts(), staleTime: 10 * 60_000 });
}

const CELL_INPUT = { ...INPUT, padding: '8px 10px' };
const NUM_INPUT = { ...CELL_INPUT, textAlign: 'right' as const, fontFamily: MONO };
const TH = { padding: '10px 12px', fontSize: 12, fontWeight: 600, color: '#64748B', textAlign: 'left' as const, background: '#F8FAFC' };

function JournalFields({ form, set, errors }: { form: JournalForm; set: (f: JournalForm) => void; errors: Record<string, string> }) {
  const accounts = usePostableAccounts();
  const totals = journalTotals(form);
  const diff = Money.of(totals.diff);
  const setLine = (i: number, p: Partial<JournalLineForm>) => set({ ...form, lines: form.lines.map((l, j) => (j === i ? { ...l, ...p } : l)) });
  const removeLine = (i: number) => set({ ...form, lines: form.lines.length > 2 ? form.lines.filter((_, j) => j !== i) : form.lines.map((l, j) => (j === i ? emptyJournalLine() : l)) });
  const err = (i: number, f: string) => errors[`lines[${i}].${f}`];
  const known = new Set((accounts.data ?? []).map((a) => a.code));

  return (
    <>
      <div style={CARD}>
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 180px 1fr 2fr)', gap: 16, alignItems: 'start' }}>
          <div>
            <label style={LABEL}>
              Tanggal <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input type="date" value={form.date} onChange={(e) => set({ ...form, date: e.target.value })} style={invalid(INPUT, !!errors.date)} />
            <FieldError msg={errors.date} />
          </div>
          <div>
            <label style={LABEL}>Referensi</label>
            <input value={form.reference} onChange={(e) => set({ ...form, reference: e.target.value })} placeholder="cth. No. bukti bank" style={invalid(INPUT, !!errors.reference)} />
            <FieldError msg={errors.reference} />
          </div>
          <div>
            <label style={LABEL}>
              Deskripsi <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input value={form.description} onChange={(e) => set({ ...form, description: e.target.value })} placeholder="cth. Biaya listrik kantor Juni 2026" style={invalid(INPUT, !!errors.description)} />
            <FieldError msg={errors.description} />
          </div>
        </div>
      </div>
      <div style={{ ...CARD, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', fontSize: 14, fontWeight: 600, borderBottom: '1px solid #F1F5F9' }}>Baris Jurnal</div>
        <table className="line-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ ...TH, width: '38%' }}>Akun</th>
              <th style={{ ...TH, textAlign: 'right', width: '17%' }}>Debit</th>
              <th style={{ ...TH, textAlign: 'right', width: '17%' }}>Kredit</th>
              <th style={TH}>Memo</th>
              <th style={{ ...TH, width: 40 }} />
            </tr>
          </thead>
          <tbody>
            {form.lines.map((l, i) => (
              <tr key={i} style={{ borderTop: '1px solid #F1F5F9', verticalAlign: 'top' }}>
                <td data-label="Akun" style={{ padding: '8px 12px' }}>
                  <select value={l.accountCode} onChange={(e) => setLine(i, { accountCode: e.target.value })} style={invalid(CELL_INPUT, !!err(i, 'accountCode'))}>
                    <option value="">{accounts.isLoading ? 'Memuat akun…' : 'Pilih akun COA…'}</option>
                    {l.accountCode && !known.has(l.accountCode) && <option value={l.accountCode}>{l.accountCode}</option>}
                    {(accounts.data ?? []).map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.code} · {a.name}
                      </option>
                    ))}
                  </select>
                  <FieldError msg={err(i, 'accountCode')} />
                </td>
                <td data-label="Debit" style={{ padding: '8px 12px' }}>
                  <input value={l.debit} inputMode="decimal" placeholder="0" onChange={(e) => setLine(i, { debit: e.target.value })} style={invalid(NUM_INPUT, !!err(i, 'debit'))} />
                  <FieldError msg={err(i, 'debit')} />
                </td>
                <td data-label="Kredit" style={{ padding: '8px 12px' }}>
                  <input value={l.credit} inputMode="decimal" placeholder="0" onChange={(e) => setLine(i, { credit: e.target.value })} style={invalid(NUM_INPUT, !!err(i, 'credit'))} />
                  <FieldError msg={err(i, 'credit')} />
                </td>
                <td data-label="Memo" style={{ padding: '8px 12px' }}>
                  <input value={l.memo} onChange={(e) => setLine(i, { memo: e.target.value })} style={invalid(CELL_INPUT, !!err(i, 'memo'))} />
                </td>
                <td data-label="" style={{ padding: '8px 12px', textAlign: 'center' }}>
                  <button title="Hapus baris" onClick={() => removeLine(i)} style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: 16, cursor: 'pointer', padding: 6 }}>
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px 20px', borderTop: '1px solid #F1F5F9' }}>
          <div>
            <button onClick={() => set({ ...form, lines: [...form.lines, emptyJournalLine()] })} style={{ ...BTN_SECONDARY, padding: '8px 12px' }}>
              + Tambah Baris
            </button>
            <FieldError msg={errors.lines} />
          </div>
          <div style={{ minWidth: 300, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#64748B' }}>
              <span>Total Debit</span>
              <span style={{ fontFamily: MONO, color: '#1E293B' }}>{formatRupiah(totals.debit)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#64748B' }}>
              <span>Total Kredit</span>
              <span style={{ fontFamily: MONO, color: '#1E293B' }}>{formatRupiah(totals.credit)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0 0', marginTop: 4, borderTop: '1px solid #E2E8F0', fontWeight: 600 }}>
              <span>Selisih</span>
              <span style={{ fontFamily: MONO, color: totals.balanced ? '#16A34A' : diff.isZero() ? '#94A3B8' : '#DC2626' }}>{formatRupiah(totals.diff)}</span>
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          ...CARD,
          padding: '12px 20px',
          fontSize: 13,
          fontWeight: 500,
          background: totals.balanced ? '#F0FDF4' : '#FFFBEB',
          borderColor: totals.balanced ? '#BBF7D0' : '#FDE68A',
          color: totals.balanced ? '#15803D' : '#B45309',
        }}
      >
        {totals.balanced
          ? 'Jurnal balance — debit dan kredit sama. Simpan sebagai draft lalu submit untuk approval.'
          : 'Jurnal belum balance — total debit dan kredit harus sama sebelum disimpan.'}
      </div>
    </>
  );
}

export function JournalNewPage() {
  const { logic } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const accounting = useAccounting();
  const [form, setForm] = useState<JournalForm>(() => newJournalForm(localDateOf(new Date())));
  const save = useSubmit(() => accounting.createJournal(form), {
    feedback,
    values: form,
    onSuccess: (j) => {
      void qc.invalidateQueries({ queryKey: journalKeys.all });
      feedback.toast(j.code + ' disimpan sebagai Draft — submit untuk approval SPV', 'success');
      logic.navigate('jurnal_detail', { jeSelected: j.code });
    },
  });

  return (
    <div>
      <BackLink onClick={() => logic.navigate('jurnal')} />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Buat Jurnal Entry</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>Jurnal manual · nomor dibuat otomatis · diposting setelah disetujui SPV dan Manager</p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button disabled={save.busy} onClick={() => void save.run()} style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }}>
            Simpan Draft
          </button>
        </div>
      </div>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <JournalFields form={form} set={setForm} errors={save.errors} />
    </div>
  );
}

export function JournalDetailPage() {
  const { logic } = useApp();
  const accounting = useAccounting();
  const code = logic.state.jeSelected ?? '';
  const detail = useQuery({ queryKey: journalKeys.detail(code), queryFn: () => accounting.getJournal(code), enabled: !!code });
  const approval = useApprovalCommand({ onDone: useLedgerRefresh() });
  const back = () => logic.navigate('jurnal');

  if (detail.isLoading) return <PageMessage text="Memuat jurnal…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <JournalDetail key={detail.data.code + ':' + detail.data.version} j={detail.data} approval={approval} onBack={back} onReload={() => void detail.refetch()} />;
}

function JournalDetail({ j, approval, onBack, onReload }: { j: Journal; approval: ReturnType<typeof useApprovalCommand>; onBack: () => void; onReload: () => void }) {
  const { logic } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const accounting = useAccounting();
  const actor = useActor();
  const can = useCan();
  const refreshLedger = useLedgerRefresh();
  const approvable = isApprovable(j);
  const history = useApprovalHistory('JV', j.code, approvable);
  const [form, setForm] = useState<JournalForm | null>(null);
  const [reverse, setReverse] = useState<{ date: string; description: string } | null>(null);
  const perms = actor && can('accounting', 'edit') ? journalPermissions(j, actor) : { edit: false, actions: [] as ApprovalAction[], reverse: false };

  const save = useSubmit(() => accounting.updateJournal(j.code, form!, j.version), {
    feedback,
    values: form,
    onSuccess: (n) => {
      qc.setQueryData(journalKeys.detail(j.code), n);
      void qc.invalidateQueries({ queryKey: journalKeys.all });
      feedback.toast('Perubahan ' + j.code + ' disimpan', 'success');
    },
    refetch: onReload,
  });
  const reverseCmd = useSubmit(() => accounting.reverseJournal(j.code, reverse ?? {}), {
    feedback,
    values: reverse,
    onSuccess: (r) => {
      refreshLedger();
      feedback.toast('Jurnal balik ' + r.code + ' diposting untuk ' + j.code, 'success');
      logic.navigate('jurnal_detail', { jeSelected: r.code });
    },
    refetch: onReload,
  });

  const events = history.data ?? [];
  const badge = statusBadge(j);
  const steps = stepRows(approvalSteps('JV', j.approvalStatus));
  const src = sourceCode(j);
  const link = (code: string) => (
    <button onClick={() => logic.navigate('jurnal_detail', { jeSelected: code })} style={{ background: 'none', border: 'none', padding: 0, color: '#3B5BF6', fontFamily: MONO, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
      {code}
    </button>
  );
  const fields: { label: string; value: ReactNode }[] = [
    { label: 'Tanggal', value: formatLocalDate(j.date) },
    { label: 'Cabang', value: BRANCH_NAME[j.branch] ?? j.branch },
    { label: 'Tipe', value: journalTypeLabel({ kind: j.kind, sourceType: typeof j.source === 'object' && j.source ? j.source.type : null }) },
    { label: 'Sumber', value: src ?? (j.kind === 'manual' ? 'Manual' : '—') },
    { label: 'Referensi', value: j.reference || '—' },
    { label: 'Dibuat oleh', value: j.createdBy ?? '—' },
    { label: 'Diposting', value: j.postedAt ? formatInstant(j.postedAt) : 'Belum' },
  ];
  if (j.reversalOf) fields.push({ label: 'Jurnal balik dari', value: link(j.reversalOf) });
  if (j.reversedBy) fields.push({ label: 'Dibalik oleh', value: link(j.reversedBy) });
  const doc = { type: 'JV' as const, code: j.code, status: j.approvalStatus };
  const busy = approval.busy || reverseCmd.busy;
  const banner = save.banner ?? reverseCmd.banner ?? approval.banner;
  const clearBanner = save.banner ? save.clearBanner : reverseCmd.banner ? reverseCmd.clearBanner : approval.clearBanner;

  return (
    <div>
      <BackLink onClick={onBack} />
      <ErrorBanner error={banner} onClose={clearBanner} />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, fontFamily: MONO }}>{j.code}</h1>
            <span style={css(sx.badge(badge, 'md'))}>{badge.label}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>{j.description}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {form ? (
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
                <button style={BTN_SECONDARY} onClick={() => setForm(journalToForm(j))}>
                  Edit
                </button>
              )}
              {perms.reverse && !reverse && (
                <button style={BTN_SECONDARY} disabled={busy} onClick={() => setReverse({ date: localDateOf(new Date()), description: '' })}>
                  Buat Jurnal Balik
                </button>
              )}
              <ApprovalActions
                actions={perms.actions}
                onAction={(a) => approval.open(doc, a)}
                approveLabel={j.approvalStatus === 'waiting_manager' ? 'Setujui & Posting' : 'Setujui'}
                disabled={busy}
              />
            </>
          )}
        </div>
      </div>
      {approvable && <RejectionNotice rejection={j.approvalStatus === 'rejected' ? lastRejection(events) : null} />}
      {approvable && !j.reversalOf && (
        <div className="stepper" style={{ ...CARD, display: 'flex', alignItems: 'center' }}>
          {steps.map((st, i) => (
            <div key={i} style={{ ...css(st.wrapStyle), display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={css(st.circleStyle)}><Glyph ch={st.icon} /></span>
              <span style={css(st.labelStyle)}>{st.label}</span>
              {st.hasConnector && <span className="stepper-line" style={css(st.connectorStyle)} />}
            </div>
          ))}
        </div>
      )}
      {reverse && (
        <div style={{ ...CARD, borderColor: '#FDE68A', background: '#FFFBEB' }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Buat jurnal balik untuk {j.code}</div>
          <div style={{ fontSize: 13, color: '#92400E', marginBottom: 16 }}>
            Semua baris dibalik (debit ↔ kredit) dan langsung diposting. Tanggal harus berada di periode yang masih terbuka.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 180px 1fr auto)', gap: 16, alignItems: 'end' }}>
            <div>
              <label style={LABEL}>Tanggal</label>
              <input type="date" value={reverse.date} onChange={(e) => setReverse({ ...reverse, date: e.target.value })} style={invalid(INPUT, !!reverseCmd.errors.date)} />
              <FieldError msg={reverseCmd.errors.date} />
            </div>
            <div>
              <label style={LABEL}>Deskripsi (opsional)</label>
              <input
                value={reverse.description}
                placeholder={'Jurnal balik ' + j.code + ' — ' + j.description}
                onChange={(e) => setReverse({ ...reverse, description: e.target.value })}
                style={invalid(INPUT, !!reverseCmd.errors.description)}
              />
              <FieldError msg={reverseCmd.errors.description} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button style={BTN_SECONDARY} onClick={() => setReverse(null)}>
                Batal
              </button>
              <button disabled={reverseCmd.busy} style={{ ...BTN_PRIMARY, opacity: reverseCmd.busy ? 0.6 : 1 }} onClick={() => void reverseCmd.run()}>
                Posting Jurnal Balik
              </button>
            </div>
          </div>
        </div>
      )}
      {form ? (
        <JournalFields form={form} set={setForm} errors={save.errors} />
      ) : (
        <>
          <div style={CARD}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px 24px' }}>
              {fields.map((f) => (
                <div key={f.label}>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>{f.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4 }}>{f.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ ...CARD, padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={TH}>Akun</th>
                  <th style={TH}>Memo</th>
                  <th style={{ ...TH, textAlign: 'right' }}>Debit</th>
                  <th style={{ ...TH, textAlign: 'right' }}>Kredit</th>
                </tr>
              </thead>
              <tbody>
                {j.lines.map((l, i) => (
                  <tr key={i} style={css(sx.row(i))}>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ fontFamily: MONO, color: '#64748B', marginRight: 8 }}>{l.accountCode}</span>
                      {l.accountName}
                      {l.branch !== j.branch && <span style={{ marginLeft: 8, fontSize: 11, color: '#94A3B8' }}>({BRANCH_NAME[l.branch] ?? l.branch})</span>}
                    </td>
                    <td style={{ padding: '10px 12px', color: '#64748B' }}>{l.memo || ''}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: MONO }}>{Money.of(l.debit).isZero() ? '' : formatDecimal(l.debit)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: MONO }}>{Money.of(l.credit).isZero() ? '' : formatDecimal(l.credit)}</td>
                  </tr>
                ))}
                <tr style={{ borderTop: '2px solid #E2E8F0', background: '#F8FAFC', fontWeight: 600 }}>
                  <td style={{ padding: '12px 12px' }} colSpan={2}>
                    Total {j.balanced ? <span style={{ color: '#16A34A', fontWeight: 600, fontSize: 12 }}>· balance</span> : <span style={{ color: '#DC2626', fontSize: 12 }}>· tidak balance</span>}
                  </td>
                  <td style={{ padding: '12px 12px', textAlign: 'right', fontFamily: MONO }}>{formatDecimal(j.totalDebit)}</td>
                  <td style={{ padding: '12px 12px', textAlign: 'right', fontFamily: MONO }}>{formatDecimal(j.totalCredit)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
      {approvable && !j.reversalOf && <ApprovalHistory entries={timeline(events, { by: j.createdBy, date: j.date, at: j.createdAt })} loading={history.isLoading} />}
    </div>
  );
}
