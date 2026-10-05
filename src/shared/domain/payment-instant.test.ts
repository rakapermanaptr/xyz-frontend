import { describe, expect, it } from 'vitest';
import { formatInstant } from './local-date';
import { isCashOrBankAccount, paymentPayload, validatePayment, type PaymentForm } from './payment';

describe('formatInstant', () => {
  it('shows an instant in Jakarta time whatever the browser zone (TZ=America/Los_Angeles in tests)', () => {
    // 2026-10-01T20:30Z is already 2 Oct 03:30 in Jakarta.
    expect(formatInstant('2026-10-01T20:30:00.000Z')).toBe('02 Okt 2026 · 03:30');
    expect(formatInstant('2026-06-12T03:05:00Z')).toBe('12 Jun 2026 · 10:05');
  });
  it('passes through blanks and unparsable values', () => {
    expect(formatInstant(null)).toBe('');
    expect(formatInstant('kemarin')).toBe('kemarin');
  });
});

const ok: PaymentForm = { amount: '1000000', date: '2026-10-02', method: 'Transfer Bank', reference: ' TRF-1 ', bankAccountCode: '2000011' };

describe('validatePayment', () => {
  it('accepts a payment up to the remaining amount', () => {
    expect(validatePayment(ok, '1000000.00')).toEqual({});
  });
  it('rejects zero, negative or non-numeric amounts', () => {
    expect(validatePayment({ ...ok, amount: '0' }, '10').amount).toMatch(/lebih dari 0/);
    expect(validatePayment({ ...ok, amount: '-5' }, '10').amount).toMatch(/lebih dari 0/);
    expect(validatePayment({ ...ok, amount: '1e3' }, '10').amount).toMatch(/lebih dari 0/);
  });
  it('rejects overpayment by a single cent', () => {
    expect(validatePayment({ ...ok, amount: '1000000.01' }, '1000000.00').amount).toMatch(/melebihi sisa/);
  });
  it('requires a valid date, a known method and a bank account', () => {
    const e = validatePayment({ ...ok, date: '2026-02-30', method: 'Bitcoin', bankAccountCode: ' ' }, '1000000');
    expect(Object.keys(e).sort()).toEqual(['bankAccountCode', 'date', 'method']);
  });
});

describe('paymentPayload', () => {
  it('normalizes the amount to 2 decimals and drops a blank reference', () => {
    expect(paymentPayload(ok)).toEqual({ amount: '1000000.00', date: '2026-10-02', method: 'Transfer Bank', reference: 'TRF-1', bankAccountCode: '2000011' });
    expect(paymentPayload({ ...ok, reference: '  ' }).reference).toBeUndefined();
  });
});

describe('isCashOrBankAccount', () => {
  const acc = { type: 'Aset Lancar', name: 'Cash In Bank BCA - IDR', isActive: true, isSystem: false };
  it('keeps active, non-system cash/bank current assets', () => {
    expect(isCashOrBankAccount(acc)).toBe(true);
    expect(isCashOrBankAccount({ ...acc, name: 'Kas Kecil' })).toBe(true);
  });
  it('drops other types, inactive, system and non-bank accounts', () => {
    expect(isCashOrBankAccount({ ...acc, type: 'Kewajiban' })).toBe(false);
    expect(isCashOrBankAccount({ ...acc, isActive: false })).toBe(false);
    expect(isCashOrBankAccount({ ...acc, isSystem: true })).toBe(false);
    expect(isCashOrBankAccount({ ...acc, name: 'Persediaan Barang' })).toBe(false);
  });
});
