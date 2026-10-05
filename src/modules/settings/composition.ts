import type { HttpPort } from '../../shared/application';
import { OpeningBalancesService } from './application/opening-balances.service';
import { SettingsService } from './application/settings.service';
import { HttpOpeningBalanceRepository, HttpSettingsRepository } from './infrastructure/http-settings.repository';

/** Wires the settings module; called only from the app's composition root. */
export function createSettingsModule(http: HttpPort) {
  return {
    settings: new SettingsService(new HttpSettingsRepository(http)),
    opening: new OpeningBalancesService(new HttpOpeningBalanceRepository(http)),
  };
}
