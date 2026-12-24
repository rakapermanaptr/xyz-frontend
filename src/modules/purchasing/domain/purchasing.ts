import {
  BASE_CURRENCY,
  canEdit,
  documentVat,
  isCreator,
  isDecimalString,
  isForeign,
  isLocalDate,
  isValidRate,
  Money,
  toDec,
  toIdr,
  vatOf,
  type Actor,
  type ApprovableDoc,
  type ApprovalDocType,
  type ApprovalStatus,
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
  /** Document currency; subtotal/vat/total are in it. Older API responses omit it (IDR). */
  currency?: string;
  exchangeRate?: string;
  vatIncluded?: boolean;
  subtotal: string;
  vat: string;
  total: string;
  /** Rupiah estimate at the PO rate. */
  totalIdr?: string;
  receivedPct: string;
}

export interface PoLine {
  id: string;
  lineNo: number;
  itemCode: string;
  itemName: string;
  uom: string;
  qty: string;
  /** In the PO currency. */
  unitCost: string;
  amount: string;
  unitCostIdr?: string;
  amountIdr?: string;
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
  /** Document currency (default IDR) and the manual rate at PO time (rupiah per 1 unit). */
  currency?: string;
  exchangeRate?: string;
  /** "Kena PPN". */
  vatIncluded?: boolean;
  lines: PoLine[];
  subtotal: string;
  vat: string;
  total: string;
  subtotalIdr?: string;
  vatIdr?: string;
  totalIdr?: string;
  goodsReceipts: { code: string; date: string; status: string; exchangeRate?: string }[];
}

/** Currency of a document as sent by the API (absent on older responses = IDR). */
export function currencyOf(doc: { currency?: string }): string {
  return doc.currency ?? BASE_CURRENCY;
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
  /** IDR, USD, SGD, CNY or EUR; line prices are in it. */
  currency: string;
  /** Rupiah per 1 unit of `currency`, typed by the user (ignored for IDR). */
  exchangeRate: string;
  /** "Kena PPN" — defaults on for IDR, off for a foreign currency. */
  vatIncluded: boolean;
  lines: PoLineForm[];
}

/** Switching currency resets "Kena PPN" to that currency's default; the rate is kept for foreign ones. */
export function withCurrency(form: PoForm, currency: string): PoForm {
  return { ...form, currency, vatIncluded: !isForeign(currency), exchangeRate: isForeign(currency) ? form.exchangeRate : '' };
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
  if (isForeign(form.currency) && !isValidRate(form.exchangeRate)) e.exchangeRate = `Isi kurs ${form.currency} (angka > 0, maks. 6 desimal)`;
  if (form.lines.length === 0) e.lines = 'PO minimal memiliki 1 baris item';
  const seen = new Set<string>();
  form.lines.forEach((l, i) => {
    const p = `lines[${i}]`;
    if (!l.itemCode) e[`${p}.itemCode`] = 'Pilih item';
    else if (seen.has(l.itemCode)) e[`${p}.itemCode`] = 'Item yang sama tidak boleh muncul dua kali dalam satu PO';
    seen.add(l.itemCode);
    if (!isDecimalString(l.qty) || !toDec(l.qty).gt(0)) e[`${p}.qty`] = 'Qty harus lebih dari 0';
    if (!isDecimalString(l.unitCost)) e[`${p}.unitCost`] = isForeign(form.currency) ? `Isi harga beli dalam ${form.currency}` : 'Isi harga beli';
    else if (toDec(l.unitCost).lt(0)) e[`${p}.unitCost`] = 'Harga beli tidak boleh negatif';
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
    currency: form.currency,
    ...(isForeign(form.currency) ? { exchangeRate: form.exchangeRate.trim() } : {}),
    vatIncluded: form.vatIncluded,
    lines: form.lines.map((l) => ({ itemCode: l.itemCode, qty: toDec(l.qty).toString(), unitCost: Money.of(l.unitCost).toString() })),
    ...(version !== undefined ? { version } : {}),
  };
}

export interface PoTotals {
  qty: string;
  /** In the PO currency. */
  subtotal: Money;
  vat: Money;
  total: Money;
  /** Rupiah at the typed rate (zero while the rate is missing); equal to the above for IDR. */
  subtotalIdr: Money;
  vatIdr: Money;
  totalIdr: Money;
}

/**
 * Preview totals with the server's arithmetic: PPN once per document (cents for a foreign
 * currency), rupiah = Σ (unit price × rate, rounded) × qty. Incomplete lines count as zero.
 */
export function poFormTotals(form: Pick<PoForm, 'lines' | 'currency' | 'exchangeRate' | 'vatIncluded'>): PoTotals {
  const rate = form.exchangeRate.trim();
  const lines = form.lines.map((l) => ({ qty: num(l.qty), price: Money.of(num(l.unitCost)) }));
  const subtotal = Money.sum(lines.map((l) => l.price.mul(l.qty)));
  const vat = documentVat(subtotal, form.currency, form.vatIncluded);
  const subtotalIdr = Money.sum(lines.map((l) => toIdr(l.price, form.currency, isValidRate(rate) ? rate : '0').mul(l.qty)));
  const vatIdr = form.vatIncluded ? vatOf(subtotalIdr) : Money.zero();
  return {
    qty: lines.reduce((s, l) => s.plus(toDec(l.qty)), toDec(0)).toString(),
    subtotal,
    vat,
    total: subtotal.add(vat),
    subtotalIdr,
    vatIdr,
    totalIdr: subtotalIdr.add(vatIdr),
  };
}

/** Line price converted to rupiah at the form's rate (for the "≈ Rp" hint under a foreign price). */
export function lineAmountIdr(l: PoLineForm, form: Pick<PoForm, 'currency' | 'exchangeRate'>): Money {
  const rate = isValidRate(form.exchangeRate) ? form.exchangeRate.trim() : '0';
  return toIdr(Money.of(num(l.unitCost)), form.currency, rate).mul(num(l.qty));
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
    currency: currencyOf(po),
    exchangeRate: isForeign(po.currency) ? po.exchangeRate ?? '' : '',
    vatIncluded: po.vatIncluded ?? true,
    lines: po.lines.map((l) => ({ itemCode: l.itemCode, qty: l.qty, unitCost: l.unitCost })),
  };
}

