import {
  allowedActions,
  isCreator,
  isDecimalString,
  isLocalDate,
  Money,
  toDec,
  type Actor,
  type ApprovableDoc,
  type ApprovalAction,
  type ApprovalStatus,
  type LocalDate,
} from '../../../shared/domain';

export type FieldErrors = Record<string, string>;

// ---------- Journals (GET /journals, /journals/:code) ----------

/** Stored journal status: manual journals run the approval flow, auto journals are born posted. */
export type JournalStatus = 'draft' | 'waiting_spv' | 'waiting_manager' | 'rejected' | 'posted';
export type JournalKind = 'auto' | 'manual';

export const JOURNAL_FILTERS: JournalStatus[] = ['draft', 'waiting_spv', 'waiting_manager', 'rejected', 'posted'];

export interface JournalRow {
  code: string;
  date: LocalDate;
  description: string;
  reference: string;
  /** Source document code, "Manual" for manual journals. */
  source: string | null;
  sourceType: string | null;
  kind: JournalKind;
  branch: string;
  status: JournalStatus;
  approvalStatus: ApprovalStatus;
  total: string;
}

export interface JournalLine {
  accountCode: string;
  accountName: string;
  branch: string;
  debit: string;
  credit: string;
  memo: string;
}

export interface Journal {
  code: string;
  branch: string;
  date: LocalDate;
  description: string;
  reference: string;
  kind: JournalKind;
  status: JournalStatus;
  approvalStatus: ApprovalStatus;
  version: number;
  source: { type: string; code: string } | string | null;
  reversalOf: string | null;
  reversedBy: string | null;
  /** Creator's display name ("System" for auto journals). */
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  postedAt: string | null;
  lines: JournalLine[];
  totalDebit: string;
  totalCredit: string;
  balanced: boolean;
}

/** Postable account for the line picker (GET /accounts?active=true). */
export interface AccountOption {
  code: string;
  name: string;
  type: string;
}

export interface JournalLineForm {
  accountCode: string;
  debit: string;
  credit: string;
  memo: string;
}

export interface JournalForm {
  date: LocalDate;
  description: string;
  reference: string;
  lines: JournalLineForm[];
}

export const emptyJournalLine = (): JournalLineForm => ({ accountCode: '', debit: '', credit: '', memo: '' });

export function newJournalForm(today: LocalDate): JournalForm {
  return { date: today, description: '', reference: '', lines: [emptyJournalLine(), emptyJournalLine()] };
}

const isBlankLine = (l: JournalLineForm) => !l.accountCode && !l.debit.trim() && !l.credit.trim() && !l.memo.trim();
const amount = (s: string) => (isDecimalString(s) ? Money.of(s) : Money.zero());

/** Lines the user actually filled; fully blank rows are ignored (the form starts with two). */
export function filledLines(form: JournalForm): { line: JournalLineForm; index: number }[] {
  return form.lines.map((line, index) => ({ line, index })).filter(({ line }) => !isBlankLine(line));
}

export interface JournalTotals {
  debit: string;
  credit: string;
  /** debit − credit */
  diff: string;
  balanced: boolean;
}

/** Preview of the totals; the server recomputes them on save. */
export function journalTotals(form: JournalForm): JournalTotals {
  const lines = filledLines(form).map((x) => x.line);
  const debit = Money.sum(lines.map((l) => amount(l.debit)));
  const credit = Money.sum(lines.map((l) => amount(l.credit)));
  const diff = debit.sub(credit);
  return { debit: debit.toString(), credit: credit.toString(), diff: diff.toString(), balanced: diff.isZero() && debit.isPositive() };
}

