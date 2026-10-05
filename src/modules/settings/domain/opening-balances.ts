import { isDecimalString, Money, toDec } from '../../../shared/domain';
import type { FieldErrors } from './users';

/**
 * Go-live opening balances (Admin only, one-off migration step, no approval):
 *  - stock: qty × unit cost per item/warehouse → ADJ documents + one journal per branch
 *    (Dr Persediaan / Cr Saldo Awal Ekuitas, posted by the API);
 *  - GL: one balanced, posted journal per branch for every other account.
 * Lines are kept as strings from the inputs; amounts never go through floating point.
 */

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isPositive = (s: string) => isDecimalString(s) && toDec(s).gt(0);
const isNonNeg = (s: string) => isDecimalString(s) && !toDec(s).isNegative();

// ---------- stock ----------

export interface OpeningStockLine {
  itemCode: string;
  warehouse: string;
  qty: string;
  unitCost: string;
}

export interface OpeningStockForm {
  date: string;
  lines: OpeningStockLine[];
}

export function blankStockLine(warehouse = ''): OpeningStockLine {
  return { itemCode: '', warehouse, qty: '', unitCost: '' };
}

/** Rows the user left completely empty are ignored, not errors. */
export function isBlankStockLine(l: OpeningStockLine): boolean {
  return !l.itemCode && !l.qty.trim() && !l.unitCost.trim();
}

export function stockLineValue(l: OpeningStockLine): Money {
  return isNonNeg(l.qty) && isNonNeg(l.unitCost) ? Money.of(l.unitCost).mul(l.qty) : Money.zero();
}

export function stockTotal(f: OpeningStockForm): Money {
  return Money.sum(f.lines.map(stockLineValue));
}

/** Field keys follow the API's `lines[i].field` paths so 400 details land on the same inputs. */
export function validateOpeningStock(f: OpeningStockForm): FieldErrors {
  const e: FieldErrors = {};
  if (!DATE.test(f.date)) e.date = 'Tanggal saldo awal wajib diisi';
  const seen = new Set<string>();
  let count = 0;
  f.lines.forEach((l, i) => {
    if (isBlankStockLine(l)) return;
    count++;
    if (!l.itemCode) e[`lines[${i}].itemCode`] = 'Pilih item';
    if (!l.warehouse) e[`lines[${i}].warehouse`] = 'Pilih gudang';
    if (!isPositive(l.qty)) e[`lines[${i}].qty`] = 'Qty harus lebih dari 0';
    if (!l.unitCost.trim()) e[`lines[${i}].unitCost`] = 'HPP per unit wajib diisi';
    else if (!isNonNeg(l.unitCost)) e[`lines[${i}].unitCost`] = 'HPP per unit tidak boleh negatif';
    const key = l.itemCode + '@' + l.warehouse;
    if (l.itemCode && l.warehouse) {
      if (seen.has(key)) e[`lines[${i}].itemCode`] = 'Item ini sudah ada untuk gudang yang sama';
      seen.add(key);
    }
  });
  if (count === 0) e.lines = 'Isi minimal satu baris item';
  return e;
}

export function openingStockPayload(f: OpeningStockForm) {
  return {
    date: f.date,
    lines: f.lines
      .filter((l) => !isBlankStockLine(l))
      .map((l) => ({
        itemCode: l.itemCode,
        warehouse: l.warehouse,
        qty: l.qty.trim(),
        unitCost: l.unitCost.trim(),
      })),
  };
}

export interface OpeningStockResult {
  documents: string[];
  journals: string[];
}

// ---------- general ledger ----------

export interface OpeningGlLine {
  accountCode: string;
  debit: string;
  credit: string;
  memo: string;
}

export interface OpeningGlForm {
  date: string;
  branch: string;
  description: string;
  lines: OpeningGlLine[];
}

export function blankGlLine(): OpeningGlLine {
  return { accountCode: '', debit: '', credit: '', memo: '' };
}

export function isBlankGlLine(l: OpeningGlLine): boolean {
  return !l.accountCode && !l.debit.trim() && !l.credit.trim() && !l.memo.trim();
}

const amount = (s: string) => (isNonNeg(s) ? Money.of(s) : Money.zero());

export function glTotals(f: OpeningGlForm) {
  const debit = Money.sum(f.lines.map((l) => amount(l.debit)));
  const credit = Money.sum(f.lines.map((l) => amount(l.credit)));
  return {
    debit,
    credit,
    diff: debit.sub(credit),
    balanced: debit.eq(credit) && debit.isPositive(),
  };
}

/** Mirrors JournalRules: each line one side only and > 0, at least two lines, debit = credit. */
export function validateOpeningGl(f: OpeningGlForm): FieldErrors {
  const e: FieldErrors = {};
  if (!DATE.test(f.date)) e.date = 'Tanggal saldo awal wajib diisi';
  if (!f.branch) e.branch = 'Pilih cabang';
  let count = 0;
  f.lines.forEach((l, i) => {
    if (isBlankGlLine(l)) return;
    count++;
    if (!l.accountCode) e[`lines[${i}].accountCode`] = 'Pilih akun';
    const d = l.debit.trim();
    const c = l.credit.trim();
    if (d && !isNonNeg(d)) e[`lines[${i}].debit`] = 'Debit tidak valid';
    if (c && !isNonNeg(c)) e[`lines[${i}].credit`] = 'Kredit tidak valid';
    const dPos = isPositive(d);
    const cPos = isPositive(c);
    if (dPos && cPos) e[`lines[${i}].credit`] = 'Isi debit atau kredit saja, tidak keduanya';
    else if (!dPos && !cPos && !e[`lines[${i}].debit`] && !e[`lines[${i}].credit`]) e[`lines[${i}].debit`] = 'Isi debit atau kredit';
  });
  if (count < 2) e.lines = 'Jurnal saldo awal minimal 2 baris';
  else if (!glTotals(f).balanced) e.lines = 'Total debit dan kredit harus sama';
  return e;
}

export function openingGlPayload(f: OpeningGlForm) {
  return {
    date: f.date,
    branch: f.branch,
    ...(f.description.trim() ? { description: f.description.trim() } : {}),
    lines: f.lines
      .filter((l) => !isBlankGlLine(l))
      .map((l) => ({
        accountCode: l.accountCode,
        ...(isPositive(l.debit) ? { debit: l.debit.trim() } : {}),
        ...(isPositive(l.credit) ? { credit: l.credit.trim() } : {}),
        ...(l.memo.trim() ? { memo: l.memo.trim() } : {}),
      })),
  };
}
