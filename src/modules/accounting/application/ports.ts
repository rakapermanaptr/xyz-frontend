import type { ListQuery, Page } from '../../../shared/application';
import type {
  AccountOption,
  BalanceSheet,
  FiscalPeriod,
  Journal,
  journalPayload,
  JournalRow,
  PeriodText,
  ProfitLoss,
  TrialBalance,
} from '../domain/accounting';

export type JournalBody = ReturnType<typeof journalPayload>;
export interface ReverseBody {
  date?: string;
  description?: string;
}

export interface AccountingRepository {
  listJournals(q: ListQuery): Promise<Page<JournalRow>>;
  getJournal(code: string): Promise<Journal>;
  createJournal(body: JournalBody): Promise<Journal>;
  /** `version` goes as If-Match. */
  updateJournal(code: string, body: JournalBody, version: number): Promise<Journal>;
  reverseJournal(code: string, body: ReverseBody): Promise<Journal>;
  postableAccounts(): Promise<AccountOption[]>;

  listPeriods(year?: number): Promise<FiscalPeriod[]>;
  closePeriod(period: PeriodText): Promise<FiscalPeriod>;
  reopenPeriod(period: PeriodText): Promise<FiscalPeriod>;

  trialBalance(period: PeriodText, branch?: string): Promise<TrialBalance>;
  profitLoss(period: PeriodText, compare: 'mom' | 'yoy', branch?: string): Promise<ProfitLoss>;
  balanceSheet(asOf: string, branch?: string): Promise<BalanceSheet>;
}
