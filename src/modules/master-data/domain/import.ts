import { ASSET_CATEGORIES, formatLocalDate, isLocalDate, toDec } from '../../../shared/domain';
import { countryName, findCountry } from './countries';
import { ACCOUNT_TYPES, CUSTOMER_TYPES, SUPPLIER_CATEGORIES, TERM_OPTIONS } from './master';

export type ImportKind = 'items' | 'customers' | 'suppliers' | 'accounts' | 'fixed-assets';

/** A spreadsheet cell as the file reader returns it. */
export type RawCell = string | number | boolean | Date | null | undefined;

export interface ImportColumn {
  /** Field name in the API. */
  field: string;
  header: string;
  required: boolean;
  width: number;
  help: string;
  example: string;
  /** Digits that are not a number (phone, NPWP): a numeric cell already lost its leading zeros. */
  digits?: boolean;
  /** Template cells are text, so Excel keeps what was typed (dates would follow the computer's own day/month order). */
  asText?: boolean;
  options?: readonly string[];
  /** Cell text as shown in the preview, when that differs from what was typed. */
  preview?: (text: string) => string;
  /** Cell text → API value; undefined leaves the field out. Default: the text itself. */
  toValue?: (text: string) => unknown;
  /** Extra check for this column; returns a message when the text is not acceptable. */
  problem?: (text: string) => string | null;
}

export interface ImportSpec {
  label: string;
  columns: ImportColumn[];
}

/** One importable row and where it came from in the file. */
export interface ImportRow {
  excelRow: number;
  /** Cell texts by field, for the preview. */
  cells: Record<string, string>;
  /** What the API receives. */
  body: Record<string, unknown>;
}

export interface ImportIssue {
  excelRow: number;
  /** Column header, or '' when the problem is about the whole row. */
  column: string;
  message: string;
}

export interface ImportSheet {
  /** Problem with the file as a whole; nothing else is filled in then. Rows with issues stay in `rows`. */
  fileProblem: string | null;
  rows: ImportRow[];
  issues: ImportIssue[];
  total: number;
}

export const MAX_IMPORT_ROWS = 1000;
const UNLIMITED = /^tanpa batas$/i;

const partyColumns: ImportColumn[] = [
  { field: 'pic', header: 'PIC', required: false, width: 20, help: 'Nama kontak', example: 'Budi' },
  { field: 'phone', header: 'Telepon', required: false, width: 18, help: 'Simpan sebagai teks agar angka 0 di depan tidak hilang', example: '0215551234', digits: true },
  { field: 'email', header: 'Email', required: false, width: 26, help: 'Alamat email', example: 'nama@perusahaan.co.id' },
  { field: 'city', header: 'Kota', required: false, width: 16, help: 'Nama dan kota yang sama tidak bisa didaftarkan dua kali', example: 'Bekasi' },
  { field: 'address', header: 'Alamat', required: false, width: 40, help: 'Maksimal 500 karakter', example: 'Jl. Raya No. 1' },
  { field: 'npwp', header: 'NPWP', required: false, width: 24, help: 'Format 00.000.000.0-000.000 atau 15–16 angka, simpan sebagai teks', example: '01.234.567.8-901.000', digits: true },
];
const termColumn: ImportColumn = {
  field: 'term',
  header: 'Termin',
  required: true,
  width: 12,
  help: `${TERM_OPTIONS.join(', ')}, atau Net dengan jumlah hari lain`,
  example: 'Net 30',
};

/** ISO date of "2024-01-31" or day-first "31/01/2024"; null when it is neither. */
function parseDate(text: string): string | null {
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  const iso = m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : text;
  return isLocalDate(iso) ? iso : null;
}

