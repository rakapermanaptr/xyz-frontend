export const ROLES = ['data_entry', 'spv', 'manager', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  data_entry: 'Data Entry',
  spv: 'SPV',
  manager: 'Manager',
  admin: 'Admin',
};

/** Branch codes; `ALL` is the cross-branch filter available to Manager and Admin. */
export type BranchCode = 'JKT' | 'SBY' | 'BOD';
export type BranchFilter = BranchCode | 'ALL';

/** Manager and Admin see every branch and pick one; other roles are pinned to their own. */
export function canPickBranch(role: Role): boolean {
  return role === 'manager' || role === 'admin';
}
