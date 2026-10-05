import type { HttpPort } from '../../shared/application';
import { DashboardService } from './application/dashboard.service';
import { HttpDashboardRepository } from './infrastructure/http-dashboard.repository';

/** Wires the dashboard module; called only from the app's composition root. */
export function createDashboardModule(http: HttpPort): DashboardService {
  return new DashboardService(new HttpDashboardRepository(http));
}
