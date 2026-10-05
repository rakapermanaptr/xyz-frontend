/** TanStack Query keys, rooted at the API resource names. */
export const assetKeys = {
  all: ['fixed-assets'] as const,
  list: (q: object) => ['fixed-assets', 'list', q] as const,
  detail: (code: string) => ['fixed-assets', 'detail', code] as const,
  schedule: (code: string, view: string) => ['fixed-assets', 'schedule', code, view] as const,
  runs: ['depreciation-runs'] as const,
};
