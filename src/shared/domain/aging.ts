import { Money } from './money';

/** GET /reports/ap-aging and /reports/ar-aging. */
export interface AgingReport {
  asOf: string;
  rows: { partyCode: string; party: string; total: string; buckets: Record<string, string> }[];
  totals: Record<string, string> & { total: string; current: string };
}

/** Outstanding past due date: everything except the `current` bucket. */
export function overdueAmount(aging: AgingReport): Money {
  return Money.of(aging.totals.total).sub(Money.of(aging.totals.current ?? '0'));
}
