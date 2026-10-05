import type { ListQuery, Page } from '../../../shared/application';
import type {
  countsPayload,
  movementPayload,
  MovementResult,
  MovementRow,
  Opname,
  OpnameRow,
  Scrap,
  scrapPayload,
  StockCard,
  StockRow,
  transferPayload,
  TransferResult,
  Warehouse,
} from '../domain/inventory';

export type MovementBody = ReturnType<typeof movementPayload>;
export type TransferBody = ReturnType<typeof transferPayload>;
export type CountsBody = ReturnType<typeof countsPayload>;
export type ScrapBody = ReturnType<typeof scrapPayload>;
export interface OpnameCreateBody {
  warehouse?: string;
  date?: string;
  note?: string;
}
export interface OpnameHeaderBody {
  date?: string;
  note?: string;
  version?: number;
}

export interface StockQuery {
  warehouse?: string;
  category?: string;
  status?: string;
  q?: string;
}

export interface InventoryRepository {
  stock(q: StockQuery): Promise<StockRow[]>;
  stockCard(itemCode: string, q: { from?: string; to?: string; warehouse?: string }): Promise<StockCard>;
  warehouses(): Promise<Warehouse[]>;

  listMovements(q: ListQuery): Promise<Page<MovementRow>>;
  recordMovement(body: MovementBody, idempotencyKey: string): Promise<MovementResult>;
  recordTransfer(body: TransferBody, idempotencyKey: string): Promise<TransferResult>;

  listOpnames(q: ListQuery): Promise<Page<OpnameRow>>;
  getOpname(code: string): Promise<Opname>;
  createOpname(body: OpnameCreateBody): Promise<Opname>;
  /** `version` goes as If-Match. */
  updateOpname(code: string, body: OpnameHeaderBody, version: number): Promise<Opname>;
  startOpname(code: string): Promise<Opname>;
  saveCounts(code: string, body: CountsBody): Promise<Opname>;

  listScraps(q: ListQuery): Promise<Page<Scrap>>;
  getScrap(code: string): Promise<Scrap>;
  createScrap(body: ScrapBody): Promise<Scrap>;
  /** `version` goes as If-Match. */
  updateScrap(code: string, body: ScrapBody, version: number): Promise<Scrap>;
}
