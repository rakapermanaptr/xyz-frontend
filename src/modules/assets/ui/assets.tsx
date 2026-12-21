import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { FixedAssetDetail } from '../../../pages/fixed-assets/FixedAssetDetail';
import { FixedAssetList } from '../../../pages/fixed-assets/FixedAssetList';
import { FixedAssetNew } from '../../../pages/fixed-assets/FixedAssetNew';
import { formatDecimal, formatInstant, formatLocalDate, isDecimalString, localDateOf, toDec } from '../../../shared/domain';
import { BTN_PRIMARY, INPUT } from '../../../shared/ui/controls';
import { BRANCH_NAME } from '../../../shared/ui/documents';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldSummary } from '../../../shared/ui/FieldSummary';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { useSession } from '../../auth';
import {
  ASSET_CATEGORIES,
  assetPreview,
  assetToForm,
  canRunDepreciation,
  CATEGORY_COLOR,
  monthLabel,
  newAssetForm,
  openingValues,
  previousPeriod,
  withCategory,
  type AssetForm,
  type FixedAsset,
} from '../domain/assets';
import { assetKeys } from './keys';
import { Icon } from '../../../shared/ui/Icon';


function useAssets() {
  return useApp().services.assets;
}

const pill = (active: boolean) =>
  'display:flex; align-items:center; gap:6px; border:none; font-family:inherit; font-size:12px; font-weight:600; padding:6px 12px; border-radius:8px; cursor:pointer; white-space:nowrap; background:' +
  (active ? '#3B5BF6' : 'transparent') +
  '; color:' +
  (active ? '#fff' : '#64748B') +
  ';';
const pillCount = (active: boolean) =>
  "font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; padding:1px 6px; border-radius:20px; background:" +
  (active ? 'rgba(255,255,255,.22)' : '#F1F5F9') +
  '; color:' +
  (active ? '#fff' : '#94A3B8') +
  ';';
const statusStyle = (fully: boolean, size: 11 | 12 = 11) =>
  'display:inline-block; font-size:' +
  size +
  'px; font-weight:600; padding:4px ' +
  (size === 11 ? 9 : 11) +
  'px; border-radius:20px; background:' +
  (fully ? '#F1F5F9; color:#64748B;' : '#DCFCE7; color:#16A34A;');
/** Whole rupiah: schedule amounts carry cents that only clutter the tables. */
const rp = (v: string) => 'Rp ' + formatDecimal(v, 0);
const pct = (p: string) => formatDecimal(p, 0) + '%';

export function AssetListPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const assets = useAssets();
  const can = useCan();
  const branch = useBranchParam();
  const role = useSession(services.auth.session).user?.role;
  const q = logic.state.asetQuery.trim();
  const cat = logic.state.asetCat;
  // One request per search/branch: category pills count client-side, the list is small (no paging).
  const list = useQuery({ queryKey: assetKeys.list({ q, branch }), queryFn: () => assets.list({ q: q || undefined, branch }), placeholderData: keepPreviousData });
  const all = list.data?.data ?? [];
  const counts: Record<string, number> = { all: all.length };
  for (const a of all) counts[a.category] = (counts[a.category] ?? 0) + 1;
  const shown = cat === 'all' ? all : all.filter((a) => a.category === cat);
  const meta = list.data?.meta;
  const asOf = all[0]?.asOf ?? localDateOf(new Date()).slice(0, 7);

  return (
    <>
      {canRunDepreciation(role, can('accounting', 'edit')) && <DepreciationPanel />}
      <ErrorBanner error={list.error} />
      <FixedAssetList
        v={{
          ...v,
          asetStats: [
            { label: 'Total Aset', value: formatDecimal(meta?.total ?? 0) + ' unit', note: 'sesuai pencarian & cabang' },
            { label: 'Nilai Perolehan', value: rp(meta?.cost ?? '0'), note: 'harga perolehan total' },
            { label: 'Akm. Penyusutan', value: rp(meta?.accumulated ?? '0'), note: 's/d ' + monthLabel(asOf) },
            { label: 'Nilai Buku', value: rp(meta?.bookValue ?? '0'), note: 'book value berjalan' },
          ],
          asetPills: ['all', ...ASSET_CATEGORIES.filter((c) => counts[c] || c === cat)].map((key) => ({
            label: key === 'all' ? 'Semua' : key,
            count: counts[key] ?? 0,
            style: pill(cat === key),
            countStyle: pillCount(cat === key),
            onClick: () => logic.setState({ asetCat: key }),
          })),
          asetRows: shown.map((a, i) => ({
            code: a.code,
            name: a.name,
            cat: a.category,
            acq: formatLocalDate(a.acquisitionDate),
            life: a.lifeYears + ' th',
            cost: rp(a.cost),
            annual: rp(a.annualDepreciation),
            accum: rp(a.accumulated),
            book: rp(a.bookValue),
            status: a.disposedAt ? 'Dilepas' : a.fullyDepreciated ? 'Susut Penuh' : 'Aktif',
            rowStyle: sx.row(i),
            catStyle: 'display:inline-flex; align-items:center; gap:8px; font-size:13px; font-weight:500; color:#475569;',
            dotStyle: 'width:8px; height:8px; border-radius:2px; background:' + (CATEGORY_COLOR[a.category] ?? '#64748B') + ';',
            statusStyle: statusStyle(a.fullyDepreciated || !!a.disposedAt),
            onDetail: () => logic.navigate('aset_detail', { asetSelected: a.code, asetSchedView: 'tahun' }),
          })),
          asetListEmpty: !list.isLoading && shown.length === 0,
          asetQuery: logic.state.asetQuery,
          onAsetQuery: (e: FieldEvent) => logic.setState({ asetQuery: e.target.value }),
          asetCanCreate: can('accounting', 'edit'),
          onAddAset: () => logic.navigate('aset_new', { asetEditCode: '' }),
        }}
      />
    </>
  );
}

