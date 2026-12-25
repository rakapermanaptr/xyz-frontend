import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { InvoicePrint as InvoicePrintView } from '../../../components/overlays/InvoicePrint';
import { SettleArModal } from '../../../components/overlays/SettleArModal';
import { InvoiceDetail } from '../../../pages/sales/InvoiceDetail';
import { InvoiceList } from '../../../pages/sales/InvoiceList';
import { InvoiceNew } from '../../../pages/sales/InvoiceNew';
import { notice } from '../../../pages/sales/qt-styles';
import { userMessage } from '../../../shared/application';
import {
  addDays,
  allowedActions,
  formatDecimal,
  formatLocalDate,
  formatQty,
  formatRupiah,
  localDateOf,
  Money,
  overdueAmount,
  PAYMENT_METHODS,
  statusBadge,
  type ApprovalAction,
  type PaymentForm,
} from '../../../shared/domain';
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
import { useActiveCustomers, useCashBankAccounts } from '../../master-data';
import { approvable, INV_FILTERS, invPaymentSteps, invPermissions, type Invoice, type InvoicePrint as InvoicePrintData } from '../domain/sales';
import { BRANCH_NAME, PAGE_SIZE, statusPills, useSales } from './common';
import { doKeys, invKeys } from './keys';
import { bundlingNote, usePrintBundling } from './print-bundling';

const INV_PILLS = INV_FILTERS.map((key) => ({ key, label: key === 'issued' ? 'Outstanding' : statusBadge({ status: key }).label }));