/** Mirrors the API's journal rules: ≥ 2 lines, one side per line, debit = credit > 0. */
export function validateJournal(form: JournalForm): FieldErrors {
  const e: FieldErrors = {};
  if (!isLocalDate(form.date)) e.date = 'Tanggal wajib diisi';
  if (!form.description.trim()) e.description = 'Deskripsi wajib diisi';
  else if (form.description.trim().length > 500) e.description = 'Maksimal 500 karakter';
  if (form.reference.trim().length > 100) e.reference = 'Maksimal 100 karakter';
  const lines = filledLines(form);
  for (const { line, index } of lines) {
    if (!line.accountCode) e[`lines[${index}].accountCode`] = 'Pilih akun';
    const dr = line.debit.trim();
    const cr = line.credit.trim();
    if (dr && (!isDecimalString(dr) || toDec(dr).isNegative())) e[`lines[${index}].debit`] = 'Angka ≥ 0';
    if (cr && (!isDecimalString(cr) || toDec(cr).isNegative())) e[`lines[${index}].credit`] = 'Angka ≥ 0';
    if (e[`lines[${index}].debit`] || e[`lines[${index}].credit`]) continue;
    const d = amount(dr);
    const c = amount(cr);
    if (d.isPositive() && c.isPositive()) e[`lines[${index}].credit`] = 'Isi debit atau kredit, bukan keduanya';
    else if (!d.isPositive() && !c.isPositive()) e[`lines[${index}].debit`] = 'Isi nilai debit atau kredit';
  }
  if (lines.length < 2) e.lines = 'Jurnal minimal memiliki 2 baris';
  else if (Object.keys(e).every((k) => !k.startsWith('lines['))) {
    const t = journalTotals(form);
    if (!t.balanced) e.lines = 'Total debit dan kredit harus sama';
  }
  return e;
}

/**
 * Request body for POST/PUT /journals. Line indexes are renumbered after dropping blank rows, so
 * server field errors (`lines[i]…`) are mapped back with `serverLineIndex`.
 */
export function journalPayload(form: JournalForm, version?: number) {
  return {
    date: form.date,
    description: form.description.trim(),
    reference: form.reference.trim() || undefined,
    lines: filledLines(form).map(({ line }) => ({
      accountCode: line.accountCode,
      debit: amount(line.debit).isPositive() ? amount(line.debit).toString() : undefined,
      credit: amount(line.credit).isPositive() ? amount(line.credit).toString() : undefined,
      memo: line.memo.trim() || undefined,
    })),
    ...(version != null ? { version } : {}),
  };
}

/** Maps a server field error key (`lines[1].debit`) back to the form row it came from. */
export function formFieldOf(form: JournalForm, serverField: string): string {
  const m = /^lines\[(\d+)\](.*)$/.exec(serverField);
  if (!m) return serverField;
  const row = filledLines(form)[Number(m[1])];
  return row ? `lines[${row.index}]${m[2]}` : 'lines';
}

export function journalToForm(j: Journal): JournalForm {
  const zero = (s: string) => (toDec(s).isZero() ? '' : toDec(s).toString());
  return {
    date: j.date,
    description: j.description,
    reference: j.reference,
    lines: j.lines.map((l) => ({ accountCode: l.accountCode, debit: zero(l.debit), credit: zero(l.credit), memo: l.memo })),
  };
}

const JV_SOURCE_LABEL: Record<string, string> = {
  goods_receipt: 'GRN',
  payable: 'Account Payable',
  ap_payment: 'Pembayaran AP',
  delivery_order: 'Delivery Order',
  invoice: 'Invoice',
  ar_payment: 'Pembayaran Invoice',
  stock_opname: 'Stock Opname',
  scrap: 'Scrap',
  stock_adjustment: 'Mutasi Stok',
  stock_transfer: 'Transfer Stok',
  opening_stock: 'Stok Awal',
  opening_balance: 'Saldo Awal',
  credit_note: 'Nota Kredit',
  depreciation_run: 'Penyusutan',
};

/** "Manual", or "Auto · <source kind>" for journals posted by another document. */
export function journalTypeLabel(j: Pick<JournalRow, 'kind' | 'sourceType'>): string {
  const src = j.sourceType ? JV_SOURCE_LABEL[j.sourceType] : undefined;
  if (j.kind === 'manual') return src ?? 'Manual';
  return src ? 'Auto · ' + src : 'Auto';
}

export function sourceCode(j: Pick<Journal, 'source'>): string | null {
  if (!j.source) return null;
  return typeof j.source === 'string' ? j.source : j.source.code;
}

/**
 * Only manual journals entered through the form go through approval (the API's
 * JournalApprovalHandler). Reversals and opening balances are posted directly.
 */
export function isApprovable(j: Pick<Journal, 'kind' | 'reversalOf' | 'source'>): boolean {
  const openingBalance = typeof j.source === 'object' && j.source?.type === 'opening_balance';
  return j.kind === 'manual' && !j.reversalOf && !openingBalance;
}

export function approvableJournal(j: Pick<Journal, 'approvalStatus' | 'createdBy' | 'createdById'>): ApprovableDoc {
  return { type: 'JV', status: j.approvalStatus, createdById: j.createdById, createdByName: j.createdBy };
}

export interface JournalPermissions {
  edit: boolean;
  actions: ApprovalAction[];
  /** Manager corrects a posted manual journal with a mirrored entry. */
  reverse: boolean;
}

