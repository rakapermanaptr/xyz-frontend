import { Money, toDec, type LocalDate, type ReportColumn, type ReportRow, type ReportTable } from '../../../shared/domain';
import { balanceSheetGroups, periodLabel, periodRangeLabel, ratioPct, worksheet, type BalanceSheet, type PlAmount, type ProfitLoss, type TrialBalance, type WorksheetRow } from './accounting';

type AmountKey = Exclude<keyof WorksheetRow, 'code' | 'name'>;

const PAIRS: { group: string; debit: AmountKey; credit: AmountKey }[] = [
  { group: 'Saldo Awal', debit: 'openingDebit', credit: 'openingCredit' },
  { group: 'Mutasi', debit: 'debit', credit: 'credit' },
  { group: 'Neraca Saldo', debit: 'closingDebit', credit: 'closingCredit' },
  { group: 'Neraca', debit: 'bsDebit', credit: 'bsCredit' },
  { group: 'Laba Rugi', debit: 'plDebit', credit: 'plCredit' },
];

export function trialBalanceReport(tb: TrialBalance, branch: string): ReportTable {
  const ws = worksheet(tb);
  const amounts = (r: Record<AmountKey, string>) => PAIRS.flatMap((p) => [r[p.debit], r[p.credit]]);
  const profit = Money.of(ws.profit);
  const plus = (v: string) => Money.of(v).add(profit).toString();
  const blanks = Array<null>(6).fill(null);
  return {
    title: 'Trial Balance',
    subtitle: `Neraca lajur · Periode ${periodRangeLabel(tb.period)} · ${branch}`,
    fileName: `Trial Balance ${tb.period}`,
    landscape: true,
    columns: [
      { label: 'Kode', kind: 'text', width: 12 },
      { label: 'Nama Akun', kind: 'text', width: 34 },
      ...PAIRS.flatMap((p): ReportColumn[] => [
        { label: 'Debit', group: p.group, kind: 'rupiah', width: 16 },
        { label: 'Kredit', group: p.group, kind: 'rupiah', width: 16 },
      ]),
    ],
    rows: [
      ...ws.rows.map((r): ReportRow => ({ style: 'normal', cells: [r.code, r.name, ...amounts(r).map((v) => (toDec(v).isZero() ? null : v))] })),
      { style: 'total', cells: ['', 'Jumlah', ...amounts(ws.sums)] },
      // The period's profit closes both column pairs (negative = loss).
      { style: 'normal', cells: ['', 'Laba (Rugi) Periode Berjalan', ...blanks, null, ws.profit, ws.profit, null] },
      { style: 'total', cells: ['', 'Total', ...blanks, ws.sums.bsDebit, plus(ws.sums.bsCredit), plus(ws.sums.plDebit), ws.sums.plCredit] },
    ],
  };
}

export function profitLossReport(pl: ProfitLoss, branch: string): ReportTable {
  const revenue = pl.sections.find((s) => s.key === 'revenue')?.current ?? '0';
  // Expenses are negative, so every total is the plain sum of the lines above it.
  const line = (style: ReportRow['style'], label: string, a: PlAmount, expense = false): ReportRow => {
    const signed = (v: string) => (expense ? Money.of(v).neg().toString() : v);
    return { style, cells: [label, signed(a.current), ratioPct(a.current, revenue), signed(a.comparison), a.changePct] };
  };
  const section = (key: ProfitLoss['sections'][number]['key'], expense: boolean): ReportRow[] => {
    const s = pl.sections.find((x) => x.key === key);
    if (!s) return [];
    return [
      { style: 'heading', cells: [s.label, null, null, null, null] },
      ...s.lines.map((l) => line('normal', `${l.code} · ${l.name}`, l, expense)),
      line('total', `Total ${s.label}`, s, expense),
    ];
  };
  return {
    title: 'Laporan Laba Rugi',
    subtitle: `Periode ${periodRangeLabel(pl.period)} · ${branch}`,
    fileName: `Laba Rugi ${pl.period}`,
    landscape: false,
    columns: [
      { label: 'Keterangan', kind: 'text', width: 44 },
      { label: periodLabel(pl.period), kind: 'rupiah', width: 18 },
      { label: '% Pendapatan', kind: 'percent', width: 14 },
      { label: periodLabel(pl.comparisonPeriod), kind: 'rupiah', width: 18 },
      { label: 'Perubahan', kind: 'percent', width: 12 },
    ],
    rows: [
      ...section('revenue', false),
      ...section('cogs', true),
      line('total', 'Laba Kotor', pl.grossProfit),
      ...section('opex', true),
      line('total', 'Laba Operasional (EBIT)', pl.operatingProfit),
      ...section('other_income', false),
      ...section('other_expense', true),
      line('total', 'Laba Bersih', pl.netProfit),
    ],
  };
}

export function balanceSheetReport(bs: BalanceSheet, asOfLabel: string, branch: string): ReportTable {
  const { assets, liabEq } = balanceSheetGroups(bs);
  const groups = (gs: typeof assets): ReportRow[] =>
    gs.flatMap((g): ReportRow[] => [
      { style: 'heading', cells: [g.group, null] },
      ...g.rows.map((r): ReportRow => ({ style: 'normal', cells: [r.label, r.amount] })),
      { style: 'total', cells: [`Total ${g.group}`, g.subtotal] },
    ]);
  const asOf: LocalDate = bs.asOf;
  return {
    title: 'Balance Sheet',
    subtitle: `Posisi keuangan per ${asOfLabel} · ${branch}`,
    fileName: `Balance Sheet ${asOf}`,
    landscape: false,
    columns: [
      { label: 'Keterangan', kind: 'text', width: 52 },
      { label: 'Jumlah (Rp)', kind: 'rupiah', width: 22 },
    ],
    rows: [
      ...groups(assets),
      { style: 'total', cells: ['TOTAL ASET', bs.assets.total] },
      ...groups(liabEq),
      { style: 'total', cells: ['TOTAL KEWAJIBAN & EKUITAS', bs.totalLiabilitiesAndEquity] },
    ],
  };
}
