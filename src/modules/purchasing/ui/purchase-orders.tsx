import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { userMessage } from '../../../shared/application';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import { useDocumentPrint } from '../../../components/overlays/use-document-print';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { PurchaseOrderDetail } from '../../../pages/purchasing/PurchaseOrderDetail';
import { PurchaseOrderList } from '../../../pages/purchasing/PurchaseOrderList';
import { PurchaseOrderNew } from '../../../pages/purchasing/PurchaseOrderNew';
import {
  allowedActions,
  CURRENCIES,
  formatDecimal,
  formatLocalDate,
  formatApproxRupiah,
  formatMoney,
  formatQty,
  formatRate,
  isForeign,
  localDateOf,
  statusBadge,
  type ApprovalAction,
} from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { approvalSteps, lastRejection, stepRows, timeline, logRows, useApprovalCommand, useApprovalHistory } from '../../approval';
import { useActiveItems, useActiveSuppliers } from '../../master-data';
import {
  approvable,
  canReceive,
  currencyOf,
  emptyPoForm,
  lineAmount,
  lineAmountIdr,
  PO_FILTERS,
  poFormTotals,
  poPermissions,
  poToForm,
  withCurrency,
  type PoForm,
  type PoLineForm,
  type PurchaseOrder,
} from '../domain/purchasing';
import { poPrintDocument } from '../domain/purchasing-print';
import { BRANCH_NAME, inp, PAGE_SIZE, statusPills, usePurchasing } from './common';
import { grnKeys, poKeys } from './keys';

const PO_PILLS = PO_FILTERS.map((key) => ({ key, label: statusBadge({ status: key }).label }));

