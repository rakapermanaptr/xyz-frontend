import { isCreator, isDecimalString, isLocalDate, Money, toDec, type Actor, type ApprovalStatus } from '../../../shared/domain';
import { approvable, type FieldErrors, type PartyRef, type SoLineForm, type StepState } from './sales';

/** Statuses the API returns; `expired` is derived on the server from `validUntil`. */
export type QtStatus = 'draft' | 'waiting_spv' | 'rejected' | 'approved' | 'sent' | 'accepted' | 'lost' | 'superseded' | 'converted' | 'expired';

/** Status filter pills of the quotation list, in workflow order (superseded revisions stay out). */
export const QT_FILTERS: QtStatus[] = ['draft', 'waiting_spv', 'approved', 'sent', 'accepted', 'converted', 'expired', 'lost', 'rejected'];

export interface QuotationRow {
  code: string;
  revision: number;
  date: string;
  validUntil: string;
  customer: PartyRef & { type: string };
  pic: string;
  branch: string;
  status: QtStatus;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  itemCount: number;
  subtotal: string;
  vat: string;
  total: string;
  soCode: string | null;
}

export interface QtLine {
  id: string;
  lineNo: number;
  itemCode: string;
  itemName: string;
  uom: string;
  qty: string;
  price: string;
  /** Discount percent. */
  disc: string;
  amount: string;
  /** PDF only: code of the item this line is bundled into. */
  printParent?: string | null;
  /** On hand − reserved in the branch warehouse; information only (a quotation reserves nothing). */
  stockAvailable: string;
}

export interface CreditWarning {
  creditLimit: string;
  openReceivables: string;
  quotationTotal: string;
  exceededBy: string;
}

export interface Quotation {
  code: string;
  revision: number;
  /** False when viewing an older revision (`?rev=`): read-only. */
  isLatest: boolean;
  branch: string;
  date: string;
  validUntil: string;
  customer: PartyRef & { type: string; isActive: boolean; creditLimit: string | null; pic: string; address: string; city: string };
  pic: string;
  termDays: number;
  term: string;
  withVat: boolean;
  terms: string;
  note: string;
  lostReason: string;
  status: QtStatus;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  version: number;
  createdBy: string | null;
  createdById?: string | null;
  createdAt?: string;
  approvedBy: { name: string; at: string } | null;
  lines: QtLine[];
  subtotal: string;
  vat: string;
  total: string;
  creditWarning: CreditWarning | null;
  salesOrder: { code: string; status: string } | null;
  revisions: { revision: number; date: string; status: QtStatus; statusLabel: string; total: string }[];
}

/** GET /quotations/:code/print: the detail plus company header and amount in words. */
export interface QuotationPrint extends Quotation {
  document: string;
  company: { name: string; tagline: string; address: string; phone: string; npwp: string };
  terbilang: string;
}

export interface QuotationDefaults {
  validityDays: number;
  terms: string;
}

export interface QtForm {
  customerCode: string;
  date: string;
  validUntil: string;
  terms: string;
  note: string;
  lines: SoLineForm[];
}

/** "QT-2026-0012" or "QT-2026-0012 · Rev.1". */
export function qtLabel(q: { code: string; revision: number }): string {
  return q.revision > 0 ? `${q.code} · Rev.${q.revision}` : q.code;
}

