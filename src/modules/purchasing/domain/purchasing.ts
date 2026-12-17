import {
  canEdit,
  isCreator,
  isDecimalString,
  isLocalDate,
  Money,
  toDec,
  vatOf,
  documentTotals,
  type Actor,
  type ApprovableDoc,
  type ApprovalDocType,
  type ApprovalStatus,
  type DocumentTotals,
} from '../../../shared/domain';

export type FieldErrors = Record<string, string>;

export interface PartyRef {
  code: string;
  name: string;
}

// ---------- Purchase Order ----------

export type PoStatus =
  | 'draft'
  | 'waiting_spv'
  | 'waiting_manager'
  | 'approved'
  | 'rejected'
  | 'partially_received'
  | 'received'
  | 'closed';

/** Status filter pills of the PO list, in workflow order. */
export const PO_FILTERS: PoStatus[] = ['draft', 'waiting_spv', 'waiting_manager', 'approved', 'partially_received', 'received', 'closed', 'rejected'];

export interface PurchaseOrderRow {
  code: string;
  date: string;
  dueDate: string;
  supplier: PartyRef;
  branch: string;
  pic: string | null;
  status: PoStatus;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  itemCount: number;
  subtotal: string;
  vat: string;
  total: string;
  receivedPct: string;
}

export interface PoLine {
  id: string;
  lineNo: number;
  itemCode: string;
  itemName: string;
  uom: string;
  qty: string;
  unitCost: string;
  amount: string;
  qtyReceived: string;
  qtyRemaining: string;
}

export interface PurchaseOrder {
  code: string;
  branch: string;
  date: string;
  dueDate: string;
  supplier: PartyRef & { pic: string; isActive: boolean };
  termDays: number;
  term: string;
  note: string;
  status: PoStatus;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  version: number;
  /** Creator's display name (the API sends no id). */
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  lines: PoLine[];
  subtotal: string;
  vat: string;
  total: string;
  goodsReceipts: { code: string; date: string; status: string }[];
}

/** Any approvable purchasing document as the shared approval policy sees it. */
export function approvable(type: ApprovalDocType, doc: { approvalStatus: ApprovalStatus; createdBy: string | null; createdById?: string | null }): ApprovableDoc {
  return { type, status: doc.approvalStatus, createdById: doc.createdById, createdByName: doc.createdBy };
}

export function canReceive(po: { status: PoStatus }): boolean {
  return po.status === 'approved' || po.status === 'partially_received';
}

/** Buttons of the PO detail page besides the approval actions. */
export function poPermissions(po: PurchaseOrder, actor: Actor) {
  const doc = approvable('PO', po);
  return {
    edit: canEdit(doc, actor),
    delete: po.status === 'draft' && isCreator(doc, actor),
    /** Manager stops further receipts on an approved / partially received PO. */
    close: actor.role === 'manager' && canReceive(po),
    receive: canReceive(po),
  };
}

export interface PoLineForm {
  itemCode: string;
  qty: string;
  unitCost: string;
}

export interface PoForm {
  supplierCode: string;
  date: string;
  note: string;
  lines: PoLineForm[];
}

/** Decimal string of a form input, or zero while the user is still typing something invalid. */
function num(value: string): string {
  return isDecimalString(value) ? value.trim() : '0';
}

/** Client-side checks with the API's field paths, so local and server errors land on the same inputs. */
export function validatePoForm(form: PoForm): FieldErrors {
  const e: FieldErrors = {};
  if (!form.supplierCode.trim()) e.supplierCode = 'Pilih supplier';
  if (!isLocalDate(form.date)) e.date = 'Tanggal PO tidak valid';
  if (form.lines.length === 0) e.lines = 'PO minimal memiliki 1 baris item';
  const seen = new Set<string>();
  form.lines.forEach((l, i) => {
    const p = `lines[${i}]`;
    if (!l.itemCode) e[`${p}.itemCode`] = 'Pilih item';
    else if (seen.has(l.itemCode)) e[`${p}.itemCode`] = 'Item yang sama tidak boleh muncul dua kali dalam satu PO';
    seen.add(l.itemCode);
    if (!isDecimalString(l.qty) || !toDec(l.qty).gt(0)) e[`${p}.qty`] = 'Qty harus lebih dari 0';
    if (!isDecimalString(l.unitCost) || toDec(l.unitCost).lt(0)) e[`${p}.unitCost`] = 'Harga beli tidak boleh negatif';
  });
  if (form.note.length > 1000) e.note = 'Catatan maksimal 1000 karakter';
  return e;
}

/** Body of POST/PUT /purchase-orders. */
export function poPayload(form: PoForm, version?: number) {
  return {
    supplierCode: form.supplierCode,
    date: form.date,
    note: form.note.trim(),
    lines: form.lines.map((l) => ({ itemCode: l.itemCode, qty: toDec(l.qty).toString(), unitCost: Money.of(l.unitCost).toString() })),
    ...(version !== undefined ? { version } : {}),
  };
}

