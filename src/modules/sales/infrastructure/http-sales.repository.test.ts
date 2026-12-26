import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpSalesRepository } from './http-sales.repository';

describe('HttpSalesRepository', () => {
  it('maps every use case to its REST endpoint with encoded codes', async () => {
    const { http, calls, lines } = fakeHttp({
      'GET /invoices/billable-dos': { data: [{ code: 'DO-1' }] },
      'GET /stock': { data: [{ code: 'A', available: '5' }, { code: 'B', available: '0' }] },
    });
    const repo = new HttpSalesRepository(http);
    await repo.listSalesOrders({ status: 'draft' });
    await repo.getSalesOrder('SO 1');
    await repo.createSalesOrder({ customerCode: 'C' } as never);
    await repo.updateSalesOrder('SO-1', { customerCode: 'C' } as never, 4);
    await repo.deleteSalesOrder('SO-1');
    await repo.cancelSalesOrder('SO-1');
    await repo.listDeliveryOrders({});
    await repo.getDeliveryOrder('DO-1');
    await repo.printDeliveryOrder('DO-1');
    await repo.createDeliveryOrder({ soCode: 'SO-1' } as never);
    await repo.dispatchDeliveryOrder('DO-1', { driver: 'J', plate: 'B' }, 'k1');
    await repo.deliverDeliveryOrder('DO-1');
    await repo.confirmDeliveryOrder('DO-1');
    await repo.cancelDeliveryOrder('DO-1');
    await repo.listInvoices({});
    await repo.getInvoice('INV-1');
    await repo.printInvoice('INV-1');
    expect(await repo.billableDeliveryOrders({ branch: 'JKT' })).toEqual([{ code: 'DO-1' }]);
    await repo.createInvoice({ doCode: 'DO-1' });
    await repo.payInvoice('INV-1', { amount: '1.00' } as never, 'k2');
    await repo.cancelInvoice('INV-1');
    await repo.arAging({ branch: 'SBY' });
    expect(await repo.stockAvailability()).toEqual({ A: '5', B: '0' });
    await repo.printSalesOrder('SO-1');
    expect(lines()).toEqual([
      'GET /sales-orders',
      'GET /sales-orders/SO%201',
      'POST /sales-orders',
      'PUT /sales-orders/SO-1',
      'DELETE /sales-orders/SO-1',
      'POST /sales-orders/SO-1/cancel',
      'GET /delivery-orders',
      'GET /delivery-orders/DO-1',
      'GET /delivery-orders/DO-1/print',
      'POST /delivery-orders',
      'POST /delivery-orders/DO-1/dispatch',
      'POST /delivery-orders/DO-1/deliver',
      'POST /delivery-orders/DO-1/confirm',
      'POST /delivery-orders/DO-1/cancel',
      'GET /invoices',
      'GET /invoices/INV-1',
      'GET /invoices/INV-1/print',
      'GET /invoices/billable-dos',
      'POST /invoices',
      'POST /invoices/INV-1/payments',
      'POST /invoices/INV-1/cancel',
      'GET /reports/ar-aging',
      'GET /stock',
      'GET /sales-orders/SO-1/print',
    ]);
    expect(calls[3].opts).toMatchObject({ ifMatch: 4 });
    expect(calls[10].opts).toMatchObject({ idempotencyKey: 'k1', body: { driver: 'J', plate: 'B' } });
    expect(calls[17].opts?.query).toEqual({ branch: 'JKT' });
    expect(calls[19].opts).toMatchObject({ idempotencyKey: 'k2', body: { amount: '1.00' } });
    expect(calls[21].opts?.query).toEqual({ branch: 'SBY' });
  });
});
