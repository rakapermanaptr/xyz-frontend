import { formatDecimal, formatRupiah, toDec } from '../../../shared/domain';

// ---------- GET /dashboard/summary ----------

export interface DashboardKpis {
  sales: string;
  salesPrevious: string;
  /** null when the previous period had no sales (no base to compare). */
  salesChangePct: string | null;
  invoiceCount: number;
  salesOrderCount: number;
  revenue: string;
  cogs: string;
  grossProfit: string;
  grossMarginPct: string | null;
  arOutstanding: string;
  arOverdue: string;
  overdueInvoiceCount: number;
  apOutstanding: string;
  /** Stock on hand × moving-average cost now (not at period end), same total as the stock list. */
  inventoryValue: string;
}

export interface MonthPoint {
  period: string;
  revenue: string;
  cogs: string;
  grossProfit: string;
}

export interface ReorderAlert {
  code: string;
  name: string;
  qty: string;
  reorderPoint: string;
  status: 'low' | 'out' | string;
}

export interface TopMover {
  code: string;
  name: string;
  qtyOut: string;
}

export interface DashboardSummary {
  period: string;
  branch: string;
  kpis: DashboardKpis;
  revenueVsCogs: MonthPoint[];
  reorderAlerts: ReorderAlert[];
  topMovers: TopMover[];
  needsAction: {
    total: number;
    byType: Record<string, number>;
    items: unknown[];
  };
}

// ---------- periods ----------

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** "2026-06" → "Juni 2026" (long) or "Jun" (short, chart axis). Anything else is returned as is. */
export function periodLabel(period: string, style: 'long' | 'short' = 'long'): string {
  const m = /^(\d{4})-(\d{2})$/.exec(period);
  if (!m) return period;
  const i = Number(m[2]) - 1;
  return style === 'long' ? MONTHS_LONG[i] + ' ' + m[1] : MONTHS_SHORT[i];
}

