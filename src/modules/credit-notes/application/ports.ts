import type { ListQuery, Page } from '../../../shared/application';
import type { CreditNote, creditNotePayload, CreditNoteRow, CreditNoteType, CreditTarget, PostResult, ReturnableLine } from '../domain/credit-notes';

export type CreditNoteBody = ReturnType<typeof creditNotePayload>;

export interface CreditNoteRepository {
  list(q: ListQuery): Promise<Page<CreditNoteRow>>;
  get(code: string): Promise<CreditNote>;
  create(body: CreditNoteBody): Promise<CreditNote>;
  /** `version` goes as If-Match. */
  update(code: string, body: CreditNoteBody, version: number): Promise<CreditNote>;
  post(code: string, idempotencyKey: string): Promise<PostResult>;
  /** Invoices (AR) or payables (AP) of the branch, newest first. */
  targets(type: CreditNoteType, branch?: string): Promise<CreditTarget[]>;
  target(type: CreditNoteType, code: string): Promise<CreditTarget>;
  invoiceLines(code: string): Promise<ReturnableLine[]>;
}
