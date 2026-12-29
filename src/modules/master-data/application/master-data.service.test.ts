import { describe, expect, it } from 'vitest';
import { AppError, type ListQuery, type Page } from '../../../shared/application';
import type { Account, Customer, Item, ItemCategory, Supplier } from '../domain/master';
import { MasterDataService } from './master-data.service';
import type { AccountBody, CustomerBody, ItemBody, MasterRepository, SupplierBody } from './ports';

function page<T>(rows: T[], q: ListQuery = {}): Page<T> {
  const size = q.pageSize ?? 50;
  const p = q.page ?? 1;
  return { data: rows.slice((p - 1) * size, p * size), meta: { page: p, pageSize: size, total: rows.length } };
}

/** In-memory fake with the API's version semantics (stale version → VERSION_CONFLICT). */
class FakeRepo implements MasterRepository {
  customers: Customer[] = [];
  imported: Record<string, unknown>[] = [];
  async checkImport(_kind: string, rows: Record<string, unknown>[]) {
    this.calls.push('check:' + rows.length);
    return { issues: rows.flatMap((r, row) => [
      ...(r.code === 'ADA-1' ? [{ row, field: 'code', message: 'Kode item sudah terdaftar di sistem' }] : []),
      ...(r.creditLimit === '' ? [{ row, field: 'creditLimit', message: 'dari server' }, { row, field: 'type', message: 'tipe' }] : []),
    ]) };
  }
  async saveImport(_kind: string, rows: Record<string, unknown>[]) {
    this.imported = rows;
    return { created: rows.length };
  }
  suppliers: Supplier[] = [];
  items: Item[] = [
    {
      code: 'A3M-BB50-R',
      name: 'BB-50',
      category: 'AUTO FILM',
      uom: 'Roll',
      reorderPoint: '10',
      sellPrice: '9450000.00',
      targetMargin: '25.00',
      avgCost: '6972210.00',
      isActive: true,
      version: 1,
    },
  ];
  accounts: Account[] = [];
  calls: string[] = [];