export const IMPORT_SPECS: Record<ImportKind, ImportSpec> = {
  items: {
    label: 'Item',
    columns: [
      { field: 'code', header: 'Kode', required: true, width: 20, help: 'Huruf, angka, dan tanda minus; 2–40 karakter; tidak boleh sama', example: 'A3M-WH70-R' },
      { field: 'name', header: 'Nama', required: true, width: 40, help: 'Nama item', example: '3M Window Film 70' },
      { field: 'category', header: 'Kategori', required: true, width: 16, help: 'Kategori item', example: 'AUTO FILM' },
      { field: 'uom', header: 'Satuan', required: true, width: 10, help: 'Satuan stok', example: 'Roll' },
      { field: 'reorderPoint', header: 'Reorder Point', required: false, width: 14, help: 'Angka ≥ 0; kosong = 0', example: '5', toValue: (t) => t || '0' },
      { field: 'sellPrice', header: 'Harga Jual', required: true, width: 16, help: 'Angka lebih dari 0, tanpa "Rp"', example: '9000000' },
      { field: 'targetMargin', header: 'Target Margin (%)', required: false, width: 18, help: 'Angka 0–100; kosong = 25', example: '25' },
    ],
  },
  customers: {
    label: 'Customer',
    columns: [
      { field: 'name', header: 'Nama', required: true, width: 34, help: 'Nama customer; kodenya dibuat otomatis oleh sistem', example: 'PT Maju Jaya' },
      { field: 'type', header: 'Tipe', required: true, width: 12, help: 'Tipe customer', example: 'Dealer', options: CUSTOMER_TYPES },
      ...partyColumns,
      termColumn,
      {
        field: 'creditLimit',
        header: 'Plafon Kredit',
        required: true,
        width: 16,
        help: 'Angka ≥ 0, atau tulis "Tanpa batas"',
        example: '50000000',
        toValue: (t) => (UNLIMITED.test(t) ? null : t),
        problem: (t) => (t ? null : 'Isi dengan angka, atau tulis "Tanpa batas"'),
      },
      {
        field: 'isPpn',
        header: 'PPN',
        required: false,
        width: 8,
        help: 'Dikenakan PPN atau tidak; kosong = Ya',
        example: 'Ya',
        options: ['Ya', 'Tidak'],
        toValue: (t) => t !== 'Tidak',
        problem: (t) => (['', 'Ya', 'Tidak'].includes(t) ? null : 'Isi dengan Ya atau Tidak'),
      },
    ],
  },
  suppliers: {
    label: 'Supplier',
    columns: [
      { field: 'name', header: 'Nama', required: true, width: 34, help: 'Nama supplier; kodenya dibuat otomatis oleh sistem', example: 'CV Sumber Film' },
      { field: 'category', header: 'Kategori', required: true, width: 16, help: 'Kategori supplier', example: 'Distributor', options: SUPPLIER_CATEGORIES },
      ...partyColumns,
      {
        field: 'country',
        header: 'Negara',
        required: false,
        width: 18,
        help: 'Nama negara dalam bahasa Indonesia atau kode 2 huruf, misalnya Tiongkok atau CN; kosong = Indonesia',
        example: 'Indonesia',
        toValue: (t) => findCountry(t) ?? undefined,
        problem: (t) => (!t || findCountry(t) ? null : 'Negara tidak dikenal. Tulis nama dalam bahasa Indonesia atau kode 2 huruf, misalnya Tiongkok atau CN'),
        preview: (t) => countryName(findCountry(t) ?? t),
      },
      termColumn,
    ],
  },
  accounts: {
    label: 'Akun (COA)',
    columns: [
      { field: 'code', header: 'Kode Akun', required: true, width: 16, help: '4–12 angka; akun yang sudah ada di sistem tidak perlu diisi lagi', example: '2000015' },
      { field: 'name', header: 'Nama Akun', required: true, width: 40, help: 'Maksimal 200 karakter', example: 'Bank Mandiri' },
      { field: 'type', header: 'Tipe', required: true, width: 20, help: 'Menentukan posisi akun di Balance Sheet dan Laba Rugi', example: 'Aset Lancar', options: ACCOUNT_TYPES },
      {
        field: 'normalSide',
        header: 'Saldo Normal',
        required: true,
        width: 14,
        help: 'Sisi yang menambah saldo akun',
        example: 'Debit',
        options: ['Debit', 'Kredit'],
        toValue: (t) => (t === 'Debit' ? 'D' : t === 'Kredit' ? 'K' : undefined),
        problem: (t) => (['Debit', 'Kredit'].includes(t) ? null : 'Isi dengan Debit atau Kredit'),
      },
    ],
  },
  'fixed-assets': {
    label: 'Aset Tetap',
    columns: [
      { field: 'name', header: 'Nama Aset', required: true, width: 36, help: 'Kodenya dibuat otomatis. Nama dan tanggal perolehan yang sama tidak bisa didaftarkan dua kali; bedakan namanya, misalnya Laptop 1 dan Laptop 2', example: 'Toyota Avanza B 1234 XYZ' },
      { field: 'category', header: 'Kategori', required: true, width: 18, help: 'Kategori aset', example: 'Mobil', options: ASSET_CATEGORIES },
      {
        field: 'acquisitionDate',
        header: 'Tanggal Perolehan',
        required: true,
        width: 20,
        help: 'Tanggal/bulan/tahun. Penyusutan mulai bulan berikutnya',
        example: '31/01/2024',
        asText: true,
        toValue: (t) => parseDate(t) ?? undefined,
        problem: (t) => (parseDate(t) ? null : 'Tulis tanggal/bulan/tahun, misalnya 31/01/2024'),
        preview: (t) => formatLocalDate(parseDate(t)),
      },
      { field: 'cost', header: 'Harga Perolehan', required: true, width: 18, help: 'Angka lebih dari 0, tanpa "Rp"', example: '235000000' },
      { field: 'residual', header: 'Nilai Residu', required: false, width: 16, help: 'Angka di bawah harga perolehan; kosong = 0', example: '45000000', toValue: (t) => t || '0' },
      {
        field: 'lifeYears',
        header: 'Umur Ekonomis (tahun)',
        required: true,
        width: 22,
        help: 'Angka bulat 1–100',
        example: '8',
        toValue: (t) => (/^\d+$/.test(t) ? Number(t) : undefined),
        problem: (t) => (/^\d+$/.test(t) && Number(t) >= 1 && Number(t) <= 100 ? null : 'Isi dengan angka bulat 1–100'),
      },
    ],
  },
};

