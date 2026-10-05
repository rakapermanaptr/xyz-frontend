import { describe, expect, it, vi } from 'vitest';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  it('passes branch and period through', async () => {
    const summary = vi.fn().mockResolvedValue({ period: '2026-06' });
    const svc = new DashboardService({ summary });
    expect(await svc.summary({ branch: 'JKT', period: '2026-06' })).toEqual({
      period: '2026-06',
    });
    await svc.summary();
    expect(summary.mock.calls).toEqual([[{ branch: 'JKT', period: '2026-06' }], [{}]]);
  });

  it('rejects a malformed period without calling the API', async () => {
    const summary = vi.fn();
    await expect(new DashboardService({ summary }).summary({ period: '2026-13' })).rejects.toThrow('periode tidak valid');
    expect(summary).not.toHaveBeenCalled();
  });
});
