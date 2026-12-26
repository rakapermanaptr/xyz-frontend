import type { Row, Sheet } from 'write-excel-file/universal-single-thread';
import { AppError, type SheetCell, type SheetTemplate, type SpreadsheetPort } from '../application';
import { reportColumnGroups, safeFileName, type ReportColumnKind, type ReportTable } from '../domain';

type CellObject = Exclude<Row[number], string | number | boolean | Date | null | undefined>;

const HEAD: Partial<CellObject> = { fontWeight: 'bold', backgroundColor: '#E2E8F0' };
const NUMBER_FORMAT: Record<Exclude<ReportColumnKind, 'text' | 'date'>, string> = {
  rupiah: '#,##0;(#,##0);0',
  qty: '#,##0.####',
  percent: '0.0%',
};
/** Excel shows "5." for a whole number under #,##0.####, so whole quantities get their own format. */
const WHOLE = '#,##0';

function reportCell(kind: ReportColumnKind, value: string | null): Partial<CellObject> & { value?: string | number | Date } {
  if (value === null || value === '') return {};
  if (kind === 'text') return { value, type: String };
  if (kind === 'date') return { value: new Date(value + 'T00:00:00Z'), type: Date, format: 'dd/mm/yyyy' };
  const n = Number(value);
  if (kind === 'percent') return { value: n / 100, type: Number, format: NUMBER_FORMAT.percent };
  return { value: n, type: Number, format: kind === 'qty' && Number.isInteger(n) ? WHOLE : NUMBER_FORMAT[kind] };
}

export function reportSheet(r: ReportTable): Sheet<Blob> {
  const isText = (k: ReportColumnKind) => k === 'text' || k === 'date';
  const rows: Row[] = [[{ value: r.title, fontWeight: 'bold', fontSize: 14 }], [{ value: r.subtitle, textColor: '#64748B' }], []];
  if (r.columns.some((c) => c.group)) {
    // A merged cell is followed by one null per extra column it covers.
    rows.push(reportColumnGroups(r.columns).flatMap((g) => [{ ...HEAD, value: g.label, align: 'center', columnSpan: g.span } as CellObject, ...Array<null>(g.span - 1).fill(null)]));
  }
  rows.push(r.columns.map((c) => ({ ...HEAD, value: c.label, align: isText(c.kind) ? 'left' : 'right' }) as CellObject));
  const headerRows = rows.length;
  for (const row of r.rows) {
    const look: Partial<CellObject> = row.style === 'normal' ? {} : { fontWeight: 'bold', ...(row.style === 'total' ? { backgroundColor: '#F1F5F9' } : {}) };
    rows.push(r.columns.map((c, i) => ({ ...reportCell(c.kind, row.cells[i] ?? null), ...look }) as CellObject));
  }
  return {
    sheet: r.title.replace(/[[\]\\/:*?]/g, ' ').slice(0, 31),
    data: rows,
    columns: r.columns.map((c) => ({ width: c.width })),
    stickyRowsCount: headerRows,
    ...(r.landscape ? { orientation: 'landscape' as const } : {}),
  };
}

export function templateSheets(t: SheetTemplate): Sheet<Blob>[] {
  const blank = t.columns.map((c) => (c.text ? ({ type: String, format: '@' } as CellObject) : null));
  const [head = [], ...body] = t.guide;
  return [
    {
      sheet: t.sheetName,
      data: [t.columns.map((c) => ({ ...HEAD, value: c.header }) as CellObject), ...Array.from({ length: t.rows }, () => blank)],
      columns: t.columns.map((c) => ({ width: c.width })),
      stickyRowsCount: 1,
    },
    {
      sheet: 'Petunjuk',
      data: [head.map((h) => ({ ...HEAD, value: h }) as CellObject), ...body.map((r) => r.map((value) => ({ value, type: String, wrap: true, alignVertical: 'top' }) as CellObject))],
      columns: [{ width: 20 }, { width: 14 }, { width: 60 }, { width: 28 }],
    },
  ];
}

function saveAs(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  // Safari cancels the download when the URL is revoked at once.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The single-thread build needs no blob: worker, so a strict Content-Security-Policy keeps working. */
export class XlsxSpreadsheet implements SpreadsheetPort {
  async downloadReport(report: ReportTable): Promise<void> {
    await this.save([reportSheet(report)], report.fileName);
  }

  async downloadTemplate(template: SheetTemplate): Promise<void> {
    await this.save(templateSheets(template), template.fileName);
  }

  async readFirstSheet(file: Blob): Promise<SheetCell[][]> {
    const { readSheet } = await import('read-excel-file/universal-single-thread');
    try {
      return (await readSheet(await file.arrayBuffer())) as SheetCell[][];
    } catch {
      throw new AppError(422, 'FILE_UNREADABLE', 'File tidak bisa dibaca. Pastikan formatnya .xlsx (bukan .xls atau .csv) dan tidak diberi kata sandi.');
    }
  }

  private async save(sheets: Sheet<Blob>[], fileName: string): Promise<void> {
    const { default: write } = await import('write-excel-file/universal-single-thread');
    saveAs(await write(sheets).toBlob(), safeFileName(fileName) + '.xlsx');
  }
}
