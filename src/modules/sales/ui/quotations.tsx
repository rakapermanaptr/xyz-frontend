import { useState, type ReactNode } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { userMessage } from '../../../shared/application';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { QuotationPrint } from '../../../components/overlays/QuotationPrint';
import { QuotationDetail } from '../../../pages/sales/QuotationDetail';
import { QuotationForm } from '../../../pages/sales/QuotationForm';
import { QuotationList } from '../../../pages/sales/QuotationList';
import { S } from '../../../pages/sales/qt-styles';
import { allowedActions, formatDecimal, formatInstant, formatLocalDate, formatQty, formatRupiah, localDateOf, statusBadge, type ApprovalAction } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { ApprovalActions, approvalSteps, lastRejection, logRows, RejectionNotice, stepRows, timeline, useApprovalCommand, useApprovalHistory } from '../../approval';
import { useActiveCustomers, useActiveItems } from '../../master-data';
import { addDays, QT_FILTERS, qtLabel, qtPermissions, qtProgressSteps, qtToForm, type QtForm, type Quotation, type QuotationPrint as QuotationPrintData } from '../domain/quotation';
import { approvable, soFormTotals, soLineAmount, type SoLineForm } from '../domain/sales';
import { bannerOf, BRANCH_NAME, inp, PAGE_SIZE, statusPills, useSales } from './common';
import { qtKeys, soKeys, stockKeys } from './keys';
import { bundlingNote, usePrintBundling } from './print-bundling';

const QT_PILLS = QT_FILTERS.map((key) => ({ key, label: statusBadge({ status: key }).label }));

// ---------- list ----------

