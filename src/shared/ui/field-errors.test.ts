import { describe, expect, it } from 'vitest';
import { liveFieldErrors, mapFieldErrors } from './field-errors';

describe('liveFieldErrors', () => {
  const submitted = { name: '', email: 'x', lines: [{ qty: '0', item: 'A' }] };
  const errors = { name: 'Wajib diisi', email: 'Email tidak valid', 'lines[0].qty': 'Qty harus > 0', code: 'Kode sudah dipakai' };

  it('hides the error of a field once its value changes, keeps the others', () => {
    const now = { ...submitted, name: 'B' };
    expect(liveFieldErrors(errors, submitted, now)).toEqual({ email: 'Email tidak valid', 'lines[0].qty': 'Qty harus > 0', code: 'Kode sudah dipakai' });
  });

  it('follows nested line paths and shows the error again when the old value comes back', () => {
    const edited = { ...submitted, lines: [{ qty: '2', item: 'A' }] };
    expect(liveFieldErrors(errors, submitted, edited)).not.toHaveProperty('lines[0].qty');
    expect(liveFieldErrors(errors, submitted, submitted)).toEqual(errors);
  });

  it('keeps errors for paths missing from the form and when no values are tracked', () => {
    expect(liveFieldErrors({ code: 'x' }, submitted, { ...submitted, name: 'B' })).toEqual({ code: 'x' });
    expect(liveFieldErrors(errors, undefined, undefined)).toBe(errors);
  });
});

describe('mapFieldErrors', () => {
  it('renames API paths to form keys', () => {
    expect(mapFieldErrors({ creditLimit: 'x', name: 'y' }, { creditLimit: 'limit' })).toEqual({ limit: 'x', name: 'y' });
  });
});