/** Preview totals (PPN 11% once per document, like the server). Incomplete lines count as zero. */
export function poFormTotals(lines: PoLineForm[]): DocumentTotals & { qty: string } {
  const priced = lines.map((l) => ({ qty: num(l.qty), price: num(l.unitCost) }));
  return { ...documentTotals(priced), qty: priced.reduce((s, l) => s.plus(toDec(l.qty)), toDec(0)).toString() };
}

export function lineAmount(l: PoLineForm): Money {
  return Money.of(num(l.unitCost)).mul(num(l.qty));
}

/** Edit form pre-filled from a loaded PO. */
export function poToForm(po: PurchaseOrder): PoForm {
  return {
    supplierCode: po.supplier.code,
    date: po.date,
    note: po.note ?? '',
    lines: po.lines.map((l) => ({ itemCode: l.itemCode, qty: l.qty, unitCost: l.unitCost })),
  };
}

// ---------- Goods Receipt ----------

export type GrnStatus = 'draft' | 'confirmed';
export const GRN_FILTERS: GrnStatus[] = ['draft', 'confirmed'];

export interface GoodsReceiptRow {
  code: string;
  date: string;
  poCode: string;
  supplier: PartyRef;
  branch: string;
  warehouse: string;
  status: GrnStatus;
  statusLabel: string;
  itemCount: number;
  totalQty: string;
  value: string;
  billed: boolean;
}

export interface GrnLine {
  id: string;
  poLineId: string;
  itemCode: string;
  itemName: string;
  uom: string;
  qtyPo: string;
  qtyReceived: string;
  unitCost: string;
  value: string;
  qtyBilled: string;
}

export interface GoodsReceipt {
  code: string;
  branch: string;
  warehouse: string;
  warehouseCode: string;
  date: string;
  poCode: string;
  supplier: PartyRef;
  note: string;
  status: GrnStatus;
  statusLabel: string;
  version: number;
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  confirmedBy: string | null;
  confirmedAt: string | null;
  journal: string | null;
  payables: string[];
  lines: GrnLine[];
  value: string;
}

/** Result of POST /goods-receipts/:code/confirm. */
export interface GrnConfirmation {
  code: string;
  status: GrnStatus;
  poStatus: PoStatus;
  journal: { code: string; total: string };
  stock: { item: string; qtyIn: string; balance: string; avgCost: string }[];
}

export interface GrnLineForm {
  poLineId: string;
  itemCode: string;
  itemName: string;
  uom: string;
  qtyOrdered: string;
  /** Still open on the PO (draft GRNs not deducted; the server checks those). */
  qtyRemaining: string;
  qtyReceived: string;
}

/** Receipt lines for a PO: only lines with something left to receive, defaulting to all of it. */
export function grnLinesFor(po: PurchaseOrder): GrnLineForm[] {
  return po.lines
    .filter((l) => toDec(l.qtyRemaining).gt(0))
    .map((l) => ({
      poLineId: l.id,
      itemCode: l.itemCode,
      itemName: l.itemName,
      uom: l.uom,
      qtyOrdered: l.qty,
      qtyRemaining: l.qtyRemaining,
      qtyReceived: l.qtyRemaining,
    }));
}

export type VarianceKind = 'short' | 'over' | 'exact';

/** Received vs expected: "Kurang" / "Lebih" / "Sesuai" and the absolute difference. */
export function receiptVariance(expected: string, received: string): { kind: VarianceKind; diff: string } {
  const d = toDec(num(received)).minus(toDec(expected));
  return { kind: d.isZero() ? 'exact' : d.lt(0) ? 'short' : 'over', diff: d.abs().toString() };
}

export function validateGrn(lines: GrnLineForm[], date: string, poDate: string | null): FieldErrors {
  const e: FieldErrors = {};
  if (!isLocalDate(date)) e.date = 'Tanggal GRN tidak valid';
  else if (poDate && date < poDate) e.date = 'Tanggal GRN tidak boleh sebelum tanggal PO';
  let any = false;
  lines.forEach((l, i) => {
    const key = `lines[${i}].qtyReceived`;
    if (!isDecimalString(l.qtyReceived) || toDec(l.qtyReceived).lt(0)) e[key] = 'Qty diterima tidak boleh negatif';
    else if (toDec(l.qtyReceived).gt(toDec(l.qtyRemaining))) e[key] = 'Qty diterima melebihi sisa PO';
    else if (toDec(l.qtyReceived).gt(0)) any = true;
  });
  if (!any && Object.keys(e).length === 0) e.lines = 'Isi qty diterima minimal 1 item';
  return e;
}

/**
 * Body of POST /goods-receipts. Lines received as zero are left out; error paths from the API
 * refer to this filtered array, see `grnErrorIndex`.
 */
export function grnPayload(poCode: string, lines: GrnLineForm[], date: string, note: string) {
  return {
    poCode,
    date,
    note: note.trim() || undefined,
    lines: lines.filter((l) => toDec(num(l.qtyReceived)).gt(0)).map((l) => ({ poLineId: l.poLineId, qtyReceived: toDec(l.qtyReceived).toString() })),
  };
}

