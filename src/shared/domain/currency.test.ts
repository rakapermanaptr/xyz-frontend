import { describe, expect, it } from 'vitest';
import { documentVat, formatApproxRupiah, formatMoney, formatRate, isForeign, isValidRate, toIdr } from './currency';
import { Money } from './money';

describe('currency helpers', () => {
  it('formats rupiah and foreign amounts', () => {
    expect(formatMoney('6972210.00')).toBe('Rp 6.972.210');
    expect(formatMoney('1234.5', 'USD')).toBe('USD 1.234,50');
    expect(formatMoney(Money.of('3000'), 'EUR')).toBe('EUR 3.000,00');
    expect(formatRate('15875.500000', 'USD')).toBe('1 USD = Rp 15.875,5');
    expect(formatRate('', 'SGD')).toBe('1 SGD = Rp 0');
    expect(formatApproxRupiah('8652850.80')).toBe('≈ Rp 8.652.851');
    expect(formatApproxRupiah(Money.of('47400000'))).toBe('≈ Rp 47.400.000');
  });

  it('validates rates like the API', () => {
    expect(['15875', '15875.123456', ' 1.5 '].every(isValidRate)).toBe(true);
    expect(['', '0', '-1', 'abc', '1.1234567'].some(isValidRate)).toBe(false);
  });

  it('converts to rupiah (half-up to cents); IDR converts to itself', () => {
    expect(toIdr('0.01', 'USD', '15875.123456').toString()).toBe('158.75');
    expect(toIdr('100', 'IDR', '15000').toString()).toBe('100.00');
    expect(toIdr('1', 'USD', 'x').toString()).toBe('0.00');
    expect(isForeign('IDR') || isForeign(undefined)).toBe(false);
  });

  it('PPN: whole rupiah for IDR, cents for a foreign currency, zero when not subject', () => {
    expect(documentVat(Money.of('1000005'), 'IDR', true).toString()).toBe('110001.00');
    expect(documentVat(Money.of('9302.50'), 'USD', true).toString()).toBe('1023.28');
    expect(documentVat(Money.of('9302.50'), 'USD', false).toString()).toBe('0.00');
  });
});