/** Monthly depreciation run (Manager/Admin): one journal per branch, once per period. */
function DepreciationPanel() {
  const assets = useAssets();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const thisMonth = localDateOf(new Date()).slice(0, 7);
  const [period, setPeriod] = useState(previousPeriod(thisMonth));
  const year = Number(period.slice(0, 4));
  const runs = useQuery({ queryKey: [...assetKeys.runs, year], queryFn: () => assets.listRuns(year) });
  const done = (runs.data ?? []).filter((r) => r.period === period);
  const options: string[] = [];
  for (let p = thisMonth, i = 0; i < 18; i++, p = previousPeriod(p)) options.push(p);
  const run = useSubmit(() => assets.runDepreciation(period), {
    feedback,
    onSuccess: (r) => {
      for (const key of [assetKeys.all, assetKeys.runs, ['journals'], ['reports']]) void qc.invalidateQueries({ queryKey: key });
      feedback.toast('Penyusutan ' + monthLabel(r.period, true) + ' diposting: ' + r.runs.map((x) => x.journal).join(', ') + ' · total ' + rp(r.total), 'success');
    },
    refetch: () => void runs.refetch(),
  });

  return (
    <>
      <ErrorBanner error={run.banner ?? runs.error} onClose={run.clearBanner} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 16px', marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Penyusutan bulanan</span>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} style={{ ...INPUT, width: 170, padding: '8px 10px' }}>
          {options.map((p) => (
            <option key={p} value={p}>
              {monthLabel(p, true)}
            </option>
          ))}
        </select>
        {done.length > 0 ? (
          <span style={{ fontSize: 13, color: '#15803D' }}>
            <Icon name="check" size={14} stroke={2} style={{ display: 'inline-block', verticalAlign: '-2px', marginRight: 6 }} />Sudah dijalankan · {done.map((r) => r.branch + ' ' + r.journal + ' (' + rp(r.amount) + ')').join(' · ')} · {formatInstant(done[0].createdAt)}
          </span>
        ) : (
          <span style={{ fontSize: 13, color: '#94A3B8' }}>Belum dijalankan — membuat satu jurnal penyusutan per cabang, tanggal akhir bulan.</span>
        )}
        <div style={{ flex: 1 }} />
        <button
          disabled={run.busy || done.length > 0 || runs.isLoading}
          onClick={() => void run.run()}
          style={{ ...BTN_PRIMARY, padding: '8px 16px', opacity: run.busy || done.length > 0 || runs.isLoading ? 0.5 : 1 }}
        >
          Jalankan Penyusutan
        </button>
      </div>
    </>
  );
}

