import { describe, expect, it } from 'vitest';
import { isDecimalString, toDec } from './decimal';
import { Money } from './money';
import { documentTotals, lineAmount, vatOf } from './tax';

describe('Money', () => {
  it('keeps exact cents where floating point would drift', () => {
    expect(Money.of('0.1').add(Money.of('0.2')).toString()).toBe('0.30');
    expect(Money.sum(['1000000000000.10', '0.20', '0.03'].map((s) => Money.of(s))).toString()).toBe('1000000000000.33');
  });

  it('rounds half-up to 2 decimals on construction, multiplication and percent', () => {
    expect(Money.of('1.005').toString()).toBe('1.01');
    expect(Money.of('10.00').mul('0.3333').toString()).toBe('3.33');
    expect(Money.of('100.05').percent(50).toString()).toBe('50.03');
  });

  it('rounds to whole rupiah half-up', () => {
    expect(Money.of('4748424.50').roundRupiah().toString()).toBe('4748425.00');
    expect(Money.of('4748424.49').roundRupiah().toString()).toBe('4748424.00');
  });

  it('compares and tests sign', () => {
    const a = Money.of(5);
    const b = Money.of('5.00');
    expect(a.eq(b)).toBe(true);
    expect(a.gt(Money.of(4))).toBe(true);
    expect(a.lt(Money.of(6))).toBe(true);
    expect(Money.zero().isZero()).toBe(true);
    expect(a.isPositive()).toBe(true);
    expect(a.neg().isNegative()).toBe(true);
    expect(a.sub(b).isZero()).toBe(true);
    expect(JSON.stringify({ a })).toBe('{"a":"5.00"}');
    expect(Money.of(a)).toBe(a);
  });

  it('treats blank/nullish input as zero and rejects garbage', () => {
    expect(Money.of('').toString()).toBe('0.00');
    expect(Money.of(null).toString()).toBe('0.00');
    expect(() => Money.of('12,5')).toThrow(TypeError);
    expect(() => toDec(Number.NaN)).toThrow(TypeError);
  });

  it('validates decimal strings', () => {
    expect(isDecimalString('12.5')).toBe(true);
    expect(isDecimalString('-3')).toBe(true);
    expect(isDecimalString('1e3')).toBe(false);
    expect(isDecimalString('')).toBe(false);
  });
});

describe('PPN', () => {
  it('is 11% of DPP rounded to whole rupiah', () => {
    expect(vatOf(Money.of('43167500.00')).toString()).toBe('4748425.00');
  });

  it('is rounded once per document, not per line', () => {
    // Two lines whose individual PPN each rounds up (0.55 → 1) but whose sum does not.
    const lines = [
      { qty: 1, price: '5.00' },
      { qty: 1, price: '5.00' },
    ];
    const perLine = lines.map((l) => vatOf(lineAmount(l))).reduce((a, b) => a.add(b), Money.zero());
    expect(perLine.toString()).toBe('2.00');
    expect(documentTotals(lines).vat.toString()).toBe('1.00');
  });

  it('matches the server for seed SO-2026-0009 (with a 5% line discount)', () => {
    const t = documentTotals([
      { qty: '4', price: '9450000.00', discPct: '0' },
      { qty: '1', price: '5650000.00', discPct: '5' },
    ]);
    expect(t.subtotal.toString()).toBe('43167500.00');
    expect(t.vat.toString()).toBe('4748425.00');
    expect(t.total.toString()).toBe('47915925.00');
  });

  it('matches the server for seed PO-2026-0007', () => {
    const t = documentTotals([
      { qty: '10', price: '6972210.00' },
      { qty: '6', price: '6426001.00' },
    ]);
    expect(t.subtotal.toString()).toBe('108278106.00');
    expect(t.vat.toString()).toBe('11910592.00');
    expect(t.total.toString()).toBe('120188698.00');
  });

  it('skips PPN for non-PPN customers', () => {
    const t = documentTotals([{ qty: 2, price: '100.00' }], false);
    expect(t.vat.isZero()).toBe(true);
    expect(t.total.toString()).toBe('200.00');
  });
});
