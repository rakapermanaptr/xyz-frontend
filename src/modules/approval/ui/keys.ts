/** Query keys of the approval module. Document keys are rooted at the API resource name. */
export const approvalKeys = {
  all: ['approvals'] as const,
  inbox: ['approvals', 'inbox'] as const,
  history: (type: string, code: string) => ['approvals', 'history', type, code] as const,
};
