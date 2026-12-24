import {
  canEdit,
  documentTotals,
  formatQty,
  formatRupiah,
  isCreator,
  isDecimalString,
  isLocalDate,
  lineAmount,
  Money,
  toDec,
  type Actor,
  type ApprovableDoc,
  type ApprovalDocType,
  type ApprovalStatus,
  type DocumentTotals,
} from '../../../shared/domain';

/** Same states as the approval module's step bar (structurally compatible with `stepRows`). */
export type StepState = 'done' | 'current' | 'todo' | 'rejected';

export type FieldErrors = Record<string, string>;

export interface PartyRef {
  code: string;
  name: string;
}

/** Decimal string of a form input, or zero while the user is still typing something invalid. */
function num(value: string): string {
  return isDecimalString(value) ? value.trim() : '0';
}

export function sumQty(values: string[]): string {
  return values.reduce((s, v) => s.plus(toDec(num(v))), toDec(0)).toString();
}

/** Any approvable sales document as the shared approval policy sees it. */
export function approvable(type: ApprovalDocType, doc: { approvalStatus: ApprovalStatus; createdBy: string | null; createdById?: string | null }): ApprovableDoc {
  return { type, status: doc.approvalStatus, createdById: doc.createdById, createdByName: doc.createdBy };
}

/** Step bar entries from a 0-based "current" index (`labels.length` = everything done). */
function progress(labels: string[], current: number): { label: string; state: StepState }[] {
  return labels.map((label, i) => ({ label, state: i < current ? 'done' : i === current ? 'current' : 'todo' }));
}

// ---------- Sales Order ----------

export type SoStatus = 'draft' | 'waiting_spv' | 'waiting_manager' | 'approved' | 'rejected' | 'partial' | 'completed' | 'cancelled';

/** Status filter pills of the SO list, in workflow order. */
export const SO_FILTERS: SoStatus[] = ['draft', 'waiting_spv', 'waiting_manager', 'approved', 'partial', 'completed', 'rejected', 'cancelled'];

export interface SalesOrderRow {
  code: string;
  date: string;
  dueDate: string;
  customer: PartyRef & { type: string };
  pic: string | null;
  branch: string;
  status: SoStatus;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  itemCount: number;
  subtotal: string;
  vat: string;
  total: string;
  deliveredPct: string;
}

export interface SoLine {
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
  qtyDelivered: string;
  /** In draft DOs, not yet shipped. */
  qtyPendingDo: string;
  /** Still open for a new DO (ordered − delivered − pending drafts). */
  qtyRemaining: string;
  stockAvailable: string;
  /** Only on an SO made from a quotation: whether qty/price/disc differ from the quoted line (`quoted` null = not quoted). */
  differsFromQuotation?: boolean;
  quoted?: { qty: string; price: string; disc: string } | null;
}

export interface SalesOrder {
  code: string;
  branch: string;
  date: string;
  dueDate: string;
  customer: PartyRef & { type: string; isActive: boolean; creditLimit: string | null };
  pic: string | null;
  termDays: number;
  term: string;
  withVat: boolean;
  note: string;
  status: SoStatus;
  statusLabel: string;
  approvalStatus: ApprovalStatus;
  version: number;
  /** Creator's display name (the API sends no id). */
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  lines: SoLine[];
  subtotal: string;
  vat: string;
  total: string;
  deliveryOrders: { code: string; date: string; status: DoStatus }[];
  /** Quotation this SO was converted from. */
  quotation?: { code: string; revision: number } | null;
}

export function canDeliver(so: { status: SoStatus }): boolean {
  return so.status === 'approved' || so.status === 'partial';
}

/** Buttons of the SO detail page besides the approval actions. */
export function soPermissions(so: SalesOrder, actor: Actor) {
  const doc = approvable('SO', so);
  return {
    edit: canEdit(doc, actor),
    delete: so.status === 'draft' && isCreator(doc, actor),
    /** Only before anything shipped, by its creator or a Manager; approved SOs release their reservation. */
    cancel: ['draft', 'rejected', 'approved'].includes(so.status) && (isCreator(doc, actor) || actor.role === 'manager'),
    deliver: canDeliver(so),
  };
}

/** Before final approval the bar shows the approval flow; afterwards the delivery progress. */
export function soFulfilmentSteps(status: SoStatus): { label: string; state: StepState }[] {
  const labels = ['Disetujui', 'Pengiriman', 'Terkirim Penuh'];
  if (status === 'cancelled') return labels.map((label) => ({ label, state: 'todo' }));
  return progress(labels, status === 'approved' ? 1 : status === 'partial' ? 1 : status === 'completed' ? 3 : 0);
}

