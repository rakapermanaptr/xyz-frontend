import { isDecimalString, isLocalDate, Money, toDec, type LocalDate } from '../../../shared/domain';

export type FieldErrors = Record<string, string>;

export const ASSET_CATEGORIES = ['Mobil', 'Motor', 'Bangunan', 'Komputer', 'Peralatan Kantor'] as const;
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

/** Default economic life (years) proposed when a category is picked. */
export const DEFAULT_LIFE: Record<AssetCategory, number> = { Mobil: 8, Motor: 8, Bangunan: 20, Komputer: 5, 'Peralatan Kantor': 4 };

export const CATEGORY_COLOR: Record<string, string> = { Mobil: '#0369A1', Motor: '#0891B2', Bangunan: '#B45309', Komputer: '#7C3AED', 'Peralatan Kantor': '#9333EA' };

/** GET /fixed-assets row and GET /fixed-assets/:code (depreciation as of `asOf`). */
export interface FixedAsset {
  code: string;
  name: string;
  category: string;
  branch: string;
  acquisitionDate: LocalDate;
  cost: string;
  residual: string;
  lifeYears: number;
  disposedAt: LocalDate | null;
  depreciableBase: string;
  monthlyDepreciation: string;
  annualDepreciation: string;
  /** "YYYY-MM" */
  asOf: string;
  accumulated: string;
  bookValue: string;
  depreciatedPct: string;
  fullyDepreciated: boolean;
  version: number;
}

export interface AssetList {
  data: FixedAsset[];
  meta: { total: number; cost: string; accumulated: string; bookValue: string };
}

export interface ScheduleYearRow {
  year: number;
  depreciation: string;
  accumulated: string;
  bookValue: string;
}
export interface ScheduleMonthRow {
  period: string;
  depreciation: string;
  accumulated: string;
  bookValue: string;
}
export interface Schedule<R> {
  code: string;
  view: 'year' | 'month';
  firstPeriod: string;
  lastPeriod: string;
  monthly: string;
  rows: R[];
}

export interface DepreciationRun {
  period: string;
  branch: string;
  amount: string;
  journal: string;
  createdAt: string;
}

export interface DepreciationResult {
  period: string;
  runs: { branch: string; amount: string; journal: string }[];
  total: string;
}

export interface AssetForm {
  name: string;
  category: string;
  acquisitionDate: LocalDate;
  cost: string;
  residual: string;
  lifeYears: string;
  branch: string;
}

export function newAssetForm(today: LocalDate, branch: string): AssetForm {
  return { name: '', category: 'Komputer', acquisitionDate: today, cost: '', residual: '0', lifeYears: String(DEFAULT_LIFE.Komputer), branch };
}

export function assetToForm(a: FixedAsset): AssetForm {
  return {
    name: a.name,
    category: a.category,
    acquisitionDate: a.acquisitionDate,
    cost: toDec(a.cost).toString(),
    residual: toDec(a.residual).toString(),
    lifeYears: String(a.lifeYears),
    branch: a.branch,
  };
}

/** Picking a category proposes its default life, unless the user already changed the life. */
export function withCategory(form: AssetForm, category: string): AssetForm {
  const prevDefault = DEFAULT_LIFE[form.category as AssetCategory];
  const touched = prevDefault !== undefined && form.lifeYears !== String(prevDefault);
  const next = DEFAULT_LIFE[category as AssetCategory];
  return { ...form, category, lifeYears: touched || next === undefined ? form.lifeYears : String(next) };
}

const isInt = (s: string) => /^\d+$/.test(s.trim());

/** Mirrors FixedAssetRules: name, known category, cost > 0, 0 ≤ residual < cost, life 1–100 years. */
export function validateAsset(f: AssetForm): FieldErrors {
  const e: FieldErrors = {};
  if (!f.name.trim()) e.name = 'Nama aset wajib diisi';
  else if (f.name.trim().length > 200) e.name = 'Maksimal 200 karakter';
  if (!(ASSET_CATEGORIES as readonly string[]).includes(f.category)) e.category = 'Pilih kategori';
  if (!isLocalDate(f.acquisitionDate)) e.acquisitionDate = 'Tanggal perolehan wajib diisi';
  if (!f.branch) e.branch = 'Pilih cabang';
  if (!isDecimalString(f.cost) || !toDec(f.cost).gt(0)) e.cost = 'Harga perolehan harus lebih dari 0';
  if (!isDecimalString(f.residual) || toDec(f.residual).isNegative()) e.residual = 'Nilai residu tidak boleh negatif';
  else if (!e.cost && toDec(f.residual).gte(toDec(f.cost))) e.residual = 'Nilai residu harus lebih kecil dari harga perolehan';
  if (!isInt(f.lifeYears) || Number(f.lifeYears) < 1 || Number(f.lifeYears) > 100) e.lifeYears = 'Umur ekonomis 1–100 tahun';
  return e;
}

export function assetPayload(f: AssetForm, version?: number) {
  return {
    name: f.name.trim(),
    category: f.category,
    acquisitionDate: f.acquisitionDate,
    cost: Money.of(f.cost).toString(),
    residual: Money.of(f.residual || '0').toString(),
    lifeYears: Number(f.lifeYears),
    branch: f.branch,
    ...(version != null ? { version } : {}),
  };
}

export interface AssetPreview {
  base: string;
  monthly: string;
  annual: string;
}

/** Straight-line preview, same rounding as the API: monthly = base ÷ months (2 dp), annual = monthly × 12. */
export function assetPreview(f: AssetForm): AssetPreview {
  const cost = isDecimalString(f.cost) ? toDec(f.cost) : toDec(0);
  const residual = isDecimalString(f.residual) ? toDec(f.residual) : toDec(0);
  const base = cost.minus(residual);
  const months = isInt(f.lifeYears) ? Number(f.lifeYears) * 12 : 0;
  if (base.lte(0) || months <= 0) return { base: Money.of(base.gt(0) ? base : 0).toString(), monthly: '0.00', annual: '0.00' };
  const monthly = Money.of(base.div(months));
  return { base: Money.of(base).toString(), monthly: monthly.toString(), annual: monthly.mul(12).toString() };
}

/** Manager and Admin run monthly depreciation (the API refuses everyone else). */
export function canRunDepreciation(role: string | null | undefined, hasEditAccess: boolean): boolean {
  return (role === 'manager' || role === 'admin') && hasEditAccess;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** "2026-06" → "Jun 2026" (short) or "Juni 2026". */
export function monthLabel(period: string, long = false): string {
  const m = /^(\d{4})-(\d{2})$/.exec(period);
  if (!m) return period;
  return (long ? MONTHS_LONG : MONTHS_SHORT)[Number(m[2]) - 1] + ' ' + m[1];
}

/** The month before `period` ("2026-01" → "2025-12"). */
export function previousPeriod(period: string): string {
  const y = Number(period.slice(0, 4));
  const m = Number(period.slice(5, 7));
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

/** Book value at the start of a schedule row (the previous row's closing, or cost). */
export function openingValues<R extends { bookValue: string }>(rows: R[], cost: string): string[] {
  return rows.map((_, i) => (i === 0 ? cost : rows[i - 1].bookValue));
}
