import { toDec } from './decimal';

/**
 * Formats a decimal string the id-ID way ("6972210.5" → "6.972.210,5") using string arithmetic only,
 * so amounts beyond 2^53 still print exactly. Rounds half-up to `maxFraction` digits.
 */
export function formatDecimal(value: string | number | null | undefined, maxFraction = 2, minFraction = 0): string {
  const d = toDec(value ?? 0).toDecimalPlaces(maxFraction);
  const neg = d.isNegative() && !d.isZero();
  const [int, frac = ''] = d.abs().toFixed(maxFraction).split('.');
  let fraction = frac.replace(/0+$/, '');
  if (fraction.length < minFraction) fraction = fraction.padEnd(minFraction, '0');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + grouped + (fraction ? ',' + fraction : '');
}

/** Rupiah display: whole rupiah unless there are cents, then always two digits ("Rp 6.972.210", "Rp 18.421.875,10"). */
export function formatRupiah(value: string | number | null | undefined): string {
  const s = formatDecimal(value, 2);
  return 'Rp ' + (/,\d$/.test(s) ? s + '0' : s);
}

/** Quantity display, up to 4 decimals. */
export function formatQty(value: string | number | null | undefined): string {
  return formatDecimal(value, 4);
}
