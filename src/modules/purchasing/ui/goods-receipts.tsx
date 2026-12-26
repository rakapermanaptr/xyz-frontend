import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useBranchParam, useCan } from '../../../app/session';
import { useDocumentPrint } from '../../../components/overlays/use-document-print';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { GoodsReceiptDetail } from '../../../pages/purchasing/GoodsReceiptDetail';
import { GoodsReceiptList } from '../../../pages/purchasing/GoodsReceiptList';
import { GoodsReceiptNew } from '../../../pages/purchasing/GoodsReceiptNew';
import { formatDecimal, formatLocalDate, formatMoney, formatQty, formatRate, formatRupiah, isForeign, localDateOf, Money } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { currencyOf, GRN_FILTERS, grnLinesFor, grnReceiptValue, receiptVariance, sumQty, type GoodsReceipt, type GrnLineForm } from '../domain/purchasing';
import { grnPrintDocument } from '../domain/purchasing-print';
import { BRANCH_NAME, grnBadge, inp, PAGE_SIZE, statusPills, usePurchasing, varianceCells } from './common';
import { apKeys, grnKeys, poKeys } from './keys';

const GRN_PILLS = GRN_FILTERS.map((key) => ({ key, label: key === 'draft' ? 'Menunggu Konfirmasi' : 'Dikonfirmasi' }));

export function GoodsReceiptListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const purchasing = usePurchasing();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.grnQuery.trim());
  const status = logic.state.grnStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: grnKeys.list({ ...filter, page }),
    queryFn: () => purchasing.listGoodsReceipts({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: grnKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, draft, confirmed] = await Promise.all([
        purchasing.countGoodsReceipts(base),
        purchasing.countGoodsReceipts({ ...base, status: 'draft' }),
        purchasing.countGoodsReceipts({ ...base, status: 'confirmed' }),
      ]);
      return { all, draft, confirmed } as Record<string, number>;
    },
  });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((g, i) => ({
    code: g.code,
    date: formatLocalDate(g.date),
    po: g.poCode,
    sup: g.supplier.name,
    branch: BRANCH_NAME[g.branch] ?? g.branch,
    items: formatDecimal(g.itemCount),
    statusLabel: g.statusLabel,
    rowStyle: sx.row(i),
    badgeStyle: sx.badge(grnBadge(g.status)),
    onDetail: () => logic.navigate('grn_detail', { grnSelected: g.code }),
  }));
  const pageQty = sumQty((list.data?.data ?? []).map((g) => g.totalQty));
  const stats = [
    { label: 'Total GRN', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
    { label: 'Menunggu Konfirmasi', value: formatDecimal(c?.draft ?? 0), note: 'belum update stok' },
    { label: 'Dikonfirmasi', value: formatDecimal(c?.confirmed ?? 0), note: 'stok & jurnal terbarui' },
    { label: 'Qty Diterima', value: formatQty(pageQty), note: 'GRN di halaman ini' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <GoodsReceiptList
        v={{
          ...v,
          grnQuery: logic.state.grnQuery,
          grnStats: stats,
          grnStatusPills: statusPills(GRN_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ grnStatus: key });
          }),
          grnListRows: rows,
          grnListEmpty: !list.isLoading && rows.length === 0,
          grnCanCreate: can('grn_do', 'edit'),
          onGrnQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ grnQuery: e.target.value });
          },
          gotoGrnNew: () => logic.navigate('grn_new', { grnNewPo: '' }),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

/** Approved and partially received POs of the visible branch(es): the ones goods can arrive for. */
function useReceivablePos() {
  const purchasing = usePurchasing();
  const branch = useBranchParam();
  return useQuery({
    queryKey: [...poKeys.receivable, branch],
    queryFn: async () => {
      const [approved, partial] = await Promise.all([
        purchasing.listPurchaseOrders({ status: 'approved', branch, pageSize: 200 }),
        purchasing.listPurchaseOrders({ status: 'partially_received', branch, pageSize: 200 }),
      ]);
      return [...approved.data, ...partial.data].sort((a, b) => b.code.localeCompare(a.code));
    },
  });
}

