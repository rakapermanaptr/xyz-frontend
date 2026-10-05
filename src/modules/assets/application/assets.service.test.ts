import { describe, expect, it } from 'vitest';
import { AppError, fieldErrors, IdempotentIntent } from '../../../shared/application';
import type { AssetForm, FixedAsset } from '../domain/assets';
import { AssetsService } from './assets.service';
import type { AssetBody, AssetsRepository } from './ports';

/** In-memory API double: If-Match versions and once-per-period depreciation with key replay. */
class FakeRepo implements AssetsRepository {
  assets = new Map<string, FixedAsset>();
  runs = new Map<string, string>(); // period → key
  posts = 0;
  loseNextResponse = false;

  private view(code: string, b: AssetBody, version: number): FixedAsset {
    return { ...b, code, version } as unknown as FixedAsset;
  }
  async list() {
    return { data: [...this.assets.values()], meta: { total: this.assets.size, cost: '0.00', accumulated: '0.00', bookValue: '0.00' } };
  }
  async get(code: string) {
    const a = this.assets.get(code);
    if (!a) throw new AppError(404, 'NOT_FOUND', 'Aset tidak ditemukan');
    return a;
  }
  async scheduleByYear(code: string) {
    return { code, view: 'year' as const, firstPeriod: '2022-05', lastPeriod: '2030-04', monthly: '1.00', rows: [] };
  }
  async scheduleByMonth(code: string) {
    return { code, view: 'month' as const, firstPeriod: '2022-05', lastPeriod: '2030-04', monthly: '1.00', rows: [] };
  }
  async create(body: AssetBody) {
    const code = `FA-${String(this.assets.size + 1).padStart(4, '0')}`;
    const a = this.view(code, body, 1);
    this.assets.set(code, a);
    return a;
  }
  async update(code: string, body: AssetBody, version: number) {
    const cur = await this.get(code);
    if (cur.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    const a = this.view(code, body, version + 1);
    this.assets.set(code, a);
    return a;
  }
  async listRuns() {
    return [];
  }
  async runDepreciation(period: string, key: string) {
    const prev = this.runs.get(period);
    if (prev && prev !== key) throw new AppError(422, 'BUSINESS_RULE', `Penyusutan periode ${period} sudah pernah dijalankan`);
    if (!prev) {
      this.runs.set(period, key);
      this.posts++;
    }
    if (this.loseNextResponse) {
      this.loseNextResponse = false;
      throw AppError.network();
    }
    return { period, runs: [{ branch: 'JKT', amount: '10.00', journal: 'JV-1' }], total: '10.00' };
  }
}

const form: AssetForm = { name: 'Laptop', category: 'Komputer', acquisitionDate: '2026-01-10', cost: '12000000', residual: '0', lifeYears: '5', branch: 'JKT' };
let n = 0;
const keys = () => new IdempotentIntent(() => 'key-' + ++n);

describe('AssetsService', () => {
  it('validates locally before calling the API', async () => {
    const repo = new FakeRepo();
    const e = await new AssetsService(repo).create({ ...form, cost: '0' }).catch((x) => x);
    expect(fieldErrors(e)).toEqual({ cost: 'Harga perolehan harus lebih dari 0' });
    expect(repo.assets.size).toBe(0);
  });

  it('creates and updates with the loaded version (VERSION_CONFLICT otherwise)', async () => {
    const svc = new AssetsService(new FakeRepo());
    const a = await svc.create(form);
    const u = await svc.update(a.code, { ...form, name: 'Laptop 2' }, a.version);
    expect(u.version).toBe(2);
    await expect(svc.update(a.code, form, 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    expect((await svc.list()).meta.total).toBe(1);
    expect((await svc.get(a.code)).name).toBe('Laptop 2');
  });

  it('runs depreciation once even when the response is lost and the user retries', async () => {
    const repo = new FakeRepo();
    const svc = new AssetsService(repo, keys);
    repo.loseNextResponse = true;
    await expect(svc.runDepreciation('2026-09')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    await expect(svc.runDepreciation('2026-09')).resolves.toMatchObject({ total: '10.00' });
    expect(repo.posts).toBe(1);
    // A later, separate attempt for the same period is a new intent → the API refuses it.
    await expect(svc.runDepreciation('2026-09')).rejects.toMatchObject({ status: 422 });
  });

  it('rejects a malformed period locally', async () => {
    const e = await new AssetsService(new FakeRepo()).runDepreciation('2026-13').catch((x) => x);
    expect(fieldErrors(e)).toEqual({ period: 'Pilih periode' });
  });

  it('passes schedules and runs through', async () => {
    const svc = new AssetsService(new FakeRepo());
    expect((await svc.scheduleByYear('FA-1')).view).toBe('year');
    expect((await svc.scheduleByMonth('FA-1')).view).toBe('month');
    expect(await svc.listRuns(2026)).toEqual([]);
  });
});
