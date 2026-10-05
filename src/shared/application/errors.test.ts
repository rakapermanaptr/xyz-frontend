import { describe, expect, it } from 'vitest';
import { AppError, fieldErrors, isAppError, presentError, userMessage } from './errors';
import { IdempotencyKey } from './idempotency';
import { totalPages } from './paging';

describe('presentError (contract table)', () => {
  it.each([
    [400, 'VALIDATION_ERROR', 'field'],
    [401, 'UNAUTHENTICATED', 'session'],
    [403, 'BRANCH_FORBIDDEN', 'forbidden'],
    [404, 'NOT_FOUND', 'not_found'],
    [409, 'VERSION_CONFLICT', 'conflict'],
    [409, 'INVALID_TRANSITION', 'toast_refetch'],
    [409, 'DUPLICATE', 'toast_refetch'],
    [422, 'STOCK_INSUFFICIENT', 'banner'],
    [422, 'PERIOD_CLOSED', 'banner'],
    [429, 'RATE_LIMITED', 'rate_limited'],
    [500, 'INTERNAL_ERROR', 'internal'],
    [0, 'NETWORK_ERROR', 'internal'],
  ])('%i %s → %s', (status, code, expected) => {
    expect(presentError({ status, code })).toBe(expected);
  });
});

describe('userMessage', () => {
  it('shows server messages as-is for business errors', () => {
    expect(userMessage(new AppError(422, 'CREDIT_LIMIT_EXCEEDED', 'Plafon kredit terlampaui'))).toBe('Plafon kredit terlampaui');
  });
  it('explains rate limiting, conflicts and server errors', () => {
    expect(userMessage(new AppError(429, 'RATE_LIMITED', 'x'))).toMatch(/1 menit/);
    expect(userMessage(new AppError(409, 'VERSION_CONFLICT', 'x'))).toMatch(/diubah orang lain/);
    expect(userMessage(new AppError(500, 'INTERNAL_ERROR', 'Gagal', [], 't-1'))).toBe('Gagal (kode lacak: t-1)');
    expect(userMessage(AppError.network())).toMatch(/terhubung/);
    expect(userMessage(new Error('x'))).toBe('Terjadi kesalahan tak terduga.');
    expect(isAppError(new Error('x'))).toBe(false);
  });
});

describe('fieldErrors', () => {
  it('keys the first message per field path', () => {
    const e = new AppError(400, 'VALIDATION_ERROR', 'x', [
      { field: 'name', message: 'wajib' },
      { field: 'name', message: 'kedua' },
      { field: 'lines[0].qty', message: 'harus > 0' },
    ]);
    expect(fieldErrors(e)).toEqual({ name: 'wajib', 'lines[0].qty': 'harus > 0' });
    expect(fieldErrors(new AppError(422, 'X', 'x', [{ field: 'a', message: 'b' }]))).toEqual({});
  });
});

describe('IdempotencyKey', () => {
  it('reuses one key for every retry until reset', () => {
    let n = 0;
    const key = new IdempotencyKey(() => `k-${++n}`);
    expect(key.current()).toBe('k-1');
    expect(key.current()).toBe('k-1');
    key.reset();
    expect(key.current()).toBe('k-2');
  });
  it('defaults to crypto.randomUUID', () => {
    expect(new IdempotencyKey().current()).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('totalPages', () => {
  it('is at least one', () => {
    expect(totalPages({ page: 1, pageSize: 20, total: 0 })).toBe(1);
    expect(totalPages({ page: 1, pageSize: 20, total: 41 })).toBe(3);
  });
});
