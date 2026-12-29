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

it('reads the supplier country by name or code; blank is left to the API (Indonesia)', () => {
  const r = readImportSheet('suppliers', [['Nama', 'Kategori', 'Termin', 'Negara'], ['A', 'Principal', 'COD', 'tiongkok'], ['B', 'Principal', 'COD', 'jp'], ['C', 'Principal', 'COD', null], ['D', 'Principal', 'COD', 'Atlantis']]);
  expect(r.rows.map((x) => x.body.country)).toEqual(['CN', 'JP', undefined, undefined]);
  expect(r.rows.map((x) => x.cells.country)).toEqual(['Tiongkok', 'Jepang', '', 'Atlantis']);
  expect(r.issues.map((i) => [i.excelRow, i.column])).toEqual([[5, 'Negara']]);
});

it('the guide explains every column', () => {
  for (const kind of ['items', 'customers', 'suppliers'] as const) expect(importGuide(kind)).toHaveLength(IMPORT_SPECS[kind].columns.length + 1);
  expect(importGuide('items', ['UPS', 'SUPPORTING UPS'])[3]).toEqual(['Kategori', 'Ya', 'Kategori item. Pilihan: UPS, SUPPORTING UPS', 'UPS']);
  expect(importGuide('suppliers')[2]).toEqual(['Kategori', 'Ya', 'Kategori supplier. Pilihan: Principal, Distributor, Sub-dealer', 'Distributor']);
});

describe('accounts and fixed assets', () => {
  it('reads accounts, taking the normal side in words', () => {
    const r = readImportSheet('accounts', [['Kode Akun', 'Nama Akun', 'Tipe', 'Saldo Normal'], [2000015, 'Bank Mandiri', 'aset lancar', 'debit'], ['2000016', 'Akumulasi', 'Aset Tetap', 'Kredit'], ['2000017', 'X', 'HPP', 'D']]);
    expect(r.rows.slice(0, 2).map((x) => x.body)).toEqual([
      { code: '2000015', name: 'Bank Mandiri', type: 'Aset Lancar', normalSide: 'D' },
      { code: '2000016', name: 'Akumulasi', type: 'Aset Tetap', normalSide: 'K' },
    ]);
    expect(r.issues).toEqual([{ excelRow: 4, column: 'Saldo Normal', message: 'Isi dengan Debit atau Kredit' }]);
  });

  it('reads asset dates day first, from text or a date cell, and shows them unambiguously', () => {
    const head = ['Nama Aset', 'Kategori', 'Tanggal Perolehan', 'Harga Perolehan', 'Nilai Residu', 'Umur Ekonomis (tahun)'];
    const row = (date: RawCell, life: RawCell = 5): RawCell[] => ['Laptop', 'komputer', date, 12000000, null, life];
    const r = readImportSheet('fixed-assets', [head, row('4/12/2022'), row(new Date('2022-12-04T00:00:00Z')), row('2022-12-04')]);
    expect(r.issues).toEqual([]);
    for (const x of r.rows) expect(x.body).toEqual({ name: 'Laptop', category: 'Komputer', acquisitionDate: '2022-12-04', cost: '12000000', residual: '0', lifeYears: 5 });
    expect(r.rows[0].cells.acquisitionDate).toMatch(/4 Des 2022/);
    const bad = readImportSheet('fixed-assets', [head, row('31/02/2024'), row(44900), row('01/01/2024', 2.5), row('01/01/2024', 101)]);
    expect(bad.issues.map((i) => [i.excelRow, i.column])).toEqual([[2, 'Tanggal Perolehan'], [3, 'Tanggal Perolehan'], [4, 'Umur Ekonomis (tahun)'], [5, 'Umur Ekonomis (tahun)']]);
    expect(bad.rows[0].cells.acquisitionDate).toBe('31/02/2024');
  });
});
