import type { DashboardQuery, DashboardRepository } from './ports';

/** Read-only use case: the dashboard numbers, computed server-side from real postings. */
export class DashboardService {
  private readonly repo: DashboardRepository;

  constructor(repo: DashboardRepository) {
    this.repo = repo;
  }

  summary(q: DashboardQuery = {}) {
    if (q.period !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(q.period)) {
      return Promise.reject(new RangeError('periode tidak valid: ' + q.period));
    }
    return this.repo.summary(q);
  }
}
