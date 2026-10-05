import { IdempotentIntent } from '../../../shared/application';
import { openingGlPayload, openingStockPayload, validateOpeningGl, validateOpeningStock, type OpeningGlForm, type OpeningStockForm } from '../domain/opening-balances';
import type { OpeningBalanceRepository } from './ports';
import { assertValid } from './settings.service';

/**
 * Go-live opening balances. Each import posts immediately (no approval), so a retry of the same
 * body (double click, lost response) reuses its Idempotency-Key.
 */
export class OpeningBalancesService {
  private readonly repo: OpeningBalanceRepository;
  private readonly stock: IdempotentIntent;
  private readonly gl: IdempotentIntent;

  constructor(repo: OpeningBalanceRepository, newIntent: () => IdempotentIntent = () => new IdempotentIntent()) {
    this.repo = repo;
    this.stock = newIntent();
    this.gl = newIntent();
  }

  async importStock(form: OpeningStockForm) {
    assertValid(validateOpeningStock(form));
    const body = openingStockPayload(form);
    const r = await this.repo.importStock(body, this.stock.keyFor(body));
    this.stock.done();
    return r;
  }

  async importGl(form: OpeningGlForm) {
    assertValid(validateOpeningGl(form));
    const body = openingGlPayload(form);
    const r = await this.repo.importGl(body, this.gl.keyFor(body));
    this.gl.done();
    return r;
  }
}
