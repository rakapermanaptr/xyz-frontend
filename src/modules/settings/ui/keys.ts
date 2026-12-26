/** TanStack Query keys, rooted at the API resource names. */
export const settingsKeys = {
  users: ['users'] as const,
  roles: ['roles'] as const,
  matrix: ['access-matrix'] as const,
  company: ['company'] as const,
  brand: ['company', 'brand'] as const,
  postingMap: ['posting-accounts'] as const,
  metrics: ['metrics'] as const,
};