export function AssetDetailPage({ v }: ViewProps) {
  const { logic } = useApp();
  const assets = useAssets();
  const can = useCan();
  const code = logic.state.asetSelected ?? '';
  const monthly = logic.state.asetSchedView === 'bulan';
  const detail = useQuery({ queryKey: assetKeys.detail(code), queryFn: () => assets.get(code), enabled: !!code });
  const byYear = useQuery({ queryKey: assetKeys.schedule(code, 'year'), queryFn: () => assets.scheduleByYear(code), enabled: !!code });
  const byMonth = useQuery({ queryKey: assetKeys.schedule(code, 'month'), queryFn: () => assets.scheduleByMonth(code), enabled: !!code && monthly });
  const back = () => logic.navigate('aset');

  if (detail.isLoading) return <PageMessage text="Memuat aset…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  const a = detail.data;
  const col = CATEGORY_COLOR[a.category] ?? '#64748B';
  const fully = a.fullyDepreciated;
  const months = Math.round(toDec(a.accumulated).div(toDec(a.monthlyDepreciation).isZero() ? 1 : a.monthlyDepreciation).toNumber());
  const yearRows = byYear.data?.rows ?? [];
  const yearOpen = openingValues(yearRows, a.cost);
  const monthRows = byMonth.data?.rows ?? [];
  const monthOpen = openingValues(monthRows, a.cost);
  const tabOn = 'border:none; font-family:inherit; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer; background:#fff; color:#1E293B; box-shadow:0 1px 2px rgba(15,23,42,.08);';
  const tabOff = 'border:none; font-family:inherit; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer; background:transparent; color:#64748B;';

  return (
    <>
      <ErrorBanner error={byYear.error ?? byMonth.error} />
      <FixedAssetDetail
        v={{
          ...v,
          adHeader: {
            name: a.name,
            code: a.code,
            cat: a.category,
            life: a.lifeYears,
            abbr: a.category.slice(0, 2).toUpperCase(),
            avatarStyle: 'width:54px; height:54px; border-radius:12px; background:' + col + '1A; color:' + col + '; display:flex; align-items:center; justify-content:center; font-weight:600; font-size:16px; flex-shrink:0;',
            catStyle: 'display:inline-flex; align-items:center; gap:8px; font-size:12px; font-weight:600; padding:4px 12px; border-radius:20px; background:' + col + '1A; color:' + col + ';',
            statusStyle: statusStyle(fully || !!a.disposedAt, 12),
            statusLabel: a.disposedAt ? 'Dilepas ' + formatLocalDate(a.disposedAt) : fully ? 'Susut Penuh' : 'Aktif',
          },
          adInfo: [
            { label: 'Kategori', value: a.category },
            { label: 'Cabang', value: BRANCH_NAME[a.branch] ?? a.branch },
            { label: 'Tanggal Perolehan', value: formatLocalDate(a.acquisitionDate) },
            { label: 'Umur Ekonomis', value: a.lifeYears + ' tahun' },
            { label: 'Metode Penyusutan', value: 'Garis Lurus' },
            { label: 'Mulai Disusutkan', value: byYear.data ? monthLabel(byYear.data.firstPeriod, true) : '—' },
          ],
          adBasis: [
            { label: 'Harga Perolehan', value: rp(a.cost) },
            { label: 'Nilai Residu', value: rp(a.residual) },
            { label: 'Dasar Penyusutan', value: rp(a.depreciableBase) },
          ],
          adStats: [
            { label: 'Penyusutan / Tahun', value: rp(a.annualDepreciation), note: 'beban tahunan' },
            { label: 'Penyusutan / Bulan', value: rp(a.monthlyDepreciation), note: 'beban bulanan' },
            { label: 'Akm. s/d kini', value: rp(a.accumulated), note: months + ' bulan berjalan' },
            { label: 'Nilai Buku Kini', value: rp(a.bookValue), note: 's/d ' + monthLabel(a.asOf) },
          ],
          adProgress: {
            pct: pct(a.depreciatedPct),
            book: rp(a.bookValue),
            label: pct(a.depreciatedPct) + ' tersusut',
            barStyle: 'height:100%; width:' + Math.max(2, Math.min(100, Math.round(Number(a.depreciatedPct)))) + '%; background:' + col + '; border-radius:6px;',
          },
          adSchedule: yearRows.map((r, i) => ({
            year: r.year,
            tag: 'Th-' + (i + 1),
            open: rp(yearOpen[i]),
            dep: rp(r.depreciation),
            accum: rp(r.accumulated),
            close: rp(r.bookValue),
            rowStyle: sx.row(i),
          })),
          adScheduleMonthly: monthRows.map((r, i) => {
            const isCurrent = r.period === a.asOf;
            return {
              label: monthLabel(r.period),
              isCurrent,
              open: rp(monthOpen[i]),
              dep: rp(r.depreciation),
              accum: rp(r.accumulated),
              close: rp(r.bookValue),
              rowStyle: 'border-top:1px solid #F1F5F9; background:' + (isCurrent ? '#EFF3FF' : i % 2 ? '#FCFDFE' : '#fff') + ';',
            };
          }),
          isSchedTahun: !monthly,
          isSchedBulan: monthly,
          schedTahunStyle: monthly ? tabOff : tabOn,
          schedBulanStyle: monthly ? tabOn : tabOff,
          setSchedTahun: () => logic.setState({ asetSchedView: 'tahun' }),
          setSchedBulan: () => logic.setState({ asetSchedView: 'bulan' }),
          gotoAsetList: back,
          asetCanCreate: can('accounting', 'edit'),
          adEditLabel: 'Edit Aset',
          onEditAset: () => logic.navigate('aset_new', { asetEditCode: a.code }),
        }}
      />
    </>
  );
}

