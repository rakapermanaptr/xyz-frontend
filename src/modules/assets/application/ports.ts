import type { AssetList, assetPayload, DepreciationResult, DepreciationRun, FixedAsset, Schedule, ScheduleMonthRow, ScheduleYearRow } from '../domain/assets';

export type AssetBody = ReturnType<typeof assetPayload>;

export interface AssetQuery {
  q?: string;
  category?: string;
  branch?: string;
  asOf?: string;
}

export interface AssetsRepository {
  list(q: AssetQuery): Promise<AssetList>;
  get(code: string): Promise<FixedAsset>;
  scheduleByYear(code: string): Promise<Schedule<ScheduleYearRow>>;
  scheduleByMonth(code: string): Promise<Schedule<ScheduleMonthRow>>;
  create(body: AssetBody): Promise<FixedAsset>;
  /** `version` goes as If-Match. */
  update(code: string, body: AssetBody, version: number): Promise<FixedAsset>;
  listRuns(year?: number): Promise<DepreciationRun[]>;
  runDepreciation(period: string, idempotencyKey: string): Promise<DepreciationResult>;
}
