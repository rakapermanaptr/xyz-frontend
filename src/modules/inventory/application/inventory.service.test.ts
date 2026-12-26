import { beforeEach, describe, expect, it } from 'vitest';
import { AppError, fieldErrors, IdempotentIntent, type ListQuery, type Page } from '../../../shared/application';
import type { MovementForm, Opname, OpnameLine, Scrap, ScrapForm } from '../domain/inventory';
import { InventoryService } from './inventory.service';
import type { CountsBody, InventoryRepository, MovementBody, OpnameCreateBody, OpnameHeaderBody, ScrapBody, TransferBody } from './ports';

const page = <T,>(rows: T[], q: ListQuery): Page<T> => ({ data: rows.slice(0, q.pageSize ?? 20), meta: { page: q.page ?? 1, pageSize: q.pageSize ?? 20, total: rows.length } });

const line = (itemCode: string, qtySystem: string): OpnameLine => ({
  itemCode,
  itemName: itemCode,
  uom: 'Roll',
  qtySystem,
  qtyCounted: null,
  variance: '0',
  unitCost: '100',
  varianceValue: '0',
});

/** In-memory API double: If-Match versions, Idempotency-Key replay, opname lifecycle. */
class FakeRepo implements InventoryRepository {
  opnames = new Map<string, Opname>();
  scraps = new Map<string, { body: ScrapBody; version: number }>();
  movements: { key: string; body: MovementBody }[] = [];
  transfers: { key: string; body: TransferBody }[] = [];
  countCalls: CountsBody[] = [];
  failNext: 'network' | 'start' | null = null;

  private maybeFail() {
    if (this.failNext === 'network') {
      this.failNext = null;
      throw AppError.network();
    }
  }

  async stock() {
    return [];
  }
  async stockCard(itemCode: string) {
    return { item: { code: itemCode, name: itemCode, uom: 'Roll', avgCost: '1' }, opening: '0', rows: [] };
  }
  async warehouses() {
    return [{ code: 'WH-JKT', name: 'Gudang Jakarta', branch: 'JKT' }];
  }

  async listMovements(q: ListQuery) {
    return page([{}, {}, {}] as never[], q);
  }
  async recordMovement(body: MovementBody, key: string) {
    this.movements.push({ key, body });
    this.maybeFail();
    return { code: 'ADJ-1', type: body.type, item: body.itemCode, warehouse: body.warehouse!, qty: body.qty, unitCost: '1', balance: '1', avgCost: '1', journal: null };
  }
  async recordTransfer(body: TransferBody, key: string) {
    this.transfers.push({ key, body });
    this.maybeFail();
    return { code: 'TRF-1', item: body.itemCode, from: body.fromWarehouse, to: body.toWarehouse, qty: body.qty, unitCost: '1', fromBalance: '0', toBalance: '1', journal: { code: 'JV-1', total: '1' } };
  }