/** Empty "Buat PO" form: rupiah, PPN on. */
export function emptyPoForm(date: string): PoForm {
  return { supplierCode: '', date, note: '', currency: BASE_CURRENCY, exchangeRate: '', vatIncluded: true, lines: [{ itemCode: '', qty: '1', unitCost: '' }] };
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
  currency?: string;
  exchangeRate?: string;
  /** In the PO currency. */
  value: string;
  valueIdr?: string;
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
  /** PO price in the PO currency. */
  unitCost: string;
  value: string;
  unitCostIdr?: string;
  valueIdr?: string;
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
  /** PO currency, the receipt-date rate stock was valued at, and the PO's own rate. */
  currency?: string;
  exchangeRate?: string;
  poExchangeRate?: string;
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
  valueIdr?: string;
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

/**
 * Value of the quantities being received, in the PO currency and in rupiah at the receipt rate —
 * what confirming the GRN will post (rupiah = Σ (price × rate, rounded) × qty, like the server).
 */
export function grnReceiptValue(po: Pick<PurchaseOrder, 'lines' | 'currency'>, lines: GrnLineForm[], rate: string): { value: Money; valueIdr: Money } {
  const currency = currencyOf(po);
  const priceOf = new Map(po.lines.map((l) => [l.id, l.unitCost]));
  const r = isValidRate(rate) ? rate : '0';
  let value = Money.zero();
  let valueIdr = Money.zero();
  for (const l of lines) {
    const price = priceOf.get(l.poLineId) ?? '0';
    const qty = num(l.qtyReceived);
    value = value.add(Money.of(price).mul(qty));
    valueIdr = valueIdr.add(toIdr(price, currency, r).mul(qty));
  }
  return { value, valueIdr };
}

export type VarianceKind = 'short' | 'over' | 'exact';

/** Received vs expected: "Kurang" / "Lebih" / "Sesuai" and the absolute difference. */
export function receiptVariance(expected: string, received: string): { kind: VarianceKind; diff: string } {
  const d = toDec(num(received)).minus(toDec(expected));
  return { kind: d.isZero() ? 'exact' : d.lt(0) ? 'short' : 'over', diff: d.abs().toString() };
}

/** `fx` is set for a foreign-currency PO: its code and the receipt-date rate typed by the user. */
export function validateGrn(lines: GrnLineForm[], date: string, poDate: string | null, fx?: { currency: string; rate: string }): FieldErrors {
  const e: FieldErrors = {};
  if (fx && isForeign(fx.currency) && !isValidRate(fx.rate)) e.exchangeRate = `Isi kurs ${fx.currency} tanggal terima (angka > 0, maks. 6 desimal)`;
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
export function grnPayload(poCode: string, lines: GrnLineForm[], date: string, note: string, exchangeRate?: string) {
  return {
    poCode,
    date,
    note: note.trim() || undefined,
    ...(exchangeRate ? { exchangeRate: exchangeRate.trim() } : {}),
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
  /** AP currency; subtotal … remaining are in it. */
  currency?: string;
  vatIncluded?: boolean;
  subtotal: string;
  vat: string;
  total: string;
  paid: string;
  credited: string;
  remaining: string;
  /** Rupiah book value (at the receipt rates) and what of it is still owed. */
  totalIdr?: string;
  remainingIdr?: string;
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
  /** Rate of the billed GRN. */
  exchangeRate?: string;
  amountIdr?: string;
}

export interface PayablePayment {
  date: string;
  /** In the AP currency. */
  amount: string;
  exchangeRate?: string;
  /** Rupiah paid out / book value cleared; fxDiff > 0 is an exchange loss, < 0 a gain. */
  amountIdr?: string;
  carryingIdr?: string;
  fxDiff?: string;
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
  subtotalIdr?: string;
  vatIdr?: string;
  paidIdr?: string;
  lines: PayableLine[];
  payments: PayablePayment[];
  creditNotes: { code: string; date: string; amount: string; status: string }[];
}

export interface BillableGrn {
  code: string;
  date: string;
  poCode: string;
  supplier: PartyRef;
  currency?: string;
  exchangeRate?: string;
  vatIncluded?: boolean;
  /** In the GRN currency. */
  value: string;
  vat: string;
  valueIdr?: string;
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

export interface ApDraft {
  lines: ApDraftLine[];
  currency: string;
  vatIncluded: boolean;
  /** In the AP currency. */
  subtotal: Money;
  vat: Money;
  total: Money;
  /** Rupiah book value at each GRN's rate. */
  totalIdr: Money;
}

/**
 * Preview of an AP built from the picked GRNs: every unbilled GRN line at its PO price, PPN once
 * on the subtotal if the POs are subject to it. Same arithmetic as the server (qty × price rounded
 * per line; rupiah = Σ (price × GRN rate, rounded) × qty).
 */
export function apDraft(billable: BillableGrn[], picked: string[]): ApDraft {
  const grns = billable.filter((g) => picked.includes(g.code));
  const currency = grns[0] ? currencyOf(grns[0]) : BASE_CURRENCY;
  const vatIncluded = grns[0]?.vatIncluded ?? true;
  let subtotalIdr = Money.zero();
  const lines = grns.flatMap((g) =>
    g.lines.map((l) => {
      subtotalIdr = subtotalIdr.add(toIdr(l.unitCost, currencyOf(g), g.exchangeRate ?? '1').mul(l.qty));
      return {
        grnCode: g.code,
        poCode: g.poCode,
        itemCode: l.itemCode,
        itemName: l.itemName,
        qty: l.qty,
        unitCost: l.unitCost,
        amount: Money.of(l.unitCost).mul(l.qty),
      };
    }),
  );
  const subtotal = Money.sum(lines.map((l) => l.amount));
  const vat = documentVat(subtotal, currency, vatIncluded);
  const vatIdr = vatIncluded ? vatOf(subtotalIdr) : Money.zero();
  return { lines, currency, vatIncluded, subtotal, vat, total: subtotal.add(vat), totalIdr: subtotalIdr.add(vatIdr) };
}

/** One AP = one currency and one PPN treatment; `billable` lets the form explain a bad mix. */
export function validateAp(supplierCode: string, picked: string[], billable: BillableGrn[] = []): FieldErrors {
  const e: FieldErrors = {};
  if (!supplierCode) e.supplierCode = 'Pilih supplier';
  if (picked.length === 0) e.grnCodes = 'Pilih minimal 1 GRN untuk ditagihkan';
  const grns = billable.filter((g) => picked.includes(g.code));
  if (new Set(grns.map(currencyOf)).size > 1) e.grnCodes = 'GRN dalam satu AP harus bermata uang sama';
  else if (new Set(grns.map((g) => g.vatIncluded ?? true)).size > 1) e.grnCodes = 'GRN dengan status PPN berbeda harus dibuat AP terpisah';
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
  currency?: string;
  paid: string;
  remaining: string;
  exchangeRate?: string;
  amountIdr?: string;
  carryingIdr?: string;
  /** > 0 exchange loss, < 0 gain. */
  fxDiff?: string;
  journal: { code: string; total: string };
}

/**
 * Preview of paying a foreign AP: rupiah out at the typed rate vs. the book value cleared (the whole
 * remaining book value on the last payment, like the server) and the exchange difference.
 */
export function apPaymentPreview(ap: Pick<Payable, 'currency' | 'total' | 'remaining' | 'totalIdr' | 'remainingIdr'>, amount: string, rate: string) {
  if (!isForeign(ap.currency) || !isDecimalString(amount) || !isValidRate(rate) || !ap.totalIdr || toDec(ap.total).isZero()) return null;
  const amt = Money.of(amount);
  const cashIdr = amt.mul(rate.trim());
  const carryingIdr = amt.toString() === Money.of(ap.remaining).toString() ? Money.of(ap.remainingIdr ?? '0') : amt.mul(toDec(ap.totalIdr).div(toDec(ap.total)));
  return { cashIdr, carryingIdr, fxDiff: cashIdr.sub(carryingIdr) };
}

export { overdueAmount, type AgingReport } from '../../../shared/domain';
