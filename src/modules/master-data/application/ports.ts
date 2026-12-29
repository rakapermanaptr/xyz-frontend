import type { ListQuery, Page } from '../../../shared/application';
import type { ImportKind } from '../domain/import';
import type {
  Account,
  Customer,
  Supplier,
  Item,
  ItemCategory,
  customerPayload,
  supplierPayload,
  itemPayload,
  accountPayload,
} from '../domain/master';

export type CustomerBody = ReturnType<typeof customerPayload>;
export type SupplierBody = ReturnType<typeof supplierPayload>;
export type ItemBody = ReturnType<typeof itemPayload>;
export type AccountBody = ReturnType<typeof accountPayload>;

/** Receivable/payable summary of one party (from the aging reports). */
export interface PartyBalance {
  partyCode: string;
  total: string;
}

export interface OpenDocument {
  code: string;
  date: string;
  /** Linked GRN codes (payables only). */
  refs: string[];
  status: string;
  displayStatus: string;
  statusLabel: string;
  subtotal: string;
  vat: string;
  total: string;
  remaining: string;
}

export interface DocumentLine {
  itemCode: string;
  itemName: string;
  uom: string;
  qty: string;
  price: string;
  amount: string;
}

/** `row` is the 0-based position in the submitted rows. */
export interface ImportFinding {
  row: number;
  field: string;
  message: string;
}

export interface MasterRepository {
  /** Checks every row without saving. */
  checkImport(kind: ImportKind, rows: Record<string, unknown>[]): Promise<{ issues: ImportFinding[] }>;
  /** Saves all rows or none. */
  saveImport(kind: ImportKind, rows: Record<string, unknown>[]): Promise<{ created: number }>;


  listCustomers(q: ListQuery): Promise<Page<Customer>>;
  getCustomer(code: string): Promise<Customer>;
  createCustomer(body: CustomerBody): Promise<Customer>;
  updateCustomer(code: string, body: CustomerBody): Promise<Customer>;
  setCustomerActive(code: string, active: boolean): Promise<Customer>;

  listSuppliers(q: ListQuery): Promise<Page<Supplier>>;
  getSupplier(code: string): Promise<Supplier>;
  createSupplier(body: SupplierBody): Promise<Supplier>;
  updateSupplier(code: string, body: SupplierBody): Promise<Supplier>;
  setSupplierActive(code: string, active: boolean): Promise<Supplier>;

  listItems(q: ListQuery): Promise<Page<Item>>;
  getItem(code: string): Promise<Item>;
  createItem(body: ItemBody): Promise<Item>;
  updateItem(code: string, body: ItemBody): Promise<Item>;

  listItemCategories(): Promise<ItemCategory[]>;
  createItemCategory(body: { name: string }): Promise<ItemCategory>;
  updateItemCategory(id: string, body: { name: string; isActive: boolean; version: number }): Promise<ItemCategory>;
  deleteItemCategory(id: string): Promise<void>;

  listAccounts(q: ListQuery): Promise<Account[]>;
  createAccount(body: AccountBody): Promise<Account>;

  /** AR per customer / AP per supplier (aging totals). */
  receivables(): Promise<{ rows: PartyBalance[]; total: string }>;
  payables(): Promise<{ rows: PartyBalance[]; total: string }>;
  invoicesOf(customerCode: string): Promise<Page<OpenDocument>>;
  billsOf(supplierCode: string): Promise<Page<OpenDocument>>;
  /** Number of AP bills across all suppliers. */
  countBills(): Promise<number>;
  /** Lines of one invoice (expanded row on the customer page). */
  invoiceLines(invoiceCode: string): Promise<DocumentLine[]>;
}