  async listOpnames(q: ListQuery) {
    return page([...this.opnames.values()] as never[], q);
  }
  async getOpname(code: string) {
    const o = this.opnames.get(code);
    if (!o) throw new AppError(404, 'NOT_FOUND', 'Stock opname tidak ditemukan');
    return structuredClone(o);
  }
  async createOpname(body: OpnameCreateBody) {
    const code = `OPN-${this.opnames.size + 1}`;
    this.opnames.set(code, {
      code,
      branch: 'JKT',
      warehouse: 'Gudang Jakarta',
      warehouseCode: body.warehouse ?? 'WH-JKT',
      date: body.date ?? '2026-10-01',
      note: body.note ?? '',
      status: 'draft',
      approvalStatus: 'draft',
      version: 1,
      startedAt: null,
      createdBy: 'Sari',
      lines: [],
      summary: { counted: 0, withVariance: 0, varianceValue: '0' },
    });
    return this.getOpname(code);
  }
  async updateOpname(code: string, body: OpnameHeaderBody, version: number) {
    const o = this.opnames.get(code)!;
    if (o.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    Object.assign(o, { date: body.date, note: body.note, version: version + 1 });
    return this.getOpname(code);
  }
  async startOpname(code: string) {
    if (this.failNext === 'start') {
      this.failNext = null;
      throw new AppError(422, 'BUSINESS_RULE', 'Tidak ada item untuk dihitung');
    }
    const o = this.opnames.get(code)!;
    Object.assign(o, { status: 'in_progress', version: o.version + 1, lines: [line('A', '10'), line('B', '4')] });
    return this.getOpname(code);
  }
  async saveCounts(code: string, body: CountsBody) {
    this.countCalls.push(body);
    const o = this.opnames.get(code)!;
    for (const c of body.counts) o.lines.find((l) => l.itemCode === c.itemCode)!.qtyCounted = c.qtyCounted;
    o.version++;
    o.summary.counted = o.lines.filter((l) => l.qtyCounted !== null).length;
    return this.getOpname(code);
  }

  async listScraps(q: ListQuery) {
    return page([...this.scraps.keys()].map((code) => ({ code })) as never[], q);
  }
  async getScrap(code: string) {
    const s = this.scraps.get(code)!;
    return { code, ...s.body, version: s.version } as unknown as Scrap;
  }
  async createScrap(body: ScrapBody) {
    const code = `SCR-${this.scraps.size + 1}`;
    this.scraps.set(code, { body, version: 1 });
    return this.getScrap(code);
  }
  async updateScrap(code: string, body: ScrapBody, version: number) {
    const s = this.scraps.get(code)!;
    if (s.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    this.scraps.set(code, { body, version: version + 1 });
    return this.getScrap(code);
  }
}

const move = (patch: Partial<MovementForm> = {}): MovementForm => ({
  type: 'out',
  itemCode: 'A',
  warehouse: 'WH-JKT',
  toWarehouse: '',
  qty: '2',
  unitCost: '',
  date: '2026-10-01',
  note: '',
  ...patch,
});
const scrapForm = (patch: Partial<ScrapForm> = {}): ScrapForm => ({ itemCode: 'A', warehouse: 'WH-JKT', qty: '1', reason: 'Rusak', date: '2026-10-01', ...patch });

let repo: FakeRepo;
let svc: InventoryService;
let keys: number;

beforeEach(() => {
  repo = new FakeRepo();
  keys = 0;
  svc = new InventoryService(repo, () => new IdempotentIntent(() => `key-${++keys}`));
});

describe('InventoryService — movements', () => {
  it('validates locally before posting (400 shape, no request)', async () => {
    const err = await svc.postMovement(move({ qty: '20' }), '10').catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ qty: 'Melebihi stok tersedia (10)' });
    expect(repo.movements).toHaveLength(0);
  });

  it('retries a lost response with the same Idempotency-Key, then starts a new intent', async () => {
    repo.failNext = 'network';
    await expect(svc.postMovement(move(), '10')).rejects.toBeInstanceOf(AppError);
    const r = await svc.postMovement(move(), '10');
    expect(r).toMatchObject({ kind: 'movement', code: 'ADJ-1' });
    await svc.postMovement(move(), '10');
    expect(repo.movements.map((m) => m.key)).toEqual(['key-1', 'key-1', 'key-2']);
    expect(repo.movements[0].body).toMatchObject({ type: 'out', qty: '2', warehouse: 'WH-JKT' });
  });

  it('a changed body gets a new key (the API refuses a reused key with another body)', async () => {
    repo.failNext = 'network';
    await expect(svc.postMovement(move(), '10')).rejects.toBeInstanceOf(AppError);
    await svc.postMovement(move({ qty: '3' }), '10');
    expect(repo.movements.map((m) => m.key)).toEqual(['key-1', 'key-2']);
  });

  it('routes transfers to the transfer endpoint', async () => {
    const r = await svc.postMovement(move({ type: 'transfer', toWarehouse: 'WH-SBY' }), '10');
    expect(r).toMatchObject({ kind: 'transfer', code: 'TRF-1', journal: { code: 'JV-1' } });
    expect(repo.transfers[0].body).toEqual({ itemCode: 'A', fromWarehouse: 'WH-JKT', toWarehouse: 'WH-SBY', qty: '2', date: '2026-10-01', note: undefined });
    expect(repo.movements).toHaveLength(0);
  });

  it('counts through the list total', async () => {
    expect(await svc.countMovements({ type: 'in' })).toBe(3);
  });
});

