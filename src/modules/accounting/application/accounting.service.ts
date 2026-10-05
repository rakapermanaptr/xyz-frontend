import { AppError, isAppError, type ListQuery } from '../../../shared/application';
import { formFieldOf, journalPayload, validateJournal, type FieldErrors, type JournalForm, type PeriodText } from '../domain/accounting';
import type { AccountingRepository, ReverseBody } from './ports';

/** Local validation failure, shaped like the API's 400 so the UI handles both the same way. */
function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length === 0) return;
  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

/** Server line errors point at the posted (blank-free) lines; re-point them at the form rows. */
function remapLineErrors(form: JournalForm, e: unknown): never {
  if (isAppError(e) && e.details?.length) {
    throw new AppError(
      e.status,
      e.code,
      e.message,
      e.details.map((d) => ({ ...d, field: d.field ? formFieldOf(form, d.field) : d.field })),
      e.traceId,
    );
  }
  throw e;
}

/** Use cases of accounting: manual journals, fiscal periods and financial reports. */
export class AccountingService {
  private readonly repo: AccountingRepository;

  constructor(repo: AccountingRepository) {
    this.repo = repo;
  }

  // ----- Journals -----
  listJournals(q: ListQuery) {
    return this.repo.listJournals(q);
  }
  async countJournals(q: ListQuery): Promise<number> {
    return (await this.repo.listJournals({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  getJournal(code: string) {
    return this.repo.getJournal(code);
  }
  postableAccounts() {
    return this.repo.postableAccounts();
  }

  /** Saved as Draft; it reaches the ledger only after SPV → Manager approval. */
  async createJournal(form: JournalForm) {
    assertValid(validateJournal(form));
    return this.repo.createJournal(journalPayload(form)).catch((e) => remapLineErrors(form, e));
  }

  /** Optimistic lock: the version that was loaded goes as If-Match. */
  async updateJournal(code: string, form: JournalForm, version: number) {
    assertValid(validateJournal(form));
    return this.repo.updateJournal(code, journalPayload(form, version), version).catch((e) => remapLineErrors(form, e));
  }

  /** Manager only: posts a mirrored entry dated `body.date` (default today) into an open period. */
  reverseJournal(code: string, body: ReverseBody = {}) {
    return this.repo.reverseJournal(code, { date: body.date || undefined, description: body.description?.trim() || undefined });
  }

  // ----- Periods -----
  listPeriods(year?: number) {
    return this.repo.listPeriods(year);
  }
  closePeriod(period: PeriodText) {
    return this.repo.closePeriod(period);
  }
  reopenPeriod(period: PeriodText) {
    return this.repo.reopenPeriod(period);
  }

  // ----- Reports -----
  trialBalance(period: PeriodText, branch?: string) {
    return this.repo.trialBalance(period, branch);
  }
  profitLoss(period: PeriodText, compare: 'mom' | 'yoy' = 'mom', branch?: string) {
    return this.repo.profitLoss(period, compare, branch);
  }
  balanceSheet(asOf: string, branch?: string) {
    return this.repo.balanceSheet(asOf, branch);
  }
}
