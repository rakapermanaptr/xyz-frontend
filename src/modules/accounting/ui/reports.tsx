import { useState, type ReactNode } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useActor, useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import { BalanceSheet } from '../../../pages/accounting/BalanceSheet';
import { ProfitLoss } from '../../../pages/accounting/ProfitLoss';
import { TrialBalance } from '../../../pages/accounting/TrialBalance';
import { formatDecimal, formatInstant, formatLocalDate, localDateOf, Money, toDec } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import {
  balanceSheetGroups,
  canManagePeriods,
  lastDayOf,
  periodLabel,
  periodOf,
  periodRangeLabel,
  ratioPct,
  recentPeriods,
  worksheet,
  type PeriodText,
  type PlAmount,
  type ProfitLoss as ProfitLossReport,
} from '../domain/accounting';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, useAccounting } from './common';
import { balanceSheetReport, profitLossReport, trialBalanceReport } from '../domain/report-export';
import { periodKeys, reportKeys } from './keys';
import { useReportExport } from './use-report-export';

/** Whole rupiah, blank for zero — the worksheet's cell format. */
const cell = (v: string) => (toDec(v).isZero() ? '' : formatDecimal(v, 0));
const num = (v: string) => formatDecimal(v, 0);
const rp = (v: string) => 'Rp ' + formatDecimal(v, 0);

/** Selected report period, shared by the three report pages (default: current month). */
function useReportPeriod(): [PeriodText, (p: PeriodText) => void] {
  const { logic } = useApp();
  const current = periodOf(localDateOf(new Date()));
  return [logic.state.reportPeriod || current, (p) => logic.setState({ reportPeriod: p })];
}

/** Period picker + period status, with close/reopen for Manager and Admin. */
function PeriodBar({ period, onPeriod, extra }: { period: PeriodText; onPeriod: (p: PeriodText) => void; extra?: ReactNode }) {
  const accounting = useAccounting();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const actor = useActor();
  const can = useCan();
  const [confirm, setConfirm] = useState(false);
  const year = Number(period.slice(0, 4));
  const periods = useQuery({ queryKey: periodKeys.list(year), queryFn: () => accounting.listPeriods(year) });
  const fp = periods.data?.find((p) => p.period === period);
  const closed = fp?.status === 'closed';
  const manage = canManagePeriods(actor, can('reports', 'full'));
  const toggle = useSubmit(() => (closed ? accounting.reopenPeriod(period) : accounting.closePeriod(period)), {
    feedback,
    onSuccess: (p) => {
      setConfirm(false);
      void qc.invalidateQueries({ queryKey: periodKeys.all });
      feedback.toast('Periode ' + periodLabel(p.period) + (p.status === 'closed' ? ' ditutup — jurnal baru ke periode ini ditolak' : ' dibuka kembali'), 'success');
    },
    refetch: () => void periods.refetch(),
  });
  const options = recentPeriods(periodOf(localDateOf(new Date())), 24);

  return (
    <>
      <ErrorBanner error={toggle.banner ?? periods.error} onClose={toggle.clearBanner} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 16px', marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Periode</span>
        <select value={period} onChange={(e) => onPeriod(e.target.value)} style={{ ...INPUT, width: 170, padding: '8px 10px' }}>
          {(options.includes(period) ? options : [period, ...options]).map((p) => (
            <option key={p} value={p}>
              {periodLabel(p)}
            </option>
          ))}
        </select>
        {extra}
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: 6,
            background: closed ? '#E2E8F0' : fp ? '#DCFCE7' : '#F1F5F9',
            color: closed ? '#475569' : fp ? '#15803D' : '#94A3B8',
          }}
        >
          {closed ? 'Ditutup' + (fp?.closedAt ? ' · ' + formatInstant(fp.closedAt) : '') : fp ? 'Terbuka' : 'Belum ada transaksi'}
        </span>
        <div style={{ flex: 1 }} />
        {manage && fp && !confirm && (
          <button style={{ ...BTN_SECONDARY, padding: '8px 12px' }} onClick={() => setConfirm(true)}>
            {closed ? 'Buka Kembali Periode' : 'Tutup Periode'}
          </button>
        )}
        {manage && fp && confirm && (
          <>
            <span style={{ fontSize: 13, color: '#B45309' }}>
              {closed ? 'Buka kembali ' + periodLabel(period) + '? Jurnal ke periode ini akan diizinkan lagi.' : 'Tutup ' + periodLabel(period) + '? Semua posting ke periode ini akan ditolak.'}
            </span>
            <button style={{ ...BTN_SECONDARY, padding: '8px 12px' }} onClick={() => setConfirm(false)}>
              Batal
            </button>
            <button disabled={toggle.busy} style={{ ...BTN_PRIMARY, padding: '8px 12px', opacity: toggle.busy ? 0.6 : 1 }} onClick={() => void toggle.run()}>
              Ya, {closed ? 'Buka' : 'Tutup'}
            </button>
          </>
        )}
      </div>
    </>
  );
}

