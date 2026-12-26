import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import { useDocumentPrint } from '../../../components/overlays/use-document-print';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { SettleApModal } from '../../../components/overlays/SettleApModal';
import { PayableDetail } from '../../../pages/purchasing/PayableDetail';
import { PayableList } from '../../../pages/purchasing/PayableList';
import { PayableNew } from '../../../pages/purchasing/PayableNew';
import {
  allowedActions,
  formatDecimal,
  formatLocalDate,
  formatMoney,
  formatQty,
  formatRate,
  formatRupiah,
  isForeign,
  localDateOf,
  Money,
  PAYMENT_METHODS,
  statusBadge,
  type ApprovalAction,
  type PaymentForm,
} from '../../../shared/domain';
import { userMessage } from '../../../shared/application';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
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
import { useActiveSuppliers, useCashBankAccounts } from '../../master-data';
import {
  AP_FILTERS,
  apDraft,
  apPaymentPreview,
  approvable,
  apPermissions,
  currencyOf,
  overdueAmount,
  payableRefs,
  payableStep,
  type Payable,
} from '../domain/purchasing';

/** "rugi kurs Rp 500.000" / "laba kurs Rp 600.000" / "tanpa selisih kurs". */
function fxDiffText(diff: string | Money): string {
  const d = Money.of(diff);
  if (d.isZero()) return 'tanpa selisih kurs';
  return (d.isPositive() ? 'rugi kurs ' : 'laba kurs ') + formatRupiah(d.isPositive() ? d.toString() : d.neg().toString());
}
import { apPrintDocument } from '../domain/purchasing-print';
import { BRANCH_NAME, PAGE_SIZE, statusPills, usePurchasing } from './common';
import { apKeys, grnKeys } from './keys';

const AP_PILLS = AP_FILTERS.map((key) => ({ key, label: statusBadge({ status: key }).label }));

