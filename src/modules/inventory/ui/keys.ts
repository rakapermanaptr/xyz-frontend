/**
 * TanStack Query keys. Stock lives under the `stock` root (shared with the sales module's
 * availability query), documents under their API resource name so the approval module can
 * invalidate them (`['stock-opnames']`, `['scraps']`).
 */
export const stockKeys = {
  all: ['stock'] as const,
  list: (q: object) => ['stock', 'list', q] as const,
  card: (code: string, q: object) => ['stock', 'card', code, q] as const,
  warehouses: ['warehouses'] as const,
};
export const movementKeys = {
  all: ['stock-movements'] as const,
  list: (q: object) => ['stock-movements', 'list', q] as const,
  counts: (q: object) => ['stock-movements', 'counts', q] as const,
};
export const opnameKeys = {
  all: ['stock-opnames'] as const,
  list: (q: object) => ['stock-opnames', 'list', q] as const,
  counts: (q: object) => ['stock-opnames', 'counts', q] as const,
  detail: (code: string) => ['stock-opnames', 'detail', code] as const,
};
export const scrapKeys = {
  all: ['scraps'] as const,
  list: (q: object) => ['scraps', 'list', q] as const,
  counts: (q: object) => ['scraps', 'counts', q] as const,
  detail: (code: string) => ['scraps', 'detail', code] as const,
};

/** Everything a posted stock change can move: positions, cards, movements, item cost, journals. */
export const STOCK_EFFECTS = [stockKeys.all, movementKeys.all, ['items'], ['journals']] as const;