  async listCustomers(q: ListQuery) {
    return page(this.customers.filter((c) => (!q.type || c.type === q.type) && (!q.active || String(c.isActive) === q.active)), q);
  }
  async getCustomer(code: string) {
    const c = this.customers.find((x) => x.code === code);
    if (!c) throw new AppError(404, 'NOT_FOUND', 'Customer tidak ditemukan');
    return c;
  }
  async createCustomer(body: CustomerBody) {
    const c: Customer = {
      ...body,
      code: 'C-' + String(this.customers.length + 1).padStart(5, '0'),
      termDays: 30,
      unlimitedCredit: body.creditLimit === null,
      version: 1,
    };
    this.customers.push(c);
    return c;
  }
  async updateCustomer(code: string, body: CustomerBody) {
    const c = await this.getCustomer(code);
    if (body.version !== c.version) throw new AppError(409, 'VERSION_CONFLICT', 'Versi berubah');
    const { version: _v, ...rest } = body;
    Object.assign(c, rest, { version: c.version + 1 });
    return c;
  }
  async setCustomerActive(code: string, active: boolean) {
    const c = await this.getCustomer(code);
    Object.assign(c, { isActive: active, version: c.version + 1 });
    return c;
  }
  async listSuppliers(q: ListQuery) {
    return page(this.suppliers, q);
  }
  async getSupplier(code: string) {
    return this.suppliers.find((s) => s.code === code)!;
  }
  async createSupplier(body: SupplierBody) {
    const s: Supplier = { ...body, code: 'S-0000' + (this.suppliers.length + 1), termDays: 0, version: 1 };
    this.suppliers.push(s);
    return s;
  }
  async updateSupplier(code: string, body: SupplierBody) {
    const s = await this.getSupplier(code);
    if (body.version !== s.version) throw new AppError(409, 'VERSION_CONFLICT', 'Versi berubah');
    const { version: _v, ...rest } = body;
    Object.assign(s, rest, { version: s.version + 1 });
    return s;
  }
  async setSupplierActive(code: string, active: boolean) {
    const s = await this.getSupplier(code);
    s.isActive = active;
    return s;
  }
  async listItems(q: ListQuery) {
    return page(this.items, q);
  }
  async getItem(code: string) {
    return this.items.find((i) => i.code === code)!;
  }
  async createItem(body: ItemBody) {
    if (this.items.some((i) => i.code === body.code)) throw new AppError(409, 'DUPLICATE', `Kode item ${body.code} sudah dipakai`);
    const it: Item = { ...body, avgCost: '0.00', isActive: true, version: 1 };
    this.items.push(it);
    return it;
  }
  async updateItem(code: string, body: ItemBody) {
    const it = await this.getItem(code);
    if (body.version !== it.version) throw new AppError(409, 'VERSION_CONFLICT', 'Versi berubah');
    const { version: _v, ...rest } = body;
    Object.assign(it, rest, { version: it.version + 1 });
    return it;
  }
  categories: ItemCategory[] = [
    { id: 'c1', name: 'AUTO FILM', isActive: true, version: 1, itemCount: 1 },
    { id: 'c2', name: 'LAMA', isActive: false, version: 1, itemCount: 0 },
  ];
  async listItemCategories() {
    return this.categories;
  }
  async createItemCategory({ name }: { name: string }) {
    const c = { id: 'c' + (this.categories.length + 1), name, isActive: true, version: 1, itemCount: 0 };
    this.categories.push(c);
    return c;
  }
  async updateItemCategory(id: string, body: { name: string; isActive: boolean; version: number }) {
    const c = this.categories.find((x) => x.id === id)!;
    if (body.version !== c.version) throw new AppError(409, 'VERSION_CONFLICT', 'Versi berubah');
    return Object.assign(c, body, { version: c.version + 1 });
  }
  async deleteItemCategory(id: string) {
    this.categories = this.categories.filter((c) => c.id !== id);
  }
  async listAccounts() {
    return this.accounts;
  }
  async createAccount(body: AccountBody) {
    const a: Account = { ...body, isSystem: false, isActive: true, version: 1 };
    this.accounts.push(a);
    return a;
  }
  async receivables() {
    this.calls.push('ar');
    return { rows: [{ partyCode: 'C-00001', total: '10.00' }], total: '10.00' };
  }
  async payables() {
    this.calls.push('ap');
    return { rows: [], total: '0.00' };
  }
  async invoicesOf(code: string) {
    this.calls.push('inv:' + code);
    return page([]);
  }
  async billsOf(code: string) {
    this.calls.push('bills:' + code);
    return page([]);
  }
  async countBills() {
    return 7;
  }
  async invoiceLines(code: string) {
    this.calls.push('lines:' + code);
    return [];
  }
}

const customerForm = {
  name: 'PT Baru',
  type: 'Dealer',
  pic: '',
  phone: '',
  email: '',
  city: 'Jakarta',
  address: '',
  npwp: '',
  term: 'Net 30',
  limit: '1000',
  unlimited: false,
  ppn: 'PPN 11%',
  active: 'true',
};
const itemForm = { code: 'A3M-BB50-R', name: 'Film Baru', cat: 'AUTO FILM', uom: 'Roll', reorder: '5', price: '1000000', margin: '25' };