export interface SoLineForm {
  itemCode: string;
  qty: string;
  price: string;
  disc: string;
}

export interface SoForm {
  customerCode: string;
  date: string;
  note: string;
  lines: SoLineForm[];
}

/** Client-side checks with the API's field paths, so local and server errors land on the same inputs. */
export function validateSoForm(form: SoForm): FieldErrors {
  const e: FieldErrors = {};
  if (!form.customerCode.trim()) e.customerCode = 'Pilih customer';
  if (!isLocalDate(form.date)) e.date = 'Tanggal SO tidak valid';
  if (form.lines.length === 0) e.lines = 'SO minimal memiliki 1 baris item';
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
  if (form.note.length > 1000) e.note = 'Catatan maksimal 1000 karakter';
  return e;
}

/** Body of POST/PUT /sales-orders. Term and PIC come from the customer on the server. */
export function soPayload(form: SoForm, version?: number) {
  return {
    customerCode: form.customerCode,
    date: form.date,
    note: form.note.trim() || undefined,
    lines: form.lines.map((l) => ({
      itemCode: l.itemCode,
      qty: toDec(l.qty).toString(),
      price: Money.of(l.price).toString(),
      disc: toDec(num(l.disc)).toString(),
    })),
    ...(version !== undefined ? { version } : {}),
  };
}

export function soLineAmount(l: SoLineForm): Money {
  return lineAmount({ qty: num(l.qty), price: num(l.price), discPct: num(l.disc) });
}

/** Preview totals; PPN only for PPN customers, once per document like the server. */
export function soFormTotals(lines: SoLineForm[], withVat: boolean): DocumentTotals {
  return documentTotals(
    lines.map((l) => ({ qty: num(l.qty), price: num(l.price), discPct: num(l.disc) })),
    withVat,
  );
}

/** Edit form pre-filled from a loaded SO. */
export function soToForm(so: SalesOrder): SoForm {
  return {
    customerCode: so.customer.code,
    date: so.date,
    note: so.note ?? '',
    lines: so.lines.map((l) => ({ itemCode: l.itemCode, qty: l.qty, price: l.price, disc: l.disc })),
  };
}

/** Typed qty above what the warehouse can still promise (on hand − reserved); checked again at submit. */
export function exceedsStock(line: SoLineForm, available: string | undefined): boolean {
  return !!line.itemCode && available !== undefined && isDecimalString(line.qty) && toDec(line.qty).gt(toDec(available));
}

// ---------- Delivery Order ----------

export type DoStatus = 'draft' | 'transit' | 'delivered' | 'confirmed' | 'cancelled';
export const DO_FILTERS: DoStatus[] = ['draft', 'transit', 'delivered', 'confirmed', 'cancelled'];

export interface DeliveryOrderRow {
  code: string;
  date: string;
  soCode: string;
  customer: PartyRef;
  branch: string;
  expedition: string;
  driver: string;
  plate: string;
  status: DoStatus;
  statusLabel: string;
  totalQty: string;
  invoice: string | null;
}

export interface DoLine {
  id: string;
  soLineId: string;
  itemCode: string;
  itemName: string;
  uom: string;
  qtySo: string;
  qty: string;
  unitCost: string;
}

export interface DeliveryOrder {
  code: string;
  branch: string;
  warehouse: string;
  date: string;
  soCode: string;
  customer: PartyRef & { address: string; city: string; phone: string; pic: string };
  expedition: string;
  driver: string;
  plate: string;
  note: string;
  status: DoStatus;
  statusLabel: string;
  version: number;
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  confirmedAt: string | null;
  journal: string | null;
  invoice: { code: string; status: string } | null;
  lines: DoLine[];
  cogs: string;
}

/** GET /delivery-orders/:code/print. */
export interface DeliveryOrderPrint extends DeliveryOrder {
  document: string;
  company: { name: string; tagline: string; address: string; phone: string; npwp: string };
}

/** Result of POST /delivery-orders/:code/dispatch. */
export interface DispatchResult {
  code: string;
  status: DoStatus;
  soStatus: SoStatus;
  cogs: string;
  journal: { code: string; total: string } | null;
  stock: { item: string; qtyOut: string; balance: string; unitCost: string }[];
}

/** draft → transit → delivered → confirmed; cancel only from draft; invoice once confirmed. */
export function doPermissions(d: Pick<DeliveryOrder, 'status' | 'invoice'>) {
  return {
    dispatch: d.status === 'draft',
    deliver: d.status === 'transit',
    confirm: d.status === 'delivered',
    cancel: d.status === 'draft',
    invoice: d.status === 'confirmed' && !d.invoice,
  };
}

