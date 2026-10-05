import type { HttpPort } from '../../shared/application';
import { InventoryService } from './application/inventory.service';
import { HttpInventoryRepository } from './infrastructure/http-inventory.repository';

/** Wires the inventory module; called only from the app's composition root. */
export function createInventoryModule(http: HttpPort): InventoryService {
  return new InventoryService(new HttpInventoryRepository(http));
}