export function TrialBalancePage({ v }: ViewProps) {
  const accounting = useAccounting();
  const branch = useBranchParam();
  const [period, setPeriod] = useReportPeriod();
  const tb = useQuery({ queryKey: reportKeys.trialBalance(period, branch), queryFn: () => accounting.trialBalance(period, branch), placeholderData: keepPreviousData });
  const exports = useReportExport(() => trialBalanceReport(tb.data!, v.branchLabel));

  const bar = <PeriodBar period={period} onPeriod={setPeriod} />;
  if (tb.isLoading) return (<>{bar}<PageMessage text="Memuat trial balance…" /></>);
  if (!tb.data) return (<>{bar}<PageMessage error={tb.error} /></>);
  const ws = worksheet(tb.data);
  const s = ws.sums;
  // The period's profit closes both column pairs: balance-sheet credit and P&L debit (negative = loss).
  const profit = Money.of(ws.profit);
  return (
    <>
      {bar}
      <ErrorBanner error={tb.error} />
      <TrialBalance
        v={{
          ...v,
          reportPeriodLabel: periodRangeLabel(period),
          tbRows: ws.rows.map((r, i) => ({
            code: r.code,
            name: r.name,
            awalDr: cell(r.openingDebit),
            awalCr: cell(r.openingCredit),
            mutDr: cell(r.debit),
            mutCr: cell(r.credit),
            nerDr: cell(r.closingDebit),
            nerCr: cell(r.closingCredit),
            nrDr: cell(r.bsDebit),
            nrCr: cell(r.bsCredit),
            lrDr: cell(r.plDebit),
            lrCr: cell(r.plCredit),
            rowStyle: sx.row(i),
          })),
          tbSub: {
            awalDr: num(s.openingDebit),
            awalCr: num(s.openingCredit),
            mutDr: num(s.debit),
            mutCr: num(s.credit),
            nerDr: num(s.closingDebit),
            nerCr: num(s.closingCredit),
            nrDr: num(s.bsDebit),
            nrCr: num(s.bsCredit),
            lrDr: num(s.plDebit),
            lrCr: num(s.plCredit),
          },
          tbLaba: { nrCr: num(ws.profit), lrDr: num(ws.profit), val: rp(ws.profit) },
          tbTotal: {
            nrDr: num(s.bsDebit),
            nrCr: num(Money.of(s.bsCredit).add(profit).toString()),
            lrDr: num(Money.of(s.plDebit).add(profit).toString()),
            lrCr: num(s.plCredit),
          },
          tbBalanced: ws.balanced,
          tbUnbalancedNote: ws.balanced ? '' : 'Neraca tidak seimbang — total debit dan kredit berbeda. Periksa jurnal periode ini.',
          onExportPdf: exports.onPdf,
          onExportExcel: exports.onExcel,
        }}
      />
      {exports.preview}
    </>
  );
}

