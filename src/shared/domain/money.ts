import { Dec, type DecimalInput, toDec } from './decimal';

/** Rupiah amount, exact to 2 decimals. Immutable; never uses floating point. Mirrors the API's Money. */
export class Money {
  private readonly value: Dec;

  constructor(value: Dec) {
    this.value = value;
  }

  static of(value: DecimalInput | Money | null | undefined): Money {
    if (value instanceof Money) return value;
    return new Money(toDec(value).toDecimalPlaces(2));
  }
  static zero(): Money {
    return new Money(new Dec(0));
  }
  static sum(values: Money[]): Money {
    return values.reduce((acc, m) => acc.add(m), Money.zero());
  }

  add(other: Money): Money {
    return new Money(this.value.plus(other.value));
  }
  sub(other: Money): Money {
    return new Money(this.value.minus(other.value));
  }
  neg(): Money {
    return new Money(this.value.negated());
  }
  /** Multiplies by a plain factor (qty, rate), rounding half-up to 2 decimals. */
  mul(factor: DecimalInput): Money {
    return new Money(this.value.times(toDec(factor)).toDecimalPlaces(2));
  }
  /** `pct` percent of this amount (11 → 11%), rounded to 2 decimals. */
  percent(pct: DecimalInput): Money {
    return new Money(this.value.times(toDec(pct)).div(100).toDecimalPlaces(2));
  }
  /** Rounded half-up to whole rupiah. */
  roundRupiah(): Money {
    return new Money(this.value.toDecimalPlaces(0));
  }

  cmp(other: Money): number {
    return this.value.comparedTo(other.value);
  }
  eq(other: Money): boolean {
    return this.cmp(other) === 0;
  }
  gt(other: Money): boolean {
    return this.cmp(other) > 0;
  }
  lt(other: Money): boolean {
    return this.cmp(other) < 0;
  }
  isZero(): boolean {
    return this.value.isZero();
  }
  isPositive(): boolean {
    return this.value.gt(0);
  }
  isNegative(): boolean {
    return this.value.lt(0);
  }

  /** Decimal string with exactly two places, e.g. "6972210.00" — the API wire format. */
  toString(): string {
    return this.value.toFixed(2);
  }
  toJSON(): string {
    return this.toString();
  }
}
