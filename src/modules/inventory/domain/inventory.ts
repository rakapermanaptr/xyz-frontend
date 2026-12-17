import {
  allowedActions,
  formatQty,
  isCreator,
  isDecimalString,
  isLocalDate,
  Money,
  statusBadge,
  toDec,
  type Actor,
  type ApprovableDoc,
  type ApprovalAction,
  type ApprovalStatus,
  type LocalDate,
  type StatusBadge,
} from '../../../shared/domain';

export type FieldErrors = Record<string, string>;

// ---------- Stock position (GET /stock) ----------

export type StockStatus = 'normal' | 'low' | 'out';

export interface StockRow {
  code: string;
  name: string;
  category: string;
  uom: string;
  isActive: boolean;
  onHand: string;
  reserved: string;
  available: string;
  reorderPoint: string;
  avgCost: string;
  sellPrice: string | null;
  value: string;
  status: StockStatus;
  statusLabel: string;
  warehouses: { warehouse: string; branch: string; onHand: string; reserved: string }[];
}

export interface Warehouse {
  code: string;
  name: string;
  branch: string;
}

const STOCK_BADGE: Record<StockStatus, StatusBadge> = {
  normal: { label: 'Normal', bg: '#DCFCE7', fg: '#15803D' },
  low: { label: 'Stok Rendah', bg: '#FEF3C7', fg: '#B45309' },
  out: { label: 'Habis', bg: '#FEE2E2', fg: '#DC2626' },
};

/** Badge of a stock status; the API's label wins when it sends one. */
export function stockBadge(status: StockStatus, label?: string): StatusBadge {
  const b = STOCK_BADGE[status] ?? STOCK_BADGE.normal;
  return { ...b, label: label || b.label };
}

/** On-hand stock of one warehouse (0 when the item has no balance there). */
export function onHandIn(row: Pick<StockRow, 'warehouses'> | undefined, warehouse: string): string {
  const w = row?.warehouses.find((x) => x.warehouse === warehouse);
  return w ? toDec(w.onHand).minus(toDec(w.reserved)).toString() : '0';
}

/** Warehouses a user may post from: their own branch, or every one for Manager/Admin. */
export function postableWarehouses(all: Warehouse[], user: { role: string; branch: string }): Warehouse[] {
  return user.role === 'manager' || user.role === 'admin' ? all : all.filter((w) => w.branch === user.branch);
}

/** "+3" / "−3" / "0" for a signed quantity. */
export function signedQty(value: string): string {
  const d = toDec(value);
  if (d.isZero()) return '0';
  return (d.isNegative() ? '−' : '+') + formatQty(d.abs().toString());
}

/** Color of a signed quantity: green in, red out, slate zero. */
export function signColor(value: string): string {
  const d = toDec(value);
  return d.isZero() ? '#64748B' : d.isNegative() ? '#DC2626' : '#16A34A';
}

// ---------- Stock card & movements ----------

export type MovementType = 'in' | 'out' | 'transfer_in' | 'transfer_out' | 'adjust' | 'scrap';

export interface StockCardRow {
  date: LocalDate;
  reference: string;
  sourceType: string;
  type: MovementType;
  typeLabel: string;
  location: string;
  warehouse: string;
  /** Signed: stock out is negative. */
  qty: string;
  unitCost: string;
  warehouseBalance: string;
  /** Running balance over the warehouses in scope. */
  balance: string;
  note: string;
  by: string | null;
}

export interface StockCard {
  item: { code: string; name: string; uom: string; avgCost: string };
  opening: string;
  rows: StockCardRow[];
}

export interface MovementRow {
  date: LocalDate;
  reference: string;
  type: MovementType;
  typeLabel: string;
  item: string;
  itemName: string;
  location: string;
  branch: string;
  qty: string;
  unitCost: string;
  /** Warehouse balance after this movement. */
  balance: string;
  note: string;
  by: string | null;
}

