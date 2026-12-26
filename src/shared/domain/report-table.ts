import { toDec } from './decimal';
import { formatDecimal } from './format';
import { formatLocalDate } from './local-date';

/**
 * How a column's values are written. Values stay the API's strings (decimal, ISO date); the Excel
 * writer turns them into real numbers/dates and the PDF view into formatted text.
 */
export type ReportColumnKind = 'text' | 'date' | 'rupiah' | 'qty' | 'percent';

export interface ReportColumn {
  label: string;
  /** Heading shared by neighbouring columns ("Mutasi" above Debit and Kredit). */
  group?: string;
  kind: ReportColumnKind;
  /** In characters, as Excel counts column widths. */
  width: number;
}

export interface ReportRow {
  /** heading = section title, total = subtotal or total line. */
  style: 'normal' | 'heading' | 'total';
  /** One cell per column; null prints blank. */
  cells: (string | null)[];
}

/** One report, ready to be saved as Excel or printed as PDF. */
export interface ReportTable {
  title: string;
  /** Period, branch, filters. */
  subtitle: string;
  /** Without extension. */
  fileName: string;
  landscape: boolean;
  columns: ReportColumn[];
  rows: ReportRow[];
}

/** Text of one cell on paper. Negative amounts are in parentheses, as in the on-screen reports. */
export function reportCellText(kind: ReportColumnKind, value: string | null): string {
  if (value === null || value === '') return '';
  switch (kind) {
    case 'text':
      return value;
    case 'date':
      return formatLocalDate(value);
    case 'qty':
      return formatDecimal(value, 4);
    case 'percent':
      return formatDecimal(value, 1, 1) + '%';
    case 'rupiah': {
      const whole = toDec(value).toDecimalPlaces(0);
      return whole.isNegative() && !whole.isZero() ? '(' + formatDecimal(whole.abs().toString(), 0) + ')' : formatDecimal(whole.abs().toString(), 0);
    }
  }
}

/** Neighbouring columns with the same group, for the upper header row. */
export function reportColumnGroups(columns: ReportColumn[]): { label: string; span: number }[] {
  const out: { label: string; span: number }[] = [];
  for (const c of columns) {
    const last = out[out.length - 1];
    if (last && c.group && last.label === c.group) last.span += 1;
    else out.push({ label: c.group ?? '', span: 1 });
  }
  return out;
}

/** Characters Windows and macOS refuse in file names become dashes. */
export function safeFileName(name: string): string {
  return name
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}