export function doSteps(status: DoStatus): { label: string; state: StepState }[] {
  const labels = ['Dibuat', 'Dikirim', 'Terkirim', 'Dikonfirmasi'];
  if (status === 'cancelled') return labels.map((label) => ({ label, state: 'todo' }));
  const current: Record<Exclude<DoStatus, 'cancelled'>, number> = { draft: 1, transit: 2, delivered: 3, confirmed: 4 };
  return progress(labels, current[status]);
}

export interface DoLineForm {
  soLineId: string;
  itemCode: string;
  itemName: string;
  uom: string;
  qtyOrdered: string;
  /** Still open on the SO (shipped and pending draft DOs deducted). */
  qtyRemaining: string;
  qty: string;
}

/** Shipping lines for an SO: only lines with something left to ship, defaulting to all of it. */
export function doLinesFor(so: SalesOrder): DoLineForm[] {
  return so.lines
    .filter((l) => toDec(l.qtyRemaining).gt(0))
    .map((l) => ({
      soLineId: l.id,
      itemCode: l.itemCode,
      itemName: l.itemName,
      uom: l.uom,
      qtyOrdered: l.qty,
      qtyRemaining: l.qtyRemaining,
      qty: l.qtyRemaining,
    }));
}

export function validateDo(lines: DoLineForm[], date: string, soDate: string | null): FieldErrors {
  const e: FieldErrors = {};
  if (!isLocalDate(date)) e.date = 'Tanggal DO tidak valid';
  else if (soDate && date < soDate) e.date = 'Tanggal DO tidak boleh sebelum tanggal SO';
  let any = false;
  lines.forEach((l, i) => {
    const key = `lines[${i}].qty`;
    if (!isDecimalString(l.qty) || toDec(l.qty).lt(0)) e[key] = 'Qty kirim tidak boleh negatif';
    else if (toDec(l.qty).gt(toDec(l.qtyRemaining))) e[key] = 'Qty kirim melebihi sisa SO';
    else if (toDec(l.qty).gt(0)) any = true;
  });
  if (!any && Object.keys(e).length === 0) e.lines = 'Isi qty kirim minimal 1 item';
  return e;
}

/** Driver and plate are required before a DO leaves the warehouse (dispatch). */
export function validateShipping(s: { driver: string; plate: string }): FieldErrors {
  const e: FieldErrors = {};
  if (!s.driver.trim()) e.driver = 'Nama driver wajib diisi sebelum DO diterbitkan';
  if (!s.plate.trim()) e.plate = 'Plat nomor wajib diisi sebelum DO diterbitkan';
  return e;
}

/**
 * Body of POST /delivery-orders. Lines shipped as zero are left out; error paths from the API
 * refer to this filtered array, see `doErrorIndex`.
 */
export function doPayload(input: { soCode: string; date: string; lines: DoLineForm[]; driver: string; plate: string; expedition: string; note: string }) {
  return {
    soCode: input.soCode,
    date: input.date,
    lines: input.lines.filter((l) => toDec(num(l.qty)).gt(0)).map((l) => ({ soLineId: l.soLineId, qty: toDec(l.qty).toString() })),
    expedition: input.expedition.trim() || undefined,
    driver: input.driver.trim() || undefined,
    plate: input.plate.trim() || undefined,
    note: input.note.trim() || undefined,
  };
}

/** Maps `lines[i]` of the sent payload back to the form row index. */
export function doErrorIndex(lines: DoLineForm[]): number[] {
  return lines.flatMap((l, i) => (toDec(num(l.qty)).gt(0) ? [i] : []));
}

// ---------- Invoice / AR ----------

export type InvStatus = 'draft' | 'waiting_spv' | 'rejected' | 'issued' | 'partial' | 'paid' | 'cancelled';
/** `overdue` is a computed display status, filterable like a stored one. */
export const INV_FILTERS = ['draft', 'waiting_spv', 'rejected', 'issued', 'partial', 'overdue', 'paid', 'cancelled'] as const;

