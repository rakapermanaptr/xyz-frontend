import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpCreditNoteRepository } from './http-credit-notes.repository';

describe('HttpCreditNoteRepository', () => {
  it('maps every use case to its REST endpoint and reads targets from invoices/payables', async () => {
    const inv = { code: 'INV-1', branch: 'JKT', total: '10.00', remaining: '4.00', approvalStatus: 'approved', customer: { name: 'Prima' } };
    const ap = { code: 'AP-1', branch: 'JKT', total: '9.00', remaining: '9.00', approvalStatus: 'approved', supplier: { name: '3M' } };
    const { http, calls, lines } = fakeHttp({
      'GET /invoices': { data: [inv], meta: {} },
      'GET /payables/AP-1': ap,
      'GET /invoices/INV-1': { ...inv, lines: [{ itemCode: 'BB', itemName: 'BB-50', uom: 'Roll', qty: '2', price: '1' }] },
    });
    const repo = new HttpCreditNoteRepository(http);
    await repo.list({ type: 'AR' });
    await repo.get('CN 1');
    await repo.create({ type: 'AR' } as never);
    await repo.update('CN-1', { type: 'AR', version: 2 } as never, 2);
    await repo.post('CN-1', 'k1');
    expect(await repo.targets('AR', 'JKT')).toEqual([{ code: 'INV-1', party: 'Prima', branch: 'JKT', total: '10.00', remaining: '4.00', approvalStatus: 'approved' }]);
    expect((await repo.target('AP', 'AP-1')).party).toBe('3M');
    expect(await repo.invoiceLines('INV-1')).toEqual([{ itemCode: 'BB', itemName: 'BB-50', uom: 'Roll', qty: '2' }]);
    expect(lines()).toEqual([
      'GET /credit-notes',
      'GET /credit-notes/CN%201',
      'POST /credit-notes',
      'PUT /credit-notes/CN-1',
      'POST /credit-notes/CN-1/post',
      'GET /invoices',
      'GET /payables/AP-1',
      'GET /invoices/INV-1',
    ]);
    expect(calls[3].opts).toMatchObject({ ifMatch: 2 });
    expect(calls[4].opts).toMatchObject({ idempotencyKey: 'k1' });
    expect(calls[5].opts?.query).toEqual({ branch: 'JKT', pageSize: 200 });
  });
});
