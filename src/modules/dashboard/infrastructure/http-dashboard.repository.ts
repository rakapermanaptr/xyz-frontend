import type { HttpPort } from '../../../shared/application';
import type { DashboardQuery, DashboardRepository } from '../application/ports';
import type { DashboardSummary } from '../domain/dashboard';

/** Dashboard over REST; the response already matches the domain type. */
export class HttpDashboardRepository implements DashboardRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  summary(q: DashboardQuery) {
    return this.http.get<DashboardSummary>('/dashboard/summary', {
      query: { branch: q.branch, period: q.period },
    });
  }
}
