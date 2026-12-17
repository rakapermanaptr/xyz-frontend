import { describe, expect, it } from 'vitest';
import { approvalDoneMessage, approvalPrompt, approvalSteps, inboxSummary, lastRejection, timeline, type ApprovalEvent } from './approval';

const ev = (p: Partial<ApprovalEvent>): ApprovalEvent => ({
  action: 'submit',
  fromStatus: 'draft',
  toStatus: 'waiting_spv',
  actorName: 'Budi Santoso',
  actorRole: 'Data Entry',
  note: null,
  at: '2026-10-02T02:45:00.000Z',
  label: 'Submit untuk persetujuan',
  ...p,
});

describe('timeline', () => {
  const events = [
    ev({}),
    ev({ action: 'approve', fromStatus: 'waiting_spv', toStatus: 'waiting_manager', actorName: 'Andi Rahman', actorRole: 'SPV', note: 'OK', label: 'Disetujui', at: '2026-10-02T03:30:00Z' }),
    ev({ action: 'approve', fromStatus: 'waiting_manager', toStatus: 'approved', actorName: 'Dewi Kusuma', actorRole: 'Manager', label: 'Disetujui', at: '2026-10-02T07:15:00Z' }),
  ];

  it('is newest first, with the synthesized creation entry last', () => {
    const t = timeline(events, { by: 'Budi Santoso', date: '2026-10-01' });
    expect(t.map((e) => e.tone)).toEqual(['final', 'approve', 'submit', 'created']);
    expect(t[3]).toEqual({ title: 'Dokumen dibuat (Draft)', who: 'Budi Santoso', when: '01 Okt 2026', tone: 'created' });
  });

  it('quotes notes, names the actor role and shows Jakarta time', () => {
    const t = timeline(events);
    expect(t[1]).toEqual({ title: 'Disetujui: “OK”', who: 'Andi Rahman (SPV)', when: '02 Okt 2026 · 10:30', tone: 'approve' });
    expect(t[0].title).toBe('Disetujui — dokumen final');
  });

  it('handles unknown actions, missing roles and creators', () => {
    const t = timeline([ev({ action: 'other', actorRole: '' })], { by: null, date: '2026-10-01' });
    expect(t[0]).toMatchObject({ who: 'Budi Santoso', tone: 'submit' });
    expect(t[1].who).toBe('—');
  });

  it('shows the creation time when the API sends createdAt', () => {
    const t = timeline([], { by: 'Budi Santoso', date: '2026-09-30', at: '2026-10-02T03:30:00.000Z' });
    expect(t[0]).toMatchObject({ title: 'Dokumen dibuat (Draft)', when: '02 Okt 2026 · 10:30' });
  });
});

describe('lastRejection', () => {
  it('returns the latest reject with its note and actor', () => {
    const events = [
      ev({ action: 'reject', note: 'Harga lama', actorName: 'Andi', actorRole: 'SPV' }),
      ev({ action: 'resubmit' }),
      ev({ action: 'reject', note: null, actorName: 'Dewi', actorRole: '' }),
    ];
    expect(lastRejection(events)).toEqual({ note: '', by: 'Dewi' });
    expect(lastRejection(events.slice(0, 1))).toEqual({ note: 'Harga lama', by: 'Andi (SPV)' });
    expect(lastRejection([ev({})])).toBeNull();
  });
});

describe('approvalSteps', () => {
  const states = (type: 'PO' | 'INV', status: Parameters<typeof approvalSteps>[1]) => approvalSteps(type, status).map((s) => s.state);

  it('has a Manager step only for 2-level documents', () => {
    expect(approvalSteps('PO', 'draft').map((s) => s.label)).toEqual(['Draft', 'Menunggu SPV', 'Menunggu Manager', 'Disetujui']);
    expect(approvalSteps('INV', 'draft').map((s) => s.label)).toEqual(['Draft', 'Menunggu SPV', 'Disetujui']);
  });

  it('marks done / current / todo, all done once approved, all red when rejected', () => {
    expect(states('PO', 'waiting_manager')).toEqual(['done', 'done', 'current', 'todo']);
    expect(states('PO', 'approved')).toEqual(['done', 'done', 'done', 'done']);
    expect(states('INV', 'rejected')).toEqual(['rejected', 'rejected', 'rejected']);
  });
});

describe('approvalPrompt', () => {
  const doc = { type: 'PO' as const, code: 'PO-2026-0001' };

  it('submit needs no note', () => {
    expect(approvalPrompt('submit', { ...doc, status: 'draft' })).toMatchObject({ note: null, lines: ['Status berubah: Draft → Menunggu SPV'] });
  });

  it('approve shows the next status per level, with an optional note', () => {
    expect(approvalPrompt('approve', { ...doc, status: 'waiting_spv' })).toMatchObject({
      title: 'Setujui sebagai SPV',
      lines: ['Status berubah: Menunggu SPV → Menunggu Manager'],
      note: { required: false },
    });
    expect(approvalPrompt('approve', { ...doc, status: 'waiting_manager' }).lines).toEqual(['Status berubah: Menunggu Manager → Disetujui (final)']);
    expect(approvalPrompt('approve', { type: 'INV', code: 'INV-1', status: 'waiting_spv' }).lines[0]).toMatch(/Disetujui \(final\)$/);
  });

  it('reject and resubmit require a note', () => {
    expect(approvalPrompt('reject', { ...doc, status: 'waiting_manager' })).toMatchObject({ tone: 'danger', title: 'Tolak Dokumen (Manager)', note: { required: true } });
    expect(approvalPrompt('reject', { ...doc, status: 'waiting_spv' }).title).toBe('Tolak Dokumen (SPV)');
    expect(approvalPrompt('resubmit', { ...doc, status: 'rejected' }).note?.required).toBe(true);
  });
});

describe('approvalDoneMessage', () => {
  it.each([
    ['submit', 'waiting_spv', 'X disubmit — menunggu persetujuan SPV'],
    ['resubmit', 'waiting_spv', 'X disubmit ulang — menunggu SPV'],
    ['reject', 'rejected', 'X ditolak — dikembalikan ke pembuat'],
    ['approve', 'waiting_manager', 'X disetujui — diteruskan ke Manager'],
    ['approve', 'approved', 'X disetujui — dokumen final'],
  ] as const)('%s → %s', (action, status, msg) => {
    expect(approvalDoneMessage('X', action, status)).toBe(msg);
  });
});

describe('inboxSummary', () => {
  it('orders types like the menu and drops empty ones', () => {
    const inbox = { data: [], meta: { total: 4, byType: { AP: 1, PO: 2, INV: 1, SO: 0 } } };
    expect(inboxSummary(inbox)).toEqual([
      { type: 'PO', count: 2 },
      { type: 'AP', count: 1 },
      { type: 'INV', count: 1 },
    ]);
  });
});
