/** TanStack Query keys, rooted at the API resource name. */
export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (period: string, branch?: string) => ['dashboard', 'summary', period, branch ?? ''] as const,
};
