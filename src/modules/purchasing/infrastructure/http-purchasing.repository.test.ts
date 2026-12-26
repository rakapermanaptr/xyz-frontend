import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpPurchasingRepository } from './http-purchasing.repository';

describe('HttpPurchasingRepository', () => {
  it('maps every use case to its REST endpoint with encoded codes', async () => {
    const { http, calls, lines } = fakeHttp({
      'GET /payables/billable-grns': { data: [{ code: 'GRN-1' }] },
    });
    const repo = new HttpPurchasingRepository(http);
    await repo.listPurchaseOrders({ status: 'draft' });
    await repo.getPurchaseOrder('PO 1');
    await repo.createPurchaseOrder({ supplierCode: 'S' } as never);
    await repo.updatePurchaseOrder('PO-1', { supplierCode: 'S' } as never, 4);
    await repo.deletePurchaseOrder('PO-1');
    await repo.closePurchaseOrder('PO-1');
    await repo.listGoodsReceipts({});
    await repo.getGoodsReceipt('GRN-1');
    await repo.createGoodsReceipt({ poCode: 'PO-1' } as never);
    await repo.confirmGoodsReceipt('GRN-1', 'k1');
    await repo.listPayables({ supplier: 'S-1' });
    await repo.getPayable('AP-1');
    expect(await repo.billableGrns('S-1')).toEqual([{ code: 'GRN-1' }]);
    await repo.createPayable({ supplierCode: 'S', grnCodes: ['GRN-1'] } as never);
    await repo.deletePayable('AP-1');
    await repo.payPayable('AP-1', { amount: '1.00' } as never, 'k2');
    await repo.apAging({ branch: 'JKT' });
    await repo.printPurchaseOrder('PO 1');
    await repo.printGoodsReceipt('GRN-1');
    await repo.printPayable('AP-1');
    expect(lines()).toEqual([
      'GET /purchase-orders',
      'GET /purchase-orders/PO%201',
      'POST /purchase-orders',
      'PUT /purchase-orders/PO-1',
      'DELETE /purchase-orders/PO-1',
      'POST /purchase-orders/PO-1/close',
      'GET /goods-receipts',
      'GET /goods-receipts/GRN-1',
      'POST /goods-receipts',
      'POST /goods-receipts/GRN-1/confirm',
      'GET /payables',
      'GET /payables/AP-1',
      'GET /payables/billable-grns',
      'POST /payables',
      'DELETE /payables/AP-1',
      'POST /payables/AP-1/payments',
      'GET /reports/ap-aging',
      'GET /purchase-orders/PO%201/print',
      'GET /goods-receipts/GRN-1/print',
      'GET /payables/AP-1/print',
    ]);
    expect(calls[3].opts).toMatchObject({ ifMatch: 4 });
    expect(calls[9].opts).toEqual({ idempotencyKey: 'k1' });
    expect(calls[12].opts?.query).toEqual({ supplier: 'S-1' });
    expect(calls[15].opts).toMatchObject({ idempotencyKey: 'k2', body: { amount: '1.00' } });
  });
});