export function journalPermissions(j: Journal, actor: Actor): JournalPermissions {
  // Any posted manual journal except a reversal can be reversed, opening balances included.
  const reverse = j.kind === 'manual' && !j.reversalOf && actor.role === 'manager' && j.status === 'posted' && !j.reversedBy;
  if (!isApprovable(j)) return { edit: false, actions: [], reverse };
  const doc = approvableJournal(j);
  return {
    edit: (j.approvalStatus === 'draft' || j.approvalStatus === 'rejected') && isCreator(doc, actor),
    actions: allowedActions(doc, actor),
    reverse,
  };
}

/** The API lets only Data Entry create manual journals. */
export function canCreateJournal(actor: Actor | null, hasEditAccess: boolean): boolean {
  return !!actor && actor.role === 'data_entry' && hasEditAccess;
}

// ---------- Fiscal periods (GET /periods) ----------

export type PeriodText = string; // "YYYY-MM"

export interface FiscalPeriod {
  id: string;
  period: PeriodText;
  year: number;
  month: number;
  status: 'open' | 'closed';
  closedAt: string | null;
}

const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function isPeriod(p: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(p);
}

export function periodOf(date: LocalDate): PeriodText {
  return date.slice(0, 7);
}

/** "2026-06" → "Juni 2026". */
export function periodLabel(p: PeriodText): string {
  if (!isPeriod(p)) return p;
  return MONTHS_LONG[Number(p.slice(5, 7)) - 1] + ' ' + p.slice(0, 4);
}

