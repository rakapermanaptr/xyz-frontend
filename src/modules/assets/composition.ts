import type { HttpPort } from '../../shared/application';
import { AssetsService } from './application/assets.service';
import { HttpAssetsRepository } from './infrastructure/http-assets.repository';

/** Wires the fixed-assets module; called only from the app's composition root. */
export function createAssetsModule(http: HttpPort): AssetsService {
  return new AssetsService(new HttpAssetsRepository(http));
}
