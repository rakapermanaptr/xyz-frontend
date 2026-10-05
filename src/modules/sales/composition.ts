import type { HttpPort } from '../../shared/application';
import { SalesService } from './application/sales.service';
import { HttpSalesRepository } from './infrastructure/http-sales.repository';

/** Wires the sales module; called only from the app's composition root. */
export function createSalesModule(http: HttpPort): SalesService {
  return new SalesService(new HttpSalesRepository(http));
}