/** Filter pills of the movement list; `transfer` covers both directions on the API. */
export const MOVEMENT_FILTERS = [
  { key: 'in', label: 'Masuk' },
  { key: 'out', label: 'Keluar' },
  { key: 'transfer', label: 'Transfer' },
  { key: 'adjust', label: 'Penyesuaian' },
  { key: 'scrap', label: 'Scrap' },
] as const;

const MOVE_COLORS: Record<string, { bg: string; fg: string }> = {
  in: { bg: '#DCFCE7', fg: '#15803D' },
  out: { bg: '#FEE2E2', fg: '#DC2626' },
  transfer_in: { bg: '#DBEAFE', fg: '#1D4ED8' },
  transfer_out: { bg: '#DBEAFE', fg: '#1D4ED8' },
  adjust: { bg: '#FEF3C7', fg: '#B45309' },
  scrap: { bg: '#F1F5F9', fg: '#475569' },
};

export function movementColors(type: string): { bg: string; fg: string } {
  return MOVE_COLORS[type] ?? MOVE_COLORS.scrap;
}

/** Totals in and out of a stock card (scrap and transfers out count as out). */
export function cardTotals(rows: Pick<StockCardRow, 'qty'>[]): { in: string; out: string } {
  let tin = toDec(0);
  let tout = toDec(0);
  for (const r of rows) {
    const q = toDec(r.qty);
    if (q.isNegative()) tout = tout.plus(q.abs());
    else tin = tin.plus(q);
  }
  return { in: tin.toString(), out: tout.toString() };
}

// ---------- Manual movement & transfer (POST /stock-movements, /stock-transfers) ----------

export type ManualType = 'adjust' | 'in' | 'out' | 'transfer';

export const MANUAL_TYPES: { value: ManualType; label: string }[] = [
  { value: 'adjust', label: 'Penyesuaian (+/−)' },
  { value: 'in', label: 'Stok Masuk' },
  { value: 'out', label: 'Stok Keluar' },
  { value: 'transfer', label: 'Transfer Antar Gudang' },
];

export interface MovementForm {
  type: ManualType;
  itemCode: string;
  warehouse: string;
  /** Transfer only. */
  toWarehouse: string;
  qty: string;
  /** Stock in only; blank = current average cost. */
  unitCost: string;
  date: LocalDate;
  note: string;
}

export interface MovementResult {
  code: string;
  type: string;
  item: string;
  warehouse: string;
  qty: string;
  unitCost: string;
  balance: string;
  avgCost: string;
  journal: { code: string; total: string } | null;
}

export interface TransferResult {
  code: string;
  item: string;
  from: string;
  to: string;
  qty: string;
  unitCost: string;
  fromBalance: string;
  toBalance: string;
  journal: { code: string; total: string } | null;
}

/** Signed change a movement makes in the source warehouse (adjust keeps its sign). */
export function movementDelta(type: ManualType, qty: string): string {
  if (!isDecimalString(qty)) return '0';
  const q = toDec(qty);
  if (type === 'adjust') return q.toString();
  return (type === 'in' ? q.abs() : q.abs().negated()).toString();
}

/** Mirrors the API's ManualMovementRules / TransferRules, plus "never negative" against `available`. */
export function validateMovement(f: MovementForm, available: string): FieldErrors {
  const e: FieldErrors = {};
  if (!f.itemCode) e.itemCode = 'Pilih item';
  if (!f.warehouse) e.warehouse = 'Pilih gudang';
  if (!isLocalDate(f.date)) e.date = 'Tanggal tidak valid';
  const qty = f.qty.trim();
  if (!isDecimalString(qty)) e.qty = 'Qty harus berupa angka';
  else if (f.type === 'adjust' && toDec(qty).isZero()) e.qty = 'Qty penyesuaian tidak boleh 0';
  else if (f.type !== 'adjust' && !toDec(qty).gt(0)) e.qty = f.type === 'transfer' ? 'Qty transfer harus lebih dari 0' : 'Qty mutasi harus lebih dari 0';
  else if (toDec(movementDelta(f.type, qty)).isNegative() && toDec(movementDelta(f.type, qty)).abs().gt(toDec(available))) {
    e.qty = 'Melebihi stok tersedia (' + formatQty(available) + ')';
  }
  if (f.type === 'transfer') {
    if (!f.toWarehouse) e.toWarehouse = 'Pilih gudang tujuan';
    else if (f.toWarehouse === f.warehouse) e.toWarehouse = 'Gudang asal dan tujuan tidak boleh sama';
  }
  if (f.type === 'in' && f.unitCost.trim() && (!isDecimalString(f.unitCost) || toDec(f.unitCost).isNegative())) {
    e.unitCost = 'Harga satuan tidak valid';
  }
  if (f.note.length > 500) e.note = 'Maksimal 500 karakter';
  return e;
}

