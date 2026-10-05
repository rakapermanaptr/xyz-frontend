import type { DashboardSummary } from '../domain/dashboard';

export interface DashboardQuery {
  /** `ALL|JKT|SBY|BOD` for Manager/Admin; omitted for pinned roles (the server filters). */
  branch?: string;
  /** `YYYY-MM`; omitted = the current month. */
  period?: string;
}

export interface DashboardRepository {
  summary(q: DashboardQuery): Promise<DashboardSummary>;
}
