import { describe, expect, it } from 'vitest';
import { AppError, fieldErrors } from '../../../shared/application';
import { fakeHttp } from '../../../test/fake-http';
import { HttpApprovalRepository } from '../infrastructure/http-approval.repository';
import { ApprovalService } from './approval.service';

function setup(responses: Record<string, unknown> = {}) {
  const fake = fakeHttp(responses);
  return { ...fake, service: new ApprovalService(new HttpApprovalRepository(fake.http)) };
}

describe('ApprovalService.act', () => {
  it('posts to the generic endpoint of the document resource', async () => {
    const { service, calls, lines } = setup();
    await service.act('PO', 'PO-2026-0001', 'submit');
    await service.act('AP', 'AP/1', 'approve', '  ');
    await service.act('PO', 'PO-2026-0001', 'reject', '  Harga di atas kontrak  ');
    expect(lines()).toEqual(['POST /purchase-orders/PO-2026-0001/submit', 'POST /payables/AP%2F1/approve', 'POST /purchase-orders/PO-2026-0001/reject']);
    expect(calls[0].opts?.body).toBeUndefined();
    expect(calls[1].opts?.body).toEqual({ note: undefined });
    expect(calls[2].opts?.body).toEqual({ note: 'Harga di atas kontrak' });
  });

  it('refuses reject/resubmit with a note under 10 characters, before any request', async () => {
    const { service, calls } = setup();
    for (const action of ['reject', 'resubmit'] as const) {
      const err = await service.act('PO', 'PO-1', action, ' terlalu ').catch((e: unknown) => e);
      expect(err).toBeInstanceOf(AppError);
      expect(fieldErrors(err)).toEqual({ note: 'Catatan minimal 10 karakter' });
    }
    expect(calls).toHaveLength(0);
  });

  it('passes server errors through (e.g. someone else acted first)', async () => {
    const conflict = new AppError(409, 'INVALID_TRANSITION', 'Status dokumen sudah berubah');
    const { service } = setup({ 'POST /purchase-orders/PO-1/approve': conflict });
    await expect(service.act('PO', 'PO-1', 'approve')).rejects.toBe(conflict);
  });
});

describe('ApprovalService queries', () => {
  it('reads history and the inbox', async () => {
    const { service, calls } = setup({
      'GET /payables/AP-1/history': { data: [{ action: 'submit' }] },
      'GET /approvals/inbox': { data: [], meta: { total: 0, byType: {} } },
    });
    expect(await service.history('AP', 'AP-1')).toEqual([{ action: 'submit' }]);
    expect((await service.inbox('PO')).meta.total).toBe(0);
    expect(calls[1].opts?.query).toEqual({ type: 'PO' });
  });
});