export function GoodsReceiptNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const pos = useReceivablePos();
  const options = pos.data ?? [];
  const poCode = options.some((p) => p.code === logic.state.grnNewPo) ? logic.state.grnNewPo : (options[0]?.code ?? '');
  const po = useQuery({ queryKey: poKeys.detail(poCode), queryFn: () => services.purchasing.getPurchaseOrder(poCode), enabled: !!poCode });

  // Received quantities typed by the user, per PO (switching PO starts from that PO's remaining qty).
  const [edits, setEdits] = useState<Record<string, Record<number, string>>>({});
  const [date, setDate] = useState(() => localDateOf(new Date()));
  const [note, setNote] = useState('');
  // Receipt-date rate per PO, starting from the PO's own rate.
  const [rates, setRates] = useState<Record<string, string>>({});
  const lines: GrnLineForm[] = po.data
    ? grnLinesFor(po.data).map((l, i) => ({ ...l, qtyReceived: edits[poCode]?.[i] ?? l.qtyReceived }))
    : [];
  const currency = po.data ? currencyOf(po.data) : 'IDR';
  const foreign = isForeign(currency);
  const rate = rates[poCode] ?? po.data?.exchangeRate ?? '';
  const fx = foreign ? { currency, rate } : undefined;
  // Value of what is being received, in the PO currency and in rupiah at the typed rate.
  const { value: receivedValue, valueIdr: receivedIdr } = po.data ? grnReceiptValue(po.data, lines, rate) : { value: Money.zero(), valueIdr: Money.zero() };

  const save = useSubmit(
    () => services.purchasing.createGoodsReceipt({ poCode, poDate: po.data?.date ?? null, date, note, lines, fx }),
    {
      feedback,
      values: { poCode, date, note, lines, rate },
      onSuccess: (grn) => {
        void qc.invalidateQueries({ queryKey: grnKeys.all });
        void qc.invalidateQueries({ queryKey: poKeys.all });
        feedback.toast(grn.code + ' dibuat — menunggu konfirmasi gudang', 'success');
        setEdits({});
        logic.navigate('grn_detail', { grnSelected: grn.code });
      },
      refetch: () => void po.refetch(),
    },
  );

  const confirmSave = () =>
    logic.setState({
      modal: {
        icon: '⤓',
        tone: 'primary',
        title: 'Simpan GRN — ' + poCode,
        intro: 'GRN baru akan dibuat atas penerimaan barang PO ini. Tindakan ini:',
        lines: [
          { text: 'Membuat dokumen GRN berstatus Menunggu Konfirmasi' },
          ...(foreign ? [{ text: `Nilai persediaan memakai kurs ${formatRate(rate, currency)}: ${formatMoney(receivedValue, currency)} = ${formatRupiah(receivedIdr.toString())}` }] : []),
          { text: 'Belum mengubah stok — stok naik setelah GRN dikonfirmasi' },
          { text: 'Menjadi dasar penerbitan Account Payable ke supplier' },
        ],
        confirmLabel: 'Ya, Simpan GRN',
        onConfirm: () => {
          logic.closeModal();
          void save.run();
        },
      },
    });

  return (
    <>
      <ErrorBanner error={save.banner ?? pos.error ?? po.error} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <GoodsReceiptNew
        v={{
          ...v,
          grnPoOptions: options.map((p) => ({ value: p.code, label: p.code + ' · ' + p.supplier.name })),
          grnNewPo: poCode,
          onGrnNewPo: (e: FieldEvent) => logic.setState({ grnNewPo: e.target.value }),
          grnNewHead: {
            sup: po.data?.supplier.name ?? '—',
            gudang: po.data ? 'Gudang ' + (BRANCH_NAME[po.data.branch] ?? po.data.branch) : '—',
          },
          grnNewRows: lines.map((l, i) => ({
            name: l.itemName,
            code: l.itemCode,
            qtyPo: formatQty(l.qtyRemaining) + (l.qtyRemaining !== l.qtyOrdered ? ' / ' + formatQty(l.qtyOrdered) : ''),
            rec: l.qtyReceived as never,
            ...varianceCells(receiptVariance(l.qtyRemaining, l.qtyReceived).kind, receiptVariance(l.qtyRemaining, l.qtyReceived).diff, formatQty),
            recStyle: inp(!!save.errors[`lines[${i}].qtyReceived`]),
            onRec: (e: FieldEvent) => setEdits((prev) => ({ ...prev, [poCode]: { ...prev[poCode], [i]: e.target.value } })),
          })),
          grnNewEmpty: lines.length === 0,
          grnNewTotPo: formatQty(sumQty(lines.map((l) => l.qtyRemaining))),
          grnNewTotRec: formatQty(sumQty(lines.map((l) => l.qtyReceived))),
          grnNewCode: 'otomatis',
          grnNewDate: date,
          onGrnNewDate: (e: FieldEvent) => setDate(e.target.value),
          grnNewNote: note,
          onGrnNewNote: (e: FieldEvent) => setNote(e.target.value),
          grnFx: foreign
            ? {
                currency,
                rate,
                onRate: (e: FieldEvent) => setRates((prev) => ({ ...prev, [poCode]: e.target.value })),
                rateStyle: inp(!!save.errors.exchangeRate) + 'width:160px;',
                hint: save.errors.exchangeRate ?? `Kurs PO: ${formatRate(po.data?.exchangeRate, currency)}. Persediaan & GR/IR dinilai dengan kurs ini; AP mengikutinya.`,
                valueFmt: `${formatMoney(receivedValue, currency)} = ${formatRupiah(receivedIdr.toString())}`,
              }
            : null,
          saveGrnNew: confirmSave,
          gotoGrnList: () => logic.navigate('grn'),
        }}
      />
    </>
  );
}

