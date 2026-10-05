import { describe, expect, it } from 'vitest';
import { fakeHttp } from '../../../test/fake-http';
import { HttpDashboardRepository } from './http-dashboard.repository';

describe('HttpDashboardRepository', () => {
  it('reads the summary with branch and period', async () => {
    const { http, calls, lines } = fakeHttp({
      'GET /dashboard/summary': { period: '2026-06' },
    });
    expect(
      await new HttpDashboardRepository(http).summary({
        branch: 'ALL',
        period: '2026-06',
      }),
    ).toEqual({ period: '2026-06' });
    expect(lines()).toEqual(['GET /dashboard/summary']);
    expect(calls[0].opts?.query).toEqual({ branch: 'ALL', period: '2026-06' });
  });
});
