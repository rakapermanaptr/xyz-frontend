import { describe, expect, it } from 'vitest';
import type { ProfitLoss, TrialBalance } from './accounting';
import { balanceSheetReport, profitLossReport, trialBalanceReport } from './report-export';

const amount = (current: string, comparison = '0.00', changePct: string | null = null) => ({ current, comparison, changePct });

describe('report exports', () => {
  it('trial balance: worksheet columns closed by the period profit', () => {
    const row = { openingDebit: '0.00', openingCredit: '0.00', debit: '0.00', credit: '0.00', closingDebit: '0.00', closingCredit: '0.00' };
    const tb: TrialBalance = {
      period: '2026-06',
      branch: 'ALL',
      balanced: true,
      rows: [
        { ...row, code: '2000011', name: 'Bank', type: 'Aset Lancar', normalSide: 'D', debit: '80.50', closingDebit: '80.50' },
        { ...row, code: '30000001', name: 'Sales', type: 'Pendapatan', normalSide: 'K', credit: '80.50', closingCredit: '80.50' },
      ],
      totals: { ...row, debit: '80.50', credit: '80.50', closingDebit: '80.50', closingCredit: '80.50' },
    };
    const r = trialBalanceReport(tb, 'Semua Branch');
    expect(r).toMatchObject({ landscape: true, fileName: 'Trial Balance 2026-06', subtitle: 'Neraca lajur · Periode 01 – 30 Juni 2026 · Semua Branch' });
    expect(r.rows.every((x) => x.cells.length === r.columns.length)).toBe(true);
    expect(r.rows[0].cells).toEqual(['2000011', 'Bank', null, null, '80.50', null, '80.50', null, '80.50', null, null, null]);
    expect(r.rows.at(-1)!.cells.slice(-4)).toEqual(['80.50', '80.50', '80.50', '80.50']);
  });

  it('profit & loss: expenses are negative, so totals are plain sums', () => {
    const pl: ProfitLoss = {
      period: '2026-06',
      comparisonPeriod: '2026-05',
      compare: 'mom',
      branch: 'ALL',
      sections: [
        { key: 'revenue', label: 'Pendapatan', ...amount('200.00', '100.00', '100.0'), lines: [{ code: '1', name: 'Sales', ...amount('200.00', '100.00', '100.0') }] },
        { key: 'cogs', label: 'HPP', ...amount('50.00'), lines: [{ code: '2', name: 'HPP', ...amount('50.00') }] },
      ],
      grossProfit: amount('150.00', '100.00', '50.0'),
      operatingProfit: amount('150.00', '100.00'),
      netProfit: amount('150.00', '100.00'),
    };
    const r = profitLossReport(pl, 'Head Office');
    expect(r.rows.map((x) => x.cells.slice(0, 3))).toEqual([
      ['Pendapatan', null, null],
      ['1 · Sales', '200.00', '100.0'],
      ['Total Pendapatan', '200.00', '100.0'],
      ['HPP', null, null],
      ['2 · HPP', '-50.00', '25.0'],
      ['Total HPP', '-50.00', '25.0'],
      ['Laba Kotor', '150.00', '75.0'],
      ['Laba Operasional (EBIT)', '150.00', '75.0'],
      ['Laba Bersih', '150.00', '75.0'],
    ]);
    expect(r.columns[3].label).toBe('Mei 2026');
    expect(profitLossReport({ ...pl, sections: [] }, '').rows[0].cells[2]).toBeNull();
  });

  it('balance sheet: groups, subtotals and both grand totals', () => {
    const r = balanceSheetReport(
      {
        asOf: '2026-06-30',
        branch: 'ALL',
        balanced: true,
        assets: { lines: [{ code: '2', name: 'Bank', type: 'Aset Lancar', amount: '10.00' }], total: '10.00' },
        liabilities: { lines: [], total: '0.00' },
        equity: { lines: [], retainedEarnings: '4.00', currentYearProfit: '6.00', total: '10.00' },
        totalLiabilitiesAndEquity: '10.00',
      },
      '30 Jun 2026',
      'Semua Branch',
    );
    expect(r.rows.map((x) => x.cells[0])).toEqual(['Aset Lancar', '2 · Bank', 'Total Aset Lancar', 'TOTAL ASET', 'Kewajiban', 'Total Kewajiban', 'Ekuitas', 'Laba Ditahan', 'Laba Tahun Berjalan', 'Total Ekuitas', 'TOTAL KEWAJIBAN & EKUITAS']);
  });
});