export function GoodsReceiptDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const purchasing = usePurchasing();
  const code = logic.state.grnSelected;
  const detail = useQuery({ queryKey: grnKeys.detail(code), queryFn: () => purchasing.getGoodsReceipt(code), enabled: !!code });
  const back = () => logic.navigate('grn');

  if (detail.isLoading) return <PageMessage text="Memuat GRN…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <GrnDetail v={v} grn={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function GrnDetail({ v, grn, onBack, onReload }: ViewProps & { grn: GoodsReceipt; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const can = useCan();
  const confirm = useSubmit(() => services.purchasing.confirmGoodsReceipt(grn.code), {
    feedback,
    onSuccess: (r) => {
      // Stock, item cost, the PO's receipt status and billable GRNs all changed on the server.
      for (const key of [grnKeys.all, poKeys.all, apKeys.all, ['items'], ['approvals']]) void qc.invalidateQueries({ queryKey: key });
      feedback.toast(`${r.code} dikonfirmasi — stok bertambah, jurnal ${r.journal.code}`, 'success');
    },
    refetch: onReload,
  });

  const print = useDocumentPrint(async () => grnPrintDocument(await services.purchasing.printGoodsReceipt(grn.code), BRANCH_NAME[grn.branch] ?? grn.branch));
  const canConfirm = grn.status === 'draft' && can('grn_do', 'edit');
  const grnD = {
    code: grn.code,
    po: grn.poCode,
    sup: grn.supplier.name,
    date: formatLocalDate(grn.date),
    by: grn.confirmedBy ?? grn.createdBy ?? '—',
    branch: grn.warehouse || (BRANCH_NAME[grn.branch] ?? grn.branch),
    statusLabel: grn.statusLabel,
    // `editable` drives the confirm bar; received quantities are fixed once the GRN is saved.
    editable: canConfirm,
    confirmed: grn.status === 'confirmed',
    badgeStyle: sx.badge(grnBadge(grn.status), 'md'),
    rows: grn.lines.map((l, i) => {
      const variance = receiptVariance(l.qtyPo, l.qtyReceived);
      return {
        idx: i,
        name: l.itemName,
        code: l.itemCode,
        qtyPo: formatQty(l.qtyPo),
        rec: formatQty(l.qtyReceived) as never,
        editable: false,
        confirmedRow: true,
        ...varianceCells(variance.kind, variance.diff, formatQty),
        recStyle: inp(false),
        onRec: () => {},
      };
    }),
    totPo: formatQty(sumQty(grn.lines.map((l) => l.qtyPo))),
    totRec: formatQty(sumQty(grn.lines.map((l) => l.qtyReceived))),
    valueFmt: isForeign(grn.currency)
      ? `${formatMoney(grn.value, currencyOf(grn))} = ${formatRupiah(grn.valueIdr ?? '0')}`
      : formatRupiah(grn.valueIdr ?? grn.value),
    rateFmt: isForeign(grn.currency) ? formatRate(grn.exchangeRate, currencyOf(grn)) + (grn.poExchangeRate && grn.poExchangeRate !== grn.exchangeRate ? ` (PO: ${formatDecimal(grn.poExchangeRate, 6)})` : '') : '',
    onConfirm: () =>
      logic.setState({
        modal: {
          icon: '✓',
          tone: 'primary',
          title: 'Konfirmasi ' + grn.code,
          intro: 'Tindakan ini tidak dapat dibatalkan dan akan:',
          lines: [
            { text: 'Menambah stok ' + grn.lines.length + ' item dan memperbarui HPP rata-rata' },
            { text: 'Membuat jurnal Persediaan / Barang Diterima Belum Ditagih (GR/IR) sebesar ' + formatRupiah(grn.valueIdr ?? grn.value) },
            { text: 'Membuka pembuatan Account Payable (AP)' },
          ],
          confirmLabel: 'Ya, Konfirmasi GRN',
          onConfirm: () => {
            logic.closeModal();
            void confirm.run();
          },
        },
      }),
    onPrint: print.onPrint,
  };

  return (
    <>
      <ErrorBanner error={confirm.banner} onClose={confirm.clearBanner} />
      <GoodsReceiptDetail v={{ ...v, grnD, gotoGrnList: onBack }} />
      {print.preview}
    </>
  );
}