/** Body of POST /stock-movements (adjust / in / out). */
export function movementPayload(f: MovementForm) {
  return {
    type: f.type as Exclude<ManualType, 'transfer'>,
    itemCode: f.itemCode,
    warehouse: f.warehouse,
    qty: f.qty.trim(),
    unitCost: f.type === 'in' && f.unitCost.trim() ? f.unitCost.trim() : undefined,
    date: f.date,
    note: f.note.trim() || undefined,
  };
}

/** Body of POST /stock-transfers. */
export function transferPayload(f: MovementForm) {
  return {
    itemCode: f.itemCode,
    fromWarehouse: f.warehouse,
    toWarehouse: f.toWarehouse,
    qty: f.qty.trim(),
    date: f.date,
    note: f.note.trim() || undefined,
  };
}

// ---------- Approval helpers ----------

/** Any approvable inventory document as the shared approval policy sees it. */
export function approvable(type: 'OPN' | 'SCR', doc: { approvalStatus: ApprovalStatus; createdBy: string | null; createdById?: string | null }): ApprovableDoc {
  return { type, status: doc.approvalStatus, createdById: doc.createdById, createdByName: doc.createdBy };
}

// ---------- Stock opname ----------

export type OpnameStatus = 'draft' | 'in_progress' | 'waiting_spv' | 'rejected' | 'completed';

export const OPNAME_FILTERS: OpnameStatus[] = ['draft', 'in_progress', 'waiting_spv', 'rejected', 'completed'];

export interface OpnameRow {
  code: string;
  date: LocalDate;
  branch: string;
  warehouse: string;
  status: OpnameStatus;
  approvalStatus: ApprovalStatus;
  itemsTotal: number;
  itemsCounted: number;
  itemsWithVariance: number;
  /** Σ (counted − system) × cost over counted lines, as on the detail page. */
  varianceValue: string;
  by: string | null;
}

export interface OpnameLine {
  itemCode: string;
  itemName: string;
  uom: string;
  qtySystem: string;
  qtyCounted: string | null;
  variance: string;
  unitCost: string;
  varianceValue: string;
}

export interface Opname {
  code: string;
  branch: string;
  warehouse: string;
  warehouseCode: string;
  date: LocalDate;
  note: string;
  status: OpnameStatus;
  approvalStatus: ApprovalStatus;
  version: number;
  startedAt: string | null;
  createdBy: string | null;
  /** Creator's user id; null for system documents. Preferred over the name for creator checks. */
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
  lines: OpnameLine[];
  summary: { counted: number; withVariance: number; varianceValue: string };
}

const OPNAME_LABEL: Record<OpnameStatus, string> = {
  draft: 'Draft',
  in_progress: 'Berlangsung',
  waiting_spv: 'Menunggu SPV',
  rejected: 'Ditolak',
  completed: 'Selesai',
};

export function opnameBadge(status: OpnameStatus): StatusBadge {
  return { ...statusBadge({ status }), label: OPNAME_LABEL[status] ?? statusBadge({ status }).label };
}

/** Counts typed in the form, keyed by item code ('' = not counted). */
export type CountEdits = Record<string, string>;

export interface OpnameLineView {
  itemCode: string;
  itemName: string;
  uom: string;
  qtySystem: string;
  /** What the input shows: the edit, else the saved count, else ''. */
  count: string;
  counted: boolean;
  invalid: boolean;
  variance: string;
  varianceValue: string;
}

