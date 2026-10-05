import type { HttpPort, ListQuery, Page } from '../../../shared/application';
import type {
  CountsBody,
  InventoryRepository,
  MovementBody,
  OpnameCreateBody,
  OpnameHeaderBody,
  ScrapBody,
  StockQuery,
  TransferBody,
} from '../application/ports';
import type { MovementResult, MovementRow, Opname, OpnameRow, Scrap, StockCard, StockRow, TransferResult, Warehouse } from '../domain/inventory';

const enc = encodeURIComponent;

/** Inventory over REST. Response JSON already matches the domain types field for field. */
export class HttpInventoryRepository implements InventoryRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  async stock(q: StockQuery) {
    return (await this.http.get<{ data: StockRow[] }>('/stock', { query: q })).data;
  }
  stockCard(itemCode: string, q: { from?: string; to?: string; warehouse?: string }) {
    return this.http.get<StockCard>(`/items/${enc(itemCode)}/stock-card`, { query: q });
  }
  async warehouses() {
    return (await this.http.get<{ data: Warehouse[] }>('/warehouses')).data;
  }

  listMovements(q: ListQuery) {
    return this.http.get<Page<MovementRow>>('/stock-movements', { query: q });
  }
  recordMovement(body: MovementBody, idempotencyKey: string) {
    return this.http.post<MovementResult>('/stock-movements', { body, idempotencyKey });
  }
  recordTransfer(body: TransferBody, idempotencyKey: string) {
    return this.http.post<TransferResult>('/stock-transfers', { body, idempotencyKey });
  }

  listOpnames(q: ListQuery) {
    return this.http.get<Page<OpnameRow>>('/stock-opnames', { query: q });
  }
  getOpname(code: string) {
    return this.http.get<Opname>(`/stock-opnames/${enc(code)}`);
  }
  createOpname(body: OpnameCreateBody) {
    return this.http.post<Opname>('/stock-opnames', { body });
  }
  updateOpname(code: string, body: OpnameHeaderBody, version: number) {
    return this.http.put<Opname>(`/stock-opnames/${enc(code)}`, { body, ifMatch: version });
  }
  startOpname(code: string) {
    return this.http.post<Opname>(`/stock-opnames/${enc(code)}/start`);
  }
  saveCounts(code: string, body: CountsBody) {
    return this.http.put<Opname>(`/stock-opnames/${enc(code)}/counts`, { body });
  }

  listScraps(q: ListQuery) {
    return this.http.get<Page<Scrap>>('/scraps', { query: q });
  }
  getScrap(code: string) {
    return this.http.get<Scrap>(`/scraps/${enc(code)}`);
  }
  createScrap(body: ScrapBody) {
    return this.http.post<Scrap>('/scraps', { body });
  }
  updateScrap(code: string, body: ScrapBody, version: number) {
    return this.http.put<Scrap>(`/scraps/${enc(code)}`, { body, ifMatch: version });
  }
}
