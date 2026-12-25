import { useState, type CSSProperties } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { DeliveryOrderPrint } from '../../../components/overlays/DeliveryOrderPrint';
import { DeliveryOrderDetail } from '../../../pages/sales/DeliveryOrderDetail';
import { DeliveryOrderList } from '../../../pages/sales/DeliveryOrderList';
import { DeliveryOrderNew } from '../../../pages/sales/DeliveryOrderNew';
import { formatDecimal, formatLocalDate, formatQty, localDateOf, statusBadge, toDec } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { DO_FILTERS, doLinesFor, doPermissions, doSteps, sumQty, type DeliveryOrder, type DoLineForm } from '../domain/sales';
import { bannerOf, BRANCH_NAME, inp, PAGE_SIZE, statusPills, useSales } from './common';
import { doKeys, invKeys, soKeys, stockKeys } from './keys';
import { stepRows } from '../../approval';

const DO_PILLS = DO_FILTERS.map((key) => ({ key, label: statusBadge({ status: key }).label }));

export function DeliveryOrderListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.doQuery.trim());
  const status = logic.state.doStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: doKeys.list({ ...filter, page }),
    queryFn: () => sales.listDeliveryOrders({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: doKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([sales.countDeliveryOrders(base), ...DO_FILTERS.map((s) => sales.countDeliveryOrders({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(DO_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((d, i) => ({
    code: d.code,
    date: formatLocalDate(d.date),
    so: d.soCode,
    cust: d.customer.name,
    branch: BRANCH_NAME[d.branch] ?? d.branch,
    items: formatQty(d.totalQty),
    statusLabel: d.statusLabel,
    rowStyle: sx.row(i),
    badgeStyle: sx.badge(statusBadge(d)),
    onDetail: () => logic.navigate('do_detail', { doSelected: d.code }),
    onPrint: () => logic.setState({ doPrint: d.code }),
  }));
  const stats = [
    { label: 'Total DO', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
    { label: 'Dalam Pengiriman', value: formatDecimal(c?.transit ?? 0), note: 'sedang dikirim' },
    { label: 'Terkirim', value: formatDecimal(c?.delivered ?? 0), note: 'menunggu konfirmasi' },
    { label: 'Dikonfirmasi', value: formatDecimal(c?.confirmed ?? 0), note: 'siap diinvoice' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <DeliveryOrderList
        v={{
          ...v,
          doQuery: logic.state.doQuery,
          doStats: stats,
          doStatusPills: statusPills(DO_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ doStatus: key });
          }),
          doListRows: rows,
          doListEmpty: !list.isLoading && rows.length === 0,
          doCanCreate: can('grn_do', 'edit'),
          onDoQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ doQuery: e.target.value });
          },
          gotoDoNew: () => logic.navigate('do_new', { doSo: '' }),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

/** Approved and partially delivered SOs of the visible branch(es): the ones goods can ship for. */
function useDeliverableSos() {
  const sales = useSales();
  const branch = useBranchParam();
  return useQuery({
    queryKey: [...soKeys.deliverable, branch],
    queryFn: async () => {
      const [approved, partial] = await Promise.all([
        sales.listSalesOrders({ status: 'approved', branch, pageSize: 200 }),
        sales.listSalesOrders({ status: 'partial', branch, pageSize: 200 }),
      ]);
      return [...approved.data, ...partial.data].sort((a, b) => b.code.localeCompare(a.code));
    },
  });
}

export function DeliveryOrderNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const sos = useDeliverableSos();
  const options = sos.data ?? [];
  const soCode = options.some((s) => s.code === logic.state.doSo) ? logic.state.doSo : (options[0]?.code ?? '');
  const so = useQuery({ queryKey: soKeys.detail(soCode), queryFn: () => services.sales.getSalesOrder(soCode), enabled: !!soCode });

  // Quantities typed by the user, per SO (switching SO starts from that SO's open qty).
  const [edits, setEdits] = useState<Record<string, Record<number, string>>>({});
  const [date, setDate] = useState(() => localDateOf(new Date()));
  const { doDriver: driver, doPlate: plate, doExped: expedition, doNote: note } = logic.state;
  const lines: DoLineForm[] = so.data ? doLinesFor(so.data).map((l, i) => ({ ...l, qty: edits[soCode]?.[i] ?? l.qty })) : [];

  const save = useSubmit(
    () =>
      services.sales.createDeliveryOrder({
        soCode,
        soDate: so.data?.date ?? null,
        date,
        lines,
        driver,
        plate,
        expedition,
        note,
      }),
    {
      feedback,
      values: { soCode, date, lines, driver, plate, expedition, note },
      onSuccess: (d) => {
        for (const key of [doKeys.all, soKeys.all]) void qc.invalidateQueries({ queryKey: key });
        feedback.toast(d.code + ' dibuat — terbitkan untuk mengeluarkan stok', 'success');
        setEdits({});
        logic.setState({ doDriver: '', doPlate: '', doNote: '' });
        logic.navigate('do_detail', { doSelected: d.code });
      },
      refetch: () => void so.refetch(),
    },
  );

  const confirmSave = () =>
    logic.setState({
      modal: {
        icon: '⤒',
        tone: 'primary',
        title: 'Simpan Delivery Order — ' + soCode,
        intro: 'DO baru dibuat sebagai Draft atas pengiriman SO ini. Tindakan ini:',
        lines: [
          { text: 'Mengurangi sisa qty SO yang bisa dikirim' },
          { text: 'Belum mengubah stok — stok keluar saat DO diterbitkan' },
          { text: 'Menjadi dasar penerbitan invoice setelah dikonfirmasi' },
        ],
        confirmLabel: 'Ya, Simpan DO',
        onConfirm: () => {
          logic.closeModal();
          void save.run();
        },
      },
    });

  return (
    <>
      <ErrorBanner {...bannerOf(save.banner ?? sos.error ?? so.error)} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <DeliveryOrderNew
        v={{
          ...v,
          doSoOptions: options.map((s) => ({ value: s.code, label: s.code + ' · ' + s.customer.name })),
          doSo: soCode,
          onDoSo: (e: FieldEvent) => logic.setState({ doSo: e.target.value }),
          doNewHead: so.data ? { cust: so.data.customer.name, branch: BRANCH_NAME[so.data.branch] ?? so.data.branch, pic: so.data.pic ?? '—' } : null,
          doNewLines: lines.map((l, i) => {
            const over = toDec(l.qty || '0').gt(toDec(l.qtyRemaining)) || !!save.errors[`lines[${i}].qty`];
            return {
              idx: i,
              name: l.itemName,
              code: l.itemCode,
              uom: l.uom,
              qtySo: formatQty(l.qtyRemaining) + (l.qtyRemaining !== l.qtyOrdered ? ' / ' + formatQty(l.qtyOrdered) : ''),
              ship: l.qty as never,
              over,
              rowStyle: 'border-top:1px solid #F1F5F9; background:' + (over ? '#FEF6F6' : '#fff') + ';',
              shipStyle: inp(over),
              warn: over ? save.errors[`lines[${i}].qty`] ?? 'Maks ' + formatQty(l.qtyRemaining) + ' ' + l.uom + ' sesuai sisa SO' : '',
              onShip: (e: FieldEvent) => setEdits((prev) => ({ ...prev, [soCode]: { ...prev[soCode], [i]: e.target.value } })),
            };
          }),
          doShipTotal: formatQty(sumQty(lines.map((l) => l.qty))) as never,
          doDate: date,
          onDoDate: (e: FieldEvent) => setDate(e.target.value),
          doDriver: driver,
          onDoDriver: (e: FieldEvent) => logic.setState({ doDriver: e.target.value }),
          doPlate: plate,
          onDoPlate: (e: FieldEvent) => logic.setState({ doPlate: e.target.value }),
          doSubmit: confirmSave,
          gotoDoList: () => logic.navigate('do'),
        }}
      />
    </>
  );
}

export function DeliveryOrderDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.doSelected;
  const detail = useQuery({ queryKey: doKeys.detail(code), queryFn: () => sales.getDeliveryOrder(code), enabled: !!code });
  const back = () => logic.navigate('do');

  if (detail.isLoading) return <PageMessage text="Memuat Delivery Order…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: the shipping form starts from the newest saved data.
  return <DoDetail key={detail.data.version} v={v} d={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

const BTN: CSSProperties = { border: 'none', borderRadius: 8, padding: '10px 20px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const BTN_PRIMARY: CSSProperties = { ...BTN, background: '#3B5BF6', color: '#fff' };
const BTN_DANGER: CSSProperties = { ...BTN, background: '#fff', color: '#DC2626', border: '1px solid #FCA5A5', padding: '10px 16px' };
const INPUT: CSSProperties = { width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', fontSize: 13, padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: 8, color: '#1E293B' };
const LABEL: CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 };

function DoDetail({ v, d, onBack, onReload }: ViewProps & { d: DeliveryOrder; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const can = useCan();
  const [ship, setShip] = useState({ driver: d.driver, plate: d.plate, expedition: d.expedition });

  const refresh = (extra: readonly (readonly string[])[] = []) => {
    for (const key of [doKeys.all, ...extra]) void qc.invalidateQueries({ queryKey: key });
  };
  const dispatch = useSubmit(() => services.sales.dispatchDeliveryOrder(d.code, ship), {
    feedback,
    values: ship,
    onSuccess: (r) => {
      // Stock, item cost, the SO's delivery status and the journal changed on the server.
      refresh([soKeys.all, stockKeys.available, ['items'], ['journals']]);
      feedback.toast(`${r.code} diterbitkan — stok keluar` + (r.journal ? `, jurnal HPP ${r.journal.code}` : ''), 'success');
    },
    refetch: onReload,
  });
  const deliver = useSubmit(() => services.sales.deliverDeliveryOrder(d.code), {
    feedback,
    onSuccess: () => {
      refresh();
      feedback.toast(d.code + ' ditandai terkirim', 'success');
    },
    refetch: onReload,
  });
  const confirmReceipt = useSubmit(() => services.sales.confirmDeliveryOrder(d.code), {
    feedback,
    onSuccess: () => {
      refresh([invKeys.all]);
      feedback.toast(d.code + ' dikonfirmasi — siap diinvoice', 'success');
    },
    refetch: onReload,
  });
  const cancel = useSubmit(() => services.sales.cancelDeliveryOrder(d.code), {
    feedback,
    onSuccess: () => {
      refresh([soKeys.all]);
      feedback.toast(d.code + ' dibatalkan — qty kembali ke sisa SO', 'info');
    },
    refetch: onReload,
  });

  const perms = doPermissions(d);
  const editable = can('grn_do', 'edit');
  const ask = (spec: { title: string; intro: string; lines: string[]; label: string; danger?: boolean; run: () => void }) =>
    logic.setState({
      modal: {
        icon: spec.danger ? '✕' : '✓',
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

  const panel =
    perms.dispatch && editable ? (
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '20px 24px', marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Data Pengiriman</div>
        <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 16 }}>
          Driver dan plat nomor wajib diisi sebelum DO diterbitkan. Saat diterbitkan, stok keluar dari gudang dan HPP dicatat.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, alignItems: 'end' }}>
          <div>
            <label style={LABEL}>
              Driver <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input value={ship.driver} onChange={(e) => setShip((s) => ({ ...s, driver: e.target.value }))} placeholder="Nama driver" style={INPUT} />
            <FieldError msg={dispatch.errors.driver} />
          </div>
          <div>
            <label style={LABEL}>
              No. Kendaraan <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input value={ship.plate} onChange={(e) => setShip((s) => ({ ...s, plate: e.target.value }))} placeholder="B 1234 XYZ" style={INPUT} />
            <FieldError msg={dispatch.errors.plate} />
          </div>
          <div>
            <label style={LABEL}>Ekspedisi</label>
            <input value={ship.expedition} onChange={(e) => setShip((s) => ({ ...s, expedition: e.target.value }))} placeholder="Internal Fleet" style={INPUT} />
          </div>
          <button
            disabled={dispatch.busy}
            style={{ ...BTN_PRIMARY, opacity: dispatch.busy ? 0.6 : 1 }}
            onClick={() =>
              ask({
                title: 'Terbitkan ' + d.code,
                intro: 'DO dikirim ke customer. Tindakan ini tidak dapat dibatalkan dan akan:',
                lines: [
                  'Mengeluarkan stok ' + d.lines.length + ' item dari alokasi SO ' + d.soCode,
                  'Mencatat HPP rata-rata dan jurnal HPP / Persediaan',
                  'Status: Draft → Dalam Pengiriman',
                ],
                label: 'Ya, Terbitkan DO',
                run: () => void dispatch.run(),
              })
            }
          >
            Terbitkan DO
          </button>
        </div>
      </div>
    ) : null;

  const actions = editable ? (
    <>
      {perms.cancel && (
        <button
          style={BTN_DANGER}
          onClick={() =>
            ask({
              title: 'Batalkan ' + d.code,
              intro: 'DO draft ini dibatalkan; qty-nya kembali menjadi sisa SO yang bisa dikirim.',
              lines: ['Stok tidak berubah (belum diterbitkan)'],
              label: 'Batalkan DO',
              danger: true,
              run: () => void cancel.run(),
            })
          }
        >
          Batalkan
        </button>
      )}
      {perms.deliver && (
        <button
          style={BTN_PRIMARY}
          onClick={() =>
            ask({
              title: 'Tandai ' + d.code + ' Terkirim',
              intro: 'Barang sudah sampai di customer.',
              lines: ['Status: Dalam Pengiriman → Terkirim', 'Berikutnya: konfirmasi penerimaan oleh customer'],
              label: 'Tandai Terkirim',
              run: () => void deliver.run(),
            })
          }
        >
          Tandai Terkirim
        </button>
      )}
    </>
  ) : null;

  const doD = {
    code: d.code,
    statusLabel: d.statusLabel,
    cust: d.customer.name,
    so: d.soCode,
    date: formatLocalDate(d.date),
    cancelled: d.status === 'cancelled',
    badgeStyle: sx.badge(statusBadge(d), 'md'),
    canConfirm: perms.confirm && editable,
    canInvoice: perms.invoice && can('invoice_ap', 'edit'),
    onConfirm: () =>
      ask({
        title: 'Konfirmasi ' + d.code,
        intro: 'Customer sudah menerima barang sesuai surat jalan.',
        lines: ['Status: Terkirim → Dikonfirmasi', 'DO bisa ditagihkan lewat invoice'],
        label: 'Ya, Konfirmasi',
        run: () => void confirmReceipt.run(),
      }),
    onPrint: () => logic.setState({ doPrint: d.code }),
    onInvoice: () => logic.navigate('ar_new', { invDo: d.code }),
    actions,
    panel,
    steps: stepRows(doSteps(d.status)),
    lines: d.lines.map((l) => {
      const diff = toDec(l.qtySo).minus(toDec(l.qty));
      return {
        name: l.itemName,
        code: l.itemCode,
        uom: l.uom,
        qtySo: formatQty(l.qtySo),
        qtyKirim: formatQty(l.qty),
        selisih: (diff.gt(0) ? '−' : diff.lt(0) ? '+' : '') + formatQty(diff.abs().toString()),
        selStyle: "font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; color:" + (diff.gt(0) ? '#D97706' : diff.lt(0) ? '#DC2626' : '#16A34A') + ';',
        rowStyle: 'border-top:1px solid #F1F5F9;',
      };
    }),
    fields: [
      { label: 'Ref. Sales Order', value: d.soCode },
      { label: 'Customer', value: d.customer.name },
      { label: 'Gudang', value: d.warehouse || (BRANCH_NAME[d.branch] ?? d.branch) },
      { label: 'Ekspedisi', value: d.expedition || '—' },
      { label: 'Driver', value: d.driver || '—' },
      { label: 'No. Kendaraan', value: d.plate || '—' },
      { label: 'Tanggal Kirim', value: formatLocalDate(d.date) },
      { label: 'Total Qty', value: formatQty(sumQty(d.lines.map((l) => l.qty))) + ' unit' },
      { label: 'Jurnal HPP', value: d.journal ?? '—' },
      { label: 'Invoice', value: d.invoice?.code ?? '—' },
    ],
  };

  const failed = dispatch.banner ?? deliver.banner ?? confirmReceipt.banner ?? cancel.banner;
  return (
    <>
      <ErrorBanner {...bannerOf(failed, (c) => d.lines.find((l) => l.itemCode === c)?.itemName ?? c)} />
      <DeliveryOrderDetail v={{ ...v, doD, gotoDoList: onBack }} />
    </>
  );
}

/** Surat jalan preview (A4); opened from the DO list or detail via `doPrint`. */
export function DeliveryOrderPrintOverlay({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.doPrint;
  const doc = useQuery({ queryKey: doKeys.print(code ?? ''), queryFn: () => sales.printDeliveryOrder(code!), enabled: !!code });
  if (!code || !doc.data) return null;
  const d = doc.data;
  return (
    <DeliveryOrderPrint
      v={{
        ...v,
        closePrint: () => logic.setState({ doPrint: null }),
        doPrintNow: () => window.print(),
        doPrintDoc: {
          company: d.company,
          code: d.code,
          so: d.soCode,
          custName: d.customer.name,
          date: formatLocalDate(d.date),
          branch: d.warehouse || (BRANCH_NAME[d.branch] ?? d.branch),
          driver: d.driver || '—',
          plate: d.plate || '—',
          exped: d.expedition || '—',
          qtyTot: formatQty(sumQty(d.lines.map((l) => l.qty))),
          lines: d.lines.map((l, i) => ({ no: i + 1, name: l.itemName, code: l.itemCode, qty: formatQty(l.qty), uom: l.uom })),
        },
      }}
    />
  );
}
