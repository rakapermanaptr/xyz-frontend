import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useCan } from '../../../app/session';
import { useFeedback } from '../../../app/feedback';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { SupplierDetail } from '../../../pages/master-data/SupplierDetail';
import { SupplierList } from '../../../pages/master-data/SupplierList';
import { SupplierNew } from '../../../pages/master-data/SupplierNew';
import { formatDecimal, formatRupiah, statusBadge } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { useDebounced, useForm } from '../../../shared/ui/hooks';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { countryName, COUNTRIES, HOME_COUNTRY } from '../domain/countries';
import { CITIES, cityForCountry, outstanding, partyAvatar, supplierToForm, withStored, type Supplier, type SupplierForm } from '../domain/master';
import { supplierKeys } from './keys';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { mapFieldErrors } from '../../../shared/ui/field-errors';

const PAGE_SIZE = 20;
const CAT_STYLE = { bg: '#EEF2FF', fg: '#3B5BF6' };

export function SupplierListPage({ v }: ViewProps) {
  const can = useCan();
  const { logic, services } = useApp();
  const master = services.master;
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.supQuery.trim());

  const list = useQuery({
    queryKey: supplierKeys.list({ q, page }),
    queryFn: () => master.listSuppliers({ q: q || undefined, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const summary = useQuery({
    queryKey: ['suppliers', 'summary'],
    queryFn: async () => {
      const [active, principal, distributor, ap, bills] = await Promise.all([
        master.listSuppliers({ active: 'true', pageSize: 1 }),
        master.listSuppliers({ category: 'Principal', pageSize: 1 }),
        master.listSuppliers({ category: 'Distributor', pageSize: 1 }),
        master.payables(),
        master.countBills(),
      ]);
      return {
        active: active.meta.total,
        main: principal.meta.total + distributor.meta.total,
        ap: ap.total,
        bills,
      };
    },
  });

  const s = summary.data;
  const rows = (list.data?.data ?? []).map((sp, i) => ({
    code: sp.code,
    name: sp.name,
    cat: sp.category,
    pic: sp.pic,
    city: [sp.city, countryName(sp.country)].filter(Boolean).join(', '),
    term: sp.term,
    rowStyle: sx.row(i),
    catStyle: sx.badge(CAT_STYLE),
    statusStyle: sx.activeText(sp.isActive),
    dotStyle: sx.activeDot(sp.isActive),
    statusLabel: sp.isActive ? 'Aktif' : 'Nonaktif',
    onDetail: () => logic.navigate('supplier_detail', { supSelected: sp.code }),
  }));
  const stats = [
    { label: 'Total Supplier', value: formatDecimal(list.data?.meta.total ?? 0), note: (s?.active ?? 0) + ' aktif' },
    { label: 'Principal / Distributor', value: formatDecimal(s?.main ?? 0), note: 'pemasok utama' },
    { label: 'Hutang Aktif', value: formatRupiah(s?.ap ?? '0'), note: 'total AP outstanding' },
    { label: 'Tagihan AP', value: formatDecimal(s?.bills ?? 0), note: 'akumulasi tagihan' },
  ];

  return (
    <>
      <ErrorBanner error={list.error} />
      <SupplierList
        v={{
          ...v,
          supQuery: logic.state.supQuery,
          canEditMaster: can('master_data', 'edit'),
          supStats: stats,
          supRows: rows,
          supListEmpty: !list.isLoading && rows.length === 0,
          onSupQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ supQuery: e.target.value });
          },
          onAddSup: () => logic.navigate('supplier_new'),
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}

export function SupplierDetailPage({ v }: ViewProps) {
  const can = useCan();
  const { logic, services } = useApp();
  const master = services.master;
  const code = logic.state.supSelected;
  const detail = useQuery({ queryKey: supplierKeys.detail(code), queryFn: () => master.getSupplier(code) });
  const bills = useQuery({ queryKey: ['payables', 'of-supplier', code], queryFn: () => master.billsOf(code) });

  const back = () => logic.navigate('supplier');
  if (detail.isLoading) return <PageMessage text="Memuat supplier…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;

  const sp = detail.data;
  const docs = bills.data?.data ?? [];
  const supD = {
    code: sp.code,
    name: sp.name,
    cat: sp.category,
    active: sp.isActive,
    statusLabel: sp.isActive ? 'Aktif' : 'Nonaktif',
    catStyle: sx.badge(CAT_STYLE, 'md'),
    avatar: partyAvatar(sp.name),
    fields: [
      { label: 'Contact Person', value: sp.pic || '—' },
      { label: 'Telepon', value: sp.phone || '—' },
      { label: 'Email', value: sp.email || '—' },
      { label: 'Negara', value: countryName(sp.country) },
      { label: 'Kota', value: sp.city || '—' },
      { label: 'Alamat', value: sp.address || '—' },
      { label: 'NPWP', value: sp.npwp || '—' },
      { label: 'Termin', value: sp.term },
    ],
    apFmt: formatRupiah(outstanding(docs)),
    billCountFmt: formatDecimal(docs.length),
    billRows: docs.map((d) => ({
      code: d.code,
      date: d.date,
      grn: d.refs.join(', ') || '—',
      total: formatRupiah(d.total),
      sisa: formatRupiah(d.remaining),
      statusLabel: d.statusLabel,
      badgeStyle: sx.badge(statusBadge(d)),
    })),
    hasBill: docs.length > 0,
    onEdit: () => logic.navigate('supplier_edit', { supSelected: sp.code }),
  };
  return <SupplierDetail v={{ ...v, supD, gotoSupList: back, canEditMaster: can('master_data', 'edit') }} />;
}

const SUPPLIER_FIELDS = { category: 'cat', isActive: 'active' };
const TERMS = ['COD', 'Net 14', 'Net 30', 'Net 60'];

/** Supplier form state; choosing a country also adjusts the city. */
function useSupplierForm(initial: SupplierForm) {
  const { form, setForm, on } = useForm<SupplierForm>(initial);
  const country = (e: FieldEvent) => {
    const next = e.target.value;
    setForm((f) => ({ ...f, country: next, city: cityForCountry(next, f.city, initial) }));
  };
  const vals = {
    supForm: form as never,
    supH: { ...on, country } as never,
    supCountries: COUNTRIES,
    // Abroad the city is typed: null instead of a list.
    supCities: form.country === HOME_COUNTRY ? withStored(CITIES, initial.country === HOME_COUNTRY ? initial.city : '') : null,
    supTerms: withStored(TERMS, initial.term),
  };
  return { form, vals };
}

const EMPTY_SUPPLIER: SupplierForm = {
  name: '',
  cat: 'Distributor',
  pic: '',
  phone: '',
  email: '',
  country: HOME_COUNTRY,
  city: 'Jakarta',
  address: '',
  npwp: '',
  term: 'Net 30',
  active: 'true',
};

export function SupplierNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const { form, vals } = useSupplierForm(EMPTY_SUPPLIER);
  const save = useSubmit(() => services.master.createSupplier(form), {
    feedback,
    values: form,
    onSuccess: (sp) => {
      qc.invalidateQueries({ queryKey: supplierKeys.all });
      feedback.toast('Supplier "' + sp.name + '" (' + sp.code + ') berhasil ditambahkan', 'success');
      logic.navigate('supplier_detail', { supSelected: sp.code });
    },
  });

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <SupplierNew
        v={{
          ...v,
          ...vals,
          supNewCode: 'otomatis',
          supErr: mapFieldErrors(save.errors, SUPPLIER_FIELDS),
          saveSup: () => void save.run(),
          gotoSupList: () => logic.navigate('supplier'),
        }}
      />
    </>
  );
}

export function SupplierEditPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const code = logic.state.supSelected;
  const detail = useQuery({ queryKey: supplierKeys.detail(code), queryFn: () => services.master.getSupplier(code), enabled: !!code });
  const back = () => logic.navigate('supplier_detail', { supSelected: code });

  if (detail.isLoading) return <PageMessage text="Memuat supplier…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: a reload after VERSION_CONFLICT re-fills the form from the newest data.
  return <SupplierEditForm key={detail.data.version} v={v} supplier={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function SupplierEditForm({ v, supplier, onBack, onReload }: ViewProps & { supplier: Supplier; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const { form, vals } = useSupplierForm(supplierToForm(supplier));
  const save = useSubmit(() => services.master.updateSupplier(supplier.code, form, supplier.version), {
    feedback,
    values: form,
    onSuccess: (sp) => {
      // Everything: documents and reports show the supplier's current name and contact.
      qc.invalidateQueries();
      qc.setQueryData(supplierKeys.detail(sp.code), sp);
      feedback.toast('Perubahan ' + sp.code + ' disimpan', 'success');
      logic.navigate('supplier_detail', { supSelected: sp.code });
    },
    refetch: onReload,
  });

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <SupplierNew
        v={{
          ...v,
          ...vals,
          supEditing: true,
          supNewCode: supplier.code,
          supErr: mapFieldErrors(save.errors, SUPPLIER_FIELDS),
          saveSup: () => void save.run(),
          gotoSupList: onBack,
        }}
      />
    </>
  );
}
