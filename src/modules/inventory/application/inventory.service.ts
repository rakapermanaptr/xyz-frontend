import { AppError, IdempotentIntent, type ListQuery } from '../../../shared/application';
import {
  countsPayload,
  movementPayload,
  scrapPayload,
  transferPayload,
  validateCounts,
  validateMovement,
  validateOpnameHeader,
  validateScrap,
  type CountEdits,
  type FieldErrors,
  type MovementForm,
  type MovementResult,
  type Opname,
  type OpnameNewForm,
  type ScrapForm,
  type TransferResult,
} from '../domain/inventory';
import type { MovementRow } from '../domain/inventory';
import type { InventoryRepository, StockQuery } from './ports';

/** Local validation failure, shaped like the API's 400 so the UI handles both the same way. */
function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length === 0) return;
  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

/** Outcome of "create and start counting": the opname exists even when a later step failed. */
export interface OpnameStartOutcome {
  opname: Opname;
  failure: unknown;
}

export type PostedMovement = ({ kind: 'movement' } & MovementResult) | ({ kind: 'transfer' } & TransferResult);

/** Use cases of inventory: stock position, stock card, manual movements, opname and scrap. */
export class InventoryService {
  private readonly repo: InventoryRepository;
  /** One posting intent per form; a retry of the same request reuses its key. */
  private readonly intents = new Map<string, IdempotentIntent>();
  private readonly newIntent: () => IdempotentIntent;

  constructor(repo: InventoryRepository, newIntent: () => IdempotentIntent = () => new IdempotentIntent()) {
    this.repo = repo;
    this.newIntent = newIntent;
  }

  private intent(id: string): IdempotentIntent {
    let i = this.intents.get(id);
    if (!i) this.intents.set(id, (i = this.newIntent()));
    return i;
  }

  // ----- Stock -----
  stock(q: StockQuery = {}) {
    return this.repo.stock(q);
  }
  stockCard(itemCode: string, q: { from?: string; to?: string; warehouse?: string } = {}) {
    return this.repo.stockCard(itemCode, q);
  }
  warehouses() {
    return this.repo.warehouses();
  }

  // ----- Movements -----
  listMovements(q: ListQuery) {
    return this.repo.listMovements(q);
  }
  /** Every movement matching the filter, for the export. */
  async allMovements(q: ListQuery): Promise<MovementRow[]> {
    const rows: MovementRow[] = [];
    for (let page = 1; ; page++) {
      const { data, meta } = await this.repo.listMovements({ ...q, page, pageSize: 200 });
      rows.push(...data);
      if (data.length === 0 || rows.length >= meta.total) return rows;
    }
  }
  async countMovements(q: ListQuery): Promise<number> {
    return (await this.repo.listMovements({ ...q, page: 1, pageSize: 1 })).meta.total;
  }

  /**
   * Manual stock in / out / adjustment, or a transfer between warehouses. Posted once even on a
   * double click: the Idempotency-Key is bound to the body until the post succeeds.
   */
  async postMovement(form: MovementForm, available: string): Promise<PostedMovement> {
    assertValid(validateMovement(form, available));
    if (form.type === 'transfer') {
      const body = transferPayload(form);
      const intent = this.intent('stock-transfer');
      const r = await this.repo.recordTransfer(body, intent.keyFor(body));
      intent.done();
      return { kind: 'transfer', ...r };
    }
    const body = movementPayload(form);
    const intent = this.intent('stock-movement');
    const r = await this.repo.recordMovement(body, intent.keyFor(body));
    intent.done();
    return { kind: 'movement', ...r };
  }

  // ----- Stock opname -----
  listOpnames(q: ListQuery) {
    return this.repo.listOpnames(q);
  }
  async countOpnames(q: ListQuery): Promise<number> {
    return (await this.repo.listOpnames({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  getOpname(code: string) {
    return this.repo.getOpname(code);
  }

  /** Draft only: system stock is not yet snapshotted. */
  async createOpname(form: OpnameNewForm): Promise<Opname> {
    assertValid(validateOpnameHeader(form));
    return this.repo.createOpname({ warehouse: form.warehouse || undefined, date: form.date, note: form.note.trim() || undefined });
  }

  /**
   * Create → start (snapshot system stock) → save the counts typed so far. Three requests: when a
   * later one fails, the outcome still carries the created opname so the UI can open it.
   */
  async createAndStartOpname(form: OpnameNewForm, edits: CountEdits): Promise<OpnameStartOutcome> {
    assertValid(validateOpnameHeader(form));
    assertValid(validateCounts(edits));
    let opname = await this.createOpname(form);
    try {
      opname = await this.repo.startOpname(opname.code);
      // Only items the snapshot contains can be counted.
      const known = new Set(opname.lines.map((l) => l.itemCode));
      const relevant = Object.fromEntries(Object.entries(edits).filter(([code]) => known.has(code)));
      const body = countsPayload(opname.lines, relevant);
      if (body.counts.length > 0) opname = await this.repo.saveCounts(opname.code, body);
      return { opname, failure: null };
    } catch (failure) {
      return { opname, failure };
    }
  }

  startOpname(code: string) {
    return this.repo.startOpname(code);
  }

  /** Saves changed counts; returns the opname unchanged when nothing changed. */
  async saveCounts(opname: Opname, edits: CountEdits): Promise<Opname> {
    assertValid(validateCounts(edits));
    const body = countsPayload(opname.lines, edits);
    return body.counts.length > 0 ? this.repo.saveCounts(opname.code, body) : opname;
  }

  /** Optimistic lock: the version that was loaded goes as If-Match. */
  async updateOpnameHeader(code: string, header: { date: string; note: string }, version: number) {
    assertValid(validateOpnameHeader(header));
    return this.repo.updateOpname(code, { date: header.date, note: header.note.trim(), version }, version);
  }

  // ----- Scrap -----
  listScraps(q: ListQuery) {
    return this.repo.listScraps(q);
  }
  async countScraps(q: ListQuery): Promise<number> {
    return (await this.repo.listScraps({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  getScrap(code: string) {
    return this.repo.getScrap(code);
  }

  /** Stock leaves the warehouse only when SPV approves (HPP + Beban Scrap journal). */
  async createScrap(form: ScrapForm, available: string | null) {
    assertValid(validateScrap(form, available));
    return this.repo.createScrap(scrapPayload(form));
  }

  async updateScrap(code: string, form: ScrapForm, version: number, available: string | null) {
    assertValid(validateScrap(form, available));
    return this.repo.updateScrap(code, scrapPayload(form, version), version);
  }
}
