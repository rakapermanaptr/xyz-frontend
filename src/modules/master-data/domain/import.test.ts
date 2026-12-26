import { describe, expect, it } from 'vitest';
import { cellText, IMPORT_SPECS, importGuide, MAX_IMPORT_ROWS, readImportSheet, toFileIssues, type RawCell } from './import';

const HEAD = ['Nama', 'Tipe', 'Telepon', 'NPWP', 'Termin', 'Plafon Kredit', 'PPN'];
const read = (...rows: RawCell[][]) => readImportSheet('customers', [HEAD, ...rows]);

describe('cellText', () => {
  it('writes numbers in full and trims text', () => {
    expect([1250000, 0.1 + 0.2, 1e20, ' a ', null, undefined, true, false].map(cellText)).toEqual(['1250000', '0.3', '100000000000000000000', 'a', '', '', 'Ya', 'Tidak']);
    expect(cellText(new Date('2026-06-07T00:00:00Z'))).toBe('2026-06-07');
  });
});

describe('readImportSheet', () => {
  it('turns rows into API bodies, skipping blank rows and keeping the Excel row number', () => {
    const r = read(['PT A', 'dealer', '0215551234', null, 'Net 30', 5000000, null], [null, ' ', null], ['PT B', 'Retail', null, null, 'COD', 'tanpa batas', 'tidak']);
    expect(r).toMatchObject({ fileProblem: null, issues: [], total: 2 });
    expect(r.rows.map((x) => x.excelRow)).toEqual([2, 4]);
    expect(r.rows.map((x) => x.body)).toEqual([
      { name: 'PT A', type: 'Dealer', phone: '0215551234', term: 'Net 30', creditLimit: '5000000', isPpn: true },
      { name: 'PT B', type: 'Retail', term: 'COD', creditLimit: null, isPpn: false },
    ]);
    expect(r.rows[1].cells.creditLimit).toBe('tanpa batas');
  });

  it('never guesses: blank credit limit, numeric phone/NPWP and odd PPN are reported', () => {
    const r = read(['PT A', 'Dealer', 215551234, 123456789012345, 'COD', null, 'mungkin'], ['PT B', 'Dealer', null, null, 'COD', 0, 'Ya']);
    expect(r.issues.map((i) => [i.excelRow, i.column])).toEqual([
      [2, 'Telepon'],
      [2, 'NPWP'],
      [2, 'Plafon Kredit'],
      [2, 'PPN'],
    ]);
    expect(r.rows.map((x) => x.excelRow)).toEqual([2, 3]);
    expect(r.total).toBe(2);
  });

  it('explains what is wrong with the file itself', () => {
    const problem = (sheet: RawCell[][]) => readImportSheet('customers', sheet).fileProblem;
    expect(problem([])).toContain('Nama, Tipe, Termin, Plafon Kredit tidak ditemukan');
    expect(problem([[...HEAD, 'Telp']])).toContain('Telp tidak dikenal');
    expect(problem([[...HEAD, null, 'nama ']])).toContain('"Nama" ada lebih dari satu');
    expect(problem([HEAD, [null]])).toContain('belum berisi data');
    expect(problem([HEAD, ...Array.from({ length: MAX_IMPORT_ROWS + 1 }, () => ['PT'])])).toContain('Maksimal 1000 baris');
  });
});

it('maps server findings back to Excel rows and column titles', () => {
  const { rows } = read([null], ['PT A', 'Dealer', null, null, 'COD', 1, null]);
  expect(toFileIssues('customers', rows, [{ row: 0, field: 'name', message: 'x' }, { row: 9, field: '?', message: 'y' }])).toEqual([
    { excelRow: 3, column: 'Nama', message: 'x' },
    { excelRow: 0, column: '', message: 'y' },
  ]);
});

it('the guide explains every column', () => {
  for (const kind of ['items', 'customers', 'suppliers'] as const) expect(importGuide(kind)).toHaveLength(IMPORT_SPECS[kind].columns.length + 1);
  expect(importGuide('suppliers')[2]).toEqual(['Kategori', 'Ya', 'Kategori supplier. Pilihan: Principal, Distributor, Sub-dealer', 'Distributor']);
});