export function PurchaseOrderListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const purchasing = usePurchasing();
  const actor = useActor();
  const can = useCan();
  const branch = useBranchParam();
  const approval = useApprovalCommand();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.poQuery.trim());
  const status = logic.state.poStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: poKeys.list({ ...filter, page }),
    queryFn: () => purchasing.listPurchaseOrders({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: poKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([purchasing.countPurchaseOrders(base), ...PO_FILTERS.map((s) => purchasing.countPurchaseOrders({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(PO_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((po, i) => {
    const doc = { type: 'PO' as const, code: po.code, status: po.approvalStatus };
    const acts = actor ? allowedActions(approvable('PO', { approvalStatus: po.approvalStatus, createdBy: po.pic }), actor) : [];
    const rejected = po.approvalStatus === 'rejected';
    return {
      code: po.code,
      date: formatLocalDate(po.date),
      sup: po.supplier.name,
      branch: BRANCH_NAME[po.branch] ?? po.branch,
      items: formatDecimal(po.itemCount),
      total: formatMoney(po.total, currencyOf(po)),
      totalIdr: isForeign(po.currency) && po.totalIdr ? formatApproxRupiah(po.totalIdr) : '',
      statusLabel: po.statusLabel,
      canGrn: canReceive(po) && can('grn_do', 'edit'),
      canSubmit: acts.includes('submit'),
      canApprove: acts.includes('approve'),
      canResubmit: acts.includes('resubmit'),
      canSeeRej: rejected && !acts.includes('resubmit'),
      rowStyle: sx.row(i),
      badgeStyle: sx.badge(statusBadge(po)),
      onDetail: () => logic.navigate('po_detail', { poSelected: po.code }),
      onGrn: () => logic.navigate('grn_new', { grnNewPo: po.code }),
      onSubmit: () => approval.open(doc, 'submit'),
      onApprove: () => approval.open(doc, 'approve'),
      onReject: () => approval.open(doc, 'reject'),
      onResubmit: () => approval.open(doc, 'resubmit'),
      // The rejection note lives in the history shown on the detail page.
      onSeeRej: () => logic.navigate('po_detail', { poSelected: po.code }),
    };
  });
  const waiting = (c?.waiting_spv ?? 0) + (c?.waiting_manager ?? 0);
  const stats = [
    { label: 'Total PO', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
    { label: 'Draft', value: formatDecimal(c?.draft ?? 0), note: 'belum disubmit' },
    { label: 'Menunggu Persetujuan', value: formatDecimal(waiting), note: 'di SPV / Manager' },
    { label: 'Siap Diterima', value: formatDecimal((c?.approved ?? 0) + (c?.partially_received ?? 0)), note: 'disetujui, bisa dibuatkan GRN' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <ErrorBanner error={approval.banner} onClose={approval.clearBanner} />
      <PurchaseOrderList
        v={{
          ...v,
          poQuery: logic.state.poQuery,
          poStats: stats,
          poStatusPills: statusPills(PO_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ poStatus: key });
          }),
          poListRows: rows,
          poListEmpty: !list.isLoading && rows.length === 0,
          poCanCreate: actor?.role === 'data_entry' && can('purchase_order', 'edit'),
          onPoQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ poQuery: e.target.value });
          },
          gotoPoNew: () => logic.navigate('po_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

// ---------- form (create / edit) ----------

function emptyLine(): PoLineForm {
  return { itemCode: '', qty: '1', unitCost: '' };
}

/** Line editing shared by "Buat PO" and editing a draft/rejected PO. */
function usePoLines(setForm: (f: (prev: PoForm) => PoForm) => void, currency: string) {
  const items = useActiveItems();
  const costOf = (code: string) => items.data?.find((i) => i.code === code)?.avgCost ?? '';
  const foreign = isForeign(currency);
  const setLine = (idx: number, patch: Partial<PoLineForm>) =>
    setForm((f) => ({ ...f, lines: f.lines.map((l, i) => (i === idx ? { ...l, ...patch } : l)) }));
  return {
    items,
    setLine,
    // FR-4.1: the purchase price defaults to the item's moving-average cost — a rupiah figure, so a
    // foreign-currency PO leaves the price for the user to fill in.
    pickItem: (idx: number, code: string) => setLine(idx, foreign ? { itemCode: code } : { itemCode: code, unitCost: costOf(code) }),
    addLine: () => setForm((f) => ({ ...f, lines: [...f.lines, emptyLine()] })),
    removeLine: (idx: number) => setForm((f) => ({ ...f, lines: f.lines.filter((_, i) => i !== idx) })),
  };
}

export function PurchaseOrderNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const suppliers = useActiveSuppliers();
  const [form, setForm] = useState<PoForm>(() => emptyPoForm(localDateOf(new Date())));
  const lines = usePoLines(setForm, form.currency);
  const supplierCode = form.supplierCode || suppliers.data?.[0]?.code || '';
  const withSupplier = { ...form, supplierCode };

  const save = useSubmit(
    async (submit: boolean) => {
      const po = await services.purchasing.createPurchaseOrder(withSupplier);
      void qc.invalidateQueries({ queryKey: poKeys.all });
      if (!submit) return { po, submitted: false };
      try {
        await services.approval.act('PO', po.code, 'submit');
        return { po, submitted: true };
      } catch (e) {
        // The PO exists as a draft: open it (onSuccess) and say why the submit failed, since this
        // form's banner unmounts with the navigation. The user can submit again from the detail.
        feedback.toast(`Draft ${po.code} disimpan, tetapi submit gagal: ${userMessage(e)}`, 'error');
        return { po, submitted: false, failed: true };
      }
    },
    {
      feedback,
      values: withSupplier,
      onSuccess: ({ po, submitted, failed }) => {
        void qc.invalidateQueries({ queryKey: ['approvals'] });
        if (!failed) feedback.toast(submitted ? `${po.code} disubmit — menunggu persetujuan SPV` : `Draft ${po.code} disimpan`, 'success');
        logic.navigate('po_detail', { poSelected: po.code });
      },
    },
  );

  const totals = poFormTotals(form);
  const foreign = isForeign(form.currency);
  const confirmSubmit = () => {
    const name = suppliers.data?.find((s) => s.code === supplierCode)?.name ?? supplierCode;
    logic.setState({
      modal: {
        icon: '↑',
        tone: 'primary',
        title: 'Submit untuk Persetujuan',
        intro: 'PO baru akan disimpan lalu disubmit ke alur approval bertingkat (SPV → Manager). Setelah disubmit, dokumen tidak dapat diedit hingga disetujui atau ditolak.',
        lines: [
          { text: form.lines.length + ' baris item ke ' + name },
          { text: 'Total nilai PO ' + formatMoney(totals.total, form.currency) + (foreign ? ' (' + formatApproxRupiah(totals.totalIdr) + ' @ ' + formatRate(form.exchangeRate, form.currency) + ')' : '') },
          { text: 'Status: Draft → Menunggu SPV' },
        ],
        confirmLabel: 'Submit untuk Approval',
        onConfirm: () => {
          logic.closeModal();
          void save.run(true);
        },
      },
    });
  };

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <PurchaseOrderNew
        v={{
          ...v,
          supplierOptions: (suppliers.data ?? []).map((s) => ({ value: s.code, label: s.code + ' · ' + s.name })),
          itemOptions: (lines.items.data ?? []).map((i) => ({ value: i.code, label: i.code + ' · ' + i.name })),
          poSupplier: supplierCode,
          onPoSupplier: (e: FieldEvent) => setForm((f) => ({ ...f, supplierCode: e.target.value })),
          poDate: form.date,
          onPoDate: (e: FieldEvent) => setForm((f) => ({ ...f, date: e.target.value })),
          poNote: form.note,
          onPoNote: (e: FieldEvent) => setForm((f) => ({ ...f, note: e.target.value })),
          currencyOptions: CURRENCIES.map((c) => ({ value: c.code, label: c.label })),
          poCurrency: form.currency,
          onPoCurrency: (e: FieldEvent) => setForm((f) => withCurrency(f, e.target.value)),
          poForeign: foreign,
          poRate: form.exchangeRate,
          onPoRate: (e: FieldEvent) => setForm((f) => ({ ...f, exchangeRate: e.target.value })),
          poRateStyle: inp(!!save.errors.exchangeRate),
          poRateHint: save.errors.exchangeRate ?? 'Kurs saat PO dibuat (estimasi). Kurs tanggal terima diisi di GRN.',
          poVatIncluded: form.vatIncluded,
          onPoVatIncluded: (e: FieldEvent) => setForm((f) => ({ ...f, vatIncluded: (e.target as HTMLInputElement).checked })),
          poVatHint: foreign ? 'Impor: PPN dibayar lewat PIB, biasanya tidak ditagih supplier' : 'Supplier PKP menagih PPN 11%',
          poRows: form.lines.map((l, i) => ({
            idx: i,
            itemCode: l.itemCode,
            qty: l.qty as never,
            price: l.unitCost as never,
            subtotal: formatDecimal(lineAmount(l).toString(), 2, foreign ? 2 : 0),
            subtotalIdr: foreign ? formatApproxRupiah(lineAmountIdr(l, form)) : '',
            rowStyle: 'border-top:1px solid #F1F5F9;',
            qtyStyle: inp(!!save.errors[`lines[${i}].qty`]),
            priceStyle: inp(!!save.errors[`lines[${i}].unitCost`]),
            onItem: (e: FieldEvent) => lines.pickItem(i, e.target.value),
            onQty: (e: FieldEvent) => lines.setLine(i, { qty: e.target.value }),
            onPrice: (e: FieldEvent) => lines.setLine(i, { unitCost: e.target.value }),
            onRemove: () => lines.removeLine(i),
          })),
          addPoLine: lines.addLine,
          poQtyTotal: formatQty(totals.qty),
          poSubFmt: formatMoney(totals.subtotal, form.currency),
          poVatFmt: formatMoney(totals.vat, form.currency),
          poTotalFmt: formatMoney(totals.total, form.currency),
          poTotalIdrFmt: foreign ? formatApproxRupiah(totals.totalIdr) : '',
          poDraft: () => void save.run(false),
          poSubmit: confirmSubmit,
          gotoPoList: () => logic.navigate('po'),
        }}
      />
    </>
  );
}

// ---------- detail ----------

export function PurchaseOrderDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const purchasing = usePurchasing();
  const code = logic.state.poSelected;
  const detail = useQuery({ queryKey: poKeys.detail(code), queryFn: () => purchasing.getPurchaseOrder(code), enabled: !!code });
  const back = () => logic.navigate('po');

  if (detail.isLoading) return <PageMessage text="Memuat Purchase Order…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: after a save or a reload the edit state starts from the newest data.
  return <PoDetail key={detail.data.version} v={v} po={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function PoDetail({ v, po, onBack, onReload }: ViewProps & { po: PurchaseOrder; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const actor = useActor();
  const can = useCan();
  const approval = useApprovalCommand();
  const history = useApprovalHistory('PO', po.code);
  const [form, setForm] = useState<PoForm | null>(null);
  const editing = form !== null;
  const currency = currencyOf(po);
  const foreign = isForeign(currency);
  const lineEdit = usePoLines((f) => setForm((prev) => f(prev ?? poToForm(po))), currency);

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: poKeys.all });
    void qc.invalidateQueries({ queryKey: ['approvals'] });
  };
  const save = useSubmit(() => services.purchasing.updatePurchaseOrder(po.code, form!, po.version), {
    feedback,
    values: form,
    onSuccess: (updated) => {
      qc.setQueryData(poKeys.detail(po.code), updated);
      refresh();
      setForm(null);
      feedback.toast('Perubahan ' + po.code + ' disimpan', 'success');
    },
    refetch: onReload,
  });
  const remove = useSubmit(() => services.purchasing.deletePurchaseOrder(po.code), {
    feedback,
    onSuccess: () => {
      refresh();
      feedback.toast(po.code + ' dihapus', 'info');
      onBack();
    },
    refetch: onReload,
  });
  const close = useSubmit(() => services.purchasing.closePurchaseOrder(po.code), {
    feedback,
    onSuccess: () => {
      refresh();
      void qc.invalidateQueries({ queryKey: grnKeys.all });
      feedback.toast(po.code + ' ditutup — tidak menerima barang lagi', 'success');
    },
    refetch: onReload,
  });

  const perms = actor ? poPermissions(po, actor) : { edit: false, delete: false, close: false, receive: false };
  const acts: ApprovalAction[] = actor && !editing ? allowedActions(approvable('PO', po), actor) : [];
  const doc = { type: 'PO' as const, code: po.code, status: po.approvalStatus };
  const events = history.data ?? [];
  const rejection = po.approvalStatus === 'rejected' ? lastRejection(events) : null;
  const print = useDocumentPrint(async () => poPrintDocument(await services.purchasing.printPurchaseOrder(po.code), BRANCH_NAME[po.branch] ?? po.branch));
  const totals = editing ? poFormTotals(form) : null;
  const money = (v: string) => formatMoney(v, currency);
  const confirm = (spec: { title: string; intro: string; lines: string[]; label: string; danger?: boolean; run: () => void }) =>
    logic.setState({
      modal: {
        icon: spec.danger ? '✕' : '■',
        tone: spec.danger ? 'danger' : 'primary',
        title: spec.title,
        intro: spec.intro,
        lines: spec.lines.map((text) => ({ text })),
        confirmLabel: spec.label,
        onConfirm: () => {
          logic.closeModal();
          spec.run();
        },
      },
    });

  const poD = {
    code: po.code,
    statusLabel: po.statusLabel,
    sup: po.supplier.name,
    date: formatLocalDate(po.date),
    rejected: !!rejection,
    rejNote: rejection?.note ?? '',
    rejBy: rejection?.by ?? '',
    note: po.note,
    hasNote: !!po.note && !editing,
    badgeStyle: sx.badge(statusBadge(po), 'md'),
    canGrn: perms.receive && can('grn_do', 'edit'),
    // An unapproved PO must not reach the supplier.
    canPrint: po.approvalStatus === 'approved',
    canSubmit: acts.includes('submit'),
    canApprove: acts.includes('approve'),
    canResubmit: acts.includes('resubmit'),
    approveLabel: po.approvalStatus === 'waiting_spv' ? 'Setujui (SPV)' : 'Setujui (Manager)',
    editing,
    canEdit: perms.edit && !editing,
    canDelete: perms.delete && !editing,
    canClose: perms.close,
    noteDraft: form?.note ?? '',
    onNote: (e: FieldEvent) => setForm((f) => ({ ...(f ?? poToForm(po)), note: e.target.value })),
    onEdit: () => setForm(poToForm(po)),
    onSaveEdit: () => void save.run(),
    onCancelEdit: () => setForm(null),
    onGrn: () => logic.navigate('grn_new', { grnNewPo: po.code }),
    onPrint: print.onPrint,
    onSubmit: () => approval.open(doc, 'submit'),
    onApprove: () => approval.open(doc, 'approve'),
    onReject: () => approval.open(doc, 'reject'),
    onResubmit: () => approval.open(doc, 'resubmit'),
    onDelete: () =>
      confirm({
        title: 'Hapus ' + po.code,
        intro: 'Draft PO ini akan dihapus permanen.',
        lines: ['Tindakan ini tidak dapat dibatalkan'],
        label: 'Ya, Hapus',
        danger: true,
        run: () => void remove.run(),
      }),
    onClose: () =>
      confirm({
        title: 'Tutup ' + po.code,
        intro: 'PO ditutup dan sisa barang yang belum diterima tidak akan diterima lagi.',
        lines: ['Status berubah menjadi Ditutup', 'GRN baru tidak bisa dibuat dari PO ini'],
        label: 'Tutup PO',
        run: () => void close.run(),
      }),
    steps: stepRows(approvalSteps('PO', po.approvalStatus)),
    // Editing changes qty/price of the existing lines; items stay as ordered.
    lines: po.lines.map((pl, i) => {
      const el = form?.lines[i];
      return {
        name: pl.itemName,
        code: pl.itemCode,
        qty: formatQty(pl.qty),
        price: formatDecimal(pl.unitCost, 2, foreign ? 2 : 0),
        uom: pl.uom,
        subtotal: formatDecimal(el ? lineAmount(el).toString() : pl.amount, 2, foreign ? 2 : 0),
        rowStyle: 'border-top:1px solid #F1F5F9;',
        editing,
        viewing: !editing,
        qtyVal: (el?.qty ?? pl.qty) as never,
        priceVal: (el?.unitCost ?? pl.unitCost) as never,
        inpStyle: inp(!!save.errors[`lines[${i}].qty`] || !!save.errors[`lines[${i}].unitCost`]),
        onQty: (e: FieldEvent) => lineEdit.setLine(i, { qty: e.target.value }),
        onPrice: (e: FieldEvent) => lineEdit.setLine(i, { unitCost: e.target.value }),
      };
    }),
    fields: [
      { label: 'Supplier', value: po.supplier.name },
      { label: 'Dibuat oleh', value: po.createdBy ?? '—' },
      { label: 'Branch', value: BRANCH_NAME[po.branch] ?? po.branch },
      { label: 'Termin', value: po.term },
      { label: 'Tanggal PO', value: formatLocalDate(po.date) },
      { label: 'Jatuh Tempo', value: formatLocalDate(po.dueDate) },
      { label: 'Mata Uang', value: currency },
      ...(foreign ? [{ label: 'Kurs PO (estimasi)', value: formatRate(po.exchangeRate, currency) }] : []),
      { label: 'PPN', value: (po.vatIncluded ?? true) ? 'Kena PPN 11%' : 'Tidak dikenakan' },
    ],
    priceHeader: foreign ? `Harga Satuan (${currency})` : 'Harga Satuan',
    foreign,
    currency,
    rateDraft: form?.exchangeRate ?? '',
    onRate: (e: FieldEvent) => setForm((f) => ({ ...(f ?? poToForm(po)), exchangeRate: e.target.value })),
    rateStyle: inp(!!save.errors.exchangeRate) + 'width:140px;',
    vatDraft: form?.vatIncluded ?? po.vatIncluded ?? true,
    onVat: (e: FieldEvent) => setForm((f) => ({ ...(f ?? poToForm(po)), vatIncluded: (e.target as HTMLInputElement).checked })),
    ppnLabel: (form?.vatIncluded ?? po.vatIncluded ?? true) ? 'PPN 11%' : 'PPN (tidak dikenakan)',
    subFmt: money(totals ? totals.subtotal.toString() : po.subtotal),
    ppnFmt: money(totals ? totals.vat.toString() : po.vat),
    totalFmt: money(totals ? totals.total.toString() : po.total),
    totalIdrFmt: !foreign ? '' : formatApproxRupiah(totals ? totals.totalIdr : (po.totalIdr ?? '0')),
    log: logRows(timeline(events, { by: po.createdBy, date: po.date, at: po.createdAt })),
  };

  return (
    <>
      <ErrorBanner error={save.banner ?? remove.banner ?? close.banner ?? approval.banner} onClose={approval.banner ? approval.clearBanner : undefined} />
      <FieldSummary errors={save.errors} />
      <PurchaseOrderDetail v={{ ...v, poD, gotoPoList: onBack }} />
      {print.preview}
    </>
  );
}