/** Formats a P&L amount; expense rows (and negatives) are shown in parentheses. */
function plRow(label: string, a: PlAmount, revenue: string, opts: { indent?: boolean; expense?: boolean } = {}) {
  const show = (v: string) => {
    const d = toDec(v);
    const neg = opts.expense ? d.gt(0) : d.isNegative();
    return neg ? '(' + num(d.abs().toString()) + ')' : num(d.abs().toString());
  };
  const pct = ratioPct(a.current, revenue);
  const change = a.changePct == null ? null : toDec(a.changePct);
  const good = change == null || (opts.expense ? change.lte(0) : change.gte(0));
  return {
    label,
    cur: show(a.current),
    prev: show(a.comparison),
    pct: pct == null ? '—' : pct.replace('.', ',') + '%',
    delta: change == null ? '—' : (change.gte(0) ? '+' : '−') + change.abs().toFixed(1).replace('.', ',') + '%',
    deltaStyle: "font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:600; color:" + (change == null ? '#94A3B8' : good ? '#16A34A' : '#DC2626') + ';',
    indent: !!opts.indent,
    labelStyle:
      'font-size:' + (opts.indent ? '12.5px' : '13px') + '; font-weight:' + (opts.indent ? '400' : '600') + '; color:' + (opts.indent ? '#475569' : '#1E293B') + '; padding-left:' + (opts.indent ? '24px' : '16px') + ';',
    rowStyle: 'border-top:1px solid #F1F5F9;' + (opts.indent ? '' : ' background:#FAFBFC;'),
  };
}

function plGroups(pl: ProfitLossReport) {
  const revenue = pl.sections.find((s) => s.key === 'revenue')?.current ?? '0';
  const group = (head: string | null, rows: ReturnType<typeof plRow>[], total: ReturnType<typeof plRow>, emph = false) => ({
    head,
    rows,
    total,
    totalRowStyle: 'border-top:' + (emph ? '2px solid #E2E8F0' : '1px solid #E2E8F0') + '; background:' + (emph ? '#EEF2FF' : '#F8FAFC') + ';',
    totalLabelStyle: 'padding:12px 16px; font-size:13px; font-weight:600; color:' + (emph ? '#1D4ED8' : '#1E293B') + ';',
  });
  const section = (key: string) => pl.sections.find((s) => s.key === key);
  const sec = (key: string, expense: boolean) => {
    const s = section(key);
    if (!s) return null;
    return group(
      s.label,
      s.lines.map((l) => plRow(l.code + ' · ' + l.name, l, revenue, { indent: true, expense })),
      plRow('Total ' + s.label, s, revenue, { expense }),
    );
  };
  return {
    revenue,
    groups: [
      sec('revenue', false),
      sec('cogs', true),
      group(null, [], plRow('Laba Kotor', pl.grossProfit, revenue), true),
      sec('opex', true),
      group(null, [], plRow('Laba Operasional (EBIT)', pl.operatingProfit, revenue), true),
      sec('other_income', false),
      sec('other_expense', true),
    ].filter((g): g is NonNullable<typeof g> => g !== null),
  };
}

export function ProfitLossPage({ v }: ViewProps) {
  const { logic } = useApp();
  const accounting = useAccounting();
  const branch = useBranchParam();
  const [period, setPeriod] = useReportPeriod();
  const compare = logic.state.pnlCompare;
  const pl = useQuery({ queryKey: reportKeys.profitLoss(period, compare, branch), queryFn: () => accounting.profitLoss(period, compare, branch), placeholderData: keepPreviousData });
  const exports = useReportExport(() => profitLossReport(pl.data!, v.branchLabel));

  const bar = (
    <PeriodBar
      period={period}
      onPeriod={setPeriod}
      extra={
        <select value={compare} onChange={(e) => logic.setState({ pnlCompare: e.target.value as 'mom' | 'yoy' })} style={{ ...INPUT, width: 220, padding: '8px 10px' }}>
          <option value="mom">Bandingkan bulan sebelumnya</option>
          <option value="yoy">Bandingkan bulan sama tahun lalu</option>
        </select>
      }
    />
  );
  if (pl.isLoading) return (<>{bar}<PageMessage text="Memuat laporan laba rugi…" /></>);
  if (!pl.data) return (<>{bar}<PageMessage error={pl.error} /></>);
  const r = pl.data;
  const { revenue, groups } = plGroups(r);
  const margin = (a: string) => {
    const p = ratioPct(a, revenue);
    return p == null ? '—' : p.replace('.', ',') + '%';
  };
  const cogs = r.sections.find((s) => s.key === 'cogs')?.current ?? '0';
  return (
    <>
      {bar}
      <ErrorBanner error={pl.error} />
      <ProfitLoss
        v={{
          ...v,
          reportPeriodLabel: periodRangeLabel(period),
          pnlCurLabel: periodLabel(r.period),
          pnlPrevLabel: periodLabel(r.comparisonPeriod),
          pnlCards: [
            { label: 'Total Pendapatan', value: rp(revenue), sub: 'margin kotor ' + margin(r.grossProfit.current), c: '#3B5BF6' },
            { label: 'Laba Kotor', value: rp(r.grossProfit.current), sub: 'vs HPP ' + rp(cogs), c: '#0891B2' },
            { label: 'Laba Operasional', value: rp(r.operatingProfit.current), sub: 'EBIT margin ' + margin(r.operatingProfit.current), c: '#D97706' },
            { label: 'Laba Bersih', value: rp(r.netProfit.current), sub: 'net margin ' + margin(r.netProfit.current), c: '#16A34A' },
          ],
          pnlGroups: groups,
          pnlNet: plRow('Laba Bersih', r.netProfit, revenue),
          onExportPdf: exports.onPdf,
          onExportExcel: exports.onExcel,
        }}
      />
      {exports.preview}
    </>
  );
}

