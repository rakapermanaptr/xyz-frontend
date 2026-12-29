import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useCan } from '../../../app/session';
import { useFeedback } from '../../../app/feedback';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { CustomerDetail } from '../../../pages/master-data/CustomerDetail';
import { CustomerList } from '../../../pages/master-data/CustomerList';
import { CustomerNew } from '../../../pages/master-data/CustomerNew';
import { formatDecimal, formatQty, formatRupiah, statusBadge } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { useDebounced, useForm } from '../../../shared/ui/hooks';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { CITIES, CUSTOMER_TYPES, customerToForm, outstanding, partyAvatar, withStored, type Customer, type CustomerForm } from '../domain/master';
import { customerKeys } from './keys';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { mapFieldErrors } from '../../../shared/ui/field-errors';

const TYPE_COLOR: Record<string, { bg: string; fg: string }> = {
  Dealer: { bg: '#EEF2FF', fg: '#3B5BF6' },
  Workshop: { bg: '#FEF3C7', fg: '#B45309' },
  Retail: { bg: '#DCFCE7', fg: '#16A34A' },
};
const PAGE_SIZE = 20;

function useMaster() {
  return useApp().services.master;
}

export function CustomerListPage({ v }: ViewProps) {
  const can = useCan();
  const { logic } = useApp();
  const master = useMaster();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.custQuery.trim());
  const type = logic.state.custType;
  const filter = { q: q || undefined, type: type === 'all' ? undefined : type };

  const list = useQuery({
    queryKey: customerKeys.list({ ...filter, page }),
    queryFn: () => master.listCustomers({ ...filter, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: customerKeys.count({ q }),
    queryFn: async () => {
      const base = { q: q || undefined };
      const [all, active, ...byType] = await Promise.all([
        master.countCustomers(base),
        master.countCustomers({ ...base, active: 'true' }),
        ...CUSTOMER_TYPES.map((t) => master.countCustomers({ ...base, type: t })),
      ]);
      return { all, active, byType: Object.fromEntries(CUSTOMER_TYPES.map((t, i) => [t, byType[i]])) as Record<string, number> };
    },
  });
  const ar = useQuery({ queryKey: ['reports', 'ar-aging'], queryFn: () => master.receivables() });

  const c = counts.data;
  const rows = (list.data?.data ?? []).map((cu, i) => ({
    code: cu.code,
    name: cu.name,
    type: cu.type,
    pic: cu.pic,
    city: cu.city,
    term: cu.term,
    limit: cu.unlimitedCredit ? 'Unlimited' : formatRupiah(cu.creditLimit),
    rowStyle: sx.row(i),
    typeStyle: sx.badge(TYPE_COLOR[cu.type] ?? { bg: '#F1F5F9', fg: '#64748B' }),
    statusStyle: sx.activeText(cu.isActive),
    dotStyle: sx.activeDot(cu.isActive),
    statusLabel: cu.isActive ? 'Aktif' : 'Nonaktif',
    onDetail: () => logic.navigate('customer_detail', { custSelected: cu.code, custInvOpen: null }),
  }));
  const pills = [{ key: 'all', label: 'Semua' }, ...CUSTOMER_TYPES.map((t) => ({ key: t, label: t }))].map((p) => {
    const active = type === p.key;
    return {
      label: p.label,
      count: (p.key === 'all' ? c?.all : c?.byType[p.key]) ?? 0,
      style: sx.pill(active),
      countStyle: sx.pillCount(active),
      onClick: () => {
        setPage(1);
        logic.setState({ custType: p.key });
      },
    };
  });
  const stats = [
    { label: 'Total Customer', value: formatDecimal(c?.all ?? 0), note: (c?.active ?? 0) + ' aktif' },
    { label: 'Dealer', value: formatDecimal(c?.byType.Dealer ?? 0), note: 'segmen dealer' },
    { label: 'Workshop', value: formatDecimal(c?.byType.Workshop ?? 0), note: 'segmen workshop' },
    { label: 'Piutang Aktif', value: formatRupiah(ar.data?.total ?? '0'), note: 'total AR outstanding' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <CustomerList
        v={{
          ...v,
          custQuery: logic.state.custQuery,
          canEditMaster: can('master_data', 'edit'),
          custStats: stats,
          custPills: pills,
          custRows: rows,
          custListEmpty: !list.isLoading && rows.length === 0,
          onCustQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ custQuery: e.target.value });
          },
          onAddCust: () => logic.navigate('customer_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

export function CustomerDetailPage({ v }: ViewProps) {
  const can = useCan();
  const { logic } = useApp();
  const master = useMaster();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const code = logic.state.custSelected;
  const openInv = logic.state.custInvOpen;

  const detail = useQuery({ queryKey: customerKeys.detail(code), queryFn: () => master.getCustomer(code) });
  const invoices = useQuery({ queryKey: ['invoices', 'of-customer', code], queryFn: () => master.invoicesOf(code) });
  const lines = useQuery({
    queryKey: ['invoices', 'lines', openInv],
    queryFn: () => master.invoiceLines(openInv!),
    enabled: !!openInv,
  });
  const toggle = useSubmit((cu: Customer) => master.setCustomerActive(cu.code, !cu.isActive), {
    feedback,
    onSuccess: (cu) => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
      feedback.toast(cu.name + ' kini ' + (cu.isActive ? 'Aktif' : 'Nonaktif'), cu.isActive ? 'success' : 'info');
    },
    refetch: () => detail.refetch(),
  });

  const back = () => logic.navigate('customer');
  if (detail.isLoading) return <PageMessage text="Memuat customer…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;

  const cu = detail.data;
  const inv = invoices.data?.data ?? [];
  const tc = TYPE_COLOR[cu.type] ?? { bg: '#F1F5F9', fg: '#64748B' };
  const confirmToggle = () => {
    const next = !cu.isActive;
    logic.setState({
      modal: {
        icon: next ? '✓' : '✕',
        tone: next ? 'primary' : 'danger',
        title: (next ? 'Aktifkan' : 'Nonaktifkan') + ' Customer',
        intro: 'Status ' + cu.name + ' akan diubah menjadi ' + (next ? 'Aktif' : 'Nonaktif') + '. Tindakan ini:',
        lines: next
          ? [{ text: 'Mengizinkan pembuatan Sales Order baru' }, { text: 'Menampilkan customer di daftar pilihan transaksi' }]
          : [{ text: 'Memblokir pembuatan Sales Order baru' }, { text: 'Riwayat & piutang berjalan tetap tersimpan' }],
        confirmLabel: next ? 'Ya, Aktifkan' : 'Ya, Nonaktifkan',
        onConfirm: () => {
          logic.closeModal();
          void toggle.run(cu);
        },
      },
    });
  };

  const custD = {
    code: cu.code,
    name: cu.name,
    type: cu.type,
    active: cu.isActive,
    statusLabel: cu.isActive ? 'Aktif' : 'Nonaktif',
    typeStyle: sx.badge(tc, 'md'),
    avatar: partyAvatar(cu.name),
    fields: [
      { label: 'Contact Person', value: cu.pic || '—' },
      { label: 'Telepon', value: cu.phone || '—' },
      { label: 'Email', value: cu.email || '—' },
      { label: 'Kota', value: cu.city || '—' },
      { label: 'Alamat', value: cu.address || '—' },
      { label: 'NPWP', value: cu.npwp || '—' },
      { label: 'Termin', value: cu.term },
      { label: 'PPN', value: cu.isPpn ? 'PPN 11%' : 'Non-PPN' },
    ],
    limitFmt: cu.unlimitedCredit ? 'Unlimited' : formatRupiah(cu.creditLimit),
    arFmt: formatRupiah(outstanding(inv)),
    invCountFmt: formatDecimal(inv.length),
    toggleLabel: cu.isActive ? 'Nonaktifkan Customer' : 'Aktifkan Customer',
    toggleStyle:
      'white-space:nowrap; font-family:inherit; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; cursor:pointer; background:#fff; border:1px solid ' +
      (cu.isActive ? '#FCA5A5' : '#A7F3D0') +
      '; color:' +
      (cu.isActive ? '#DC2626' : '#15803D') +
      ';',
    onToggleStatus: confirmToggle,
    onEdit: () => logic.navigate('customer_edit', { custSelected: cu.code }),
    invRows: inv.map((d) => {
      const open = openInv === d.code;
      return {
        code: d.code,
        date: d.date,
        total: formatRupiah(d.total),
        sisa: formatRupiah(d.remaining),
        statusLabel: d.statusLabel,
        ppnFmt: formatRupiah(d.vat),
        badgeStyle: sx.badge(statusBadge(d)),
        rowStyle: 'border-top:1px solid #F1F5F9; background:' + (open ? '#F8FAFC' : '#fff') + ';',
        expanded: open,
        caretStyle:
          'display:inline-block; font-size:11px; color:#94A3B8; transition:transform .15s ease; transform:rotate(' + (open ? '90deg' : '0deg') + ');',
        onToggle: () => logic.setState({ custInvOpen: open ? null : d.code }),
        items: open
          ? (lines.data ?? []).map((l) => ({
              name: l.itemName,
              code: l.itemCode,
              uom: l.uom,
              qty: formatQty(l.qty) + ' ' + l.uom,
              price: formatRupiah(l.price),
              sub: formatRupiah(l.amount),
            }))
          : [],
      };
    }),
    hasInv: inv.length > 0,
  };

  return <CustomerDetail v={{ ...v, custD, gotoCustList: back, canEditMaster: can('master_data', 'edit') }} />;
}

const CUSTOMER_FIELDS = { creditLimit: 'limit', isPpn: 'ppn', isActive: 'active' };
const TERMS = ['COD', 'Net 14', 'Net 30', 'Net 60'];

const EMPTY_CUSTOMER: CustomerForm = {
  name: '',
  type: 'Dealer',
  pic: '',
  phone: '',
  email: '',
  city: 'Jakarta',
  address: '',
  npwp: '',
  term: 'Net 30',
  limit: '0',
  unlimited: false,
  ppn: 'PPN 11%',
  active: 'true',
};

export function CustomerNewPage({ v }: ViewProps) {
  const { logic } = useApp();
  const master = useMaster();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const { form, on } = useForm<CustomerForm>(EMPTY_CUSTOMER);
  const save = useSubmit(() => master.createCustomer(form), {
    feedback,
    values: form,
    onSuccess: (cu) => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
      feedback.toast('Customer "' + cu.name + '" (' + cu.code + ') berhasil ditambahkan', 'success');
      logic.navigate('customer_detail', { custSelected: cu.code, custInvOpen: null });
    },
  });

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <CustomerNew
        v={{
          ...v,
          custForm: form as never,
          custH: on as never,
          custLimitOn: !form.unlimited,
          custLimitOff: form.unlimited,
          custNewCode: 'otomatis',
          custErr: mapFieldErrors(save.errors, CUSTOMER_FIELDS),
          custCities: [...CITIES],
          custTerms: TERMS,
          saveCust: () => void save.run(),
          gotoCustList: () => logic.navigate('customer'),
        }}
      />
    </>
  );
}

export function CustomerEditPage({ v }: ViewProps) {
  const { logic } = useApp();
  const master = useMaster();
  const code = logic.state.custSelected;
  const detail = useQuery({ queryKey: customerKeys.detail(code), queryFn: () => master.getCustomer(code), enabled: !!code });
  const back = () => logic.navigate('customer_detail', { custSelected: code });

  if (detail.isLoading) return <PageMessage text="Memuat customer…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: a reload after VERSION_CONFLICT re-fills the form from the newest data.
  return <CustomerEditForm key={detail.data.version} v={v} customer={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function CustomerEditForm({ v, customer, onBack, onReload }: ViewProps & { customer: Customer; onBack: () => void; onReload: () => void }) {
  const { logic } = useApp();
  const master = useMaster();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const { form, on } = useForm<CustomerForm>(customerToForm(customer));
  const save = useSubmit(() => master.updateCustomer(customer.code, form, customer.version), {
    feedback,
    values: form,
    onSuccess: (cu) => {
      // Everything: documents and reports show the customer's current name and contact.
      qc.invalidateQueries();
      qc.setQueryData(customerKeys.detail(cu.code), cu);
      feedback.toast('Perubahan ' + cu.code + ' disimpan', 'success');
      logic.navigate('customer_detail', { custSelected: cu.code });
    },
    refetch: onReload,
  });

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <CustomerNew
        v={{
          ...v,
          custEditing: true,
          custForm: form as never,
          custH: on as never,
          custLimitOn: !form.unlimited,
          custLimitOff: form.unlimited,
          custNewCode: customer.code,
          custErr: mapFieldErrors(save.errors, CUSTOMER_FIELDS),
          custCities: withStored(CITIES, customer.city),
          custTerms: withStored(TERMS, customer.term),
          saveCust: () => void save.run(),
          gotoCustList: onBack,
        }}
      />
    </>
  );
}
