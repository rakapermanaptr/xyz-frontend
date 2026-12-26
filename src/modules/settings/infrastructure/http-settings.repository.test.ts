import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpOpeningBalanceRepository, HttpSettingsRepository } from './http-settings.repository';

describe('HttpSettingsRepository', () => {
  it('maps every use case to its REST endpoint', async () => {
    const { http, calls, lines } = fakeHttp({
      'GET /roles': { data: [{ key: 'spv' }] },
    });
    const repo = new HttpSettingsRepository(http);
    await repo.listUsers({ q: 'sari', pageSize: 200 });
    await repo.createUser({ name: 'x' } as never);
    await repo.updateUser('id 1', { name: 'x', version: 2 } as never);
    await repo.setActive('u1', true);
    await repo.setActive('u1', false);
    expect(await repo.roles()).toEqual([{ key: 'spv' }]);
    await repo.accessMatrix();
    await repo.saveAccessMatrix([{ role: 'spv', module: 'dashboard', level: 'view' }]);
    await repo.metrics();
    await repo.companyBrand();
    await repo.company();
    await repo.saveCompany({ name: 'PT', version: 1 } as never);
    await repo.postingMap();
    await repo.savePostingMap({ inventory: '1140' });
    expect(lines()).toEqual([
      'GET /users',
      'POST /users',
      'PUT /users/id%201',
      'POST /users/u1/activate',
      'POST /users/u1/deactivate',
      'GET /roles',
      'GET /access-matrix',
      'PUT /access-matrix',
      'GET /metrics',
      'GET /company/brand',
      'GET /company',
      'PUT /company',
      'GET /posting-accounts',
      'PUT /posting-accounts',
    ]);
    expect(calls[13].opts?.body).toEqual({ accounts: { inventory: '1140' } });
    expect(calls[0].opts?.query).toEqual({ q: 'sari', pageSize: 200 });
    // master-style lock: version in the body, never If-Match
    expect(calls[2].opts).toEqual({ body: { name: 'x', version: 2 } });
    expect(calls[7].opts?.body).toEqual({
      cells: [{ role: 'spv', module: 'dashboard', level: 'view' }],
    });
  });
});

describe('HttpOpeningBalanceRepository', () => {
  it('posts imports with their Idempotency-Key', async () => {
    const { http, calls, lines } = fakeHttp();
    const repo = new HttpOpeningBalanceRepository(http);
    await repo.importStock({ date: '2026-01-01', lines: [] }, 'k1');
    await repo.importGl({ date: '2026-01-01', branch: 'JKT', lines: [] }, 'k2');
    expect(lines()).toEqual(['POST /opening-balances/stock', 'POST /opening-balances/gl']);
    expect(calls[0].opts).toMatchObject({ idempotencyKey: 'k1' });
    expect(calls[1].opts).toMatchObject({
      idempotencyKey: 'k2',
      body: { branch: 'JKT' },
    });
  });
});
