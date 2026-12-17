import { isDecimalString, Money, toDec, type LocalDate } from '../../../shared/domain';

export type FieldErrors = Record<string, string>;

export const CREDIT_NOTE_REASONS = ['Retur Barang', 'Kesalahan Harga', 'Kesalahan Qty', 'Lainnya'] as const;
export type CreditNoteType = 'AR' | 'AP';
export type CreditNoteStatus = 'draft' | 'posted';

export interface CreditNoteRow {
  code: string;
  type: CreditNoteType;
  ref: string;
  party: string;
  reason: string;
  amount: string;
  date: LocalDate;
  note: string;
  status: CreditNoteStatus;
  branch: string;
  by: string | null;
}

export interface CreditNote extends CreditNoteRow {
  version: number;
  /** Returned goods go back to stock on posting (AR "Retur Barang" with lines). */
  restock: boolean;
  lines: { itemCode: string; itemName: string; qty: string; unitCost: string }[];
  journal: { code: string; lines: { account: string; debit: string; credit: string }[] } | null;
}

export interface PostResult {
  code: string;
  status: CreditNoteStatus;
  journal: { code: string; total: string };
  restocked: boolean;
}

/** An invoice (AR) or payable (AP) a credit note can reduce. */
export interface CreditTarget {
  code: string;
  party: string;
  branch: string;
  total: string;
  remaining: string;
  approvalStatus: string;
}

/** Invoice line a returned item can come from (AR "Retur Barang"). */
export interface ReturnableLine {
  itemCode: string;
  itemName: string;
  uom: string;
  qty: string;
}

export interface CreditNoteForm {
  type: CreditNoteType;
  ref: string;
  reason: string;
  amount: string;
  date: LocalDate;
  note: string;
  /** itemCode → returned qty (only for AR + Retur Barang). */
  returns: Record<string, string>;
}

export function newCreditNoteForm(today: LocalDate): CreditNoteForm {
  return { type: 'AR', ref: '', reason: 'Retur Barang', amount: '', date: today, note: '', returns: {} };
}

export function creditNoteToForm(cn: CreditNote): CreditNoteForm {
  return {
    type: cn.type,
    ref: cn.ref,
    reason: cn.reason,
    amount: toDec(cn.amount).toString(),
    date: cn.date,
    note: cn.note,
    returns: Object.fromEntries(cn.lines.map((l) => [l.itemCode, toDec(l.qty).toString()])),
  };
}

export function allowsReturnLines(f: Pick<CreditNoteForm, 'type' | 'reason'>): boolean {
  return f.type === 'AR' && f.reason === 'Retur Barang';
}

/** Only approved documents with a balance left can be credited. */
export function creditableTargets(targets: CreditTarget[]): CreditTarget[] {
  return targets.filter((t) => t.approvalStatus === 'approved' && toDec(t.remaining).gt(0));
}

/** Mirrors CreditNote.validate: known reason, 0 < amount ≤ remaining, return lines only for AR returns. */
export function validateCreditNote(f: CreditNoteForm, remaining: string | null): FieldErrors {
  const e: FieldErrors = {};
  if (!f.ref) e.ref = f.type === 'AR' ? 'Pilih invoice' : 'Pilih account payable';
  if (!(CREDIT_NOTE_REASONS as readonly string[]).includes(f.reason)) e.reason = 'Pilih alasan';
  if (!isDecimalString(f.amount) || !toDec(f.amount).gt(0)) e.amount = 'Jumlah koreksi harus lebih dari 0';
  else if (remaining != null && toDec(f.amount).gt(toDec(remaining))) e.amount = 'Jumlah koreksi melebihi sisa tagihan Rp ' + Money.of(remaining).toString();
  if (f.note.trim().length > 1000) e.note = 'Maksimal 1000 karakter';
  if (allowsReturnLines(f)) {
    for (const [code, qty] of Object.entries(f.returns)) {
      if (!qty.trim()) continue;
      if (!isDecimalString(qty) || !toDec(qty).gt(0)) e[`returns.${code}`] = 'Qty retur harus lebih dari 0';
    }
  }
  return e;
}

export function creditNotePayload(f: CreditNoteForm, version?: number) {
  const lines = allowsReturnLines(f)
    ? Object.entries(f.returns)
        .filter(([, qty]) => qty.trim() && isDecimalString(qty) && toDec(qty).gt(0))
        .map(([itemCode, qty]) => ({ itemCode, qty: toDec(qty).toString() }))
    : [];
  return {
    type: f.type,
    ref: f.ref,
    reason: f.reason,
    amount: Money.of(f.amount).toString(),
    date: f.date || undefined,
    note: f.note.trim() || undefined,
    ...(lines.length ? { lines } : {}),
    ...(version != null ? { version } : {}),
  };
}

/** Balance of the referenced document before and after this credit note. */
/**
 * Balance rows of the detail page. A draft previews the effect on today's balance. Once posted,
 * the balance before the note is unknown (payments may have followed), so only facts are shown:
 * the note's amount and the balance left today.
 */
export function balanceEffect(cn: Pick<CreditNote, 'status' | 'amount'>, remaining: string): { label: string; value: string }[] {
  const r = Money.of(remaining);
  const a = Money.of(cn.amount);
  if (cn.status === 'posted') {
    return [
      { label: 'Nilai Nota Kredit', value: a.toString() },
      { label: 'Sisa Tagihan Saat Ini', value: r.toString() },
    ];
  }
  const after = r.sub(a);
  return [
    { label: 'Sisa Sebelum NK', value: r.toString() },
    { label: 'Sisa Setelah NK', value: after.isNegative() ? '0.00' : after.toString() },
  ];
}

export function typeLabel(t: CreditNoteType, long = false): string {
  if (long) return t === 'AR' ? 'Nota Kredit Penjualan (Piutang)' : 'Nota Kredit Pembelian (Utang)';
  return t === 'AR' ? 'Piutang' : 'Utang';
}