export function BalanceSheetPage({ v }: ViewProps) {
  const accounting = useAccounting();
  const branch = useBranchParam();
  const [period, setPeriod] = useReportPeriod();
  const today = localDateOf(new Date());
  // Current month: position as of today; past months: as of their last day.
  const asOf = periodOf(today) === period ? today : lastDayOf(period);
  const bs = useQuery({ queryKey: reportKeys.balanceSheet(asOf, branch), queryFn: () => accounting.balanceSheet(asOf, branch), placeholderData: keepPreviousData });
  const exports = useReportExport(() => balanceSheetReport(bs.data!, formatLocalDate(bs.data!.asOf), v.branchLabel));

  const bar = <PeriodBar period={period} onPeriod={setPeriod} />;
  if (bs.isLoading) return (<>{bar}<PageMessage text="Memuat neraca…" /></>);
  if (!bs.data) return (<>{bar}<PageMessage error={bs.error} /></>);
  const r = bs.data;
  const { assets, liabEq } = balanceSheetGroups(r);
  const secs = (gs: typeof assets) =>
    gs.map((g) => ({ group: g.group, rows: g.rows.map((row, i) => ({ label: row.label, val: rp(row.amount), rowStyle: sx.row(i) })), subtotal: rp(g.subtotal), subtotalRaw: toDec(g.subtotal).toNumber() }));
  const current = assets.find((g) => g.group === 'Aset Lancar')?.subtotal ?? '0';
  const pctOf = (a: string, b: string) => {
    const p = ratioPct(a, b);
    return p == null ? '—' : p.replace('.', ',') + '%';
  };
  const currentRatio = toDec(r.liabilities.total).isZero() ? '—' : toDec(current).div(toDec(r.liabilities.total)).toFixed(2).replace('.', ',') + 'x';
  return (
    <>
      {bar}
      <ErrorBanner error={bs.error} />
      <BalanceSheet
        v={{
          ...v,
          reportPeriodLabel: formatLocalDate(r.asOf),
          bsAssetSecs: secs(assets),
          bsLiabEqSecs: secs(liabEq),
          bsTotalAset: rp(r.assets.total),
          bsTotalLE: rp(r.totalLiabilitiesAndEquity),
          bsBalanced: r.balanced,
          bsCards: [
            { label: 'Total Aset', value: rp(r.assets.total), sub: 'per ' + formatLocalDate(r.asOf), c: '#3B5BF6' },
            { label: 'Total Kewajiban', value: rp(r.liabilities.total), sub: 'DER ' + pctOf(r.liabilities.total, r.equity.total), c: '#D97706' },
            { label: 'Total Ekuitas', value: rp(r.equity.total), sub: pctOf(r.equity.total, r.assets.total) + ' dari aset', c: '#16A34A' },
            { label: 'Aset Lancar', value: rp(current), sub: 'rasio lancar ' + currentRatio, c: '#0891B2' },
          ],
          onExportPdf: exports.onPdf,
          onExportExcel: exports.onExcel,
        }}
      />
      {exports.preview}
    </>
  );
}
