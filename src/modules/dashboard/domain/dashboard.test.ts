import { describe, expect, it } from 'vitest';
import { chartGeometry, kpiCards, millionsLabel, periodLabel, previousPeriod, recentPeriods, reorderBadge, signedPct, type DashboardKpis } from './dashboard';

const kpis: DashboardKpis = {
  sales: '26100000.00',
  salesPrevious: '20000000.00',
  salesChangePct: '30.5',
  invoiceCount: 1,
  salesOrderCount: 1,
  revenue: '17400000.00',
  cogs: '12852002.00',
  grossProfit: '4547998.00',
  grossMarginPct: '26.14',
  arOutstanding: '88944038.00',
  arOverdue: '88944038.00',
  overdueInvoiceCount: 3,
  apOutstanding: '117203846.00',
};

describe('periods', () => {
  it('labels, steps back across a year, and lists recent months newest first', () => {
    expect(periodLabel('2026-06')).toBe('Juni 2026');
    expect(periodLabel('2026-10', 'short')).toBe('Okt');
    expect(periodLabel('bogus')).toBe('bogus');
    expect(previousPeriod('2026-01')).toBe('2025-12');
    expect(previousPeriod('2026-10')).toBe('2026-09');
    expect(recentPeriods('2026-02', 3)).toEqual(['2026-02', '2026-01', '2025-12']);
  });
});

describe('kpiCards', () => {
  it('shows the API numbers exactly, with change vs the previous month', () => {
    const [ar, ap, sales, gp] = kpiCards({ period: '2026-10', kpis });
    expect(ar).toMatchObject({
      value: 'Rp 88.944.038',
      delta: 'Rp 88.944.038',
      deltaNote: 'lewat jatuh tempo · 3 invoice',
      tone: 'down',
    });
    expect(ap).toMatchObject({
      label: 'Total AP Outstanding',
      value: 'Rp 117.203.846',
      tone: 'muted',
    });
    expect(sales).toMatchObject({
      label: 'Penjualan Oktober 2026',
      value: 'Rp 26.100.000',
      delta: '+30,5%',
      deltaNote: 'vs September 2026',
      tone: 'up',
    });
    expect(gp).toMatchObject({
      label: 'Laba Kotor Oktober 2026',
      value: 'Rp 4.547.998',
      delta: '26,1%',
      tone: 'up',
    });
    expect(gp.deltaNote).toContain('Rp 17.400.000');
  });

  it('handles no base to compare, falling sales, losses and nothing overdue', () => {
    const none = kpiCards({
      period: '2026-01',
      kpis: {
        ...kpis,
        salesChangePct: null,
        grossMarginPct: null,
        overdueInvoiceCount: 0,
        arOverdue: '0',
      },
    });
    expect(none[0]).toMatchObject({
      delta: 'Rp 0',
      tone: 'muted',
      deltaNote: 'tidak ada yang lewat jatuh tempo',
    });
    expect(none[2]).toMatchObject({
      delta: '—',
      deltaNote: 'tidak ada penjualan Desember 2025',
      tone: 'muted',
    });
    expect(none[3]).toMatchObject({
      delta: '—',
      deltaNote: 'belum ada pendapatan',
      tone: 'muted',
    });
    const down = kpiCards({
      period: '2026-06',
      kpis: { ...kpis, salesChangePct: '-12.25', grossMarginPct: '-59.1' },
    });
    expect(down[2]).toMatchObject({ delta: '-12,3%', tone: 'down' });
    expect(down[3]).toMatchObject({ delta: '-59,1%', tone: 'down' });
  });

  it('signs percentages', () => {
    expect(signedPct('0')).toBe('0%');
    expect(signedPct('4.24')).toBe('+4,2%');
    expect(signedPct('-2.1')).toBe('-2,1%');
  });
});

describe('chartGeometry', () => {
  const months = [
    { period: '2026-05', revenue: '0.00', cogs: '0.00', grossProfit: '0.00' },
    {
      period: '2026-06',
      revenue: '100000000.00',
      cogs: '50000000.00',
      grossProfit: '50000000.00',
    },
    {
      period: '2026-07',
      revenue: '-5000000.00',
      cogs: '0.00',
      grossProfit: '-5000000.00',
    },
  ];

  it('plots six months on the 640×240 canvas, tallest point below the top margin', () => {
    const g = chartGeometry(months);
    expect(g.xLabels).toEqual([
      { x: '50.0', label: 'Mei' },
      { x: '338.0', label: 'Jun' },
      { x: '626.0', label: 'Jul' },
    ]);
    // 100 jt scaled against 118 jt: y = 210 − 192 × 100/118
    expect(g.revDots[1]).toEqual({
      cx: '338.0',
      cy: (210 - (192 * 100) / 118).toFixed(1),
    });
    // negative revenue (net returns) sits on the baseline
    expect(g.revDots[2].cy).toBe('210.0');
    expect(g.revPoly.split(' ')).toHaveLength(3);
    expect(g.revArea.startsWith('M50.0,210.0')).toBe(true);
    expect(g.revArea.endsWith('Z')).toBe(true);
    expect(g.yTicks.map((t) => t.label)).toEqual(['0jt', '30jt', '59jt', '89jt', '118jt']);
  });

  it('draws an empty, flat chart when there is nothing to plot', () => {
    const g = chartGeometry(months.slice(0, 1));
    expect(g.revDots).toEqual([{ cx: '50.0', cy: '210.0' }]);
    expect(g.yTicks[4].label).toBe('1jt');
    expect(chartGeometry([]).revArea).toBe('');
  });

  it('labels millions compactly', () => {
    expect(millionsLabel(0)).toBe('0jt');
    expect(millionsLabel(2_500_000)).toBe('2,5jt');
    expect(millionsLabel(145_973_000)).toBe('146jt');
  });
});

describe('reorderBadge', () => {
  it('maps the stock status, unknown as low', () => {
    expect(reorderBadge('out').label).toBe('Habis');
    expect(reorderBadge('low').label).toBe('Stok Rendah');
    expect(reorderBadge('x').label).toBe('Stok Rendah');
  });
});
