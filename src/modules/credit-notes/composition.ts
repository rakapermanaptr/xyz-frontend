import type { HttpPort } from '../../shared/application';
import { CreditNoteService } from './application/credit-notes.service';
import { HttpCreditNoteRepository } from './infrastructure/http-credit-notes.repository';

/** Wires the credit-notes module; called only from the app's composition root. */
export function createCreditNotesModule(http: HttpPort): CreditNoteService {
  return new CreditNoteService(new HttpCreditNoteRepository(http));
}
