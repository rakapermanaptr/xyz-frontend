import { isDecimalString } from './decimal';
import { isLocalDate } from './local-date';
import { Money } from './money';

/** Payment methods the API accepts for AP/AR settlements. */
export const PAYMENT_METHODS = ['Transfer Bank', 'Cek / Giro', 'Tunai', 'Virtual Account'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface PaymentForm {
  amount: string;
  date: string;
  method: string;
  reference: string;
  bankAccountCode: string;
}

/**
 * Settlement rules checked before the request (the API re-checks): amount > 0 and not above what
 * is still owed, a known method, a cash/bank account and a valid date. Keys are API field paths.
 */
export function validatePayment(form: PaymentForm, remaining: string): Record<string, string> {
  const errors: Record<string, string> = {};
  const raw = form.amount.trim();
  if (!isDecimalString(raw) || !Money.of(raw).isPositive()) errors.amount = 'Jumlah pembayaran harus lebih dari 0';
  else if (Money.of(raw).gt(Money.of(remaining))) errors.amount = `Jumlah pembayaran melebihi sisa tagihan`;
  if (!isLocalDate(form.date)) errors.date = 'Tanggal pembayaran tidak valid';
  if (!(PAYMENT_METHODS as readonly string[]).includes(form.method)) errors.method = 'Pilih metode pembayaran';
  if (!form.bankAccountCode.trim()) errors.bankAccountCode = 'Pilih akun kas/bank';
  return errors;
}

/** Request body of POST …/payments. */
export function paymentPayload(form: PaymentForm) {
  return {
    amount: Money.of(form.amount.trim()).toString(),
    date: form.date,
    method: form.method,
    reference: form.reference.trim() || undefined,
    bankAccountCode: form.bankAccountCode,
  };
}

/** Cash/bank accounts a payment can go through: active current assets named Kas/Bank/Cash. */
export function isCashOrBankAccount(a: { type: string; name: string; isActive: boolean; isSystem: boolean }): boolean {
  return a.type === 'Aset Lancar' && a.isActive && !a.isSystem && /\b(kas|bank|cash)\b/i.test(a.name);
}