describe('InventoryService — stock opname', () => {
  it('creates a draft without snapshot', async () => {
    const o = await svc.createOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: ' Rutin ' });
    expect(o).toMatchObject({ code: 'OPN-1', status: 'draft', note: 'Rutin', lines: [] });
  });

  it('create → start → save counts typed for items in the snapshot', async () => {
    const { opname, failure } = await svc.createAndStartOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' }, { A: '9', Z: '1', B: '' });
    expect(failure).toBeNull();
    expect(opname.status).toBe('in_progress');
    expect(repo.countCalls).toEqual([{ counts: [{ itemCode: 'A', qtyCounted: '9' }] }]);
    expect(opname.lines.find((l) => l.itemCode === 'A')?.qtyCounted).toBe('9');
  });

  it('skips the counts request when nothing was typed', async () => {
    const { opname } = await svc.createAndStartOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' }, {});
    expect(opname.status).toBe('in_progress');
    expect(repo.countCalls).toHaveLength(0);
  });

  it('a failing later step still returns the created opname', async () => {
    repo.failNext = 'start';
    const { opname, failure } = await svc.createAndStartOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' }, { A: '1' });
    expect(opname).toMatchObject({ code: 'OPN-1', status: 'draft' });
    expect(failure).toBeInstanceOf(AppError);
  });

  it('rejects invalid counts before creating anything', async () => {
    const err = await svc.createAndStartOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' }, { A: '-1' }).catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ 'counts.A': 'Qty hitung harus angka ≥ 0' });
    expect(repo.opnames.size).toBe(0);
  });

  it('saves only changed counts and skips the request when nothing changed', async () => {
    const { opname } = await svc.createAndStartOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' }, { A: '9' });
    repo.countCalls = [];
    expect(await svc.saveCounts(opname, { A: '9' })).toBe(opname);
    const next = await svc.saveCounts(opname, { A: '8', B: '4' });
    expect(repo.countCalls).toEqual([
      {
        counts: [
          { itemCode: 'A', qtyCounted: '8' },
          { itemCode: 'B', qtyCounted: '4' },
        ],
      },
    ]);
    expect(next.summary.counted).toBe(2);
  });

  it('header edit sends the loaded version as If-Match and surfaces VERSION_CONFLICT', async () => {
    const o = await svc.createOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' });
    const saved = await svc.updateOpnameHeader(o.code, { date: '2026-10-02', note: 'Akhir bulan' }, o.version);
    expect(saved).toMatchObject({ date: '2026-10-02', note: 'Akhir bulan', version: 2 });
    const stale = await svc.updateOpnameHeader(o.code, { date: '2026-10-03', note: '' }, o.version).catch((e: unknown) => e);
    expect(stale).toMatchObject({ status: 409, code: 'VERSION_CONFLICT' });
  });
});

describe('InventoryService — scrap', () => {
  it('validates, then creates a draft', async () => {
    const err = await svc.createScrap(scrapForm({ reason: '' }), '5').catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ reason: 'Alasan scrap wajib diisi' });
    const s = await svc.createScrap(scrapForm(), '5');
    expect(s).toMatchObject({ code: 'SCR-1', version: 1, qty: '1' });
    expect(await svc.countScraps({})).toBe(1);
  });

  it('updates with the loaded version (body and If-Match); a stale version conflicts', async () => {
    await svc.createScrap(scrapForm(), null);
    const s = await svc.updateScrap('SCR-1', scrapForm({ qty: '2' }), 1, null);
    expect(s).toMatchObject({ version: 2, qty: '2' });
    expect(repo.scraps.get('SCR-1')!.body).toMatchObject({ version: 1 });
    const stale = await svc.updateScrap('SCR-1', scrapForm(), 1, null).catch((e: unknown) => e);
    expect(stale).toMatchObject({ code: 'VERSION_CONFLICT' });
  });
});

describe('InventoryService — reads', () => {
  it('allMovements walks every page, and stops when rows disappear meanwhile', async () => {
    const many = Array.from({ length: 450 }, (_, i) => ({ reference: 'M' + i }));
    const pages: number[] = [];
    let total = many.length;
    repo.listMovements = async (q: ListQuery) => {
      pages.push(q.page!);
      return { data: many.slice((q.page! - 1) * q.pageSize!, q.page! * q.pageSize!) as never[], meta: { page: q.page!, pageSize: q.pageSize!, total } };
    };
    expect((await svc.allMovements({ type: 'in' })).map((m) => m.reference)).toEqual(many.map((m) => m.reference));
    expect(pages).toEqual([1, 2, 3]);
    total = 999;
    expect(await svc.allMovements({})).toHaveLength(450);
  });

  it('passes queries through to the repository', async () => {
    expect(await svc.stock()).toEqual([]);
    expect((await svc.stockCard('A')).item.code).toBe('A');
    expect(await svc.warehouses()).toEqual([{ code: 'WH-JKT', name: 'Gudang Jakarta', branch: 'JKT' }]);
    expect((await svc.listMovements({ page: 1, pageSize: 2 })).data).toHaveLength(2);
    await svc.createOpname({ warehouse: 'WH-JKT', date: '2026-10-01', note: '' });
    expect((await svc.listOpnames({})).meta.total).toBe(1);
    expect(await svc.countOpnames({ status: 'draft' })).toBe(1);
    expect((await svc.startOpname('OPN-1')).status).toBe('in_progress');
    expect((await svc.getOpname('OPN-1')).lines).toHaveLength(2);
    await svc.createScrap(scrapForm(), null);
    expect((await svc.listScraps({})).data).toEqual([{ code: 'SCR-1' }]);
    expect((await svc.getScrap('SCR-1')).code).toBe('SCR-1');
  });

  it('rejects an invalid opname header before any request', async () => {
    const err = await svc.createOpname({ warehouse: '', date: 'kemarin', note: '' }).catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ date: 'Tanggal tidak valid' });
    const err2 = await svc.updateOpnameHeader('OPN-1', { date: 'x', note: '' }, 1).catch((e: unknown) => e);
    expect(fieldErrors(err2)).toEqual({ date: 'Tanggal tidak valid' });
    expect(repo.opnames.size).toBe(0);
  });
});
