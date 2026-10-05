/**
 * TanStack Query keys, rooted at the API resource name so the approval module can invalidate
 * journals (`['journals']`) and master-data edits refresh the account picker (`['accounts']`).
 */
export const journalKeys = {
  all: ['journals'] as const,
  list: (q: object) => ['journals', 'list', q] as const,
  counts: (q: object) => ['journals', 'counts', q] as const,
  detail: (code: string) => ['journals', 'detail', code] as const,
};
export const accountOptionKeys = { postable: ['accounts', 'postable'] as const };
export const periodKeys = { all: ['periods'] as const, list: (year?: number) => ['periods', year ?? 'all'] as const };
export const reportKeys = {
  all: ['reports'] as const,
  trialBalance: (period: string, branch?: string) => ['reports', 'trial-balance', period, branch ?? ''] as const,
  profitLoss: (period: string, compare: string, branch?: string) => ['reports', 'profit-loss', period, compare, branch ?? ''] as const,
  balanceSheet: (asOf: string, branch?: string) => ['reports', 'balance-sheet', asOf, branch ?? ''] as const,
};

/** A posted journal (approval, reversal) moves every report and the period's balances. */
export const LEDGER_EFFECTS = [journalKeys.all, reportKeys.all] as const;
