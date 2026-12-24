import { isDecimalString, toDec } from './decimal';
import { formatDecimal, formatRupiah } from './format';
import { Money } from './money';
import { VAT_RATE, vatOf } from './tax';

/** Purchasing document currencies; IDR is the book currency (journals are always rupiah). */
export const CURRENCIES = [
  { code: 'IDR', label: 'IDR · Rupiah' },
  { code: 'USD', label: 'USD · Dolar AS' },
  { code: 'SGD', label: 'SGD · Dolar Singapura' },
  { code: 'CNY', label: 'CNY · Yuan' },
  { code: 'EUR', label: 'EUR · Euro' },
] as const;
export type CurrencyCode = (typeof CURRENCIES)[number]['code'];
export const BASE_CURRENCY: CurrencyCode = 'IDR';

export function isForeign(currency: string | null | undefined): boolean {
  return !!currency && currency !== BASE_CURRENCY;
}

/** Same rule as the API: > 0, at most 6 decimals. */
export function isValidRate(value: string): boolean {
  const v = value.trim();
  return /^\d{1,12}(\.\d{1,6})?$/.test(v) && toDec(v).gt(0);
}

/** Rupiah of a document-currency amount at `rate` (half-up to 2 decimals); itself for IDR. */
export function toIdr(amount: Money | string, currency: string, rate: string): Money {
  const m = Money.of(amount);
  if (!isForeign(currency)) return m;
  return isDecimalString(rate) ? m.mul(rate.trim()) : Money.zero();
}

/** PPN in the document currency: whole rupiah for IDR, cents otherwise; zero if not subject to PPN. */
export function documentVat(dpp: Money, currency: string, vatIncluded: boolean): Money {
  if (!vatIncluded) return Money.zero();
  return isForeign(currency) ? dpp.percent(VAT_RATE) : vatOf(dpp);
}

/** "Rp 6.972.210" for IDR, "USD 1.234,50" for a foreign currency. */
export function formatMoney(value: string | number | Money | null | undefined, currency: string = BASE_CURRENCY): string {
  const v = value instanceof Money ? value.toString() : value;
  return isForeign(currency) ? `${currency} ${formatDecimal(v, 2, 2)}` : formatRupiah(v);
}

/** Estimate shown beside a foreign amount: whole rupiah, "≈ Rp 8.652.851". */
export function formatApproxRupiah(value: string | number | Money | null | undefined): string {
  const v = value instanceof Money ? value.toString() : value;
  return '≈ Rp ' + formatDecimal(v, 0);
}

/** "1 USD = Rp 15.875,5" (up to 6 decimals, trailing zeros dropped). */
export function formatRate(rate: string | null | undefined, currency: string): string {
  return `1 ${currency} = Rp ${formatDecimal(rate && isDecimalString(rate) ? rate.trim() : '0', 6)}`;
}
