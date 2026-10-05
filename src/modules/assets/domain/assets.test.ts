import { describe, expect, it } from 'vitest';
import { assetPayload, assetPreview, assetToForm, canRunDepreciation, monthLabel, newAssetForm, openingValues, previousPeriod, validateAsset, withCategory, type AssetForm, type FixedAsset } from './assets';

const ok: AssetForm = { name: 'Toyota Avanza', category: 'Mobil', acquisitionDate: '2022-04-12', cost: '235000000', residual: '45000000', lifeYears: '8', branch: 'JKT' };

describe('asset form', () => {
  it('previews straight-line depreciation with the API rounding (monthly 2 dp, annual = monthly × 12)', () => {
    expect(assetPreview(ok)).toEqual({ base: '190000000.00', monthly: '1979166.67', annual: '23750000.04' });
    expect(assetPreview({ ...ok, cost: '', residual: '0' })).toEqual({ base: '0.00', monthly: '0.00', annual: '0.00' });
    expect(assetPreview({ ...ok, lifeYears: 'x' }).monthly).toBe('0.00');
  });

  it('validates like FixedAssetRules', () => {
    expect(validateAsset(ok)).toEqual({});
    expect(validateAsset({ ...ok, name: ' ', category: 'Kapal', acquisitionDate: '', branch: '', cost: '0', residual: '-1', lifeYears: '0' })).toEqual({
      name: 'Nama aset wajib diisi',
      category: 'Pilih kategori',
      acquisitionDate: 'Tanggal perolehan wajib diisi',
      branch: 'Pilih cabang',
      cost: 'Harga perolehan harus lebih dari 0',
      residual: 'Nilai residu tidak boleh negatif',
      lifeYears: 'Umur ekonomis 1–100 tahun',
    });
    expect(validateAsset({ ...ok, residual: '235000000' })).toEqual({ residual: 'Nilai residu harus lebih kecil dari harga perolehan' });
    expect(validateAsset({ ...ok, lifeYears: '2.5' }).lifeYears).toBeDefined();
  });

  it('builds the request body', () => {
    expect(assetPayload({ ...ok, name: ' Avanza ', residual: '' }, 3)).toEqual({
      name: 'Avanza',
      category: 'Mobil',
      acquisitionDate: '2022-04-12',
      cost: '235000000.00',
      residual: '0.00',
      lifeYears: 8,
      branch: 'JKT',
      version: 3,
    });
  });

  it('proposes the category life unless the user changed it', () => {
    const f = newAssetForm('2026-10-02', 'SBY');
    expect(f).toMatchObject({ category: 'Komputer', lifeYears: '5', branch: 'SBY' });
    expect(withCategory(f, 'Bangunan').lifeYears).toBe('20');
    expect(withCategory({ ...f, lifeYears: '7' }, 'Bangunan').lifeYears).toBe('7');
  });

  it('round-trips an asset into the form', () => {
    const a = { name: 'X', category: 'Motor', acquisitionDate: '2024-02-10', cost: '28500000.00', residual: '6000000.00', lifeYears: 8, branch: 'JKT' } as FixedAsset;
    expect(assetToForm(a)).toEqual({ name: 'X', category: 'Motor', acquisitionDate: '2024-02-10', cost: '28500000', residual: '6000000', lifeYears: '8', branch: 'JKT' });
  });
});

describe('helpers', () => {
  it('formats and walks months', () => {
    expect(monthLabel('2026-06')).toBe('Jun 2026');
    expect(monthLabel('2026-06', true)).toBe('Juni 2026');
    expect(previousPeriod('2026-01')).toBe('2025-12');
    expect(previousPeriod('2026-10')).toBe('2026-09');
  });

  it('derives opening book values from the previous row', () => {
    expect(openingValues([{ bookValue: '90' }, { bookValue: '80' }], '100')).toEqual(['100', '90']);
  });

  it('lets only Manager and Admin run depreciation', () => {
    expect(canRunDepreciation('manager', true)).toBe(true);
    expect(canRunDepreciation('admin', true)).toBe(true);
    expect(canRunDepreciation('spv', true)).toBe(false);
    expect(canRunDepreciation('manager', false)).toBe(false);
  });
});
