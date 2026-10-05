import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpAccountingRepository } from './http-accounting.repository';

describe('HttpAccountingRepository', () => {
  it('maps every use case to its REST endpoint with encoded codes', async () => {
    const { http, calls, lines } = fakeHttp({
      'GET /accounts': { data: [{ code: '1000001' }] },
      'GET /periods': { data: [{ period: '2026-06' }] },
    });
    const repo = new HttpAccountingRepository(http);
    await repo.listJournals({ status: 'posted', kind: 'manual' });
    await repo.getJournal('JV 1');
    await repo.createJournal({ date: '2026-06-01', description: 'x', reference: undefined, lines: [] });
    await repo.updateJournal('JV-1', { date: '2026-06-01', description: 'x', reference: undefined, lines: [], version: 2 }, 2);
    await repo.reverseJournal('JV-1', { date: '2026-10-02' });
    expect(await repo.postableAccounts()).toEqual([{ code: '1000001' }]);
    expect(await repo.listPeriods(2026)).toEqual([{ period: '2026-06' }]);
    await repo.closePeriod('2026-05');
    await repo.reopenPeriod('2026-05');
    await repo.trialBalance('2026-06', 'JKT');
    await repo.profitLoss('2026-06', 'yoy');
    await repo.balanceSheet('2026-06-30');
    expect(lines()).toEqual([
      'GET /journals',
      'GET /journals/JV%201',
      'POST /journals',
      'PUT /journals/JV-1',
      'POST /journals/JV-1/reverse',
      'GET /accounts',
      'GET /periods',
      'POST /periods/2026-05/close',
      'POST /periods/2026-05/reopen',
      'GET /reports/trial-balance',
      'GET /reports/profit-loss',
      'GET /reports/balance-sheet',
    ]);
    expect(calls[0].opts?.query).toEqual({ status: 'posted', kind: 'manual' });
    expect(calls[3].opts).toMatchObject({ ifMatch: 2, body: { version: 2 } });
    expect(calls[4].opts?.body).toEqual({ date: '2026-10-02' });
    expect(calls[5].opts?.query).toEqual({ active: 'true' });
    expect(calls[6].opts?.query).toEqual({ year: 2026 });
    expect(calls[9].opts?.query).toEqual({ period: '2026-06', branch: 'JKT' });
    expect(calls[10].opts?.query).toEqual({ period: '2026-06', compare: 'yoy', branch: undefined });
    expect(calls[11].opts?.query).toEqual({ asOf: '2026-06-30', branch: undefined });
  });
});
