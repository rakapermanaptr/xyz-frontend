import { describe, expect, it } from 'vitest';
import { AppError, fieldErrors, type ListQuery, type Page } from '../../../shared/application';
import type { Journal, JournalForm, JournalRow } from '../domain/accounting';
import { AccountingService } from './accounting.service';
import type { AccountingRepository, JournalBody, ReverseBody } from './ports';

const journal = (code: string, body: JournalBody, version = 1): Journal => ({
  code,
  branch: 'JKT',
  date: body.date,
  description: body.description,
  reference: body.reference ?? '',
  kind: 'manual',
  status: 'draft',
  approvalStatus: 'draft',
  version,
  source: null,
  reversalOf: null,
  reversedBy: null,
  createdBy: 'Sari Wulandari',
  postedAt: null,
  lines: [],
  totalDebit: '0.00',
  totalCredit: '0.00',
  balanced: true,
});

/** In-memory API double: If-Match versions, closed periods, a server-side account check. */
class FakeRepo implements AccountingRepository {
  journals = new Map<string, Journal>();
  closed = new Set<string>(['2026-05']);
  bodies: JournalBody[] = [];
  reversed: { code: string; body: ReverseBody }[] = [];
  seq = 0;

  async listJournals(q: ListQuery): Promise<Page<JournalRow>> {
    const rows = [...this.journals.values()].filter((j) => !q.status || j.status === q.status) as unknown as JournalRow[];
    return { data: rows.slice(0, q.pageSize ?? 20), meta: { page: 1, pageSize: q.pageSize ?? 20, total: rows.length } };
  }
  async getJournal(code: string) {
    const j = this.journals.get(code);
    if (!j) throw new AppError(404, 'NOT_FOUND', 'Jurnal tidak ditemukan');
    return j;
  }
  async createJournal(body: JournalBody) {
    this.bodies.push(body);
    const bad = body.lines.findIndex((l) => l.accountCode === 'NONAKTIF');
    if (bad >= 0) throw new AppError(400, 'VALIDATION_ERROR', 'Akun nonaktif', [{ field: `lines[${bad}].accountCode`, message: 'Akun NONAKTIF nonaktif' }]);
    const j = journal(`JV-2026-${String(++this.seq).padStart(4, '0')}`, body);
    this.journals.set(j.code, j);
    return j;
  }
  async updateJournal(code: string, body: JournalBody, version: number) {
    const cur = await this.getJournal(code);
    if (cur.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    const j = journal(code, body, version + 1);
    this.journals.set(code, j);
    return j;
  }
  async reverseJournal(code: string, body: ReverseBody) {
    if (body.date && this.closed.has(body.date.slice(0, 7))) throw new AppError(422, 'PERIOD_CLOSED', 'Periode sudah ditutup');
    this.reversed.push({ code, body });
    return { ...(await this.getJournal(code)), code: 'JV-2026-9999', reversalOf: code, status: 'posted' as const };
  }
  async postableAccounts() {
    return [{ code: '1000001', name: 'Vehicles', type: 'Aset Tetap' }];
  }
  async listPeriods() {
    return [];
  }
  async closePeriod(period: string) {
    this.closed.add(period);
    return { id: 'p', period, year: 2026, month: 6, status: 'closed' as const, closedAt: 'x' };
  }
  async reopenPeriod(period: string) {
    this.closed.delete(period);
    return { id: 'p', period, year: 2026, month: 6, status: 'open' as const, closedAt: null };
  }
  async trialBalance(period: string) {
    return { period, branch: 'ALL', balanced: true, rows: [], totals: {} as never };
  }
  async profitLoss(period: string, compare: 'mom' | 'yoy') {
    return { period, compare } as never;
  }
  async balanceSheet(asOf: string) {
    return { asOf } as never;
  }
}

const form = (lines: [string, string, string][]): JournalForm => ({
  date: '2026-06-07',
  description: 'Biaya listrik',
  reference: ' BKK-01 ',
  lines: lines.map(([accountCode, debit, credit]) => ({ accountCode, debit, credit, memo: '' })),
});

describe('AccountingService', () => {
  it('rejects an unbalanced journal locally without calling the API', async () => {
    const repo = new FakeRepo();
    const svc = new AccountingService(repo);
    const e = await svc.createJournal(form([['A', '10', ''], ['B', '', '9']])).catch((x) => x);
    expect(e).toMatchObject({ status: 400 });
    expect(fieldErrors(e)).toEqual({ lines: 'Total debit dan kredit harus sama' });
    expect(repo.bodies).toHaveLength(0);
  });

  it('creates a draft with trimmed fields and no blank rows', async () => {
    const repo = new FakeRepo();
    const svc = new AccountingService(repo);
    const j = await svc.createJournal(form([['', '', ''], ['A', '10', ''], ['B', '', '10']]));
    expect(j.code).toBe('JV-2026-0001');
    expect(repo.bodies[0]).toMatchObject({ reference: 'BKK-01', lines: [{ accountCode: 'A' }, { accountCode: 'B' }] });
  });

  it('maps a server line error back to the row the user sees', async () => {
    const svc = new AccountingService(new FakeRepo());
    const e = await svc.createJournal(form([['', '', ''], ['A', '10', ''], ['NONAKTIF', '', '10']])).catch((x) => x);
    expect(fieldErrors(e)).toEqual({ 'lines[2].accountCode': 'Akun NONAKTIF nonaktif' });
  });

  it('updates with the loaded version and surfaces VERSION_CONFLICT', async () => {
    const repo = new FakeRepo();
    const svc = new AccountingService(repo);
    const j = await svc.createJournal(form([['A', '10', ''], ['B', '', '10']]));
    const u = await svc.updateJournal(j.code, form([['A', '20', ''], ['B', '', '20']]), j.version);
    expect(u.version).toBe(2);
    await expect(svc.updateJournal(j.code, form([['A', '5', ''], ['B', '', '5']]), 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
  });

  it('reverses into an open period; a closed one answers PERIOD_CLOSED', async () => {
    const repo = new FakeRepo();
    const svc = new AccountingService(repo);
    const j = await svc.createJournal(form([['A', '10', ''], ['B', '', '10']]));
    await expect(svc.reverseJournal(j.code, { date: '2026-05-31' })).rejects.toMatchObject({ status: 422, code: 'PERIOD_CLOSED' });
    const r = await svc.reverseJournal(j.code, { date: '', description: '  ' });
    expect(r.reversalOf).toBe(j.code);
    expect(repo.reversed[0].body).toEqual({ date: undefined, description: undefined });
    await svc.reopenPeriod('2026-05');
    await expect(svc.reverseJournal(j.code, { date: '2026-05-31' })).resolves.toMatchObject({ code: 'JV-2026-9999' });
    await svc.closePeriod('2026-05');
    expect(repo.closed.has('2026-05')).toBe(true);
  });

  it('counts and passes report queries through', async () => {
    const repo = new FakeRepo();
    const svc = new AccountingService(repo);
    await svc.createJournal(form([['A', '10', ''], ['B', '', '10']]));
    expect(await svc.countJournals({ status: 'draft' })).toBe(1);
    expect(await svc.profitLoss('2026-06')).toEqual({ period: '2026-06', compare: 'mom' });
    expect(await svc.trialBalance('2026-06')).toMatchObject({ balanced: true });
    expect(await svc.balanceSheet('2026-06-30')).toEqual({ asOf: '2026-06-30' });
    expect(await svc.postableAccounts()).toHaveLength(1);
    expect(await svc.listPeriods(2026)).toEqual([]);
    expect((await svc.getJournal('JV-2026-0001')).code).toBe('JV-2026-0001');
  });
});
