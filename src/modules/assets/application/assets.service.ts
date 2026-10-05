import { AppError, IdempotentIntent } from '../../../shared/application';
import { assetPayload, validateAsset, type AssetForm, type FieldErrors } from '../domain/assets';
import type { AssetQuery, AssetsRepository } from './ports';

/** Local validation failure, shaped like the API's 400 so the UI handles both the same way. */
function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length === 0) return;
  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

/** Use cases of fixed assets: register, edit, schedule and the monthly depreciation run. */
export class AssetsService {
  private readonly repo: AssetsRepository;
  private readonly run: IdempotentIntent;

  constructor(repo: AssetsRepository, newIntent: () => IdempotentIntent = () => new IdempotentIntent()) {
    this.repo = repo;
    this.run = newIntent();
  }

  list(q: AssetQuery = {}) {
    return this.repo.list(q);
  }
  get(code: string) {
    return this.repo.get(code);
  }
  scheduleByYear(code: string) {
    return this.repo.scheduleByYear(code);
  }
  scheduleByMonth(code: string) {
    return this.repo.scheduleByMonth(code);
  }

  async create(form: AssetForm) {
    assertValid(validateAsset(form));
    return this.repo.create(assetPayload(form));
  }

  /** Optimistic lock: the version that was loaded goes as If-Match. */
  async update(code: string, form: AssetForm, version: number) {
    assertValid(validateAsset(form));
    return this.repo.update(code, assetPayload(form, version), version);
  }

  listRuns(year?: number) {
    return this.repo.listRuns(year);
  }

  /**
   * Posts one depreciation journal per branch for `period`. Idempotent: a retry of the same
   * period (double click, lost response) reuses its key and is posted once.
   */
  async runDepreciation(period: string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) assertValid({ period: 'Pilih periode' });
    const body = { period };
    const r = await this.repo.runDepreciation(period, this.run.keyFor(body));
    this.run.done();
    return r;
  }
}