/** Maps `lines[i]` of the sent payload back to the form row index. */
export function grnErrorIndex(lines: GrnLineForm[]): number[] {
  return lines.flatMap((l, i) => (toDec(num(l.qtyReceived)).gt(0) ? [i] : []));
}

export function sumQty(values: string[]): string {
  return values.reduce((s, v) => s.plus(toDec(num(v))), toDec(0)).toString();
}

// ---------- Account Payable ----------

export type ApStatus = 'draft' | 'waiting_spv' | 'waiting_manager' | 'rejected' | 'open' | 'partial' | 'paid';
/** `overdue` is a computed display status, filterable like a stored one. */
export const AP_FILTERS = ['draft', 'waiting_spv', 'waiting_manager', 'rejected', 'open', 'partial', 'overdue', 'paid'] as const;

export interface PayableRow {
  code: string;
  date: string;
  dueDate: string;
  supplier: PartyRef;
  supplierInvoiceNo: string;
  grnCodes: string[];
  branch: string;
  status: ApStatus;
  displayStatus: string;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  isOverdue: boolean;
  subtotal: string;
  vat: string;
  total: string;
  paid: string;
  credited: string;
  remaining: string;
}

export interface PayableLine {
  grnLineId: string;
  grnCode: string;
  poCode: string;
  itemCode: string;
  itemName: string;
  qty: string;
  unitCost: string;
  poUnitCost: string;
  amount: string;
}

export interface PayablePayment {
  date: string;
  amount: string;
  method: string;
  reference: string;
  bankAccount: string;
  journal: string | null;
  by: string | null;
}

/** GET /payables/:code — like a list row, but GRN references live on the lines. */
export interface Payable extends Omit<PayableRow, 'grnCodes'> {
  termDays: number;
  term: string;
  supplier: PartyRef & { npwp: string };
  version: number;
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  journal: string | null;
  lines: PayableLine[];
  payments: PayablePayment[];
  creditNotes: { code: string; date: string; amount: string; status: string }[];
}

export interface BillableGrn {
  code: string;
  date: string;
  poCode: string;
  supplier: PartyRef;
  value: string;
  vat: string;
  lines: { grnLineId: string; itemCode: string; itemName: string; qty: string; unitCost: string }[];
}

/** Distinct GRN / PO references of an AP, in line order. */
export function payableRefs(ap: Pick<Payable, 'lines'>): { grns: string[]; pos: string[] } {
  return { grns: [...new Set(ap.lines.map((l) => l.grnCode))], pos: [...new Set(ap.lines.map((l) => l.poCode))] };
}

export function apPermissions(ap: Payable, actor: Actor) {
  const doc = approvable('AP', ap);
  return {
    delete: (ap.status === 'draft' || ap.status === 'rejected') && isCreator(doc, actor),
    pay: ap.status === 'open' || ap.status === 'partial',
  };
}

export interface ApDraftLine {
  grnCode: string;
  poCode: string;
  itemCode: string;
  itemName: string;
  qty: string;
  unitCost: string;
  amount: Money;
}

/**
 * Preview of an AP built from the picked GRNs: every unbilled GRN line at its PO price, PPN 11%
 * on the subtotal once. Same arithmetic as the server (qty × price rounded per line).
 */
export function apDraft(billable: BillableGrn[], picked: string[]): { lines: ApDraftLine[]; subtotal: Money; vat: Money; total: Money } {
  const lines = billable
    .filter((g) => picked.includes(g.code))
    .flatMap((g) =>
      g.lines.map((l) => ({
        grnCode: g.code,
        poCode: g.poCode,
        itemCode: l.itemCode,
        itemName: l.itemName,
        qty: l.qty,
        unitCost: l.unitCost,
        amount: Money.of(l.unitCost).mul(l.qty),
      })),
    );
  const subtotal = Money.sum(lines.map((l) => l.amount));
  const vat = vatOf(subtotal);
  return { lines, subtotal, vat, total: subtotal.add(vat) };
}

export function validateAp(supplierCode: string, picked: string[]): FieldErrors {
  const e: FieldErrors = {};
  if (!supplierCode) e.supplierCode = 'Pilih supplier';
  if (picked.length === 0) e.grnCodes = 'Pilih minimal 1 GRN untuk ditagihkan';
  return e;
}

export function apPayload(supplierCode: string, picked: string[], supplierInvoiceNo: string) {
  return { supplierCode, grnCodes: [...new Set(picked)], supplierInvoiceNo: supplierInvoiceNo.trim() || undefined };
}

/** Index in the AP progress bar: Approval → Pembayaran → Lunas (3 = everything done). */
export function payableStep(status: ApStatus): number {
  switch (status) {
    case 'open':
      return 1;
    case 'partial':
      return 2;
    case 'paid':
      return 3;
    default:
      return 0;
  }
}

/** Result of POST /payables/:code/payments. */
export interface PaymentResult {
  code: string;
  status: ApStatus;
  paid: string;
  remaining: string;
  journal: { code: string; total: string };
}

export { overdueAmount, type AgingReport } from '../../../shared/domain';