/** Columns of a kind; item categories come from the API because the Admin manages them. */
function columnsOf(kind: ImportKind, itemCategories: readonly string[]): ImportColumn[] {
  const { columns } = IMPORT_SPECS[kind];
  if (kind !== 'items' || itemCategories.length === 0) return columns;
  return columns.map((c) => (c.field === 'category' ? { ...c, options: itemCategories, example: itemCategories[0] } : c));
}

const normal = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

/** Text of a cell. Numbers are written out in full, without the noise of binary fractions. */
export function cellText(c: RawCell): string {
  if (c === null || c === undefined) return '';
  if (typeof c === 'number') return toDec(c).toSignificantDigits(15).toFixed();
  if (typeof c === 'boolean') return c ? 'Ya' : 'Tidak';
  if (c instanceof Date) return c.toISOString().slice(0, 10);
  return c.trim();
}

/** Matches the header row, then turns every non-empty row into an API body or a list of problems. */
export function readImportSheet(kind: ImportKind, sheet: RawCell[][], itemCategories: readonly string[] = []): ImportSheet {
  const columns = columnsOf(kind, itemCategories);
  const fail = (fileProblem: string): ImportSheet => ({ fileProblem, rows: [], issues: [], total: 0 });

  const headers = (sheet[0] ?? []).map(cellText);
  const position = new Map<string, number>();
  const unknown: string[] = [];
  for (const [i, h] of headers.entries()) {
    if (!h) continue;
    const col = columns.find((c) => normal(c.header) === normal(h));
    if (!col) unknown.push(h);
    else if (position.has(col.field)) return fail(`Kolom "${col.header}" ada lebih dari satu.`);
    else position.set(col.field, i);
  }
  const missing = columns.filter((c) => c.required && !position.has(c.field)).map((c) => c.header);
  if (missing.length) return fail(`Kolom ${missing.join(', ')} tidak ditemukan di baris pertama. Pakai template ${IMPORT_SPECS[kind].label} dari halaman ini.`);
  if (unknown.length) return fail(`Kolom ${unknown.join(', ')} tidak dikenal. Hapus kolom itu atau samakan namanya dengan template.`);

  const data = sheet.map((cells, i) => ({ cells, excelRow: i + 1 })).filter((r) => r.excelRow > 1 && r.cells.some((c) => cellText(c) !== ''));
  if (data.length === 0) return fail('File belum berisi data. Isi mulai baris kedua, di bawah judul kolom.');
  if (data.length > MAX_IMPORT_ROWS) return fail(`File berisi ${data.length} baris. Maksimal ${MAX_IMPORT_ROWS} baris per file; bagi menjadi beberapa file.`);

  const rows: ImportRow[] = [];
  const issues: ImportIssue[] = [];
  for (const { cells, excelRow } of data) {
    const row: ImportRow = { excelRow, cells: {}, body: {} };
    for (const col of columns) {
      const at = position.get(col.field);
      const raw = at === undefined ? null : cells[at];
      const typed = cellText(raw);
      // "dealer" means "Dealer".
      const text = col.options?.find((o) => normal(o) === normal(typed)) ?? typed;
      const problem = col.digits && typeof raw === 'number' ? 'Ubah format sel menjadi Teks lalu ketik ulang, agar angka 0 di depan tidak hilang' : col.problem?.(text);
      if (problem) {
        issues.push({ excelRow, column: col.header, message: problem });
      }
      row.cells[col.field] = (!problem && col.preview?.(text)) || text;
      const value = col.toValue ? col.toValue(text) : text || undefined;
      if (value !== undefined) row.body[col.field] = value;
    }
    rows.push(row);
  }
  return { fileProblem: null, rows, issues, total: data.length };
}

/** Server findings (position in the submitted list + API field) in terms of the user's file. */
export function toFileIssues(kind: ImportKind, rows: ImportRow[], found: { row: number; field: string; message: string }[]): ImportIssue[] {
  return found.map((f) => ({
    excelRow: rows[f.row]?.excelRow ?? 0,
    column: IMPORT_SPECS[kind].columns.find((c) => c.field === f.field)?.header ?? '',
    message: f.message,
  }));
}

/** Rows of the "Petunjuk" sheet; the first one is the header. */
export function importGuide(kind: ImportKind, itemCategories: readonly string[] = []): string[][] {
  return [
    ['Kolom', 'Wajib diisi', 'Keterangan', 'Contoh'],
    ...columnsOf(kind, itemCategories).map((c) => [c.header, c.required ? 'Ya' : 'Tidak', c.help + (c.options ? `. Pilihan: ${c.options.join(', ')}` : ''), c.example]),
  ];
}