export function lastDayOf(p: PeriodText): LocalDate {
  const y = Number(p.slice(0, 4));
  const m = Number(p.slice(5, 7));
  const d = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${p}-${String(d).padStart(2, '0')}`;
}

/** "2026-06" → "01 – 30 Juni 2026". */
export function periodRangeLabel(p: PeriodText): string {
  if (!isPeriod(p)) return p;
  return '01 – ' + lastDayOf(p).slice(8) + ' ' + periodLabel(p);
}

/** Previous `n` months up to and including `p`, newest first (for the period picker). */
export function recentPeriods(p: PeriodText, n = 12): PeriodText[] {
  let y = Number(p.slice(0, 4));
  let m = Number(p.slice(5, 7));
  const out: PeriodText[] = [];
  for (let i = 0; i < n; i++) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m -= 1;
    if (m === 0) {
      m = 12;
      y -= 1;
    }
  }
  return out;
}

/** Closing and reopening a period is for Manager and Admin (the API re-checks). */
export function canManagePeriods(actor: Actor | null, hasFullReports: boolean): boolean {
  return !!actor && (actor.role === 'manager' || actor.role === 'admin') && hasFullReports;
}

// ---------- Reports ----------

export interface TrialBalanceRow {
  code: string;
  name: string;
  type: string;
  normalSide: 'D' | 'K';
  openingDebit: string;
  openingCredit: string;
  debit: string;
  credit: string;
  closingDebit: string;
  closingCredit: string;
}

export interface TrialBalance {
  period: PeriodText;
  branch: string;
  balanced: boolean;
  rows: TrialBalanceRow[];
  totals: { openingDebit: string; openingCredit: string; debit: string; credit: string; closingDebit: string; closingCredit: string };
}

/** Income-statement (nominal) account types; everything else is a balance-sheet account. */
const NOMINAL_TYPES = new Set(['Pendapatan', 'HPP', 'Beban Operasional', 'Pendapatan Lain', 'Beban Lain']);

export function isNominalType(type: string): boolean {
  return NOMINAL_TYPES.has(type);
}

export interface WorksheetRow {
  code: string;
  name: string;
  openingDebit: string;
  openingCredit: string;
  debit: string;
  credit: string;
  closingDebit: string;
  closingCredit: string;
  /** Neraca (balance-sheet) columns. */
  bsDebit: string;
  bsCredit: string;
  /** Laba-rugi (income-statement) columns. */
  plDebit: string;
  plCredit: string;
}

export interface Worksheet {
  rows: WorksheetRow[];
  sums: Omit<WorksheetRow, 'code' | 'name'>;
  /** Profit of the period: P&L credit − debit (balances the balance-sheet columns). */
  profit: string;
  balanced: boolean;
}

/**
 * Neraca lajur: the API's trial balance split into balance-sheet and income-statement columns by
 * account type. Profit closes both pairs of columns.
 */
export function worksheet(tb: TrialBalance): Worksheet {
  const zero = '0.00';
  const rows: WorksheetRow[] = tb.rows.map((r) => {
    const pl = isNominalType(r.type);
    return {
      code: r.code,
      name: r.name,
      openingDebit: r.openingDebit,
      openingCredit: r.openingCredit,
      debit: r.debit,
      credit: r.credit,
      closingDebit: r.closingDebit,
      closingCredit: r.closingCredit,
      bsDebit: pl ? zero : r.closingDebit,
      bsCredit: pl ? zero : r.closingCredit,
      plDebit: pl ? r.closingDebit : zero,
      plCredit: pl ? r.closingCredit : zero,
    };
  });
  const col = (k: keyof Worksheet['sums']) => Money.sum(rows.map((r) => Money.of(r[k]))).toString();
  const sums = {
    openingDebit: col('openingDebit'),
    openingCredit: col('openingCredit'),
    debit: col('debit'),
    credit: col('credit'),
    closingDebit: col('closingDebit'),
    closingCredit: col('closingCredit'),
    bsDebit: col('bsDebit'),
    bsCredit: col('bsCredit'),
    plDebit: col('plDebit'),
    plCredit: col('plCredit'),
  };
  const profit = Money.of(sums.plCredit).sub(Money.of(sums.plDebit));
  const bsClosed = Money.of(sums.bsDebit).eq(Money.of(sums.bsCredit).add(profit));
  return { rows, sums, profit: profit.toString(), balanced: tb.balanced && bsClosed };
}

export interface PlAmount {
  current: string;
  comparison: string;
  changePct: string | null;
}

export interface ProfitLossSection extends PlAmount {
  key: 'revenue' | 'cogs' | 'opex' | 'other_income' | 'other_expense';
  label: string;
  lines: ({ code: string; name: string } & PlAmount)[];
}

export interface ProfitLoss {
  period: PeriodText;
  comparisonPeriod: PeriodText;
  compare: 'mom' | 'yoy';
  branch: string;
  sections: ProfitLossSection[];
  grossProfit: PlAmount;
  operatingProfit: PlAmount;
  netProfit: PlAmount;
}

/** `part` as a percentage of `whole`, 1 decimal ("12.3"), or null when `whole` is zero. */
export function ratioPct(part: string, whole: string): string | null {
  const w = toDec(whole);
  if (w.isZero()) return null;
  return toDec(part).div(w).times(100).toDecimalPlaces(1).toFixed(1);
}

export interface BalanceSheetLine {
  code: string;
  name: string;
  type: string;
  amount: string;
}

export interface BalanceSheet {
  asOf: LocalDate;
  branch: string;
  balanced: boolean;
  assets: { lines: BalanceSheetLine[]; total: string };
  liabilities: { lines: BalanceSheetLine[]; total: string };
  equity: { lines: BalanceSheetLine[]; retainedEarnings: string; currentYearProfit: string; total: string };
  totalLiabilitiesAndEquity: string;
}

export interface BsGroup {
  group: string;
  rows: { label: string; amount: string }[];
  subtotal: string;
}

/** Balance-sheet groups: assets by account type, liabilities, equity incl. retained & current profit. */
export function balanceSheetGroups(bs: BalanceSheet): { assets: BsGroup[]; liabEq: BsGroup[] } {
  const byType = (lines: BalanceSheetLine[], order: string[]): BsGroup[] =>
    order
      .map((type) => {
        const ls = lines.filter((l) => l.type === type);
        return { group: type, rows: ls.map((l) => ({ label: l.code + ' · ' + l.name, amount: l.amount })), subtotal: Money.sum(ls.map((l) => Money.of(l.amount))).toString() };
      })
      .filter((g) => g.rows.length > 0);
  const assetTypes = [...new Set(['Aset Lancar', 'Aset Tetap', ...bs.assets.lines.map((l) => l.type)])];
  const equityRows = [
    ...bs.equity.lines.map((l) => ({ label: l.code + ' · ' + l.name, amount: l.amount })),
    { label: 'Laba Ditahan', amount: bs.equity.retainedEarnings },
    { label: 'Laba Tahun Berjalan', amount: bs.equity.currentYearProfit },
  ];
  return {
    assets: byType(bs.assets.lines, assetTypes),
    liabEq: [
      { group: 'Kewajiban', rows: bs.liabilities.lines.map((l) => ({ label: l.code + ' · ' + l.name, amount: l.amount })), subtotal: bs.liabilities.total },
      { group: 'Ekuitas', rows: equityRows, subtotal: bs.equity.total },
    ],
  };
}