export function QuotationListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const actor = useActor();
  const can = useCan();
  const branch = useBranchParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.qtQuery.trim());
  const status = logic.state.qtStatus;
  const filter = { q: q || undefined, status: status === 'all' ? undefined : status, branch };

  const list = useQuery({
    queryKey: qtKeys.list({ ...filter, page }),
    queryFn: () => sales.listQuotations({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: qtKeys.counts({ q, branch }),
    queryFn: async () => {
      const base = { q: q || undefined, branch };
      const [all, ...each] = await Promise.all([sales.countQuotations(base), ...QT_FILTERS.map((s) => sales.countQuotations({ ...base, status: s }))]);
      return { all, ...Object.fromEntries(QT_FILTERS.map((s, i) => [s, each[i]])) } as Record<string, number>;
    },
  });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((r, i) => ({
    code: r.code,
    rev: r.revision > 0 ? 'Rev.' + r.revision : '',
    date: formatLocalDate(r.date),
    validUntil: formatLocalDate(r.validUntil),
    cust: r.customer.name,
    branch: BRANCH_NAME[r.branch] ?? r.branch,
    total: formatRupiah(r.total),
    statusLabel: r.statusLabel,
    soCode: r.soCode ?? '',
    rowStyle: sx.row(i),
    badgeStyle: sx.badge(statusBadge(r)),
    onDetail: () => logic.navigate('qt_detail', { qtSelected: r.code, qtRev: null }),
  }));
  const open = (c?.approved ?? 0) + (c?.sent ?? 0);
  const decided = (c?.accepted ?? 0) + (c?.converted ?? 0) + (c?.lost ?? 0);
  const won = (c?.accepted ?? 0) + (c?.converted ?? 0);
  const stats = [
    { label: 'Menunggu SPV', value: formatDecimal(c?.waiting_spv ?? 0), note: 'belum boleh dikirim' },
    { label: 'Penawaran Berjalan', value: formatDecimal(open), note: 'disetujui / terkirim, masih berlaku' },
    { label: 'Kedaluwarsa', value: formatDecimal(c?.expired ?? 0), note: 'perlu revisi atau tandai kalah' },
    { label: 'Win Rate', value: decided ? Math.round((won / decided) * 100) + '%' : '—', note: `${formatDecimal(won)} menang dari ${formatDecimal(decided)} keputusan` },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <QuotationList
        v={{
          ...v,
          qtQuery: logic.state.qtQuery,
          qtStats: stats,
          qtStatusPills: statusPills(QT_PILLS, c, status, (key) => {
            setPage(1);
            logic.setState({ qtStatus: key });
          }),
          qtListRows: rows,
          qtListEmpty: !list.isLoading && rows.length === 0,
          qtCanCreate: actor?.role === 'data_entry' && can('quotation', 'edit'),
          onQtQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ qtQuery: e.target.value });
          },
          gotoQtNew: () => logic.navigate('qt_new', { qtEdit: '' }),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

// ---------- form (new + edit) ----------

function emptyLine(): SoLineForm {
  return { itemCode: '', qty: '1', price: '', disc: '0' };
}

export function QuotationFormPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.qtEdit;
  const defaults = useQuery({ queryKey: qtKeys.defaults, queryFn: () => sales.quotationDefaults(), staleTime: 60 * 60_000, enabled: !code });
  const existing = useQuery({ queryKey: qtKeys.detail(code), queryFn: () => sales.getQuotation(code), enabled: !!code });
  const back = () => (code ? logic.navigate('qt_detail', { qtSelected: code, qtRev: null }) : logic.navigate('qt'));

  if (code) {
    if (existing.isLoading) return <PageMessage text="Memuat Quotation…" />;
    if (existing.error || !existing.data) return <PageMessage error={existing.error} onBack={back} />;
    return <QtFormBody key={existing.data.version} v={v} initial={qtToForm(existing.data)} existing={existing.data} validityDays={null} onBack={back} />;
  }
  if (defaults.isLoading) return <PageMessage text="Menyiapkan form…" />;
  const today = localDateOf(new Date());
  const days = defaults.data?.validityDays ?? 14;
  const initial: QtForm = { customerCode: '', date: today, validUntil: addDays(today, days), terms: defaults.data?.terms ?? '', note: '', lines: [emptyLine()] };
  return <QtFormBody v={v} initial={initial} existing={null} validityDays={days} onBack={back} />;
}

function QtFormBody({ v, initial, existing, validityDays, onBack }: ViewProps & { initial: QtForm; existing: Quotation | null; validityDays: number | null; onBack: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const can = useCan();
  const customers = useActiveCustomers();
  const items = useActiveItems();
  const stock = useQuery({ queryKey: stockKeys.available, queryFn: () => services.sales.stockAvailability(), enabled: can('inventory', 'view'), staleTime: 15_000 });
  const [form, setForm] = useState<QtForm>(initial);
  // A new quotation keeps its validity length when the date moves, until the user sets it by hand.
  const [validTouched, setValidTouched] = useState(false);
  const customerCode = form.customerCode || customers.data?.[0]?.code || '';
  const customer = customers.data?.find((c) => c.code === customerCode);
  const withVat = existing ? existing.withVat : (customer?.isPpn ?? true);
  const itemName = (c: string) => items.data?.find((i) => i.code === c)?.name ?? c;

  const setLine = (idx: number, patch: Partial<SoLineForm>) => setForm((f) => ({ ...f, lines: f.lines.map((l, i) => (i === idx ? { ...l, ...patch } : l)) }));
  const pickItem = (idx: number, c: string) => setLine(idx, { itemCode: c, price: items.data?.find((i) => i.code === c)?.sellPrice ?? '' });

  const save = useSubmit(
    async (submit: boolean) => {
      const values = { ...form, customerCode };
      if (existing) return { qt: await services.sales.updateQuotation(existing.code, values, existing.version), submitted: false, failed: false };
      const qt = await services.sales.createQuotation(values);
      void qc.invalidateQueries({ queryKey: qtKeys.all });
      if (!submit) return { qt, submitted: false, failed: false };
      try {
        await services.approval.act('QT', qt.code, 'submit');
        return { qt, submitted: true, failed: false };
      } catch (e) {
        feedback.toast(`Draft ${qt.code} disimpan, tetapi submit gagal: ${bannerOf(e, itemName).message ?? userMessage(e)}`, 'error');
        return { qt, submitted: false, failed: true };
      }
    },
    {
      feedback,
      values: { ...form, customerCode },
      onSuccess: ({ qt, submitted, failed }) => {
        void qc.invalidateQueries({ queryKey: qtKeys.all });
        void qc.invalidateQueries({ queryKey: ['approvals'] });
        if (!failed) feedback.toast(existing ? `Perubahan ${qt.code} disimpan` : submitted ? `${qt.code} disubmit — menunggu persetujuan SPV` : `Draft ${qt.code} disimpan`, 'success');
        logic.navigate('qt_detail', { qtSelected: qt.code, qtRev: null, qtEdit: '' });
      },
    },
  );

  const totals = soFormTotals(form.lines, withVat);
  const confirmSubmit = () =>
    logic.setState({
      modal: {
        icon: '↑',
        tone: 'primary',
        title: 'Submit ke SPV',
        intro: 'Quotation disimpan lalu diajukan ke SPV. Setelah disetujui, penawaran boleh dicetak dan dikirim ke customer. Stok tidak dialokasikan.',
        lines: [
          { text: form.lines.length + ' baris item untuk ' + (customer?.name ?? customerCode) },
          { text: 'Total penawaran ' + formatRupiah(totals.total.toString()) },
          { text: 'Berlaku s/d ' + formatLocalDate(form.validUntil) },
        ],
        confirmLabel: 'Submit ke SPV',
        onConfirm: () => {
          logic.closeModal();
          void save.run(true);
        },
      },
    });

  const days = form.validUntil >= form.date ? Math.round((Date.parse(form.validUntil) - Date.parse(form.date)) / 86_400_000) : null;
  const err = save.errors;
  return (
    <>
      <ErrorBanner {...bannerOf(save.banner, itemName)} onClose={save.clearBanner} />
      <FieldSummary errors={err} />
      <QuotationForm
        v={{
          ...v,
          qfTitle: existing ? 'Edit ' + qtLabel(existing) : 'Buat Quotation',
          qfSubtitle: existing ? existing.customer.name + ' · ' + existing.statusLabel : 'Draft baru · nomor otomatis',
          qfEditing: !!existing,
          qfBusy: save.busy,
          gotoQtBack: onBack,
          qfDraft: () => void save.run(false),
          qfSubmit: confirmSubmit,
          customerOptions: (customers.data ?? []).map((c) => ({ value: c.code, label: c.code + ' · ' + c.name })),
          qfCustomer: customerCode,
          onQfCustomer: (e: FieldEvent) => setForm((f) => ({ ...f, customerCode: e.target.value })),
          qfDate: form.date,
          onQfDate: (e: FieldEvent) => {
            const date = e.target.value;
            setForm((f) => ({ ...f, date, validUntil: !validTouched && validityDays !== null ? addDays(date, validityDays) : f.validUntil }));
          },
          qfValidUntil: form.validUntil,
          onQfValidUntil: (e: FieldEvent) => {
            setValidTouched(true);
            setForm((f) => ({ ...f, validUntil: e.target.value }));
          },
          qfValidHint: err.validUntil ?? (days !== null ? `${days} hari sejak tanggal quotation` : 'Harus setelah tanggal quotation'),
          qfValidStyle: err.validUntil ? 'border-color:#DC2626; background:#FEF2F2;' : '',
          branchLabel: existing ? (BRANCH_NAME[existing.branch] ?? existing.branch) : v.branchLabel,
          qfPic: (existing ? existing.pic : customer?.pic) || '—',
          qfTerm: (existing ? existing.term : customer?.term) || '—',
          qfRows: form.lines.map((l, i) => {
            const available = stock.data?.[l.itemCode];
            return {
              itemCode: l.itemCode,
              qty: l.qty,
              price: l.price,
              disc: l.disc,
              subtotal: formatDecimal(soLineAmount(l).toString()),
              stockText: l.itemCode && available !== undefined ? 'stok tersedia ' + formatQty(available) + ' (info, tidak dialokasikan)' : '—',
              qtyStyle: inp(!!err[`lines[${i}].qty`]),
              priceStyle: inp(!!err[`lines[${i}].price`]),
              discStyle: inp(!!err[`lines[${i}].disc`]),
              itemStyle: err[`lines[${i}].itemCode`] ? 'border-color:#DC2626;' : '',
              onItem: (e: FieldEvent) => pickItem(i, e.target.value),
              onQty: (e: FieldEvent) => setLine(i, { qty: e.target.value }),
              onPrice: (e: FieldEvent) => setLine(i, { price: e.target.value }),
              onDisc: (e: FieldEvent) => setLine(i, { disc: e.target.value }),
              onRemove: () => setForm((f) => ({ ...f, lines: f.lines.filter((_, j) => j !== i) })),
            };
          }),
          itemOptions: (items.data ?? []).map((i) => ({ value: i.code, label: i.code + ' · ' + i.name })),
          addQfLine: () => setForm((f) => ({ ...f, lines: [...f.lines, emptyLine()] })),
          qfTerms: form.terms,
          onQfTerms: (e: FieldEvent) => setForm((f) => ({ ...f, terms: e.target.value })),
          qfNote: form.note,
          onQfNote: (e: FieldEvent) => setForm((f) => ({ ...f, note: e.target.value })),
          qfSubFmt: formatRupiah(totals.subtotal.toString()),
          qfPpnFmt: formatRupiah(totals.vat.toString()),
          qfTotalFmt: formatRupiah(totals.total.toString()),
        }}
      />
    </>
  );
}

// ---------- detail ----------

export function QuotationDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const code = logic.state.qtSelected;
  const rev = logic.state.qtRev;
  const detail = useQuery({ queryKey: qtKeys.detail(code, rev), queryFn: () => sales.getQuotation(code, rev ?? undefined), enabled: !!code });
  const back = () => logic.navigate('qt');

  if (detail.isLoading) return <PageMessage text="Memuat Quotation…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  return <QtDetail key={`${detail.data.revision}:${detail.data.version}`} v={v} qt={detail.data} onBack={back} />;
}

function QtDetail({ v, qt, onBack }: ViewProps & { qt: Quotation; onBack: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const actor = useActor();
  const can = useCan();
  const approval = useApprovalCommand();
  const history = useApprovalHistory('QT', qt.code);
  const label = qtLabel(qt);
  const openRev = (rev: number | null) => logic.navigate('qt_detail', { qtSelected: qt.code, qtRev: rev });

  const refresh = () => {
    for (const key of [qtKeys.all, soKeys.all, ['approvals']]) void qc.invalidateQueries({ queryKey: key });
  };
  const done = (msg: string) => (updated: Quotation) => {
    refresh();
    qc.setQueryData(qtKeys.detail(qt.code), updated);
    feedback.toast(msg.replace('{code}', qtLabel(updated)), 'success');
  };
  const send = useSubmit(() => services.sales.sendQuotation(qt.code), { feedback, onSuccess: done('{code} ditandai terkirim ke customer') });
  const accept = useSubmit(() => services.sales.acceptQuotation(qt.code), { feedback, onSuccess: done('{code} diterima customer — siap dibuatkan Sales Order') });
  const lose = useSubmit((reason: string) => services.sales.loseQuotation(qt.code, reason), { feedback, onSuccess: done('{code} ditandai kalah') });
  const revise = useSubmit(() => services.sales.reviseQuotation(qt.code), {
    feedback,
    onSuccess: (updated) => {
      done('{code} dibuat sebagai Draft')(updated);
      openRev(null);
    },
  });
  const remove = useSubmit(() => services.sales.deleteQuotation(qt.code), {
    feedback,
    onSuccess: () => {
      refresh();
      feedback.toast(qt.code + ' dihapus', 'info');
      onBack();
    },
  });
  const convert = useSubmit(() => services.sales.convertQuotation(qt.code), {
    feedback,
    onSuccess: (r) => {
      refresh();
      feedback.toast(`Sales Order ${r.soCode} dibuat dari ${label} — periksa lalu submit ke approval`, 'success');
      logic.navigate('so_detail', { soSelected: r.soCode });
    },
  });

  const perms = actor ? qtPermissions(qt, actor, { canCreateSo: can('sales_order', 'edit') }) : null;
  const acts: ApprovalAction[] = actor && qt.isLatest ? allowedActions(approvable('QT', qt), actor) : [];
  const doc = { type: 'QT' as const, code: qt.code, status: qt.approvalStatus };
  const events = history.data ?? [];
  const busy = send.busy || accept.busy || lose.busy || revise.busy || remove.busy || convert.busy || approval.busy;

  const modal = (spec: { icon: string; tone: 'primary' | 'danger'; title: string; intro: string; lines: string[]; label: string; run: (note: string) => void; note?: string }) =>
    logic.setState({
      modal: {
        icon: spec.icon,
        tone: spec.tone,
        title: spec.title,
        intro: spec.intro,
        lines: spec.lines.map((text) => ({ text })),
        confirmLabel: spec.label,
        ...(spec.note ? { needsNote: true, noteRequired: true, noteLabel: spec.note, notePlaceholder: 'Contoh: harga kompetitor lebih murah 5%' } : {}),
        onConfirm: () => {
          const note = logic.state.modalNote;
          logic.closeModal();
          spec.run(note);
        },
      },
    });

  const total = formatRupiah(qt.total);
  const actions: ReactNode = perms && (
    <>
      {perms.delete && (
        <button style={S.danger} disabled={busy} onClick={() => modal({ icon: '✕', tone: 'danger', title: 'Hapus ' + qt.code, intro: 'Draft quotation ini akan dihapus permanen.', lines: ['Tindakan ini tidak dapat dibatalkan'], label: 'Ya, Hapus', run: () => void remove.run() })}>
          Hapus
        </button>
      )}
      {perms.lose && (
        <button style={S.danger} disabled={busy} onClick={() => modal({ icon: '✕', tone: 'danger', title: 'Tandai Kalah', intro: 'Customer tidak melanjutkan penawaran ' + label + '. Alasannya dipakai untuk laporan win/loss.', lines: ['Status menjadi Kalah dan tidak bisa diubah lagi'], label: 'Tandai Kalah', note: 'Alasan kalah', run: (reason) => void lose.run(reason) })}>
          Kalah
        </button>
      )}
      {perms.print && (
        <button style={S.secondary} disabled={busy} onClick={() => logic.setState({ qtPrint: { code: qt.code, rev: qt.isLatest ? null : qt.revision } })}>
          Cetak
        </button>
      )}
      {perms.edit && (
        <button style={S.secondary} disabled={busy} onClick={() => logic.navigate('qt_new', { qtEdit: qt.code })}>
          Edit Dokumen
        </button>
      )}
      {perms.revise && (
        <button
          style={S.secondary}
          disabled={busy}
          onClick={() =>
            modal({
              icon: '↻',
              tone: 'primary',
              title: 'Buat Revisi',
              intro: `Rev.${qt.revision + 1} dibuat sebagai Draft dengan isi yang sama dan masa berlaku baru mulai hari ini. ${label} menjadi Direvisi.`,
              lines: ['Revisi perlu disetujui SPV lagi sebelum dikirim'],
              label: 'Buat Revisi',
              run: () => void revise.run(),
            })
          }
        >
          Revisi
        </button>
      )}
      <ApprovalActions actions={acts} onAction={(a) => approval.open(doc, a)} approveLabel="Setujui (SPV)" disabled={busy} />
      {perms.send && (
        <button style={S.secondary} disabled={busy} onClick={() => modal({ icon: '↗', tone: 'primary', title: 'Tandai Terkirim', intro: 'Penawaran ' + label + ' sudah dikirim ke ' + qt.customer.name + '.', lines: ['Total ' + total, 'Berlaku s/d ' + formatLocalDate(qt.validUntil)], label: 'Tandai Terkirim', run: () => void send.run() })}>
          Tandai Terkirim
        </button>
      )}
      {perms.accept && (
        <button style={S.primary} disabled={busy} onClick={() => modal({ icon: '✓', tone: 'primary', title: 'Diterima Customer', intro: qt.customer.name + ' menyetujui penawaran ' + label + '.', lines: ['Total ' + total, 'Langkah berikutnya: buat Sales Order'], label: 'Ya, Diterima', run: () => void accept.run() })}>
          Diterima Customer
        </button>
      )}
      {perms.convert && (
        <button
          style={S.primary}
          disabled={busy}
          onClick={() =>
            modal({
              icon: '→',
              tone: 'primary',
              title: 'Buat Sales Order',
              intro: 'Sales Order Draft dibuat dengan item, harga dan diskon dari ' + label + ', bertanggal hari ini.',
              lines: ['SO tetap perlu approval SPV → Manager', 'Stok dan plafon kredit diperiksa di SO'],
              label: 'Buat Sales Order',
              run: () => void convert.run(),
            })
          }
        >
          Buat Sales Order
        </button>
      )}
    </>
  );

  const notices: { tone: 'warn' | 'danger' | 'info'; text: string; linkLabel?: string; onLink?: () => void }[] = [];
  if (!qt.isLatest) notices.push({ tone: 'info', text: `Anda melihat ${label} yang sudah direvisi (hanya baca).`, linkLabel: 'Buka revisi terbaru', onLink: () => openRev(null) });
  if (bundlingNote(qt.lines)) notices.push({ tone: 'info', text: bundlingNote(qt.lines) });
  if (qt.status === 'expired') notices.push({ tone: 'warn', text: `Masa berlaku penawaran habis pada ${formatLocalDate(qt.validUntil)}. Buat revisi untuk memperpanjang, atau tandai kalah.` });
  if (qt.status === 'lost') notices.push({ tone: 'danger', text: 'Kalah: ' + qt.lostReason });
  if (qt.creditWarning) {
    const w = qt.creditWarning;
    notices.push({ tone: 'warn', text: `Piutang terbuka ${formatRupiah(w.openReceivables)} + penawaran ini melewati plafon kredit ${formatRupiah(w.creditLimit)} sebesar ${formatRupiah(w.exceededBy)}. Penawaran tetap bisa diproses, tetapi Sales Order-nya akan ditolak bila plafon masih terlampaui.` });
  }
  if (!qt.customer.isActive && qt.isLatest && !['converted', 'lost'].includes(qt.status)) notices.push({ tone: 'danger', text: `Customer ${qt.customer.name} nonaktif: quotation ini tidak bisa diajukan atau dibuatkan Sales Order.` });

  const approved = qt.approvalStatus === 'approved';
  const qtD = {
    code: qt.code,
    revLabel: qt.revision > 0 ? 'Rev.' + qt.revision : '',
    statusLabel: qt.statusLabel,
    badgeStyle: sx.badge(statusBadge(qt), 'md'),
    cust: qt.customer.name,
    date: formatLocalDate(qt.date),
    actions,
    notices,
    rejection: <RejectionNotice rejection={qt.approvalStatus === 'rejected' ? lastRejection(events) : null} />,
    steps: stepRows(approved ? qtProgressSteps(qt.status) : approvalSteps('QT', qt.approvalStatus)),
    fields: [
      { label: 'Customer', value: qt.customer.code + ' · ' + qt.customer.name },
      { label: 'Sales PIC', value: qt.pic || '—' },
      { label: 'Branch', value: BRANCH_NAME[qt.branch] ?? qt.branch },
      { label: 'Tanggal', value: formatLocalDate(qt.date) },
      { label: 'Berlaku s/d', value: formatLocalDate(qt.validUntil) },
      { label: 'Termin', value: qt.term },
      { label: 'Plafon Kredit', value: qt.customer.creditLimit ? formatRupiah(qt.customer.creditLimit) : 'Tanpa batas' },
      { label: 'Disetujui SPV', value: qt.approvedBy ? qt.approvedBy.name : '—' },
      qt.salesOrder
        ? { label: 'Sales Order', value: qt.salesOrder.code, onClick: () => logic.navigate('so_detail', { soSelected: qt.salesOrder!.code }) }
        : { label: 'Dibuat oleh', value: qt.createdBy ?? '—' },
    ],
    lines: qt.lines.map((l) => ({
      name: l.itemName,
      code: l.itemCode,
      stock: 'stok ' + formatQty(l.stockAvailable),
      qty: formatQty(l.qty) + ' ' + l.uom,
      price: formatDecimal(l.price),
      disc: formatDecimal(l.disc) + '%',
      subtotal: formatDecimal(l.amount),
    })),
    subFmt: formatRupiah(qt.subtotal),
    ppnFmt: formatRupiah(qt.vat),
    totalFmt: total,
    terms: qt.terms
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean),
    note: qt.note,
    revisions: [...qt.revisions].reverse().map((r) => ({
      label: 'Rev.' + r.revision,
      meta: `${formatLocalDate(r.date)} · ${r.statusLabel} · ${formatRupiah(r.total)}`,
      current: r.revision === qt.revision,
      onOpen: () => openRev(r.revision === qt.revisions[qt.revisions.length - 1].revision ? null : r.revision),
    })),
    log: logRows(timeline(events, { by: qt.createdBy, date: qt.date, at: qt.createdAt })),
  };

  const failed = send.banner ?? accept.banner ?? lose.banner ?? revise.banner ?? remove.banner ?? convert.banner ?? approval.banner;
  const clear = () => {
    for (const s of [send, accept, lose, revise, remove, convert]) s.clearBanner();
    approval.clearBanner();
  };
  return (
    <>
      <ErrorBanner {...bannerOf(failed)} onClose={clear} />
      <FieldSummary errors={lose.errors} />
      <QuotationDetail v={{ ...v, qtD, gotoQtList: onBack }} />
    </>
  );
}

// ---------- print ----------

const STAMP: Partial<Record<Quotation['status'], string>> = { superseded: 'DIREVISI', expired: 'KEDALUWARSA', lost: 'KALAH' };

/** A4 penawaran harga; opened via `qtPrint` (only approved quotations can be printed). */
export function QuotationPrintOverlay({ v }: ViewProps) {
  const { logic } = useApp();
  const sales = useSales();
  const target = logic.state.qtPrint;
  const doc = useQuery({ queryKey: qtKeys.print(target?.code ?? '', target?.rev ?? null), queryFn: () => sales.printQuotation(target!.code, target!.rev ?? undefined), enabled: !!target });
  if (!target || !doc.data) return null;
  return <QtPrint key={`${target.code}:${target.rev}`} v={v} p={doc.data} onSaved={async () => void (await doc.refetch({ throwOnError: true }))} />;
}

function QtPrint({ v, p, onSaved }: ViewProps & { p: QuotationPrintData; onSaved: () => Promise<void> }) {
  const { logic } = useApp();
  const sales = useSales();
  const qc = useQueryClient();
  const actor = useActor();
  const can = useCan();
  const canEdit = !!actor && can('quotation', 'edit') && qtPermissions(p, actor, { canCreateSo: false }).layout;
  const bundling = usePrintBundling(p.lines, canEdit, async (layout) => {
    await sales.setQuotationLayout(p.code, layout);
    void qc.invalidateQueries({ queryKey: qtKeys.all, refetchType: 'active' });
    await onSaved();
  });
  const address = [p.customer.address, p.customer.city].filter(Boolean).join(', ');
  return (
    <QuotationPrint
      v={{
        ...v,
        closeQtPrint: () => logic.setState({ qtPrint: null }),
        doPrintNow: () => void bundling.print(),
        openBundling: bundling.openPanel,
        bundlePanel: bundling.panel,
        qtPrintDoc: {
          company: p.company,
          code: p.code,
          revLabel: p.revision > 0 ? 'Rev.' + p.revision : '',
          customer: { code: p.customer.code, name: p.customer.name, attn: p.customer.pic, address },
          date: formatLocalDate(p.date),
          validUntil: formatLocalDate(p.validUntil),
          term: p.term,
          // Customer PIC is the customer's contact person ("Up."); the sender signs as the quotation's author.
          sales: p.createdBy || '—',
          branch: BRANCH_NAME[p.branch] ?? p.branch,
          lines: bundling.rows.map((l, i) => ({
            no: i + 1,
            name: l.itemName,
            code: l.itemCode,
            qty: formatQty(l.qty),
            uom: l.uom,
            price: l.price === null ? '–' : formatDecimal(l.price),
            disc: l.disc === null ? '–' : formatDecimal(l.disc) + '%',
            amount: formatDecimal(l.amount),
          })),
          subFmt: formatRupiah(p.subtotal),
          ppnFmt: formatRupiah(p.vat),
          withVat: p.withVat,
          totalFmt: formatRupiah(p.total),
          terbilang: p.terbilang,
          terms: p.terms
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean),
          approval: p.approvedBy ? `Disetujui SPV: ${p.approvedBy.name} · ${formatInstant(p.approvedBy.at)}` : 'Belum disetujui SPV',
          stamp: STAMP[p.status] ?? '',
        },
      }}
    />
  );
}
