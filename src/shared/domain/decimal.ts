import DecimalJs from 'decimal.js';

/** Decimal constructor isolated from the global one: high precision, half-up rounding (same as the API). */
export const Dec = DecimalJs.clone({ precision: 40, rounding: DecimalJs.ROUND_HALF_UP });
export type Dec = InstanceType<typeof Dec>;
export type DecimalInput = string | number | Dec;

const NUMERIC = /^-?\d+(\.\d+)?$/;

/** Parses a decimal without going through binary floating point for strings. Blank input is zero. */
export function toDec(value: DecimalInput | null | undefined): Dec {
  if (value instanceof Dec) return value;
  if (value === null || value === undefined) return new Dec(0);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('angka tidak valid');
    return new Dec(value.toString());
  }
  const s = value.trim();
  if (s === '') return new Dec(0);
  if (!NUMERIC.test(s)) throw new TypeError(`angka tidak valid: "${s}"`);
  return new Dec(s);
}

/** True when `value` is a decimal string the API accepts (e.g. form input before submit). */
export function isDecimalString(value: string): boolean {
  return NUMERIC.test(value.trim());
}
