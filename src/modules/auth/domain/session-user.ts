import type { AccessMap, BranchCode, Role } from '../../../shared/domain';

/** Profile of the logged-in user as returned by POST /auth/login, /auth/refresh and GET /auth/me. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  roleLabel: string;
  branch: BranchCode;
  branchName: string;
  lastLoginAt: string | null;
  access: AccessMap;
}

const AVATAR_COLORS: Record<Role, string> = {
  data_entry: '#0891B2',
  spv: '#D97706',
  manager: '#3B5BF6',
  admin: '#7C3AED',
};

/** "Dewi Kusuma" → "DK". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

export function avatarColor(role: Role): string {
  return AVATAR_COLORS[role] ?? '#64748B';
}
