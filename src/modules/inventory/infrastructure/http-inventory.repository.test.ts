import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpInventoryRepository } from './http-inventory.repository';

describe('HttpInventoryRepository', () => {
  it('maps every use case to its REST endpoint with encoded codes', async () => {
    const { http, calls, lines } = fakeHttp({
      'GET /stock': { data: [{ code: 'A' }], meta: { total: 1 } },
      'GET /warehouses': { data: [{ code: 'WH-JKT' }] },
    });
    const repo = new HttpInventoryRepository(http);
    expect(await repo.stock({ warehouse: 'WH-JKT', q: 'A' })).toEqual([{ code: 'A' }]);
    await repo.stockCard('A3M/1', { warehouse: 'WH-JKT' });
    expect(await repo.warehouses()).toEqual([{ code: 'WH-JKT' }]);
    await repo.listMovements({ type: 'in' });
    await repo.recordMovement({ type: 'in', itemCode: 'A', qty: '1' } as never, 'k1');
    await repo.recordTransfer({ itemCode: 'A', fromWarehouse: 'WH-JKT', toWarehouse: 'WH-SBY', qty: '1' } as never, 'k2');
    await repo.listOpnames({ status: 'draft' });
    await repo.getOpname('OPN 1');
    await repo.createOpname({ warehouse: 'WH-JKT' });
    await repo.updateOpname('OPN-1', { note: 'x', version: 3 }, 3);
    await repo.startOpname('OPN-1');
    await repo.saveCounts('OPN-1', { counts: [{ itemCode: 'A', qtyCounted: '2' }] });
    await repo.listScraps({});
    await repo.getScrap('SCR-1');
    await repo.createScrap({ itemCode: 'A' } as never);
    await repo.updateScrap('SCR-1', { itemCode: 'A' } as never, 2);
    expect(lines()).toEqual([
      'GET /stock',
      'GET /items/A3M%2F1/stock-card',
      'GET /warehouses',
      'GET /stock-movements',
      'POST /stock-movements',
      'POST /stock-transfers',
      'GET /stock-opnames',
      'GET /stock-opnames/OPN%201',
      'POST /stock-opnames',
      'PUT /stock-opnames/OPN-1',
      'POST /stock-opnames/OPN-1/start',
      'PUT /stock-opnames/OPN-1/counts',
      'GET /scraps',
      'GET /scraps/SCR-1',
      'POST /scraps',
      'PUT /scraps/SCR-1',
    ]);
    expect(calls[0].opts?.query).toEqual({ warehouse: 'WH-JKT', q: 'A' });
    expect(calls[1].opts?.query).toEqual({ warehouse: 'WH-JKT' });
    expect(calls[4].opts).toMatchObject({ idempotencyKey: 'k1', body: { type: 'in' } });
    expect(calls[5].opts).toMatchObject({ idempotencyKey: 'k2', body: { toWarehouse: 'WH-SBY' } });
    expect(calls[9].opts).toMatchObject({ ifMatch: 3, body: { version: 3 } });
    expect(calls[11].opts?.body).toEqual({ counts: [{ itemCode: 'A', qtyCounted: '2' }] });
    expect(calls[15].opts).toMatchObject({ ifMatch: 2 });
  });
});