/**
 * Preview of every line with the user's edits applied: variance = counted − system, valued at the
 * line's unit cost. Server stays the source of truth; this mirrors its arithmetic exactly.
 */
export function opnamePreview(lines: Pick<OpnameLine, 'itemCode' | 'itemName' | 'uom' | 'qtySystem' | 'qtyCounted' | 'unitCost'>[], edits: CountEdits = {}) {
  let counted = 0;
  let withVariance = 0;
  let value = Money.zero();
  const rows: OpnameLineView[] = lines.map((l) => {
    const raw = l.itemCode in edits ? edits[l.itemCode] : (l.qtyCounted ?? '');
    const text = raw.trim();
    const valid = text === '' || (isDecimalString(text) && !toDec(text).isNegative());
    const has = text !== '' && valid;
    const variance = has ? toDec(text).minus(toDec(l.qtySystem)) : toDec(0);
    const varianceValue = Money.of(l.unitCost).mul(variance);
    if (has) {
      counted++;
      if (!variance.isZero()) {
        withVariance++;
        value = value.add(varianceValue);
      }
    }
    return {
      itemCode: l.itemCode,
      itemName: l.itemName,
      uom: l.uom,
      qtySystem: l.qtySystem,
      count: raw,
      counted: has,
      invalid: !valid,
      variance: variance.toString(),
      varianceValue: varianceValue.toString(),
    };
  });
  return { rows, summary: { counted, withVariance, varianceValue: value.toString() } };
}

export function validateCounts(edits: CountEdits): FieldErrors {
  const e: FieldErrors = {};
  for (const [code, raw] of Object.entries(edits)) {
    const t = raw.trim();
    if (t !== '' && (!isDecimalString(t) || toDec(t).isNegative())) e[`counts.${code}`] = 'Qty hitung harus angka ≥ 0';
  }
  return e;
}

/** Body of PUT /stock-opnames/:code/counts: only lines whose count changed, '' clears a count. */
export function countsPayload(lines: Pick<OpnameLine, 'itemCode' | 'qtyCounted'>[], edits: CountEdits) {
  const counts: { itemCode: string; qtyCounted: string | null }[] = [];
  for (const l of lines) {
    if (!(l.itemCode in edits)) continue;
    const t = edits[l.itemCode].trim();
    const next = t === '' ? null : t;
    const same = next === null ? l.qtyCounted === null : l.qtyCounted !== null && toDec(next).eq(toDec(l.qtyCounted));
    if (!same) counts.push({ itemCode: l.itemCode, qtyCounted: next });
  }
  return { counts };
}

export interface OpnameNewForm {
  warehouse: string;
  date: LocalDate;
  note: string;
}

export function validateOpnameHeader(f: { date: LocalDate; note: string }): FieldErrors {
  const e: FieldErrors = {};
  if (!isLocalDate(f.date)) e.date = 'Tanggal tidak valid';
  if (f.note.length > 500) e.note = 'Maksimal 500 karakter';
  return e;
}

export interface OpnamePermissions {
  /** Snapshot system stock and begin counting. */
  start: boolean;
  /** Change date / note. */
  editHeader: boolean;
  /** Type and save physical counts. */
  count: boolean;
  /** Approval buttons the policy allows; submit only once counting started. */
  actions: ApprovalAction[];
}

/** Opname rules of the API: only the creating Data Entry works on it until it is submitted. */
export function opnamePermissions(o: Pick<Opname, 'status' | 'approvalStatus' | 'createdBy' | 'createdById' | 'summary'>, actor: Actor): OpnamePermissions {
  const doc = approvable('OPN', o);
  const mine = isCreator(doc, actor);
  const actions = allowedActions(doc, actor).filter((a) => a !== 'submit' || (o.status === 'in_progress' && o.summary.counted > 0));
  return {
    start: mine && o.status === 'draft',
    editHeader: mine && (o.status === 'draft' || o.status === 'in_progress' || o.status === 'rejected'),
    count: mine && (o.status === 'in_progress' || o.status === 'rejected'),
    actions,
  };
}