export function PayableListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const purchasing = usePurchasing();
  const actor = useActor();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.apQuery.trim());
  const status = logic.state.apStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: apKeys.list({ ...filter, page }),
    queryFn: () => purchasing.listPayables({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: apKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([purchasing.countPayables(base), ...AP_FILTERS.map((s) => purchasing.countPayables({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(AP_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });
  const aging = useQuery({ queryKey: apKeys.aging(branch), queryFn: () => purchasing.apAging({ branch }), enabled: can('reports', 'view') });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((ap, i) => {
    const payable = ap.status === 'open' || ap.status === 'partial';
    return {
      code: ap.code,
      date: formatLocalDate(ap.date),
      due: formatLocalDate(ap.dueDate),
      sup: ap.supplier.name,
      grn: ap.grnCodes.join(', ') || '—',
      total: formatMoney(ap.total, currencyOf(ap)),
      paidFmt: formatMoney(ap.paid, currencyOf(ap)),
      sisa: formatMoney(ap.remaining, currencyOf(ap)),
      statusLabel: ap.statusLabel,
      canSettle: payable && can('invoice_ap', 'edit'),
      rowStyle: sx.row(i),
      badgeStyle: sx.badge(statusBadge(ap)),
      dueStyle: 'font-size:13px; white-space:nowrap; color:' + (ap.isOverdue ? '#DC2626' : '#64748B') + '; font-weight:' + (ap.isOverdue ? '600' : '400') + ';',
      onDetail: () => logic.navigate('ap_detail', { apSelected: ap.code }),
      onSettle: () => logic.setState({ settleApFor: ap.code }),
    };
  });
  const stats = [
    { label: 'AP Outstanding', value: aging.data ? formatRupiah(aging.data.totals.total) : '—', note: 'belum terbayar' },
    {
      label: 'Jatuh Tempo',
      value: aging.data ? formatRupiah(overdueAmount(aging.data).toString()) : '—',
      note: (c?.overdue ?? 0) + ' tagihan lewat tempo',
    },
    { label: 'Menunggu Persetujuan', value: formatDecimal((c?.waiting_spv ?? 0) + (c?.waiting_manager ?? 0)), note: 'di SPV / Manager' },
    { label: 'Total Tagihan', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <PayableList
        v={{
          ...v,
          apQuery: logic.state.apQuery,
          apStats: stats,
          apStatusPills: statusPills(AP_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ apStatus: key });
          }),
          apListRows: rows,
          apListEmpty: !list.isLoading && rows.length === 0,
          apCanCreate: actor?.role === 'data_entry' && can('invoice_ap', 'edit'),
          onApQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ apQuery: e.target.value });
          },
          gotoApNew: () => logic.navigate('ap_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

export function PayableNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const suppliers = useActiveSuppliers();
  const supplierCode = logic.state.apSup && suppliers.data?.some((s) => s.code === logic.state.apSup) ? logic.state.apSup : (suppliers.data?.[0]?.code ?? '');
  const supplier = suppliers.data?.find((s) => s.code === supplierCode);
  const billable = useQuery({ queryKey: apKeys.billable(supplierCode), queryFn: () => services.purchasing.billableGrns(supplierCode), enabled: !!supplierCode });
  const [picked, setPicked] = useState<string[]>([]);
  const grns = billable.data ?? [];
  const chosen = picked.filter((c) => grns.some((g) => g.code === c));
  const draft = apDraft(grns, chosen);
  const allPicked = grns.length > 0 && chosen.length === grns.length;

  const save = useSubmit(
    async (submit: boolean) => {
      const ap = await services.purchasing.createPayable(supplierCode, chosen, '', grns);
      void qc.invalidateQueries({ queryKey: apKeys.all });
      void qc.invalidateQueries({ queryKey: grnKeys.all });
      if (!submit) return { ap, submitted: false };
      try {
        await services.approval.act('AP', ap.code, 'submit');
        return { ap, submitted: true };
      } catch (e) {
        logic.navigate('ap_detail', { apSelected: ap.code });
        throw e;
      }
    },
    {
      feedback,
      values: { supplierCode, grnCodes: chosen },
      onSuccess: ({ ap, submitted }) => {
        void qc.invalidateQueries({ queryKey: ['approvals'] });
        feedback.toast(submitted ? `${ap.code} disubmit — menunggu persetujuan SPV` : `Draft ${ap.code} disimpan`, 'success');
        setPicked([]);
        logic.navigate('ap_detail', { apSelected: ap.code });
      },
      refetch: () => void billable.refetch(),
    },
  );

  const confirmSubmit = () =>
    logic.setState({
      modal: {
        icon: '✓',
        tone: 'primary',
        title: 'Terbitkan & Submit Account Payable',
        intro: 'Tagihan supplier dicatat lalu dikirim ke alur approval (SPV → Manager). Hutang dan jurnalnya baru tercatat setelah disetujui Manager.',
        lines: [
          { text: 'Menggabungkan ' + chosen.length + ' GRN (' + chosen.join(', ') + ') ke dalam 1 tagihan' },
          {
            text:
              'Total tagihan ' +
              formatMoney(draft.total, draft.currency) +
              (draft.vatIncluded ? ' (termasuk PPN)' : ' (tanpa PPN)') +
              (isForeign(draft.currency) ? ' — nilai buku ' + formatRupiah(draft.totalIdr.toString()) + ' (kurs GRN)' : ''),
          },
          { text: 'Status: Draft → Menunggu SPV' },
        ],
        confirmLabel: 'Terbitkan AP',
        onConfirm: () => {
          logic.closeModal();
          void save.run(true);
        },
      },
    });

  return (
    <>
      <ErrorBanner error={save.banner ?? billable.error} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <PayableNew
        v={{
          ...v,
          apSupOptions: (suppliers.data ?? []).map((s) => ({ value: s.code, label: s.code + ' · ' + s.name })),
          apSup: supplierCode,
          onApSup: (e: FieldEvent) => {
            setPicked([]);
            logic.setState({ apSup: e.target.value });
          },
          apNewHead: { sup: supplier?.name ?? '—', branch: v.branchLabel },
          apGrnChecks: grns.map((g, i) => {
            const on = chosen.includes(g.code);
            return {
              code: g.code,
              date: formatLocalDate(g.date),
              po: g.poCode,
              qty: formatQty(g.lines.reduce((s, l) => s.add(Money.of(l.qty)), Money.zero()).toString()),
              value: formatMoney(g.value, currencyOf(g)) + (isForeign(g.currency) ? ' @ ' + formatDecimal(g.exchangeRate, 6) : ''),
              checked: on,
              onToggle: () => setPicked((p) => (p.includes(g.code) ? p.filter((x) => x !== g.code) : [...p, g.code])),
              rowStyle: 'border-top:1px solid #F1F5F9; background:' + (on ? '#F5F8FF' : i % 2 ? '#FCFDFE' : '#fff') + ';',
            };
          }),
          apGrnEmpty: !billable.isLoading && grns.length === 0,
          apPickAll: () => setPicked(allPicked ? [] : grns.map((g) => g.code)),
          apPickAllLabel: allPicked ? 'Batal Pilih Semua' : 'Pilih Semua',
          apPickCount: chosen.length + ' GRN',
          apNewLines: draft.lines.map((l) => ({
            name: l.itemName,
            code: l.itemCode,
            src: l.grnCode,
            qty: formatQty(l.qty),
            cost: formatDecimal(l.unitCost, 2, isForeign(draft.currency) ? 2 : 0),
            subtotal: formatDecimal(l.amount.toString(), 2, isForeign(draft.currency) ? 2 : 0),
            rowStyle: 'border-top:1px solid #F1F5F9;',
          })),
          apLinesEmpty: draft.lines.length === 0,
          apNewSubFmt: formatMoney(draft.subtotal, draft.currency),
          apNewPpnFmt: formatMoney(draft.vat, draft.currency),
          apNewPpnLabel: draft.vatIncluded ? 'PPN Masukan 11%' : 'PPN (tidak dikenakan)',
          apNewTotalFmt: formatMoney(draft.total, draft.currency),
          apNewTotalIdrFmt: isForeign(draft.currency) && draft.lines.length > 0 ? formatRupiah(draft.totalIdr.toString()) : '',
          apDraft: () => void save.run(false),
          apSubmit: confirmSubmit,
          gotoApList: () => logic.navigate('ap'),
        }}
      />
    </>
  );
}

const PAY_STEPS = ['Disetujui (Open)', 'Pembayaran', 'Lunas'];

export function PayableDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const purchasing = usePurchasing();
  const code = logic.state.apSelected;
  const detail = useQuery({ queryKey: apKeys.detail(code), queryFn: () => purchasing.getPayable(code), enabled: !!code });
  const back = () => logic.navigate('ap');

  if (detail.isLoading) return <PageMessage text="Memuat Account Payable…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <ApDetail v={v} ap={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function ApDetail({ v, ap, onBack, onReload }: ViewProps & { ap: Payable; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const actor = useActor();
  const can = useCan();
  const approval = useApprovalCommand();
  const history = useApprovalHistory('AP', ap.code);
  const remove = useSubmit(() => services.purchasing.deletePayable(ap.code), {
    feedback,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: apKeys.all });
      void qc.invalidateQueries({ queryKey: grnKeys.all });
      feedback.toast(ap.code + ' dihapus — GRN-nya bisa ditagihkan lagi', 'info');
      onBack();
    },
    refetch: onReload,
  });

  const perms = actor ? apPermissions(ap, actor) : { delete: false, pay: false };
  const acts: ApprovalAction[] = actor ? allowedActions(approvable('AP', ap), actor) : [];
  const doc = { type: 'AP' as const, code: ap.code, status: ap.approvalStatus };
  const events = history.data ?? [];
  const approved = ap.approvalStatus === 'approved';
  // Before final approval the bar shows the approval flow; afterwards the payment progress.
  const steps = approved
    ? stepRows(PAY_STEPS.map((label, i) => ({ label, state: i < payableStep(ap.status) ? 'done' : i === payableStep(ap.status) ? 'current' : 'todo' })))
    : stepRows(approvalSteps('AP', ap.approvalStatus));
  const remaining = Money.of(ap.remaining);
  const refs = payableRefs(ap);
  const currency = currencyOf(ap);
  const foreign = isForeign(currency);
  const money = (x: string) => formatMoney(x, currency);
  const rates = [...new Set(ap.lines.map((l) => l.exchangeRate ?? '1'))];

  const print = useDocumentPrint(async () => apPrintDocument(await services.purchasing.printPayable(ap.code), BRANCH_NAME[ap.branch] ?? ap.branch));
  const apD = {
    code: ap.code,
    statusLabel: ap.statusLabel,
    sup: ap.supplier.name,
    grn: refs.grns.join(', ') || '—',
    date: formatLocalDate(ap.date),
    due: formatLocalDate(ap.dueDate),
    badgeStyle: sx.badge(statusBadge(ap), 'md'),
    canSettle: perms.pay && can('invoice_ap', 'edit'),
    onSettle: () => logic.setState({ settleApFor: ap.code }),
    onPrint: print.onPrint,
    actions: (
      <>
        {perms.delete && (
          <button
            onClick={() =>
              logic.setState({
                modal: {
                  icon: '✕',
                  tone: 'danger',
                  title: 'Hapus ' + ap.code,
                  intro: 'AP ini dihapus dan GRN di dalamnya kembali bisa ditagihkan.',
                  lines: [{ text: 'Tindakan ini tidak dapat dibatalkan' }],
                  confirmLabel: 'Ya, Hapus',
                  onConfirm: () => {
                    logic.closeModal();
                    void remove.run();
                  },
                },
              })
            }
            style={{ background: '#fff', color: '#DC2626', border: '1px solid #FCA5A5', borderRadius: 8, padding: '10px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Hapus
          </button>
        )}
        <ApprovalActions
          actions={acts}
          onAction={(a) => approval.open(doc, a)}
          approveLabel={ap.approvalStatus === 'waiting_spv' ? 'Setujui (SPV)' : 'Setujui (Manager)'}
          disabled={approval.busy}
        />
      </>
    ),
    notice: <RejectionNotice rejection={ap.approvalStatus === 'rejected' ? lastRejection(events) : null} />,
    history: <ApprovalHistory entries={timeline(events, { by: ap.createdBy, date: ap.date, at: ap.createdAt })} loading={history.isLoading} />,
    steps,
    lines: ap.lines.map((l) => ({
      name: l.itemName,
      code: l.itemCode + ' · ' + l.grnCode,
      qty: formatQty(l.qty),
      cost: formatDecimal(l.unitCost, 2, foreign ? 2 : 0),
      subtotal: formatDecimal(l.amount, 2, foreign ? 2 : 0),
      rowStyle: 'border-top:1px solid #F1F5F9;',
    })),
    fields: [
      { label: 'Supplier', value: ap.supplier.name },
      { label: 'Ref. GRN', value: refs.grns.join(', ') || '—' },
      { label: 'Ref. Purchase Order', value: refs.pos.join(', ') || '—' },
      { label: 'Branch', value: BRANCH_NAME[ap.branch] ?? ap.branch },
      { label: 'Tanggal Tagihan', value: formatLocalDate(ap.date) },
      { label: 'Jatuh Tempo', value: formatLocalDate(ap.dueDate) },
      { label: 'Termin', value: ap.term },
      { label: 'No. Faktur Supplier', value: ap.supplierInvoiceNo || '—' },
      { label: 'Jurnal', value: ap.journal ?? '—' },
      { label: 'Mata Uang', value: currency },
      ...(foreign
        ? [
            { label: 'Kurs Nilai Buku (GRN)', value: rates.map((r) => formatRate(r, currency)).join(' · ') },
            { label: 'Nilai Buku Rupiah', value: formatRupiah(ap.totalIdr ?? '0') },
          ]
        : []),
    ],
    payRows: ap.payments.map((p) => ({
      date: formatLocalDate(p.date),
      method: p.method + (p.bankAccount ? ' · ' + p.bankAccount : ''),
      ref: p.reference || '—',
      amount: money(p.amount),
      fx: foreign ? `@ ${formatDecimal(p.exchangeRate, 6)} = ${formatRupiah(p.amountIdr ?? '0')} · ${fxDiffText(p.fxDiff ?? '0')}` : '',
    })),
    hasPay: ap.payments.length > 0,
    subFmt: money(ap.subtotal),
    ppnFmt: money(ap.vat),
    ppnLabel: (ap.vatIncluded ?? true) ? 'PPN Masukan' : 'PPN (tidak dikenakan)',
    totalFmt: money(ap.total),
    paidFmt: money(ap.paid),
    sisaFmt: money(ap.remaining),
    sisaIdrFmt: foreign ? formatRupiah(ap.remainingIdr ?? '0') : '',
    sisaColor: remaining.isPositive() ? (ap.isOverdue ? '#DC2626' : '#D97706') : '#16A34A',
  };

  return (
    <>
      <ErrorBanner error={remove.banner} onClose={remove.clearBanner} />
      <ErrorBanner error={approval.banner} onClose={approval.clearBanner} />
      <PayableDetail v={{ ...v, apD, gotoApList: onBack }} />
      {print.preview}
    </>
  );
}

/** "Bayar / Catat Pembayaran" dialog; opened from the AP list or detail via `settleApFor`. */
export function SettlePayableModal({ v }: ViewProps) {
  const { logic } = useApp();
  const code = logic.state.settleApFor;
  if (!code) return null;
  return <SettleForm key={code} v={v} code={code} />;
}

function SettleForm({ v, code }: ViewProps & { code: string }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const banks = useCashBankAccounts();
  const ap = useQuery({ queryKey: apKeys.detail(code), queryFn: () => services.purchasing.getPayable(code) });
  const [form, setForm] = useState<Omit<PaymentForm, 'amount' | 'bankAccountCode'> & { amount: string | null; bankAccountCode: string }>(() => ({
    amount: null,
    date: localDateOf(new Date()),
    method: 'Transfer Bank',
    reference: '',
    bankAccountCode: '',
  }));
  const [rate, setRate] = useState('');
  const close = () => logic.setState({ settleApFor: null });
  const remaining = ap.data?.remaining ?? '0';
  const currency = ap.data ? currencyOf(ap.data) : 'IDR';
  const foreign = isForeign(currency);
  // Defaults: pay off the remaining amount from the first bank account.
  const amount = form.amount ?? remaining;
  const bankAccountCode = form.bankAccountCode || banks.data?.[0]?.code || '';

  const pay = useSubmit(() => services.purchasing.payPayable(code, { ...form, amount, bankAccountCode }, remaining, foreign ? { currency, rate } : undefined), {
    feedback,
    values: { ...form, amount, exchangeRate: rate },
    onSuccess: (r) => {
      for (const key of [apKeys.all, ['reports'], ['suppliers']]) void qc.invalidateQueries({ queryKey: key });
      const fx = foreign && r.amountIdr ? ` (${formatRupiah(r.amountIdr)}, ${fxDiffText(r.fxDiff ?? '0')})` : '';
      feedback.toast(`Pembayaran ${formatMoney(amount, currency)}${fx} dicatat untuk ${r.code} — jurnal ${r.journal.code}`, 'success');
      close();
    },
    refetch: () => void ap.refetch(),
  });

  if (!ap.data) return null;
  const set = (k: keyof PaymentForm) => (e: FieldEvent) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const error = Object.values(pay.errors)[0] ?? null;
  return (
    <SettleApModal
      v={{
        ...v,
        settleAp: {
          code: ap.data.code,
          sup: ap.data.supplier.name,
          totalFmt: formatMoney(ap.data.total, currency),
          sisaFmt: formatMoney(remaining, currency) + (foreign ? ` (nilai buku ${formatRupiah(ap.data.remainingIdr ?? '0')})` : ''),
          amount: amount as never,
          date: form.date,
          method: form.method,
          ref: form.reference,
          methodOptions: [...PAYMENT_METHODS],
          bankAccount: bankAccountCode,
          bankOptions: (banks.data ?? []).map((a) => ({ value: a.code, label: a.code + ' · ' + a.name })),
          error: error ?? (pay.banner ? userMessage(pay.banner) : null),
          busy: pay.busy,
          onAmount: set('amount'),
          onDate: set('date'),
          onMethod: set('method'),
          onRef: set('reference'),
          onBank: set('bankAccountCode'),
          amountLabel: foreign ? `Jumlah Dibayar (${currency})` : 'Jumlah Dibayar',
          fx: foreign
            ? {
                currency,
                rate,
                onRate: (e: FieldEvent) => setRate(e.target.value),
                preview: (() => {
                  const p = apPaymentPreview(ap.data, amount, rate);
                  if (!p) return ['Isi kurs untuk melihat nilai Rupiah dan selisih kurs.'];
                  return [
                    `Kas/bank keluar ${formatRupiah(p.cashIdr.toString())} · hutang berkurang ${formatRupiah(p.carryingIdr.toString())} (nilai buku)`,
                    `Selisih: ${fxDiffText(p.fxDiff)} → akun Laba/Rugi Selisih Kurs`,
                  ];
                })(),
              }
            : null,
        },
        closeSettleAp: close,
        confirmSettleAp: () => void pay.run(),
      }}
    />
  );
}
