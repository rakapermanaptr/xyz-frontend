import type { HttpPort } from '../../shared/application';
import { AccountingService } from './application/accounting.service';
import { HttpAccountingRepository } from './infrastructure/http-accounting.repository';

/** Wires the accounting module; called only from the app's composition root. */
export function createAccountingModule(http: HttpPort): AccountingService {
  return new AccountingService(new HttpAccountingRepository(http));
}
