import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpAssetsRepository } from './http-assets.repository';

describe('HttpAssetsRepository', () => {
  it('maps every use case to its REST endpoint', async () => {
    const { http, calls, lines } = fakeHttp({ 'GET /depreciation-runs': { data: [{ period: '2026-06' }] } });
    const repo = new HttpAssetsRepository(http);
    await repo.list({ q: 'avanza', category: 'Mobil' });
    await repo.get('FA 1');
    await repo.scheduleByYear('FA-1');
    await repo.scheduleByMonth('FA-1');
    await repo.create({ name: 'x' } as never);
    await repo.update('FA-1', { name: 'x', version: 2 } as never, 2);
    expect(await repo.listRuns(2026)).toEqual([{ period: '2026-06' }]);
    await repo.runDepreciation('2026-09', 'k1');
    expect(lines()).toEqual([
      'GET /fixed-assets',
      'GET /fixed-assets/FA%201',
      'GET /fixed-assets/FA-1/schedule',
      'GET /fixed-assets/FA-1/schedule',
      'POST /fixed-assets',
      'PUT /fixed-assets/FA-1',
      'GET /depreciation-runs',
      'POST /depreciation-runs',
    ]);
    expect(calls[0].opts?.query).toEqual({ q: 'avanza', category: 'Mobil' });
    expect(calls[2].opts?.query).toEqual({ view: 'year' });
    expect(calls[3].opts?.query).toEqual({ view: 'month' });
    expect(calls[5].opts).toMatchObject({ ifMatch: 2 });
    expect(calls[6].opts?.query).toEqual({ year: 2026 });
    expect(calls[7].opts).toMatchObject({ idempotencyKey: 'k1', body: { period: '2026-09' } });
  });
});
