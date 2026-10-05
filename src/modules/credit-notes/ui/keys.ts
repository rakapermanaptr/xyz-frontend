/** TanStack Query keys, rooted at the API resource name. */
export const cnKeys = {
  all: ['credit-notes'] as const,
  list: (q: object) => ['credit-notes', 'list', q] as const,
  counts: (q: object) => ['credit-notes', 'counts', q] as const,
  detail: (code: string) => ['credit-notes', 'detail', code] as const,
  targets: (type: string, branch?: string) => ['credit-notes', 'targets', type, branch ?? ''] as const,
  target: (type: string, code: string) => ['credit-notes', 'target', type, code] as const,
  invoiceLines: (code: string) => ['credit-notes', 'invoice-lines', code] as const,
};

/** A posted credit note changes the referenced invoice/payable, stock (returns), journals, reports. */
export const POST_EFFECTS = [cnKeys.all, ['invoices'], ['payables'], ['stock'], ['stock-movements'], ['journals'], ['reports'], ['dashboard']] as const;