/** Same checks as the API, with its field paths. */
export function validateQtForm(form: QtForm): FieldErrors {
  const e: FieldErrors = {};
  if (!form.customerCode.trim()) e.customerCode = 'Pilih customer';
  if (!isLocalDate(form.date)) e.date = 'Tanggal quotation tidak valid';
  if (!isLocalDate(form.validUntil)) e.validUntil = 'Tanggal berlaku tidak valid';
  else if (isLocalDate(form.date) && form.validUntil < form.date) e.validUntil = 'Tanggal berlaku tidak boleh sebelum tanggal quotation';
  if (form.lines.length === 0) e.lines = 'Quotation minimal memiliki 1 baris item';
  const seen = new Set<string>();
  form.lines.forEach((l, i) => {
    const p = `lines[${i}]`;
    if (!l.itemCode) e[`${p}.itemCode`] = 'Pilih item';
    else if (seen.has(l.itemCode)) e[`${p}.itemCode`] = 'Item yang sama tidak boleh muncul dua kali';
    seen.add(l.itemCode);
    if (!isDecimalString(l.qty) || !toDec(l.qty).gt(0)) e[`${p}.qty`] = 'Qty harus lebih dari 0';
    if (!isDecimalString(l.price) || toDec(l.price).lt(0)) e[`${p}.price`] = 'Harga tidak boleh negatif';
    if (!isDecimalString(l.disc) || toDec(l.disc).lt(0) || toDec(l.disc).gt(100)) e[`${p}.disc`] = 'Diskon harus 0–100%';
  });
  if (form.terms.length > 4000) e.terms = 'Syarat & ketentuan maksimal 4000 karakter';
  if (form.note.length > 1000) e.note = 'Catatan maksimal 1000 karakter';
  return e;
}

/** Body of POST/PUT /quotations. PIC and term come from the customer on the server. */
export function qtPayload(form: QtForm, version?: number) {
  return {
    customerCode: form.customerCode,
    date: form.date,
    validUntil: form.validUntil,
    terms: form.terms.trim(),
    note: form.note.trim() || undefined,
    lines: form.lines.map((l) => ({
      itemCode: l.itemCode,
      qty: toDec(l.qty).toString(),
      price: Money.of(l.price).toString(),
      disc: toDec(isDecimalString(l.disc) ? l.disc : '0').toString(),
    })),
    ...(version !== undefined ? { version } : {}),
  };
}

/** Edit form pre-filled from a loaded quotation. */
export function qtToForm(q: Quotation): QtForm {
  return {
    customerCode: q.customer.code,
    date: q.date,
    validUntil: q.validUntil,
    terms: q.terms,
    note: q.note ?? '',
    lines: q.lines.map((l) => ({ itemCode: l.itemCode, qty: l.qty, price: l.price, disc: l.disc })),
  };
}

/** `date` + `days` as YYYY-MM-DD (calendar arithmetic, no time zone involved). */
export function addDays(date: string, days: number): string {
  if (!isLocalDate(date)) return date;
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return t.toISOString().slice(0, 10);
}

const OPEN: QtStatus[] = ['approved', 'sent', 'expired'];

/**
 * Buttons of the quotation detail besides the approval actions. Every action is Data Entry work;
 * older revisions are read-only. The server re-checks everything (branch, validity, status).
 */
export function qtPermissions(q: Quotation, actor: Actor, opts: { canCreateSo: boolean }) {
  const doc = approvable('QT', q);
  const de = actor.role === 'data_entry' && q.isLatest;
  const s = q.status;
  return {
    edit: de && (s === 'draft' || s === 'rejected') && isCreator(doc, actor),
    delete: de && s === 'draft' && isCreator(doc, actor),
    send: de && s === 'approved',
    accept: de && (s === 'approved' || s === 'sent'),
    lose: de && [...OPEN, 'accepted'].includes(s),
    revise: de && [...OPEN, 'accepted'].includes(s),
    convert: de && s === 'accepted' && opts.canCreateSo,
    print: q.approvalStatus === 'approved',
    /** Bundling of the PDF; allowed in every status after approval because the numbers do not change. */
    layout: de && q.approvalStatus === 'approved',
  };
}

/** Before SPV approval the bar shows the approval flow (caller); afterwards the sales progress. */
export function qtProgressSteps(status: QtStatus): { label: string; state: StepState }[] {
  const labels = ['Disetujui SPV', 'Terkirim', 'Diterima', 'Jadi SO'];
  const at: Partial<Record<QtStatus, number>> = { approved: 1, sent: 2, expired: 2, accepted: 3, converted: 4 };
  if (status === 'lost' || status === 'superseded') {
    return labels.map((label, i) => ({ label, state: i === 0 ? 'done' : 'todo' }));
  }
  const current = at[status] ?? 0;
  return labels.map((label, i) => ({ label, state: i < current ? 'done' : i === current ? 'current' : 'todo' }));
}