/** Step bar of an opname. */
export function opnameSteps(status: OpnameStatus): { label: string; state: 'done' | 'current' | 'todo' | 'rejected' }[] {
  const labels = ['Draft', 'Hitung Fisik', 'Approval SPV', 'Selesai'];
  const at: Record<OpnameStatus, number> = { draft: 0, in_progress: 1, rejected: 1, waiting_spv: 2, completed: 4 };
  return labels.map((label, i) => ({
    label,
    state: status === 'rejected' && i === 2 ? 'rejected' : i < at[status] ? 'done' : i === at[status] ? 'current' : 'todo',
  }));
}

// ---------- Scrap ----------

export type ScrapStatus = 'draft' | 'waiting_spv' | 'rejected' | 'approved';

export const SCRAP_FILTERS: ScrapStatus[] = ['draft', 'waiting_spv', 'rejected', 'approved'];

export interface Scrap {
  code: string;
  date: LocalDate;
  itemCode: string;
  itemName: string;
  qty: string;
  reason: string;
  location: string;
  warehouse: string;
  branch: string;
  status: ScrapStatus;
  approvalStatus: ApprovalStatus;
  unitCost: string;
  value: string;
  version: number;
  by: string | null;
  createdById?: string | null;
  /** When the document was created (ISO instant); the document date may differ. */
  createdAt?: string;
}

export interface ScrapForm {
  itemCode: string;
  warehouse: string;
  qty: string;
  reason: string;
  date: LocalDate;
}

export function scrapToForm(s: Scrap): ScrapForm {
  return { itemCode: s.itemCode, warehouse: s.warehouse, qty: s.qty, reason: s.reason, date: s.date };
}

/** Same rules as the API's Scrap entity, plus a warning when more than the available stock. */
export function validateScrap(f: ScrapForm, available: string | null): FieldErrors {
  const e: FieldErrors = {};
  if (!f.itemCode) e.itemCode = 'Pilih item';
  if (!isLocalDate(f.date)) e.date = 'Tanggal tidak valid';
  const qty = f.qty.trim();
  if (!isDecimalString(qty) || !toDec(qty).gt(0)) e.qty = 'Qty scrap harus lebih dari 0';
  else if (available !== null && toDec(qty).gt(toDec(available))) e.qty = 'Melebihi stok tersedia (' + formatQty(available) + ')';
  if (!f.reason.trim()) e.reason = 'Alasan scrap wajib diisi';
  else if (f.reason.trim().length > 300) e.reason = 'Maksimal 300 karakter';
  return e;
}

/** Body of POST /scraps and PUT /scraps/:code (full replace; `version` also goes as If-Match). */
export function scrapPayload(f: ScrapForm, version?: number) {
  return {
    itemCode: f.itemCode,
    warehouse: f.warehouse || undefined,
    qty: f.qty.trim(),
    reason: f.reason.trim(),
    date: f.date,
    ...(version !== undefined ? { version } : {}),
  };
}

/** Value preview of a scrap at the item's average cost. */
export function scrapValue(qty: string, unitCost: string): string {
  return (isDecimalString(qty) ? Money.of(unitCost).mul(qty) : Money.zero()).toString();
}

export function scrapPermissions(s: Pick<Scrap, 'approvalStatus' | 'by' | 'createdById'>, actor: Actor): { edit: boolean; actions: ApprovalAction[] } {
  const doc = approvable('SCR', { approvalStatus: s.approvalStatus, createdBy: s.by, createdById: s.createdById });
  return {
    edit: (s.approvalStatus === 'draft' || s.approvalStatus === 'rejected') && isCreator(doc, actor),
    actions: allowedActions(doc, actor),
  };
}

/** Only Data Entry creates opname and scrap documents (the API refuses everyone else). */
export function canCreateInventoryDoc(actor: Actor | null, hasEditAccess: boolean): boolean {
  return !!actor && actor.role === 'data_entry' && hasEditAccess;
}