describe('MasterDataService', () => {
  it('reviews an import with file and server problems in file order, then saves the API bodies', async () => {
    const repo = new FakeRepo();
    const svc = new MasterDataService(repo);
    const head = ['Kode', 'Nama', 'Kategori', 'Satuan', 'Harga Jual'];
    const bad = await svc.reviewImport('items', [head, ['ADA-1', 'Film', 'AUTO FILM', 'Roll', 100]]);
    expect(bad.issues).toEqual([{ excelRow: 2, column: 'Kode', message: 'Kode item sudah terdaftar di sistem' }]);
    const customers = await svc.reviewImport('customers', [['Nama', 'Tipe', 'Termin', 'Plafon Kredit'], ['PT A', 'Dealer', 'COD', null]]);
    // One message per cell: the file's own wins over the server's.
    expect(customers.issues.map((i) => [i.column, i.message])).toEqual([['Plafon Kredit', 'Isi dengan angka, atau tulis "Tanpa batas"'], ['Tipe', 'tipe']]);
    expect((await svc.reviewImport('items', [head])).fileProblem).toContain('belum berisi data');
    expect(repo.calls).toEqual(['check:1', 'check:1']);
    const good = await svc.reviewImport('items', [head, ['BARU-1', 'Film', 'auto film', 'Roll', 100]]);
    expect(await svc.saveImport('items', good.rows)).toEqual({ created: 1 });
    expect(repo.imported).toEqual([{ code: 'BARU-1', name: 'Film', category: 'AUTO FILM', uom: 'Roll', reorderPoint: '0', sellPrice: '100' }]);
  });


  it('manages item categories and offers only active ones in the import guide', async () => {
    const repo = new FakeRepo();
    const svc = new MasterDataService(repo);
    expect(await svc.createItemCategory(' supporting  ups ')).toMatchObject({ name: 'SUPPORTING UPS' });
    await expect(svc.createItemCategory(' ')).rejects.toMatchObject({ details: [{ field: 'name' }] });
    expect((await svc.importGuide('items'))[3][2]).toBe('Kategori item. Pilihan: AUTO FILM, SUPPORTING UPS');
    const [auto] = await svc.listItemCategories();
    const old = { ...auto };
    expect(await svc.updateItemCategory(auto, { isActive: false })).toMatchObject({ name: 'AUTO FILM', isActive: false, version: 2 });
    await expect(svc.updateItemCategory(old, { name: 'Film' })).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    await expect(svc.updateItemCategory(old, { name: '' })).rejects.toMatchObject({ status: 400 });
    await svc.deleteItemCategory('c2');
    expect((await svc.listItemCategories()).map((c) => c.id)).toEqual(['c1', 'c3']);
  });

  it('creates a customer after local validation', async () => {
    const repo = new FakeRepo();
    const svc = new MasterDataService(repo);
    const c = await svc.createCustomer(customerForm);
    expect(c).toMatchObject({ code: 'C-00001', creditLimit: '1000.00', isActive: true });
    await expect(svc.getCustomer('C-00001')).resolves.toBe(c);
  });

  it('rejects invalid forms without calling the API, shaped like a 400', async () => {
    const repo = new FakeRepo();
    const svc = new MasterDataService(repo);
    const err = await svc.createCustomer({ ...customerForm, name: '' }).catch((e) => e);
    expect(err).toMatchObject({ status: 400, code: 'VALIDATION_ERROR', details: [{ field: 'name' }] });
    expect(repo.customers).toHaveLength(0);
    await expect(svc.createSupplier({ ...customerForm, cat: 'X', country: 'ID' })).rejects.toMatchObject({ status: 400 });
    await expect(svc.createItem({ ...itemForm, code: 'bad code' })).rejects.toMatchObject({ details: [{ field: 'code' }] });
    await expect(svc.updateItem('A3M-BB50-R', { ...itemForm, price: '0' }, 1)).rejects.toMatchObject({ status: 400 });
    await expect(svc.createAccount({ code: '1', name: '', type: 'X', normal: 'D' })).rejects.toMatchObject({ status: 400 });
  });

  it('counts customers per filter through meta.total', async () => {
    const repo = new FakeRepo();
    const svc = new MasterDataService(repo);
    await svc.createCustomer(customerForm);
    await svc.createCustomer({ ...customerForm, type: 'Retail' });
    expect(await svc.countCustomers({})).toBe(2);
    expect(await svc.countCustomers({ type: 'Retail' })).toBe(1);
    expect((await svc.listCustomers({ pageSize: 1 })).data).toHaveLength(1);
  });

  it('updates a customer with the loaded version and detects concurrent edits', async () => {
    const svc = new MasterDataService(new FakeRepo());
    await svc.createCustomer(customerForm);
    const updated = await svc.updateCustomer('C-00001', { ...customerForm, name: 'PT Ganti', unlimited: true }, 1);
    expect(updated).toMatchObject({ name: 'PT Ganti', creditLimit: null, version: 2 });
    await expect(svc.updateCustomer('C-00001', customerForm, 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    await expect(svc.updateCustomer('C-00001', { ...customerForm, name: '' }, 2)).rejects.toMatchObject({ details: [{ field: 'name' }] });
    expect((await svc.getCustomer('C-00001')).name).toBe('PT Ganti');
  });

  it('toggles activation', async () => {
    const svc = new MasterDataService(new FakeRepo());
    await svc.createCustomer(customerForm);
    expect((await svc.setCustomerActive('C-00001', false)).isActive).toBe(false);
    await svc.createSupplier({ ...customerForm, cat: 'Principal', country: 'ID' });
    expect((await svc.setSupplierActive('S-00001', false)).isActive).toBe(false);
    expect((await svc.listSuppliers({})).meta.total).toBe(1);
    expect(await svc.getSupplier('S-00001')).toMatchObject({ category: 'Principal' });
  });

  it('updates a supplier with the loaded version and detects concurrent edits', async () => {
    const svc = new MasterDataService(new FakeRepo());
    const form = { ...customerForm, cat: 'Principal', country: 'ID' };
    await svc.createSupplier(form);
    expect(await svc.updateSupplier('S-00001', { ...form, country: 'CN', city: 'Shenzhen' }, 1)).toMatchObject({ country: 'CN', city: 'Shenzhen', version: 2 });
    await expect(svc.updateSupplier('S-00001', form, 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    await expect(svc.updateSupplier('S-00001', { ...form, country: 'XX' }, 2)).rejects.toMatchObject({ details: [{ field: 'country' }] });
  });

  it('creates items with a client code and surfaces DUPLICATE', async () => {
    const svc = new MasterDataService(new FakeRepo());
    await expect(svc.createItem({ ...itemForm, code: 'a3m-new-001' })).resolves.toMatchObject({ sellPrice: '1000000.00' });
    await expect(svc.createItem({ ...itemForm, code: 'a3m-new-001' })).rejects.toMatchObject({ code: 'DUPLICATE' });
    expect((await svc.listItems({})).meta.total).toBe(2);
  });

  it('updates an item with the loaded version and detects concurrent edits', async () => {
    const svc = new MasterDataService(new FakeRepo());
    const updated = await svc.updateItem('A3M-BB50-R', { ...itemForm, name: 'Ganti' }, 1);
    expect(updated).toMatchObject({ name: 'Ganti', version: 2 });
    // A second tab still holding version 1:
    await expect(svc.updateItem('A3M-BB50-R', itemForm, 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    expect((await svc.getItem('A3M-BB50-R')).name).toBe('Ganti');
  });

  it('creates accounts and passes read-only queries through', async () => {
    const repo = new FakeRepo();
    const svc = new MasterDataService(repo);
    await svc.createAccount({ code: '4000010', name: 'Penjualan', type: 'Pendapatan', normal: 'K' });
    expect(await svc.listAccounts()).toHaveLength(1);
    await svc.receivables();
    await svc.payables();
    await svc.invoicesOf('C-1');
    await svc.billsOf('S-1');
    await svc.invoiceLines('INV-1');
    expect(await svc.countBills()).toBe(7);
    expect(repo.calls).toEqual(['ar', 'ap', 'inv:C-1', 'bills:S-1', 'lines:INV-1']);
  });
});
