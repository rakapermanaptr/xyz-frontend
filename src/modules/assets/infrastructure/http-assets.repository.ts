import type { HttpPort } from '../../../shared/application';
import type { AssetBody, AssetQuery, AssetsRepository } from '../application/ports';
import type { AssetList, DepreciationResult, DepreciationRun, FixedAsset, Schedule, ScheduleMonthRow, ScheduleYearRow } from '../domain/assets';

const enc = encodeURIComponent;

/** Fixed assets over REST. Response JSON already matches the domain types field for field. */
export class HttpAssetsRepository implements AssetsRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  list(q: AssetQuery) {
    return this.http.get<AssetList>('/fixed-assets', { query: q });
  }
  get(code: string) {
    return this.http.get<FixedAsset>(`/fixed-assets/${enc(code)}`);
  }
  scheduleByYear(code: string) {
    return this.http.get<Schedule<ScheduleYearRow>>(`/fixed-assets/${enc(code)}/schedule`, { query: { view: 'year' } });
  }
  scheduleByMonth(code: string) {
    return this.http.get<Schedule<ScheduleMonthRow>>(`/fixed-assets/${enc(code)}/schedule`, { query: { view: 'month' } });
  }
  create(body: AssetBody) {
    return this.http.post<FixedAsset>('/fixed-assets', { body });
  }
  update(code: string, body: AssetBody, version: number) {
    return this.http.put<FixedAsset>(`/fixed-assets/${enc(code)}`, { body, ifMatch: version });
  }
  async listRuns(year?: number) {
    return (await this.http.get<{ data: DepreciationRun[] }>('/depreciation-runs', { query: { year } })).data;
  }
  runDepreciation(period: string, idempotencyKey: string) {
    return this.http.post<DepreciationResult>('/depreciation-runs', { body: { period }, idempotencyKey });
  }
}
