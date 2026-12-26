import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { userMessage } from '../../../shared/application';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import { useDocumentPrint } from '../../../components/overlays/use-document-print';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { SalesOrderDetail } from '../../../pages/sales/SalesOrderDetail';
import { SalesOrderList } from '../../../pages/sales/SalesOrderList';
import { SalesOrderNew } from '../../../pages/sales/SalesOrderNew';
import {
  allowedActions,
  formatDecimal,
  formatLocalDate,
  formatQty,
  formatRupiah,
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
import {
  ApprovalActions,
  approvalSteps,
  lastRejection,
  logRows,
  RejectionNotice,
  stepRows,
  timeline,
  useApprovalCommand,
  useApprovalHistory,
} from '../../approval';
import { useActiveCustomers, useActiveItems } from '../../master-data';
import {
  approvable,
  canDeliver,
  exceedsStock,
  SO_FILTERS,
  soFormTotals,
  soFulfilmentSteps,
  soLineAmount,
  soPermissions,
  soToForm,
  type SalesOrder,
  type SoLine,
  type SoForm,
  type SoLineForm,
} from '../domain/sales';
import { soPrintDocument } from '../domain/so-print';
import { bannerOf, BRANCH_NAME, inp, PAGE_SIZE, statusPills, useSales } from './common';
import { doKeys, soKeys, stockKeys } from './keys';

const SO_PILLS = SO_FILTERS.map((key) => ({ key, label: key === 'partial' ? 'Partial DO' : statusBadge({ status: key }).label }));

const BTN_DANGER = { background: '#fff', color: '#DC2626', border: '1px solid #FCA5A5', borderRadius: 8, padding: '10px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };

export function SalesOrderListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const actor = useActor();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.soQuery.trim());
  const status = logic.state.soStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: soKeys.list({ ...filter, page }),
    queryFn: () => sales.listSalesOrders({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: soKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([sales.countSalesOrders(base), ...SO_FILTERS.map((s) => sales.countSalesOrders({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(SO_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((so, i) => ({
    code: so.code,
    date: formatLocalDate(so.date),
    cust: so.customer.name,
    branch: BRANCH_NAME[so.branch] ?? so.branch,
    items: formatDecimal(so.itemCount),
    total: formatRupiah(so.total),
    statusLabel: so.statusLabel,
    canDo: canDeliver(so) && can('grn_do', 'edit'),
    rowStyle: sx.row(i),
    badgeStyle: sx.badge(statusBadge(so)),
    onDetail: () => logic.navigate('so_detail', { soSelected: so.code }),
    onDo: () => logic.navigate('do_new', { doSo: so.code }),
  }));
  const waiting = (c?.waiting_spv ?? 0) + (c?.waiting_manager ?? 0);
  const stats = [
    { label: 'Total Order', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
    { label: 'Menunggu Persetujuan', value: formatDecimal(waiting), note: 'di SPV / Manager' },
    { label: 'Siap Dikirim', value: formatDecimal((c?.approved ?? 0) + (c?.partial ?? 0)), note: 'disetujui, bisa dibuatkan DO' },
    { label: 'Terkirim Penuh', value: formatDecimal(c?.completed ?? 0), note: 'semua item sudah dikirim' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <SalesOrderList
        v={{
          ...v,
          soQuery: logic.state.soQuery,
          soStats: stats,
          soStatusPills: statusPills(SO_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ soStatus: key });
          }),
          soListRows: rows,
          soListEmpty: !list.isLoading && rows.length === 0,
          soCanCreate: actor?.role === 'data_entry' && can('sales_order', 'edit'),
          onSoQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ soQuery: e.target.value });
          },
          gotoSoNew: () => logic.navigate('so_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

// ---------- create ----------

function emptyLine(): SoLineForm {
  return { itemCode: '', qty: '1', price: '', disc: '0' };
}

/** Available stock per item in the user's warehouse(s); only a hint, the server re-checks at submit. */
function useStockAvailability() {
  const sales = useSales();
  const can = useCan();
  return useQuery({ queryKey: stockKeys.available, queryFn: () => sales.stockAvailability(), enabled: can('inventory', 'view'), staleTime: 15_000 });
}

export function SalesOrderNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const customers = useActiveCustomers();
  const items = useActiveItems();
  const stock = useStockAvailability();
  const [form, setForm] = useState<SoForm>(() => ({ customerCode: '', date: localDateOf(new Date()), note: '', lines: [emptyLine()] }));
  const customerCode = form.customerCode || customers.data?.[0]?.code || '';
  const customer = customers.data?.find((c) => c.code === customerCode);
  const withVat = customer?.isPpn ?? true;
  const itemName = (code: string) => items.data?.find((i) => i.code === code)?.name ?? code;

  const setLine = (idx: number, patch: Partial<SoLineForm>) =>
    setForm((f) => ({ ...f, lines: f.lines.map((l, i) => (i === idx ? { ...l, ...patch } : l)) }));
  // The selling price defaults to the item's list price.
  const pickItem = (idx: number, code: string) => setLine(idx, { itemCode: code, price: items.data?.find((i) => i.code === code)?.sellPrice ?? '' });

  const save = useSubmit(
    async (submit: boolean) => {
      const so = await services.sales.createSalesOrder({ ...form, customerCode });
      void qc.invalidateQueries({ queryKey: soKeys.all });
      if (!submit) return { so, submitted: false };
      try {
        await services.approval.act('SO', so.code, 'submit');
        return { so, submitted: true };
      } catch (e) {
        // The SO exists as a draft: open it (onSuccess) and say why the submit failed, since this
        // form's banner unmounts with the navigation. Stock / credit-limit 422s get their numbers.
        const why = bannerOf(e, itemName).message ?? userMessage(e);
        feedback.toast(`Draft ${so.code} disimpan, tetapi submit gagal: ${why}`, 'error');
        return { so, submitted: false, failed: true };
      }
    },
    {
      feedback,
      values: { ...form, customerCode },
      onSuccess: ({ so, submitted, failed }) => {
        void qc.invalidateQueries({ queryKey: ['approvals'] });
        if (!failed) feedback.toast(submitted ? `${so.code} disubmit — menunggu persetujuan SPV` : `Draft ${so.code} disimpan`, 'success');
        logic.navigate('so_detail', { soSelected: so.code });
      },
    },
  );

  const totals = soFormTotals(form.lines, withVat);
  const confirmSubmit = () =>
    logic.setState({
      modal: {
        icon: '↑',
        tone: 'primary',
        title: 'Submit untuk Persetujuan',
        intro: 'SO baru akan disimpan lalu disubmit ke alur approval (SPV → Manager). Stok dan plafon kredit customer diperiksa saat submit dan saat persetujuan akhir; stok dialokasikan setelah disetujui Manager.',
        lines: [
          { text: form.lines.length + ' baris item untuk ' + (customer?.name ?? customerCode) },
          { text: 'Total nilai SO ' + formatRupiah(totals.total.toString()) },
          { text: 'Status: Draft → Menunggu SPV' },
        ],
        confirmLabel: 'Submit untuk Approval',
        onConfirm: () => {
          logic.closeModal();
          void save.run(true);
        },
      },
    });

  return (
    <>
      <ErrorBanner {...bannerOf(save.banner, itemName)} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <SalesOrderNew
        v={{
          ...v,
          customerOptions: (customers.data ?? []).map((c) => ({ value: c.code, label: c.code + ' · ' + c.name })),
          itemOptions: (items.data ?? []).map((i) => ({ value: i.code, label: i.code + ' · ' + i.name })),
          soCustomer: customerCode,
          onSoCustomer: (e: FieldEvent) => setForm((f) => ({ ...f, customerCode: e.target.value })),
          soDate: form.date,
          onSoDate: (e: FieldEvent) => setForm((f) => ({ ...f, date: e.target.value })),
          soPic: customer?.pic || '—',
          soRows: form.lines.map((l, i) => {
            const available = stock.data?.[l.itemCode];
            const over = exceedsStock(l, available);
            return {
              idx: i,
              itemCode: l.itemCode,
              qty: l.qty as never,
              price: l.price as never,
              disc: l.disc as never,
              stock: available ?? '',
              subtotal: formatDecimal(soLineAmount(l).toString()),
              over,
              stockText: l.itemCode && available !== undefined ? 'stok ' + formatQty(available) : '—',
              stockStyle: "font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:500; color:" + (over ? '#DC2626' : '#94A3B8') + ';',
              rowStyle: 'border-top:1px solid #F1F5F9; background:' + (over ? '#FEF6F6' : '#fff') + ';',
              warn: over ? 'Stok tersedia ' + formatQty(available) + ', Anda input ' + formatQty(l.qty) : '',
              qtyStyle: inp(over || !!save.errors[`lines[${i}].qty`]),
              priceStyle: inp(!!save.errors[`lines[${i}].price`]),
              discStyle: inp(!!save.errors[`lines[${i}].disc`]),
              onItem: (e: FieldEvent) => pickItem(i, e.target.value),
              onQty: (e: FieldEvent) => setLine(i, { qty: e.target.value }),
              onPrice: (e: FieldEvent) => setLine(i, { price: e.target.value }),
              onDisc: (e: FieldEvent) => setLine(i, { disc: e.target.value }),
              onRemove: () => setForm((f) => ({ ...f, lines: f.lines.filter((_, j) => j !== i) })),
            };
          }),
          addSoLine: () => setForm((f) => ({ ...f, lines: [...f.lines, emptyLine()] })),
          soSubFmt: formatRupiah(totals.subtotal.toString()),
          soPpnFmt: formatRupiah(totals.vat.toString()),
          soTotalFmt: formatRupiah(totals.total.toString()),
          soDraft: () => void save.run(false),
          soSubmit: confirmSubmit,
          gotoSoList: () => logic.navigate('so'),
        }}
      />
    </>
  );
}

// ---------- detail ----------

export function SalesOrderDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.soSelected;
  const detail = useQuery({ queryKey: soKeys.detail(code), queryFn: () => sales.getSalesOrder(code), enabled: !!code });
  const back = () => logic.navigate('so');

  if (detail.isLoading) return <PageMessage text="Memuat Sales Order…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: an edit always starts from the newest saved data.
  return <SoDetail key={detail.data.version} v={v} so={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function SoDetail({ v, so, onBack, onReload }: ViewProps & { so: SalesOrder; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const actor = useActor();
  const can = useCan();
  const approval = useApprovalCommand({ onDone: () => void qc.invalidateQueries({ queryKey: stockKeys.available }) });
  const history = useApprovalHistory('SO', so.code);
  const itemName = (code: string) => so.lines.find((l) => l.itemCode === code)?.itemName ?? code;
  // Editing changes qty/price/discount of the existing lines; customer and items stay as ordered.
  const [form, setForm] = useState<SoForm | null>(null);
  const editing = form !== null;
  const setLine = (idx: number, patch: Partial<SoLineForm>) =>
    setForm((f) => {
      const base = f ?? soToForm(so);
      return { ...base, lines: base.lines.map((l, i) => (i === idx ? { ...l, ...patch } : l)) };
    });

  const refresh = () => {
    for (const key of [soKeys.all, doKeys.all, stockKeys.available, ['approvals']]) void qc.invalidateQueries({ queryKey: key });
  };
  const save = useSubmit(() => services.sales.updateSalesOrder(so.code, form!, so.version), {
    feedback,
    values: form,
    onSuccess: (updated) => {
      qc.setQueryData(soKeys.detail(so.code), updated);
      refresh();
      setForm(null);
      feedback.toast('Perubahan ' + so.code + ' disimpan', 'success');
    },
    refetch: onReload,
  });
  const remove = useSubmit(() => services.sales.deleteSalesOrder(so.code), {
    feedback,
    onSuccess: () => {
      refresh();
      feedback.toast(so.code + ' dihapus', 'info');
      onBack();
    },
    refetch: onReload,
  });
  const cancel = useSubmit(() => services.sales.cancelSalesOrder(so.code), {
    feedback,
    onSuccess: (r) => {
      refresh();
      feedback.toast(so.code + ' dibatalkan' + (r.releasedReservation ? ' — alokasi stok dilepas' : ''), 'info');
    },
    refetch: onReload,
  });

  const perms = actor ? soPermissions(so, actor) : { edit: false, delete: false, cancel: false, deliver: false };
  const acts: ApprovalAction[] = actor && !editing ? allowedActions(approvable('SO', so), actor) : [];
  const doc = { type: 'SO' as const, code: so.code, status: so.approvalStatus };
  const events = history.data ?? [];
  const confirm = (spec: { title: string; intro: string; lines: string[]; label: string; run: () => void }) =>
    logic.setState({
      modal: {
        icon: '✕',
        tone: 'danger',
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
  const print = useDocumentPrint(async () => soPrintDocument(await services.sales.printSalesOrder(so.code), BRANCH_NAME[so.branch] ?? so.branch));
  const approved = so.approvalStatus === 'approved';
  const totals = form ? soFormTotals(form.lines, so.withVat) : null;
  const delivered = so.deliveryOrders.filter((d) => d.status !== 'cancelled').map((d) => d.code);

  const soD = {
    code: so.code,
    statusLabel: so.statusLabel,
    cust: so.customer.name,
    date: formatLocalDate(so.date),
    cancelled: so.status === 'cancelled',
    badgeStyle: sx.badge(statusBadge(so), 'md'),
    canDo: perms.deliver && can('grn_do', 'edit'),
    onDo: () => logic.navigate('do_new', { doSo: so.code }),
    editing,
    canPrint: !editing,
    canEdit: perms.edit && !editing,
    saving: save.busy,
    onEdit: () => setForm(soToForm(so)),
    onSaveEdit: () => void save.run(),
    onCancelEdit: () => setForm(null),
    actions: editing ? null : (
      <>
        {perms.delete && (
          <button
            style={BTN_DANGER}
            onClick={() =>
              confirm({ title: 'Hapus ' + so.code, intro: 'Draft SO ini akan dihapus permanen.', lines: ['Tindakan ini tidak dapat dibatalkan'], label: 'Ya, Hapus', run: () => void remove.run() })
            }
          >
            Hapus
          </button>
        )}
        {perms.cancel && !perms.delete && (
          <button
            style={BTN_DANGER}
            onClick={() =>
              confirm({
                title: 'Batalkan ' + so.code,
                intro: 'Sales Order dibatalkan dan tidak bisa dikirim lagi.',
                lines: [
                  approved ? 'Alokasi stok untuk SO ini dilepas' : 'Belum ada stok yang dialokasikan',
                  'DO draft dari SO ini ikut dibatalkan',
                ],
                label: 'Batalkan SO',
                run: () => void cancel.run(),
              })
            }
          >
            Batalkan SO
          </button>
        )}
        <ApprovalActions
          actions={acts}
          onAction={(a) => approval.open(doc, a)}
          approveLabel={so.approvalStatus === 'waiting_spv' ? 'Setujui (SPV)' : 'Setujui (Manager)'}
          disabled={approval.busy}
        />
      </>
    ),
    notice: <RejectionNotice rejection={so.approvalStatus === 'rejected' ? lastRejection(events) : null} />,
    steps: stepRows(approved ? soFulfilmentSteps(so.status) : approvalSteps('SO', so.approvalStatus)),
    lines: so.lines.map((l, i) => {
      const el = form?.lines[i];
      const bad = (k: string) => inp(!!save.errors[`lines[${i}].${k}`]);
      return {
        name: l.itemName,
        code: l.itemCode + (approved ? ' · terkirim ' + formatQty(l.qtyDelivered) + '/' + formatQty(l.qty) : ''),
        qty: formatQty(l.qty),
        price: formatDecimal(l.price),
        disc: formatDecimal(l.disc) + '%',
        subtotal: formatDecimal(el ? soLineAmount(el).toString() : l.amount),
        quoteDiff: so.quotation ? quoteDiff(l) : '',
        rowStyle: 'border-top:1px solid #F1F5F9;',
        editing,
        viewing: !editing,
        qtyVal: el?.qty ?? l.qty,
        priceVal: el?.price ?? l.price,
        discVal: el?.disc ?? l.disc,
        qtyStyle: bad('qty'),
        priceStyle: bad('price'),
        discStyle: bad('disc'),
        onQty: (e: FieldEvent) => setLine(i, { qty: e.target.value }),
        onPrice: (e: FieldEvent) => setLine(i, { price: e.target.value }),
        onDisc: (e: FieldEvent) => setLine(i, { disc: e.target.value }),
      };
    }),
    fields: [
      { label: 'Customer', value: so.customer.name },
      { label: 'Sales PIC', value: so.pic || '—' },
      { label: 'Branch', value: BRANCH_NAME[so.branch] ?? so.branch },
      { label: 'Termin', value: so.term },
      { label: 'Tanggal SO', value: formatLocalDate(so.date) },
      { label: 'Jatuh Tempo', value: formatLocalDate(so.dueDate) },
      { label: 'Plafon Kredit', value: so.customer.creditLimit ? formatRupiah(so.customer.creditLimit) : 'Tanpa batas' },
      { label: 'Delivery Order', value: delivered.join(', ') || '—' },
      so.quotation
        ? { label: 'Dari Quotation', value: so.quotation.code + (so.quotation.revision > 0 ? ' · Rev.' + so.quotation.revision : ''), onClick: () => logic.navigate('qt_detail', { qtSelected: so.quotation!.code, qtRev: so.quotation!.revision }) }
        : { label: 'Dibuat oleh', value: so.createdBy ?? '—' },
    ],
    subFmt: formatRupiah(totals ? totals.subtotal.toString() : so.subtotal),
    ppnFmt: formatRupiah(totals ? totals.vat.toString() : so.vat),
    totalFmt: formatRupiah(totals ? totals.total.toString() : so.total),
    log: logRows(timeline(events, { by: so.createdBy, date: so.date, at: so.createdAt })),
  };

  const failed = save.banner ?? remove.banner ?? cancel.banner ?? approval.banner;
  const clearFailed = save.banner ? save.clearBanner : approval.banner ? approval.clearBanner : remove.banner ? remove.clearBanner : cancel.clearBanner;
  return (
    <>
      <ErrorBanner {...bannerOf(failed, itemName)} onClose={clearFailed} />
      <FieldSummary errors={save.errors} />
      <SalesOrderDetail
        v={{ ...v, soD, gotoSoList: onBack, onPrint: print.onPrint }}
      />
      {print.preview}
    </>
  );
}

/** Label for an SO line that no longer matches its quotation line (only on SOs made from a quotation). */
function quoteDiff(l: SoLine): string {
  if (!l.differsFromQuotation) return '';
  if (!l.quoted) return 'tidak ada di quotation';
  const parts: string[] = [];
  if (Number(l.quoted.qty) !== Number(l.qty)) parts.push(`qty ${formatQty(l.quoted.qty)} → ${formatQty(l.qty)}`);
  if (Number(l.quoted.price) !== Number(l.price)) parts.push(`harga ${formatDecimal(l.quoted.price)} → ${formatDecimal(l.price)}`);
  if (Number(l.quoted.disc) !== Number(l.disc)) parts.push(`disc ${formatDecimal(l.quoted.disc)}% → ${formatDecimal(l.disc)}%`);
  return 'beda dari quotation: ' + (parts.join(', ') || 'diubah');
}