/** The month before `period` ("2026-01" → "2025-12"). */
export function previousPeriod(period: string): string {
  const y = Number(period.slice(0, 4));
  const m = Number(period.slice(5, 7));
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

/** The last `count` months ending at `latest`, newest first (period picker options). */
export function recentPeriods(latest: string, count: number): string[] {
  const out: string[] = [];
  for (let p = latest, i = 0; i < count; i++, p = previousPeriod(p)) out.push(p);
  return out;
}

// ---------- KPI cards ----------

export type Tone = 'up' | 'down' | 'warn' | 'muted';

export interface KpiCard {
  label: string;
  value: string;
  delta: string;
  deltaNote: string;
  tone: Tone;
  color: string;
}

/** "+4,2%" / "-2,1%" / "0%"; one decimal, id-ID separator. */
export function signedPct(pct: string): string {
  const d = toDec(pct);
  return (d.isPositive() && !d.isZero() ? '+' : '') + formatDecimal(d.toString(), 1) + '%';
}

/**
 * The four headline numbers. Every one comes from the API as posted (FR-7.5): AR/AP and the
 * inventory value are positions today, sales belong to the selected period and match the P&L.
 */
export function kpiCards(s: Pick<DashboardSummary, 'period' | 'kpis'>): KpiCard[] {
  const k = s.kpis;
  const prev = periodLabel(previousPeriod(s.period));
  const overdue = k.overdueInvoiceCount > 0;
  const change = k.salesChangePct;
  return [
    {
      label: 'Total AR Outstanding',
      value: formatRupiah(k.arOutstanding),
      delta: overdue ? formatRupiah(k.arOverdue) : 'Rp 0',
      deltaNote: overdue ? 'lewat jatuh tempo · ' + k.overdueInvoiceCount + ' invoice' : 'tidak ada yang lewat jatuh tempo',
      tone: overdue ? 'down' : 'muted',
      color: '#0891B2',
    },
    {
      label: 'Total AP Outstanding',
      value: formatRupiah(k.apOutstanding),
      delta: '',
      deltaNote: 'hutang supplier belum dibayar',
      tone: 'muted',
      color: '#D97706',
    },
    {
      label: 'Penjualan ' + periodLabel(s.period),
      value: formatRupiah(k.sales),
      delta: change === null ? '—' : signedPct(change),
      deltaNote: (change === null ? 'tidak ada penjualan ' : 'vs ') + prev,
      tone: change === null ? 'muted' : toDec(change).isNegative() ? 'down' : 'up',
      color: '#16A34A',
    },
    {
      label: 'Total Inventory Value',
      value: formatRupiah(k.inventoryValue),
      delta: '',
      deltaNote: 'posisi stok saat ini · harga rata-rata',
      tone: 'muted',
      color: '#3B5BF6',
    },
  ];
}

// ---------- Revenue vs COGS chart ----------

export interface ChartGeometry {
  revPoly: string;
  cogsPoly: string;
  revArea: string;
  revDots: { cx: string; cy: string }[];
  xLabels: { x: string; label: string }[];
  yTicks: { y: string; ty: string; label: string }[];
}

const X0 = 50;
const X1 = 626;
const Y0 = 18;
const Y1 = 210;

/** "12,5jt" — compact million-rupiah axis label. */
export function millionsLabel(rupiah: number): string {
  const jt = rupiah / 1_000_000;
  return formatDecimal(jt.toFixed(Math.abs(jt) < 10 && jt !== 0 ? 1 : 0), 1) + 'jt';
}

/** Smallest round axis step (1, 2, 2.5, 3, 4, 5, 6, 8 × 10ⁿ) at or above `raw`, so ticks read as round amounts. */
function niceStep(raw: number): number {
  const mag = 10 ** Math.floor(Math.log10(raw));
  const f = raw / mag;
  return ([1, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s >= f - 1e-9) ?? 10) * mag;
}

/**
 * SVG geometry of the 6-month line chart (viewBox 640×240). Plotting needs floats; the amounts
 * themselves are only rounded for the picture, never for any number shown as text. Negative
 * values (net returns) sit on the baseline.
 */
export function chartGeometry(months: MonthPoint[]): ChartGeometry {
  const rev = months.map((m) => Math.max(0, toDec(m.revenue).toNumber()));
  const cogs = months.map((m) => Math.max(0, toDec(m.cogs).toNumber()));
  const top = Math.max(...rev, ...cogs, 0);
  const maxV = top > 0 ? niceStep((top * 1.05) / 4) * 4 : 4_000_000;
  const n = Math.max(months.length - 1, 1);
  const px = (i: number) => X0 + (X1 - X0) * (i / n);
  const py = (v: number) => Y1 - (Y1 - Y0) * (v / maxV);
  const pt = (v: number, i: number) => px(i).toFixed(1) + ',' + py(v).toFixed(1);
  const poly = (arr: number[]) => arr.map(pt).join(' ');
  const revArea = rev.length
    ? 'M' + pt(rev[0], 0) + ' ' + rev.map((v, i) => 'L' + pt(v, i)).join(' ') + ' L' + px(rev.length - 1).toFixed(1) + ',' + Y1 + ' L' + px(0).toFixed(1) + ',' + Y1 + ' Z'
    : '';
  return {
    revPoly: poly(rev),
    cogsPoly: poly(cogs),
    revArea,
    revDots: rev.map((v, i) => ({
      cx: px(i).toFixed(1),
      cy: py(v).toFixed(1),
    })),
    xLabels: months.map((m, i) => ({
      x: px(i).toFixed(1),
      label: periodLabel(m.period, 'short'),
    })),
    yTicks: [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const y = py(maxV * t);
      return {
        y: y.toFixed(1),
        ty: (y + 3.5).toFixed(1),
        label: millionsLabel(maxV * t),
      };
    }),
  };
}

// ---------- reorder alerts ----------

export const REORDER_BADGE: Record<string, { label: string; bg: string; fg: string; dot: string }> = {
  out: { label: 'Habis', bg: '#FEE2E2', fg: '#DC2626', dot: '#DC2626' },
  low: { label: 'Stok Rendah', bg: '#FEF3C7', fg: '#B45309', dot: '#D97706' },
};

export function reorderBadge(status: string) {
  return REORDER_BADGE[status] ?? REORDER_BADGE.low;
}
