import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReportTable } from '../domain';
import { XlsxSpreadsheet } from './xlsx-spreadsheet';

/** Real files: what the writer saves is read back with the reader the import uses. */
describe('XlsxSpreadsheet', () => {
  const xlsx = new XlsxSpreadsheet();
  const saved: { blob?: Blob; name?: string } = {};
  const capture = () => {
    URL.createObjectURL = vi.fn((b: Blob) => ((saved.blob = b), 'blob:x'));
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      saved.name = this.download;
    });
  };
  afterEach(() => vi.restoreAllMocks());

  it('writes amounts, quantities, percentages and dates as real Excel values', async () => {
    capture();
    const report: ReportTable = {
      title: 'Laporan: Uji/Coba',
      subtitle: 'Juni 2026',
      fileName: 'Laporan 06/2026',
      landscape: true,
      columns: [
        { label: 'Akun', kind: 'text', width: 10 },
        { label: 'Debit', group: 'Mutasi', kind: 'rupiah', width: 10 },
        { label: 'Kredit', group: 'Mutasi', kind: 'rupiah', width: 10 },
        { label: 'Qty', kind: 'qty', width: 10 },
        { label: '%', kind: 'percent', width: 10 },
        { label: 'Tanggal', kind: 'date', width: 10 },
      ],
      rows: [
        { style: 'normal', cells: ['=1+1', '1234567.89', null, '2.5', '12.5', '2026-06-07'] },
        { style: 'total', cells: ['Total', '-5', '0.00', '2', null, null] },
      ],
    };
    await xlsx.downloadReport(report);
    expect(saved.name).toBe('Laporan 06-2026.xlsx');
    const cells = await xlsx.readFirstSheet(saved.blob!);
    expect(cells[0][0]).toBe('Laporan: Uji/Coba');
    expect(cells[3].slice(0, 3)).toEqual([null, 'Mutasi', null]);
    expect(cells[4]).toEqual(['Akun', 'Debit', 'Kredit', 'Qty', '%', 'Tanggal']);
    expect(cells[5]).toEqual(['=1+1', 1234567.89, null, 2.5, 0.125, new Date('2026-06-07T00:00:00Z')]);
    expect(cells[6].slice(0, 4)).toEqual(['Total', -5, 0, 2]);
  });

  it('template: headers only in the first sheet', async () => {
    capture();
    await xlsx.downloadTemplate({ fileName: 'Template', sheetName: 'Item', columns: [{ header: 'Kode', width: 10, text: false }, { header: 'NPWP', width: 10, text: true }], rows: 3, guide: [['Kolom'], ['Kode']] });
    const cells = await xlsx.readFirstSheet(saved.blob!);
    expect(cells[0]).toEqual(['Kode', 'NPWP']);
    expect(cells.slice(1).flat().every((c) => c === null)).toBe(true);
  });

  it('explains an unreadable file', async () => {
    await expect(xlsx.readFirstSheet(new Blob(['bukan excel']))).rejects.toMatchObject({ code: 'FILE_UNREADABLE' });
  });
});