export function InvoiceListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const actor = useActor();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.arQuery.trim());
  const status = logic.state.arStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: invKeys.list({ ...filter, page }),
    queryFn: () => sales.listInvoices({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: invKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([sales.countInvoices(base), ...INV_FILTERS.map((s) => sales.countInvoices({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(INV_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });
  const aging = useQuery({ queryKey: invKeys.aging(branch), queryFn: () => sales.arAging({ branch }), enabled: can('reports', 'view') });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((inv, i) => ({
    code: inv.code,
    date: formatLocalDate(inv.date),
    due: formatLocalDate(inv.dueDate),
    cust: inv.customer.name,
    total: formatRupiah(inv.total),
    paidFmt: formatRupiah(inv.paid),
    sisa: formatRupiah(inv.remaining),
    statusLabel: inv.statusLabel,
    canSettle: (inv.status === 'issued' || inv.status === 'partial') && can('invoice_ap', 'edit'),
    rowStyle: sx.row(i),
    badgeStyle: sx.badge(statusBadge(inv)),
    dueStyle: 'font-size:13px; white-space:nowrap; color:' + (inv.isOverdue ? '#DC2626' : '#64748B') + '; font-weight:' + (inv.isOverdue ? '600' : '400') + ';',
    onDetail: () => logic.navigate('ar_detail', { arSelected: inv.code }),
    onSettle: () => logic.setState({ settleFor: inv.code }),
    onPrint: () => logic.setState({ invPrint: inv.code }),
  }));
  const stats = [
    { label: 'AR Outstanding', value: aging.data ? formatRupiah(aging.data.totals.total) : '—', note: 'belum tertagih' },
    {
      label: 'Jatuh Tempo',
      value: aging.data ? formatRupiah(overdueAmount(aging.data).toString()) : '—',
      note: (c?.overdue ?? 0) + ' invoice lewat tempo',
    },
    { label: 'Menunggu Persetujuan', value: formatDecimal(c?.waiting_spv ?? 0), note: 'di SPV' },
    { label: 'Total Invoice', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <InvoiceList
        v={{
          ...v,
          arQuery: logic.state.arQuery,
          arStats: stats,
          arStatusPills: statusPills(INV_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ arStatus: key });
          }),
          arListRows: rows,
          arListEmpty: !list.isLoading && rows.length === 0,
          arCanCreate: actor?.role === 'data_entry' && can('invoice_ap', 'edit'),
          onArQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ arQuery: e.target.value });
          },
          gotoArNew: () => logic.navigate('ar_new', { invDo: '' }),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

export function InvoiceNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const branch = useBranchParam();
  const customers = useActiveCustomers();
  const billable = useQuery({ queryKey: invKeys.billable(branch), queryFn: () => services.sales.billableDeliveryOrders({ branch }) });
  const dos = billable.data ?? [];
  const src = dos.find((d) => d.code === logic.state.invDo) ?? dos[0];
  const doCode = src?.code ?? '';
  const [date, setDate] = useState(() => localDateOf(new Date()));
  const termDays = customers.data?.find((c) => c.code === src?.customer.code)?.termDays;

  const save = useSubmit(
    async (submit: boolean) => {
      const inv = await services.sales.createInvoice({ doCode, doDate: src?.date ?? null, date });
      for (const key of [invKeys.all, doKeys.all]) void qc.invalidateQueries({ queryKey: key });
      if (!submit) return { inv, submitted: false };
      try {
        await services.approval.act('INV', inv.code, 'submit');
        return { inv, submitted: true };
      } catch (e) {
        // The invoice exists as a draft: open it (onSuccess) and say why the submit failed.
        feedback.toast(`Draft ${inv.code} disimpan, tetapi submit gagal: ${userMessage(e)}`, 'error');
        return { inv, submitted: false, failed: true };
      }
    },
    {
      feedback,
      values: { doCode, date },
      onSuccess: ({ inv, submitted, failed }) => {
        void qc.invalidateQueries({ queryKey: ['approvals'] });
        if (!failed) feedback.toast(submitted ? `${inv.code} disubmit — menunggu persetujuan SPV` : `Draft ${inv.code} disimpan`, 'success');
        logic.navigate('ar_detail', { arSelected: inv.code });
      },
      refetch: () => void billable.refetch(),
    },
  );

  const confirmSubmit = () =>
    logic.setState({
      modal: {
        icon: '✓',
        tone: 'primary',
        title: 'Terbitkan Invoice',
        intro: 'Invoice dicatat lalu dikirim ke SPV untuk persetujuan. Piutang, penjualan dan PPN Keluaran baru dijurnal setelah disetujui.',
        lines: [
          { text: 'Menagih ' + doCode + ' (' + (src?.customer.name ?? '') + ')' },
          { text: 'Total tagihan ' + formatRupiah(src?.total ?? '0') + ' · termin ' + (src?.customer.term ?? '—') },
          { text: 'Status: Draft → Menunggu SPV' },
        ],
        confirmLabel: 'Terbitkan Invoice',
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
      <InvoiceNew
        v={{
          ...v,
          invDoOptions: dos.map((d) => ({ value: d.code, label: d.code + ' · ' + d.customer.name })),
          invDo: doCode,
          onInvDo: (e: FieldEvent) => logic.setState({ invDo: e.target.value }),
          invNewHead: src
            ? {
                cust: src.customer.name,
                branch: v.branchLabel,
                so: src.soCode,
                term: src.customer.term || '—',
                due: termDays !== undefined ? formatLocalDate(addDays(date, termDays)) : '—',
              }
            : null,
          invDate: date,
          onInvDate: (e: FieldEvent) => setDate(e.target.value),
          invNewLines: (src?.lines ?? []).map((l) => ({
            name: l.itemName,
            code: l.itemCode,
            qty: formatQty(l.qty),
            price: formatDecimal(l.price),
            disc: formatDecimal(l.disc) + '%',
            subtotal: formatDecimal(l.amount),
            rowStyle: 'border-top:1px solid #F1F5F9;',
          })),
          invNewSubFmt: formatRupiah(src?.subtotal ?? '0'),
          invNewPpnFmt: formatRupiah(src?.vat ?? '0'),
          invNewTotalFmt: formatRupiah(src?.total ?? '0'),
          invDraft: () => void save.run(false),
          invSubmit: confirmSubmit,
          gotoArList: () => logic.navigate('ar'),
        }}
      />
      {!billable.isLoading && dos.length === 0 && <PageMessage text="Belum ada Delivery Order terkonfirmasi yang bisa ditagih." />}
    </>
  );
}

export function InvoiceDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.arSelected;
  const detail = useQuery({ queryKey: invKeys.detail(code), queryFn: () => sales.getInvoice(code), enabled: !!code });
  const back = () => logic.navigate('ar');

  if (detail.isLoading) return <PageMessage text="Memuat Invoice…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <InvDetail v={v} inv={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function InvDetail({ v, inv, onBack, onReload }: ViewProps & { inv: Invoice; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const actor = useActor();
  const can = useCan();
  const approval = useApprovalCommand();
  const history = useApprovalHistory('INV', inv.code);
  const cancel = useSubmit(() => services.sales.cancelInvoice(inv.code), {
    feedback,
    onSuccess: (r) => {
      for (const key of [invKeys.all, doKeys.all, ['reports'], ['approvals']]) void qc.invalidateQueries({ queryKey: key });
      feedback.toast(inv.code + ' dibatalkan' + (r.reversalJournal ? ` — jurnal balik ${r.reversalJournal}` : '') + '; DO bisa ditagih lagi', 'info');
    },
    refetch: onReload,
  });

  const perms = actor ? invPermissions(inv, actor) : { pay: false, cancel: false, layout: false };
  const acts: ApprovalAction[] = actor ? allowedActions(approvable('INV', inv), actor) : [];
  const doc = { type: 'INV' as const, code: inv.code, status: inv.approvalStatus };
  const events = history.data ?? [];
  const approved = inv.approvalStatus === 'approved';
  const remaining = Money.of(inv.remaining);

  const arD = {
    code: inv.code,
    statusLabel: inv.statusLabel,
    cust: inv.customer.name,
    do: inv.doCode,
    date: formatLocalDate(inv.date),
    due: formatLocalDate(inv.dueDate),
    cancelled: inv.status === 'cancelled',
    badgeStyle: sx.badge(statusBadge(inv), 'md'),
    canSettle: perms.pay && can('invoice_ap', 'edit'),
    onSettle: () => logic.setState({ settleFor: inv.code }),
    onPrint: () => logic.setState({ invPrint: inv.code }),
    actions: (
      <>
        {perms.cancel && (
          <button
            onClick={() =>
              logic.setState({
                modal: {
                  icon: '✕',
                  tone: 'danger',
                  title: 'Batalkan ' + inv.code,
                  intro: 'Invoice dibatalkan dan DO-nya kembali bisa ditagih.',
                  lines: [{ text: approved ? 'Jurnal piutang & penjualan dibalik' : 'Belum ada jurnal yang tercatat' }, { text: 'Tindakan ini tidak dapat dibatalkan' }],
                  confirmLabel: 'Batalkan Invoice',
                  onConfirm: () => {
                    logic.closeModal();
                    void cancel.run();
                  },
                },
              })
            }
            style={{ background: '#fff', color: '#DC2626', border: '1px solid #FCA5A5', borderRadius: 8, padding: '10px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Batalkan
          </button>
        )}
        <ApprovalActions actions={acts} onAction={(a) => approval.open(doc, a)} approveLabel="Setujui (SPV)" disabled={approval.busy} />
      </>
    ),
    notice: (
      <>
        <RejectionNotice rejection={inv.approvalStatus === 'rejected' ? lastRejection(events) : null} />
        {bundlingNote(inv.lines) && <div style={notice('info')}>{bundlingNote(inv.lines)}</div>}
        {inv.status !== 'cancelled' &&
          inv.lines
            .filter((l) => l.absentPrintParent)
            .map((l) => (
              <div key={l.id} style={notice('warn')}>
                {l.itemName} akan tampil di PDF: di quotation item ini digabung ke {l.absentPrintParent}, yang tidak ada di invoice ini. Atur lewat Cetak Invoice.
              </div>
            ))}
      </>
    ),
    history: <ApprovalHistory entries={timeline(events, { by: inv.createdBy, date: inv.date, at: inv.createdAt })} loading={history.isLoading} />,
    steps: stepRows(approved ? invPaymentSteps(inv.status) : approvalSteps('INV', inv.approvalStatus)),
    lines: inv.lines.map((l) => ({
      name: l.itemName,
      code: l.itemCode,
      qty: formatQty(l.qty),
      price: formatDecimal(l.price),
      disc: formatDecimal(l.disc) + '%',
      subtotal: formatDecimal(l.amount),
      rowStyle: 'border-top:1px solid #F1F5F9;',
    })),
    fields: [
      { label: 'Customer', value: inv.customer.name },
      { label: 'Ref. Delivery Order', value: inv.doCode },
      { label: 'Ref. Sales Order', value: inv.soCode },
      { label: 'Branch', value: BRANCH_NAME[inv.branch] ?? inv.branch },
      { label: 'Tanggal Terbit', value: formatLocalDate(inv.date) },
      { label: 'Jatuh Tempo', value: formatLocalDate(inv.dueDate) },
      { label: 'Termin', value: inv.term },
      { label: 'Jurnal', value: inv.journal ?? '—' },
      { label: 'Nota Kredit', value: inv.creditNotes.map((cn) => cn.code).join(', ') || '—' },
    ],
    payRows: inv.payments.map((p) => ({
      date: formatLocalDate(p.date),
      method: p.method + (p.bankAccount ? ' · ' + p.bankAccount : ''),
      ref: p.reference || '—',
      amount: formatRupiah(p.amount),
    })),
    hasPay: inv.payments.length > 0,
    subFmt: formatRupiah(inv.subtotal),
    ppnFmt: formatRupiah(inv.vat),
    totalFmt: formatRupiah(inv.total),
    paidFmt: formatRupiah(inv.paid),
    sisaFmt: formatRupiah(inv.remaining),
    sisaColor: remaining.isPositive() ? (inv.isOverdue ? '#DC2626' : '#D97706') : '#16A34A',
  };

  return (
    <>
      <ErrorBanner error={cancel.banner ?? approval.banner} onClose={approval.banner ? approval.clearBanner : cancel.clearBanner} />
      <InvoiceDetail v={{ ...v, arD, gotoArList: onBack }} />
    </>
  );
}

/** "Catat Pembayaran" dialog of an invoice; opened from the AR list or detail via `settleFor`. */
export function SettleInvoiceModal({ v }: ViewProps) {
  const { logic } = useApp();
  const code = logic.state.settleFor;
  if (!code) return null;
  return <SettleForm key={code} v={v} code={code} />;
}

function SettleForm({ v, code }: ViewProps & { code: string }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const banks = useCashBankAccounts();
  const inv = useQuery({ queryKey: invKeys.detail(code), queryFn: () => services.sales.getInvoice(code) });
  const [form, setForm] = useState<Omit<PaymentForm, 'amount'> & { amount: string | null }>(() => ({
    amount: null,
    date: localDateOf(new Date()),
    method: 'Transfer Bank',
    reference: '',
    bankAccountCode: '',
  }));
  const close = () => logic.setState({ settleFor: null });
  const remaining = inv.data?.remaining ?? '0';
  // Defaults: settle the remaining amount into the first cash/bank account.
  const amount = form.amount ?? remaining;
  const bankAccountCode = form.bankAccountCode || banks.data?.[0]?.code || '';

  const pay = useSubmit(() => services.sales.payInvoice(code, { ...form, amount, bankAccountCode }, remaining), {
    feedback,
    values: form,
    onSuccess: (r) => {
      for (const key of [invKeys.all, ['reports'], ['customers']]) void qc.invalidateQueries({ queryKey: key });
      feedback.toast(`Pembayaran ${formatRupiah(amount)} dicatat untuk ${r.code}` + (r.status === 'paid' ? ' — lunas' : '') + ` · jurnal ${r.journal.code}`, 'success');
      close();
    },
    refetch: () => void inv.refetch(),
  });

  if (!inv.data) return null;
  const set = (k: keyof PaymentForm) => (e: FieldEvent) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const error = Object.values(pay.errors)[0] ?? null;
  return (
    <SettleArModal
      v={{
        ...v,
        settle: {
          code: inv.data.code,
          cust: inv.data.customer.name,
          totalFmt: formatRupiah(inv.data.total),
          sisaFmt: formatRupiah(remaining),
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
        },
        closeSettle: close,
        confirmSettle: () => void pay.run(),
      }}
    />
  );
}

/** Invoice preview (A4) with the amount in words; opened via `invPrint`. */
export function InvoicePrintOverlay({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.invPrint;
  const doc = useQuery({ queryKey: invKeys.print(code ?? ''), queryFn: () => sales.printInvoice(code!), enabled: !!code });
  if (!code || !doc.data) return null;
  return <InvPrint key={code} v={v} p={doc.data} onSaved={async () => void (await doc.refetch({ throwOnError: true }))} />;
}

function InvPrint({ v, p, onSaved }: ViewProps & { p: InvoicePrintData; onSaved: () => Promise<void> }) {
  const { logic } = useApp();
  const sales = useSales();
  const qc = useQueryClient();
  const actor = useActor();
  const can = useCan();
  const canEdit = !!actor && can('invoice_ap', 'edit') && invPermissions(p, actor).layout;
  const bundling = usePrintBundling(p.lines, canEdit, async (layout) => {
    await sales.setInvoiceLayout(p.code, layout);
    void qc.invalidateQueries({ queryKey: invKeys.all, refetchType: 'active' });
    await onSaved();
  });
  const settled = !Money.of(p.remaining).isPositive();
  const stamp = p.status === 'cancelled' ? '#94A3B8' : settled ? '#16A34A' : '#DC2626';
  return (
    <InvoicePrintView
      v={{
        ...v,
        closeInvPrint: () => logic.setState({ invPrint: null }),
        doPrintNow: () => void bundling.print(),
        openBundling: bundling.openPanel,
        bundlePanel: bundling.panel,
        invPrintDoc: {
          company: p.company,
          code: p.code,
          custName: p.customer.name,
          date: formatLocalDate(p.date),
          due: formatLocalDate(p.dueDate),
          term: p.term,
          so: p.soCode,
          doRef: p.doCode,
          branch: BRANCH_NAME[p.branch] ?? p.branch,
          subFmt: formatRupiah(p.subtotal),
          ppnFmt: formatRupiah(p.vat),
          totalFmt: formatRupiah(p.total),
          paidFmt: formatRupiah(p.paid),
          sisaFmt: formatRupiah(p.remaining),
          statusLabel: p.statusLabel,
          paidFull: settled,
          terbilang: p.terbilang,
          stampStyle:
            'display:inline-block; font-size:13px; font-weight:600; padding:6px 16px; border:2px solid ' +
            stamp + '; color:' + stamp + '; border-radius:6px; transform:rotate(-7deg);',
          stampText: p.status === 'cancelled' ? 'BATAL' : settled ? 'LUNAS' : 'BELUM LUNAS',
          lines: bundling.rows.map((l, i) => ({
            no: i + 1,
            name: l.itemName,
            code: l.itemCode,
            qty: formatQty(l.qty),
            price: l.price === null ? '–' : formatDecimal(l.price),
            disc: l.disc === null ? '–' : formatDecimal(l.disc) + '%',
            subtotal: formatDecimal(l.amount),
          })),
        },
      }}
    />
  );
}
