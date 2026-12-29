import { AppError, type ListQuery } from '../../../shared/application';
import {
  accountPayload,
  customerPayload,
  itemPayload,
  normalizeCategoryName,
  supplierPayload,
  validateAccount,
  validateCategoryName,
  validateCustomer,
  validateItem,
  validateSupplier,
  type AccountForm,
  type CustomerForm,
  type FieldErrors,
  type ItemCategory,
  type ItemForm,
  type SupplierForm,
} from '../domain/master';
import { importGuide, readImportSheet, toFileIssues, type ImportIssue, type ImportKind, type ImportRow, type ImportSheet, type RawCell } from '../domain/import';
import type { MasterRepository } from './ports';

export type ImportReview = ImportSheet;

/** Local validation failure, shaped exactly like the API's 400 so the UI handles both the same way. */
function invalid(errors: FieldErrors): AppError {
  return new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length > 0) throw invalid(errors);
}

/** Use cases of the master-data module (customers, suppliers, items, chart of accounts). */
export class MasterDataService {
  private readonly repo: MasterRepository;

  constructor(repo: MasterRepository) {
    this.repo = repo;
  }

  // ----- queries -----
  listCustomers(q: ListQuery) {
    return this.repo.listCustomers(q);
  }
  getCustomer(code: string) {
    return this.repo.getCustomer(code);
  }
  listSuppliers(q: ListQuery) {
    return this.repo.listSuppliers(q);
  }
  getSupplier(code: string) {
    return this.repo.getSupplier(code);
  }
  listItems(q: ListQuery) {
    return this.repo.listItems(q);
  }
  getItem(code: string) {
    return this.repo.getItem(code);
  }
  listItemCategories() {
    return this.repo.listItemCategories();
  }
  listAccounts(q: ListQuery = {}) {
    return this.repo.listAccounts(q);
  }
  receivables() {
    return this.repo.receivables();
  }
  payables() {
    return this.repo.payables();
  }
  invoicesOf(customerCode: string) {
    return this.repo.invoicesOf(customerCode);
  }
  billsOf(supplierCode: string) {
    return this.repo.billsOf(supplierCode);
  }
  countBills() {
    return this.repo.countBills();
  }
  invoiceLines(invoiceCode: string) {
    return this.repo.invoiceLines(invoiceCode);
  }

  /** Number of records matching a filter, without loading them (pill counters). */
  async countCustomers(q: ListQuery): Promise<number> {
    return (await this.repo.listCustomers({ ...q, page: 1, pageSize: 1 })).meta.total;
  }

  // ----- bulk import -----
  private async importCategories(kind: ImportKind): Promise<string[]> {
    return kind === 'items' ? (await this.repo.listItemCategories()).filter((c) => c.isActive).map((c) => c.name) : [];
  }
  /** Rows of the template's "Petunjuk" sheet, with the choices valid right now. */
  async importGuide(kind: ImportKind) {
    return importGuide(kind, await this.importCategories(kind));
  }
  /** Every problem at once: what the sheet itself shows plus what the server finds. Saves nothing. */
  async reviewImport(kind: ImportKind, sheet: RawCell[][]): Promise<ImportReview> {
    const read = readImportSheet(kind, sheet, await this.importCategories(kind));
    if (read.fileProblem) return read;
    const { issues } = await this.repo.checkImport(kind, read.rows.map((r) => r.body));
    const cell = (i: ImportIssue) => `${i.excelRow}|${i.column}`;
    const known = new Set(read.issues.map(cell));
    const more = toFileIssues(kind, read.rows, issues).filter((i) => !known.has(cell(i)));
    return { ...read, issues: [...read.issues, ...more].sort((a, b) => a.excelRow - b.excelRow) };
  }
  saveImport(kind: ImportKind, rows: ImportRow[]) {
    return this.repo.saveImport(kind, rows.map((r) => r.body));
  }

  // ----- commands -----
  async createCustomer(form: CustomerForm) {
    assertValid(validateCustomer(form));
    return this.repo.createCustomer(customerPayload(form));
  }

  /** Always sends the loaded version, for the same reason as `updateItem`. */
  async updateCustomer(code: string, form: CustomerForm, version: number) {
    assertValid(validateCustomer(form));
    return this.repo.updateCustomer(code, customerPayload(form, version));
  }

  /** Activation only; the version guard is not needed because only `isActive` changes. */
  setCustomerActive(code: string, active: boolean) {
    return this.repo.setCustomerActive(code, active);
  }

  async createSupplier(form: SupplierForm) {
    assertValid(validateSupplier(form));
    return this.repo.createSupplier(supplierPayload(form));
  }

  /** Always sends the loaded version, for the same reason as `updateItem`. */
  async updateSupplier(code: string, form: SupplierForm, version: number) {
    assertValid(validateSupplier(form));
    return this.repo.updateSupplier(code, supplierPayload(form, version));
  }

  setSupplierActive(code: string, active: boolean) {
    return this.repo.setSupplierActive(code, active);
  }

  async createItem(form: ItemForm) {
    assertValid(validateItem(form));
    return this.repo.createItem(itemPayload(form));
  }

  /**
   * PUT replaces the record and master data has no If-Match: always send the version that was
   * loaded, otherwise a concurrent edit would be silently overwritten.
   */
  async updateItem(code: string, form: ItemForm, version: number) {
    assertValid(validateItem(form));
    return this.repo.updateItem(code, itemPayload(form, version));
  }

  async createItemCategory(name: string) {
    assertValid(validateCategoryName(name));
    return this.repo.createItemCategory({ name: normalizeCategoryName(name) });
  }

  /** Renaming reaches every item of the category; switching off only hides it from new items. */
  async updateItemCategory(c: ItemCategory, change: { name?: string; isActive?: boolean }) {
    const name = change.name ?? c.name;
    assertValid(validateCategoryName(name));
    return this.repo.updateItemCategory(c.id, { name: normalizeCategoryName(name), isActive: change.isActive ?? c.isActive, version: c.version });
  }

  deleteItemCategory(id: string) {
    return this.repo.deleteItemCategory(id);
  }

  async createAccount(form: AccountForm) {
    assertValid(validateAccount(form));
    return this.repo.createAccount(accountPayload(form));
  }
}
