// ---------- GET /metrics (in-memory, since the API process started) ----------

export interface RouteMetric {
  route: string;
  count: number;
  /** 0..1, failed requests as the API counts them (5xx, plus domain errors it records as 500). */
  errorRate: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
}

export interface MetricsSnapshot {
  routes: RouteMetric[];
  /** "YYYY-MM-DDTHH" (UTC hour) → postings */
  postingsPerHour: Record<string, number>;
}

export type MetricsSort = 'count' | 'p95' | 'errors';

export function sortRoutes(routes: RouteMetric[], by: MetricsSort): RouteMetric[] {
  const key = (r: RouteMetric) => (by === 'count' ? r.count : by === 'p95' ? r.p95Ms : r.errorRate * r.count);
  return [...routes].sort((a, b) => key(b) - key(a) || a.route.localeCompare(b.route));
}

/** Totals over every route; the error rate is weighted by request count. */
export function metricsSummary(m: MetricsSnapshot) {
  const requests = m.routes.reduce((s, r) => s + r.count, 0);
  const errors = m.routes.reduce((s, r) => s + Math.round(r.errorRate * r.count), 0);
  const slowest = m.routes.reduce<RouteMetric | null>((a, r) => (!a || r.p95Ms > a.p95Ms ? r : a), null);
  const postings = Object.values(m.postingsPerHour).reduce((s, n) => s + n, 0);
  return {
    requests,
    errors,
    errorRate: requests ? errors / requests : 0,
    slowest,
    postings,
  };
}

/** Busiest hours first is noise; chronological reads better (oldest → newest). */
export function postingHours(m: MetricsSnapshot): { hour: string; count: number }[] {
  return Object.entries(m.postingsPerHour)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hour, count]) => ({ hour, count }));
}

export function formatMs(ms: number): string {
  return ms >= 1000 ? (ms / 1000).toFixed(2).replace('.', ',') + ' s' : Math.round(ms) + ' ms';
}

export function formatPct(ratio: number): string {
  return (ratio * 100).toFixed(1).replace('.', ',') + '%';
}

/** Flags a route for attention: p95 above 500 ms, or more than 1% errors over at least 20 requests. */
export function routeHealth(r: RouteMetric): 'ok' | 'slow' | 'failing' {
  if (r.errorRate > 0.01 && r.count >= 20) return 'failing';
  if (r.p95Ms > 500) return 'slow';
  return 'ok';
}
