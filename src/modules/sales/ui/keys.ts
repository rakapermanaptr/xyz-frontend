/**
 * TanStack Query keys, rooted at the API resource name so the approval module can invalidate a
 * document type by its resource (`['sales-orders']`, `['invoices']`).
 */
export const soKeys = {
  all: ['sales-orders'] as const,
  list: (q: object) => ['sales-orders', 'list', q] as const,
  counts: (q: object) => ['sales-orders', 'counts', q] as const,
  detail: (code: string) => ['sales-orders', 'detail', code] as const,
  deliverable: ['sales-orders', 'deliverable'] as const,
};
export const doKeys = {
  all: ['delivery-orders'] as const,
  list: (q: object) => ['delivery-orders', 'list', q] as const,
  counts: (q: object) => ['delivery-orders', 'counts', q] as const,
  detail: (code: string) => ['delivery-orders', 'detail', code] as const,
  print: (code: string) => ['delivery-orders', 'print', code] as const,
};
export const invKeys = {
  all: ['invoices'] as const,
  list: (q: object) => ['invoices', 'list', q] as const,
  counts: (q: object) => ['invoices', 'counts', q] as const,
  detail: (code: string) => ['invoices', 'detail', code] as const,
  print: (code: string) => ['invoices', 'print', code] as const,
  billable: (branch?: string) => ['invoices', 'billable', branch ?? 'own'] as const,
  aging: (branch?: string) => ['reports', 'ar-aging', branch ?? 'own'] as const,
};
/** Stock changes on approval (reservation), dispatch and cancel. */
export const stockKeys = { available: ['stock', 'available'] as const };
export const qtKeys = {
  all: ['quotations'] as const,
  defaults: ['quotations', 'defaults'] as const,
  list: (q: object) => ['quotations', 'list', q] as const,
  counts: (q: object) => ['quotations', 'counts', q] as const,
  detail: (code: string, rev: number | null = null) => ['quotations', 'detail', code, rev ?? 'latest'] as const,
  print: (code: string, rev: number | null) => ['quotations', 'print', code, rev ?? 'latest'] as const,
};
