import type { HttpPort, ListQuery, Page } from '../../../shared/application';
import type {
  AccountBody,
  CustomerBody,
  DocumentLine,
  ImportFinding,
  ItemBody,
  MasterRepository,
  OpenDocument,
  PartyBalance,
  SupplierBody,
} from '../application/ports';
import type { ImportKind } from '../domain/import';
import type { Account, Customer, Item, ItemCategory, Supplier } from '../domain/master';

interface AgingResponse {
  rows: { partyCode: string; total: string }[];
  totals: { total: string };
}

interface DocRow {
  code: string;
  date: string;
  grnCodes?: string[];
  status: string;
  displayStatus?: string;
  statusLabel?: string;
  subtotal: string;
  vat: string;
  total: string;
  remaining: string;
}

const enc = encodeURIComponent;

function toOpenDocument(r: DocRow): OpenDocument {
  return {
    code: r.code,
    date: r.date,
    refs: r.grnCodes ?? [],
    status: r.status,
    displayStatus: r.displayStatus ?? r.status,
    statusLabel: r.statusLabel ?? r.status,
    subtotal: r.subtotal,
    vat: r.vat,
    total: r.total,
    remaining: r.remaining,
  };
}

function toBalances(r: AgingResponse): { rows: PartyBalance[]; total: string } {
  return { rows: r.rows.map((x) => ({ partyCode: x.partyCode, total: x.total })), total: r.totals.total };
}

/** Master data over REST. Response JSON already matches the domain types field for field. */
export class HttpMasterRepository implements MasterRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  checkImport(kind: ImportKind, rows: Record<string, unknown>[]) {
    return this.http.post<{ issues: ImportFinding[] }>(`/imports/${kind}/check`, { body: { rows } });
  }
  saveImport(kind: ImportKind, rows: Record<string, unknown>[]) {
    return this.http.post<{ created: number }>(`/imports/${kind}`, { body: { rows } });
  }

  listCustomers(q: ListQuery) {
    return this.http.get<Page<Customer>>('/customers', { query: q });
  }
  getCustomer(code: string) {
    return this.http.get<Customer>(`/customers/${enc(code)}`);
  }
  createCustomer(body: CustomerBody) {
    return this.http.post<Customer>('/customers', { body });
  }
  updateCustomer(code: string, body: CustomerBody) {
    return this.http.put<Customer>(`/customers/${enc(code)}`, { body });
  }
  setCustomerActive(code: string, active: boolean) {
    return this.http.post<Customer>(`/customers/${enc(code)}/${active ? 'activate' : 'deactivate'}`);
  }

  listSuppliers(q: ListQuery) {
    return this.http.get<Page<Supplier>>('/suppliers', { query: q });
  }
  getSupplier(code: string) {
    return this.http.get<Supplier>(`/suppliers/${enc(code)}`);
  }
  createSupplier(body: SupplierBody) {
    return this.http.post<Supplier>('/suppliers', { body });
  }
  updateSupplier(code: string, body: SupplierBody) {
    return this.http.put<Supplier>(`/suppliers/${enc(code)}`, { body });
  }
  setSupplierActive(code: string, active: boolean) {
    return this.http.post<Supplier>(`/suppliers/${enc(code)}/${active ? 'activate' : 'deactivate'}`);
  }

  listItems(q: ListQuery) {
    return this.http.get<Page<Item>>('/items', { query: q });
  }
  getItem(code: string) {
    return this.http.get<Item>(`/items/${enc(code)}`);
  }
  createItem(body: ItemBody) {
    return this.http.post<Item>('/items', { body });
  }
  updateItem(code: string, body: ItemBody) {
    return this.http.put<Item>(`/items/${enc(code)}`, { body });
  }

  async listItemCategories() {
    return (await this.http.get<{ data: ItemCategory[] }>('/item-categories')).data;
  }
  createItemCategory(body: { name: string }) {
    return this.http.post<ItemCategory>('/item-categories', { body });
  }
  updateItemCategory(id: string, body: { name: string; isActive: boolean; version: number }) {
    return this.http.put<ItemCategory>(`/item-categories/${enc(id)}`, { body });
  }
  deleteItemCategory(id: string) {
    return this.http.delete<void>(`/item-categories/${enc(id)}`);
  }

  async listAccounts(q: ListQuery) {
    return (await this.http.get<{ data: Account[] }>('/accounts', { query: q })).data;
  }
  createAccount(body: AccountBody) {
    return this.http.post<Account>('/accounts', { body });
  }

  async receivables() {
    return toBalances(await this.http.get<AgingResponse>('/reports/ar-aging'));
  }
  async payables() {
    return toBalances(await this.http.get<AgingResponse>('/reports/ap-aging'));
  }
  async invoicesOf(customerCode: string) {
    const page = await this.http.get<Page<DocRow>>('/invoices', { query: { customer: customerCode, pageSize: 200 } });
    return { ...page, data: page.data.map(toOpenDocument) };
  }
  async billsOf(supplierCode: string) {
    const page = await this.http.get<Page<DocRow>>('/payables', { query: { supplier: supplierCode, pageSize: 200 } });
    return { ...page, data: page.data.map(toOpenDocument) };
  }
  async countBills() {
    return (await this.http.get<Page<unknown>>('/payables', { query: { pageSize: 1 } })).meta.total;
  }
  async invoiceLines(invoiceCode: string) {
    return (await this.http.get<{ lines: DocumentLine[] }>(`/invoices/${enc(invoiceCode)}`)).lines;
  }
}
