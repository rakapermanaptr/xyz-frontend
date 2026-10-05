/**
 * TanStack Query keys, rooted at the API resource name so the approval module can invalidate a
 * document type by its resource (`['purchase-orders']`, `['payables']`).
 */
export const poKeys = {
  all: ['purchase-orders'] as const,
  list: (q: object) => ['purchase-orders', 'list', q] as const,
  counts: (q: object) => ['purchase-orders', 'counts', q] as const,
  detail: (code: string) => ['purchase-orders', 'detail', code] as const,
  receivable: ['purchase-orders', 'receivable'] as const,
};
export const grnKeys = {
  all: ['goods-receipts'] as const,
  list: (q: object) => ['goods-receipts', 'list', q] as const,
  counts: (q: object) => ['goods-receipts', 'counts', q] as const,
  detail: (code: string) => ['goods-receipts', 'detail', code] as const,
};
export const apKeys = {
  all: ['payables'] as const,
  list: (q: object) => ['payables', 'list', q] as const,
  counts: (q: object) => ['payables', 'counts', q] as const,
  detail: (code: string) => ['payables', 'detail', code] as const,
  billable: (supplier: string) => ['payables', 'billable', supplier] as const,
  aging: (branch?: string) => ['reports', 'ap-aging', branch ?? 'own'] as const,
};
