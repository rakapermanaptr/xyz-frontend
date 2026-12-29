/** TanStack Query keys of the master-data module (invalidate by the `all` prefix after writes). */
export const customerKeys = {
  all: ['customers'] as const,
  list: (q: object) => ['customers', 'list', q] as const,
  count: (q: object) => ['customers', 'count', q] as const,
  detail: (code: string) => ['customers', 'detail', code] as const,
  options: ['customers', 'options'] as const,
};
export const supplierKeys = {
  all: ['suppliers'] as const,
  list: (q: object) => ['suppliers', 'list', q] as const,
  detail: (code: string) => ['suppliers', 'detail', code] as const,
  options: ['suppliers', 'options'] as const,
};
export const accountKeys = { all: ['accounts'] as const };
export const itemCategoryKeys = { all: ['item-categories'] as const };
export const itemKeys = {
  all: ['items'] as const,
  options: ['items', 'options'] as const,
  detail: (code: string) => ['items', 'detail', code] as const,
};
