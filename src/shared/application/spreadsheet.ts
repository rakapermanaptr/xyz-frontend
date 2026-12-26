import type { ReportTable } from '../domain';

export type SheetCell = string | number | boolean | Date | null;

export interface TemplateColumn {
  header: string;
  width: number;
  /** Pre-format the empty cells as text so Excel keeps leading zeros and long numbers. */
  text: boolean;
}

/** An empty sheet to fill in, plus a sheet that explains each column. */
export interface SheetTemplate {
  fileName: string;
  sheetName: string;
  columns: TemplateColumn[];
  /** Empty rows that get the text format. */
  rows: number;
  guide: string[][];
}

/** Reads and writes .xlsx files in the browser. */
export interface SpreadsheetPort {
  downloadReport(report: ReportTable): Promise<void>;
  downloadTemplate(template: SheetTemplate): Promise<void>;
  /** Cells of the first sheet. Throws an AppError when the file is not a readable .xlsx. */
  readFirstSheet(file: Blob): Promise<SheetCell[][]>;
}