/** Register a new asset, or edit one (`asetEditCode` set by the detail page). */
export function AssetFormPage({ v }: ViewProps) {
  const { logic } = useApp();
  const assets = useAssets();
  const code = logic.state.asetEditCode;
  const detail = useQuery({ queryKey: assetKeys.detail(code), queryFn: () => assets.get(code), enabled: !!code });
  if (code && detail.isLoading) return <PageMessage text="Memuat aset…" />;
  if (code && (detail.error || !detail.data)) return <PageMessage error={detail.error} onBack={() => logic.navigate('aset')} />;
  return <AssetFormView key={code || 'new'} v={v} asset={code ? detail.data! : null} onReload={() => void detail.refetch()} />;
}

function AssetFormView({ v, asset, onReload }: ViewProps & { asset: FixedAsset | null; onReload: () => void }) {
  const { logic, services } = useApp();
  const assets = useAssets();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const user = useSession(services.auth.session).user;
  const [form, setForm] = useState<AssetForm>(() => (asset ? assetToForm(asset) : newAssetForm(localDateOf(new Date()), user?.branch ?? 'JKT')));
  const save = useSubmit(() => (asset ? assets.update(asset.code, form, asset.version) : assets.create(form)), {
    feedback,
    values: form,
    onSuccess: (a) => {
      qc.setQueryData(assetKeys.detail(a.code), a);
      void qc.invalidateQueries({ queryKey: assetKeys.all });
      feedback.toast(asset ? 'Perubahan ' + a.code + ' disimpan' : 'Aset ' + a.code + ' terdaftar', 'success');
      logic.navigate('aset_detail', { asetSelected: a.code, asetEditCode: '' });
    },
    refetch: onReload,
  });
  const p = assetPreview(form);
  const set = (k: keyof AssetForm) => (e: FieldEvent) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <FieldSummary errors={save.errors} />
      <FixedAssetNew
        v={{
          ...v,
          asetFormTitle: asset ? 'Edit Aset ' + asset.name : 'Tambah Aset Tetap',
          asetFormSubtitle: asset ? 'Ubah data aset' : 'Daftarkan aset baru',
          asetNewCode: asset ? asset.code : 'dibuat otomatis',
          asetCatOptions: ASSET_CATEGORIES.map((c) => ({ value: c, label: c })),
          asetForm: { name: form.name, cat: form.category, acqDate: form.acquisitionDate, cost: form.cost, residu: form.residual, life: form.lifeYears, branch: form.branch },
          asetH: {
            name: set('name'),
            cat: (e: FieldEvent) => setForm(withCategory(form, e.target.value)),
            acqDate: set('acquisitionDate'),
            cost: set('cost'),
            residu: set('residual'),
            life: set('lifeYears'),
            branch: set('branch'),
          },
          asetPreview: [
            { label: 'Harga Perolehan', value: rp(isDecimalString(form.cost) ? form.cost : '0'), color: '#1E293B' },
            { label: 'Nilai Residu', value: rp(isDecimalString(form.residual) ? form.residual : '0'), color: '#64748B' },
            { label: 'Dasar Penyusutan', value: rp(p.base), color: '#64748B' },
            { label: 'Umur Ekonomis', value: (form.lifeYears || '0') + ' tahun', color: '#64748B' },
            { label: 'Penyusutan / Tahun', value: rp(p.annual), color: '#B45309' },
            { label: 'Penyusutan / Bulan', value: rp(p.monthly), color: '#B45309' },
          ],
          saveAset: () => {
            if (!save.busy) void save.run();
          },
          gotoAsetList: () => (asset ? logic.navigate('aset_detail', { asetSelected: asset.code, asetEditCode: '' }) : logic.navigate('aset')),
        }}
      />
    </>
  );
}
