import type { HttpPort, ListQuery, Page } from '../../../shared/application';
import type { AccountingRepository, JournalBody, ReverseBody } from '../application/ports';
import type { AccountOption, BalanceSheet, FiscalPeriod, Journal, JournalRow, PeriodText, ProfitLoss, TrialBalance } from '../domain/accounting';

const enc = encodeURIComponent;

/** Accounting over REST. Response JSON already matches the domain types field for field. */
export class HttpAccountingRepository implements AccountingRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  listJournals(q: ListQuery) {
    return this.http.get<Page<JournalRow>>('/journals', { query: q });
  }
  getJournal(code: string) {
    return this.http.get<Journal>(`/journals/${enc(code)}`);
  }
  createJournal(body: JournalBody) {
    return this.http.post<Journal>('/journals', { body });
  }
  updateJournal(code: string, body: JournalBody, version: number) {
    return this.http.put<Journal>(`/journals/${enc(code)}`, { body, ifMatch: version });
  }
  reverseJournal(code: string, body: ReverseBody) {
    return this.http.post<Journal>(`/journals/${enc(code)}/reverse`, { body });
  }
  async postableAccounts() {
    return (await this.http.get<{ data: AccountOption[] }>('/accounts', { query: { active: 'true' } })).data;
  }

  async listPeriods(year?: number) {
    return (await this.http.get<{ data: FiscalPeriod[] }>('/periods', { query: { year } })).data;
  }
  closePeriod(period: PeriodText) {
    return this.http.post<FiscalPeriod>(`/periods/${enc(period)}/close`);
  }
  reopenPeriod(period: PeriodText) {
    return this.http.post<FiscalPeriod>(`/periods/${enc(period)}/reopen`);
  }

  trialBalance(period: PeriodText, branch?: string) {
    return this.http.get<TrialBalance>('/reports/trial-balance', { query: { period, branch } });
  }
  profitLoss(period: PeriodText, compare: 'mom' | 'yoy', branch?: string) {
    return this.http.get<ProfitLoss>('/reports/profit-loss', { query: { period, compare, branch } });
  }
  balanceSheet(asOf: string, branch?: string) {
    return this.http.get<BalanceSheet>('/reports/balance-sheet', { query: { asOf, branch } });
  }
}
