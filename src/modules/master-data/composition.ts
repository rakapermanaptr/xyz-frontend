import type { HttpPort } from '../../shared/application';
import { MasterDataService } from './application/master-data.service';
import { HttpMasterRepository } from './infrastructure/http-master.repository';

/** Wires the master-data module; called only from the app's composition root. */
export function createMasterDataModule(http: HttpPort): MasterDataService {
  return new MasterDataService(new HttpMasterRepository(http));
}