export interface InvoiceRow {
  code: string;
  date: string;
  dueDate: string;
  customer: PartyRef;
  doCode: string;
  soCode: string;
  branch: string;
  term: string;
  status: InvStatus;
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

export interface InvoiceLine {
  id: string;
  itemCode: string;
  itemName: string;
  uom: string;
  qty: string;
  price: string;
  disc: string;
  amount: string;
  /** PDF only: code of the item this line is bundled into. */
  printParent?: string | null;
  /** Name of the quotation's bundle parent when it is not on this invoice. */
  absentPrintParent?: string | null;
}

export interface InvoicePayment {
  date: string;
  amount: string;
  method: string;
  reference: string;
  bankAccount: string;
  journal: string | null;
  by: string | null;
}

export interface Invoice extends InvoiceRow {
  termDays: number;
  customer: PartyRef & { type: string; npwp: string; address: string; city: string; pic: string };
  version: number;
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  journal: string | null;
  lines: InvoiceLine[];
  payments: InvoicePayment[];
  creditNotes: { code: string; date: string; reason: string; amount: string; status: string }[];
}

/** GET /invoices/:code/print — the invoice plus company header and the amount in words. */
export interface InvoicePrint extends Invoice {
  document: string;
  company: { name: string; tagline: string; address: string; phone: string; npwp: string };
  terbilang: string;
}

export interface BillableDo {
  code: string;
  date: string;
  soCode: string;
  customer: PartyRef & { term: string };
  lines: { itemCode: string; itemName: string; qty: string; price: string; disc: string; amount: string }[];
  subtotal: string;
  vat: string;
  total: string;
}

/** Result of POST /invoices/:code/payments. */
export interface InvPaymentResult {
  code: string;
  status: InvStatus;
  paid: string;
  remaining: string;
  journal: { code: string; total: string };
}

export function isPosted(status: InvStatus): boolean {
  return status === 'issued' || status === 'partial' || status === 'paid';
}

export function invPermissions(inv: Pick<Invoice, 'status' | 'approvalStatus' | 'createdBy' | 'createdById' | 'paid' | 'credited'>, actor: Actor) {
  const doc = approvable('INV', inv);
  const untouched = !Money.of(inv.paid).isPositive() && !Money.of(inv.credited).isPositive();
  const cancelByRole = isPosted(inv.status) ? isCreator(doc, actor) || actor.role === 'manager' : canEdit(doc, actor);
  return {
    pay: inv.status === 'issued' || inv.status === 'partial',
    /** Bundling of the PDF. */
    layout: actor.role === 'data_entry' && inv.status !== 'cancelled',
    /** Without payments or credit notes; a posted invoice's journal is reversed and its DO billable again. */
    cancel: inv.status !== 'cancelled' && inv.status !== 'waiting_spv' && untouched && cancelByRole,
  };
}

/** Before approval the bar shows the approval flow; afterwards Terbit → Pembayaran → Lunas. */
export function invPaymentSteps(status: InvStatus): { label: string; state: StepState }[] {
  const labels = ['Diterbitkan', 'Pembayaran', 'Lunas'];
  if (status === 'cancelled') return labels.map((label) => ({ label, state: 'todo' }));
  return progress(labels, status === 'issued' ? 1 : status === 'partial' ? 2 : status === 'paid' ? 3 : 0);
}

export function validateInvoice(doCode: string, date: string, doDate: string | null): FieldErrors {
  const e: FieldErrors = {};
  if (!doCode) e.doCode = 'Pilih Delivery Order yang sudah dikonfirmasi';
  if (!isLocalDate(date)) e.date = 'Tanggal invoice tidak valid';
  else if (doDate && date < doDate) e.date = 'Tanggal invoice tidak boleh sebelum tanggal DO';
  return e;
}

export function invoicePayload(doCode: string, date?: string) {
  return { doCode, ...(date ? { date } : {}) };
}

// ---------- Business-rule errors ----------

interface RuleError {
  code: string;
  message: string;
  details: { field: string; message: string; meta?: Record<string, string> }[];
}

/**
 * Banner text for 422s whose details carry numbers the user needs (FR-5.1): which item lacks
 * stock and how much is available, or by how much the credit limit is exceeded. Null for other errors.
 */
export function salesRuleMessage(e: RuleError, itemName: (code: string) => string = (c) => c): string | null {
  if (e.code === 'STOCK_INSUFFICIENT') {
    const parts = e.details.filter((d) => d.meta?.item).map((d) => `${itemName(d.meta!.item)} tersedia ${formatQty(d.meta!.available ?? '0')}`);
    return parts.length ? `Stok tidak cukup — ${parts.join('; ')}.` : e.message;
  }
  if (e.code === 'CREDIT_LIMIT_EXCEEDED') {
    const m = e.details.find((d) => d.meta?.creditLimit)?.meta;
    if (!m) return e.message;
    return (
      `Melebihi plafon kredit customer sebesar ${formatRupiah(m.exceededBy)}: piutang terbuka ${formatRupiah(m.openReceivables)}` +
      ` + SO ini ${formatRupiah(m.orderTotal)} > plafon ${formatRupiah(m.creditLimit)}.`
    );
  }
  return null;
}
