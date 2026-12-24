import { describe, expect, it } from 'vitest';
import { formatDecimal, formatQty, formatRupiah } from './format';
import { addDays, daysBetween, formatLocalDate, isLocalDate, localDateOf } from './local-date';

describe('formatDecimal (id-ID, no floating point)', () => {
  it('groups thousands with dots and uses a comma for decimals', () => {
    expect(formatDecimal('6972210.00')).toBe('6.972.210');
    expect(formatDecimal('6972210.5')).toBe('6.972.210,5');
    expect(formatDecimal('-1234.56')).toBe('-1.234,56');
    expect(formatDecimal('0')).toBe('0');
    expect(formatDecimal(null)).toBe('0');
  });

  it('prints amounts beyond 2^53 exactly', () => {
    expect(formatDecimal('90071992547409931.25')).toBe('90.071.992.547.409.931,25');
  });

  it('rounds half-up and pads to the minimum fraction', () => {
    expect(formatDecimal('1.005', 2)).toBe('1,01');
    expect(formatDecimal('3', 2, 2)).toBe('3,00');
    expect(formatDecimal('-0.001', 2)).toBe('0');
  });

  it('formats rupiah and quantities', () => {
    expect(formatRupiah('120188698.00')).toBe('Rp 120.188.698');
    expect(formatRupiah('18421875.10')).toBe('Rp 18.421.875,10');
    expect(formatRupiah('-178124.9')).toBe('Rp -178.124,90');
    expect(formatRupiah('0.05')).toBe('Rp 0,05');
    expect(formatQty('12.5000')).toBe('12,5');
    expect(formatQty('0.12345')).toBe('0,1235');
  });
});

describe('LocalDate', () => {
  it('runs in a non-Jakarta zone (the test script sets TZ=America/Los_Angeles)', () => {
    expect(new Date(2026, 0, 1).getTimezoneOffset()).toBeGreaterThan(0);
  });

  it('keeps 2026-10-01 as 2026-10-01 through validation and formatting in any zone', () => {
    const fromForm = '2026-10-01';
    expect(isLocalDate(fromForm)).toBe(true);
    expect(formatLocalDate(fromForm)).toBe('01 Okt 2026');
    expect(addDays(fromForm, 0)).toBe('2026-10-01');
  });

  it('derives the business date in Jakarta, not the browser zone', () => {
    // 2026-10-01 20:00 UTC is already 2 Oct in Jakarta but still 1 Oct in Los Angeles.
    const instant = new Date(Date.UTC(2026, 9, 1, 20, 0));
    expect(localDateOf(instant)).toBe('2026-10-02');
    expect(localDateOf(instant, 'America/Los_Angeles')).toBe('2026-10-01');
  });

  it('rejects impossible dates', () => {
    expect(isLocalDate('2026-02-30')).toBe(false);
    expect(isLocalDate('2026-1-01')).toBe(false);
  });

  it('does day arithmetic across month and DST boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
    expect(daysBetween('2026-06-15', '2026-07-15')).toBe(30);
    expect(daysBetween('2026-07-15', '2026-06-15')).toBe(-30);
    expect(() => daysBetween('bad', '2026-01-01')).toThrow(RangeError);
  });

  it('formats empty or odd input defensively', () => {
    expect(formatLocalDate(null)).toBe('');
    expect(formatLocalDate('2026-10-01T03:00:00Z')).toBe('01 Okt 2026');
    expect(formatLocalDate('kemarin')).toBe('kemarin');
  });
});
