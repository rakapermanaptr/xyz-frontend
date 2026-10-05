import { describe, expect, it } from 'vitest';
import { AppError, fieldErrors, IdempotentIntent, type ListQuery } from '../../../shared/application';
import type { CreditNote, CreditNoteForm, CreditNoteType, CreditTarget } from '../domain/credit-notes';
import { CreditNoteService } from './credit-notes.service';
import type { CreditNoteBody, CreditNoteRepository } from './ports';

/** In-memory API double: balances, If-Match, posting with Idempotency-Key replay. */
class FakeRepo implements CreditNoteRepository {
  notes = new Map<string, CreditNote>();
  docs = new Map<string, CreditTarget>([
    ['INV-1', { code: 'INV-1', party: 'Prima', branch: 'JKT', total: '100.00', remaining: '60.00', approvalStatus: 'approved' }],
    ['INV-2', { code: 'INV-2', party: 'Prima', branch: 'JKT', total: '100.00', remaining: '0.00', approvalStatus: 'approved' }],
    ['AP-1', { code: 'AP-1', party: '3M', branch: 'JKT', total: '50.00', remaining: '50.00', approvalStatus: 'approved' }],
  ]);
  postKeys = new Map<string, string>();
  posts = 0;
  loseNextResponse = false;

  async list(q: ListQuery) {
    const rows = [...this.notes.values()];
    return { data: rows, meta: { page: 1, pageSize: q.pageSize ?? 20, total: rows.length } };
  }
  async get(code: string) {
    const n = this.notes.get(code);
    if (!n) throw new AppError(404, 'NOT_FOUND', 'Nota kredit tidak ditemukan');
    return n;
  }
  private check(body: CreditNoteBody) {
    if ((body.lines ?? []).some((l) => l.itemCode === 'TOO-MANY')) {
      const i = body.lines!.findIndex((l) => l.itemCode === 'TOO-MANY');
      throw new AppError(422, 'BUSINESS_RULE', 'Qty retur melebihi', [{ field: `lines[${i}].qty`, message: 'Qty retur melebihi qty yang bisa diretur (1)' }]);
    }
  }
  async create(body: CreditNoteBody) {
    this.check(body);
    const code = `CN-${this.notes.size + 1}`;
    const n = { ...body, code, party: 'x', status: 'draft', branch: 'JKT', by: 'Sari', version: 1, restock: !!body.lines, lines: [], journal: null, note: body.note ?? '', date: body.date ?? '' } as CreditNote;
    this.notes.set(code, n);
    return n;
  }
  async update(code: string, body: CreditNoteBody, version: number) {
    const cur = await this.get(code);
    if (cur.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    this.check(body);
    const n = { ...cur, amount: body.amount, version: version + 1 };
    this.notes.set(code, n);
    return n;
  }
  async post(code: string, key: string) {
    const prev = this.postKeys.get(code);
    if (prev && prev !== key) throw new AppError(409, 'INVALID_TRANSITION', 'Nota kredit sudah diposting');
    if (!prev) {
      const n = await this.get(code);
      const doc = this.docs.get(n.ref)!;
      doc.remaining = (Number(doc.remaining) - Number(n.amount)).toFixed(2);
      this.notes.set(code, { ...n, status: 'posted' });
      this.postKeys.set(code, key);
      this.posts++;
    }
    if (this.loseNextResponse) {
      this.loseNextResponse = false;
      throw AppError.network();
    }
    return { code, status: 'posted' as const, journal: { code: 'JV-9', total: '1.00' }, restocked: false };
  }
  async targets(type: CreditNoteType) {
    return [...this.docs.values()].filter((d) => d.code.startsWith(type === 'AR' ? 'INV' : 'AP'));
  }
  async target(_type: CreditNoteType, code: string) {
    return this.docs.get(code)!;
  }
  async invoiceLines() {
    return [{ itemCode: 'BB', itemName: 'BB-50', uom: 'Roll', qty: '2' }];
  }
}

const form = (p: Partial<CreditNoteForm> = {}): CreditNoteForm => ({ type: 'AR', ref: 'INV-1', reason: 'Kesalahan Harga', amount: '10', date: '2026-10-02', note: '', returns: {}, ...p });
let n = 0;
const keys = () => new IdempotentIntent(() => 'key-' + ++n);

describe('CreditNoteService', () => {
  it('offers only documents with a balance and rejects an amount above it locally', async () => {
    const repo = new FakeRepo();
    const svc = new CreditNoteService(repo);
    expect((await svc.creditableTargets('AR')).map((t) => t.code)).toEqual(['INV-1']);
    const e = await svc.create(form({ amount: '61' }), '60.00').catch((x) => x);
    expect(fieldErrors(e)).toEqual({ amount: 'Jumlah koreksi melebihi sisa tagihan Rp 60.00' });
    expect(repo.notes.size).toBe(0);
  });

  it('posting reduces the remaining balance exactly once, even after a lost response', async () => {
    const repo = new FakeRepo();
    const svc = new CreditNoteService(repo, keys);
    const cn = await svc.create(form(), '60.00');
    repo.loseNextResponse = true;
    await expect(svc.post(cn.code)).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    await expect(svc.post(cn.code)).resolves.toMatchObject({ status: 'posted' });
    expect(repo.posts).toBe(1);
    expect((await svc.target('AR', 'INV-1')).remaining).toBe('50.00');
  });

  it('maps a server return-line error to the item row', async () => {
    const svc = new CreditNoteService(new FakeRepo());
    const e = await svc.create(form({ reason: 'Retur Barang', returns: { BB: '', 'TOO-MANY': '5' } }), '60.00').catch((x) => x);
    expect(e).toMatchObject({ status: 422 });
    expect(e.details[0].field).toBe('returns.TOO-MANY');
  });

  it('updates a draft with its version', async () => {
    const svc = new CreditNoteService(new FakeRepo());
    const cn = await svc.create(form(), '60.00');
    expect((await svc.update(cn.code, form({ amount: '20' }), 1, '60.00')).version).toBe(2);
    await expect(svc.update(cn.code, form(), 1, '60.00')).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    expect(await svc.count({})).toBe(1);
    expect((await svc.list({})).data).toHaveLength(1);
    expect((await svc.get(cn.code)).amount).toBe('20.00');
    expect(await svc.invoiceLines('INV-1')).toHaveLength(1);
  });
});
