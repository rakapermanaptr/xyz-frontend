import { describe, expect, it } from 'vitest';
import type { HttpPort, RequestOptions } from '../../../shared/application';
import { HttpMasterRepository } from './http-master.repository';

/** Records every call and answers from a path → response table. */
function fakeHttp(responses: Record<string, unknown> = {}) {
  const calls: { method: string; path: string; opts?: RequestOptions }[] = [];
  const handle =
    (method: string) =>
    async <T,>(path: string, opts?: RequestOptions): Promise<T> => {
      calls.push({ method, path, opts });
      return (responses[`${method} ${path}`] ?? {}) as T;
    };
  const http: HttpPort = { get: handle('GET'), post: handle('POST'), put: handle('PUT'), delete: handle('DELETE') };
  return { http, calls };
}

describe('HttpMasterRepository', () => {
  it('maps the bulk import endpoints', async () => {
    const { http, calls } = fakeHttp();
    const repo = new HttpMasterRepository(http);
    await repo.checkImport('items', [{ code: 'A' }]);
    await repo.saveImport('customers', [{ name: 'B' }]);
    expect(calls).toEqual([
      { method: 'POST', path: '/imports/items/check', opts: { body: { rows: [{ code: 'A' }] } } },
      { method: 'POST', path: '/imports/customers', opts: { body: { rows: [{ name: 'B' }] } } },
    ]);
  });

  it('maps CRUD calls to the REST endpoints with encoded codes', async () => {
    const { http, calls } = fakeHttp();
    const repo = new HttpMasterRepository(http);
    await repo.listCustomers({ q: 'a', page: 2 });
    await repo.getCustomer('C 1');
    await repo.createCustomer({ name: 'x' } as never);
    await repo.setCustomerActive('C-1', true);
    await repo.setCustomerActive('C-1', false);
    await repo.listSuppliers({});
    await repo.getSupplier('S-1');
    await repo.createSupplier({ name: 's' } as never);
    await repo.setSupplierActive('S-1', true);
    await repo.setSupplierActive('S-1', false);
    await repo.listItems({ category: 'AUTO FILM' });
    await repo.getItem('A3M-BB50-R');
    await repo.createItem({ code: 'A3M-NEW-001' } as never);
    await repo.updateItem('A3M-BB50-R', { version: 2 } as never);
    await repo.createAccount({ code: '4000010' } as never);
    await repo.updateCustomer('C 1', { version: 3 } as never);
    await repo.updateSupplier('S-1', { version: 4 } as never);
    expect(calls.map((c) => `${c.method} ${c.path}`)).toEqual([
      'GET /customers',
      'GET /customers/C%201',
      'POST /customers',
      'POST /customers/C-1/activate',
      'POST /customers/C-1/deactivate',
      'GET /suppliers',
      'GET /suppliers/S-1',
      'POST /suppliers',
      'POST /suppliers/S-1/activate',
      'POST /suppliers/S-1/deactivate',
      'GET /items',
      'GET /items/A3M-BB50-R',
      'POST /items',
      'PUT /items/A3M-BB50-R',
      'POST /accounts',
      'PUT /customers/C%201',
      'PUT /suppliers/S-1',
    ]);
    expect(calls[0].opts).toEqual({ query: { q: 'a', page: 2 } });
    expect(calls[13].opts).toEqual({ body: { version: 2 } });
    expect(calls[15].opts).toEqual({ body: { version: 3 } });
    expect(calls[16].opts).toEqual({ body: { version: 4 } });
  });

  it('maps the item category endpoints', async () => {
    const { http, calls } = fakeHttp({ 'GET /item-categories': { data: [{ id: 'c1' }] } });
    const repo = new HttpMasterRepository(http);
    expect(await repo.listItemCategories()).toEqual([{ id: 'c1' }]);
    await repo.createItemCategory({ name: 'UPS' });
    await repo.updateItemCategory('c1', { name: 'UPS', isActive: false, version: 1 });
    await repo.deleteItemCategory('c1');
    expect(calls.map((c) => `${c.method} ${c.path}`)).toEqual(['GET /item-categories', 'POST /item-categories', 'PUT /item-categories/c1', 'DELETE /item-categories/c1']);
  });

  it('unwraps accounts and aging reports', async () => {
    const { http } = fakeHttp({
      'GET /accounts': { data: [{ code: '1' }] },
      'GET /reports/ar-aging': { rows: [{ partyCode: 'C-1', party: 'A', total: '5.00', buckets: {} }], totals: { total: '5.00' } },
      'GET /reports/ap-aging': { rows: [], totals: { total: '0.00' } },
      'GET /payables': { data: [], meta: { page: 1, pageSize: 1, total: 4 } },
      'GET /invoices/INV-1': { lines: [{ itemCode: 'A' }] },
    });
    const repo = new HttpMasterRepository(http);
    expect(await repo.listAccounts({})).toEqual([{ code: '1' }]);
    expect(await repo.receivables()).toEqual({ rows: [{ partyCode: 'C-1', total: '5.00' }], total: '5.00' });
    expect(await repo.payables()).toEqual({ rows: [], total: '0.00' });
    expect(await repo.countBills()).toBe(4);
    expect(await repo.invoiceLines('INV-1')).toEqual([{ itemCode: 'A' }]);
  });

  it('maps invoice and payable rows to open documents', async () => {
    const row = { code: 'X', date: '2026-06-15', status: 'partial', subtotal: '1', vat: '0', total: '1', remaining: '1' };
    const { http, calls } = fakeHttp({
      'GET /invoices': { data: [{ ...row, displayStatus: 'overdue', statusLabel: 'Jatuh Tempo' }], meta: { page: 1, pageSize: 200, total: 1 } },
      'GET /payables': { data: [{ ...row, grnCodes: ['GRN-1'] }], meta: { page: 1, pageSize: 200, total: 1 } },
    });
    const repo = new HttpMasterRepository(http);
    const inv = await repo.invoicesOf('C-00001');
    expect(inv.data[0]).toMatchObject({ refs: [], displayStatus: 'overdue', statusLabel: 'Jatuh Tempo' });
    const bills = await repo.billsOf('S-00001');
    expect(bills.data[0]).toMatchObject({ refs: ['GRN-1'], displayStatus: 'partial', statusLabel: 'partial' });
    expect(calls[0].opts).toEqual({ query: { customer: 'C-00001', pageSize: 200 } });
    expect(calls[1].opts).toEqual({ query: { supplier: 'S-00001', pageSize: 200 } });
  });
});
