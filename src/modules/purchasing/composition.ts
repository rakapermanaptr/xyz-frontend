import type { HttpPort } from '../../shared/application';
import { PurchasingService } from './application/purchasing.service';
import { HttpPurchasingRepository } from './infrastructure/http-purchasing.repository';

/** Wires the purchasing module; called only from the app's composition root. */
export function createPurchasingModule(http: HttpPort): PurchasingService {
  return new PurchasingService(new HttpPurchasingRepository(http));
}
