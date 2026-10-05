import { ROLE_LABELS, ROLES, type Role } from '../../../shared/domain';

export type FieldErrors = Record<string, string>;

// ---------- GET /users ----------

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  branch: string;
  branchName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  version: number;
}

export interface RoleProfile {
  key: Role;
  name: string;
  position: string;
  description: string;
}

export const BRANCH_OPTIONS = [
  { value: 'JKT', label: 'Jakarta' },
  { value: 'SBY', label: 'Surabaya' },
  { value: 'BOD', label: 'Head Office' },
] as const;

export const ROLE_COLOR: Record<Role, string> = {
  data_entry: '#0891B2',
  spv: '#D97706',
  manager: '#3B5BF6',
  admin: '#7C3AED',
};

/** "Sari Wulandari" → "SW"; one word → its first letter. */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

// ---------- list: role pills, search, stats ----------

export type RoleFilter = Role | 'all';

/** Role pill + case-insensitive name/email search, applied in memory (the user list is small). */
export function filterUsers(users: User[], role: RoleFilter, query: string): User[] {
  const q = query.trim().toLowerCase();
  return users.filter((u) => (role === 'all' || u.role === role) && (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));
}

export function countByRole(users: User[]): Record<RoleFilter, number> {
  const out = { all: users.length } as Record<RoleFilter, number>;
  for (const r of ROLES) out[r] = 0;
  for (const u of users) out[u.role] = (out[u.role] ?? 0) + 1;
  return out;
}

export function userStats(users: User[]) {
  const active = users.filter((u) => u.isActive).length;
  return {
    total: users.length,
    active,
    inactive: users.length - active,
    roles: ROLES.length,
  };
}

/** Admins cannot deactivate or demote themselves (mirrors UserRules.assertNotSelfLockout). */
export function isSelf(actorId: string | undefined, user: Pick<User, 'id'>): boolean {
  return !!actorId && actorId === user.id;
}

// ---------- form ----------

export interface UserForm {
  name: string;
  email: string;
  role: Role | '';
  branch: string;
  /** Required on create; on edit blank = keep the current password. */
  password: string;
  isActive: boolean;
}

export function newUserForm(): UserForm {
  return {
    name: '',
    email: '',
    role: '',
    branch: '',
    password: '',
    isActive: true,
  };
}

export function userToForm(u: User): UserForm {
  return {
    name: u.name,
    email: u.email,
    role: u.role,
    branch: u.branch,
    password: '',
    isActive: u.isActive,
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

/** Same rules as the API's UserRules + PasswordPolicy, so most mistakes never leave the browser. */
export function validateUser(f: UserForm, mode: 'create' | 'edit'): FieldErrors {
  const e: FieldErrors = {};
  if (f.name.trim().length < 2) e.name = 'Nama minimal 2 karakter';
  if (!EMAIL.test(f.email.trim())) e.email = 'Format email tidak valid';
  if (!(ROLES as readonly string[]).includes(f.role)) e.role = 'Pilih peran';
  if (!f.branch) e.branch = 'Pilih cabang';
  if (mode === 'create' || f.password !== '') {
    if (f.password.length < PASSWORD_MIN) e.password = `Kata sandi minimal ${PASSWORD_MIN} karakter`;
    else if (f.password.length > PASSWORD_MAX) e.password = `Kata sandi maksimal ${PASSWORD_MAX} karakter`;
  }
  return e;
}

export interface CreateUserBody {
  name: string;
  email: string;
  role: Role;
  branch: string;
  password: string;
  isActive: boolean;
}

export interface UpdateUserBody {
  name: string;
  email: string;
  role: Role;
  branch: string;
  password?: string;
  /** Master-style lock: PUT without it would overwrite silently. */
  version: number;
}

export function createUserPayload(f: UserForm): CreateUserBody {
  return {
    name: f.name.trim(),
    email: f.email.trim().toLowerCase(),
    role: f.role as Role,
    branch: f.branch,
    password: f.password,
    isActive: f.isActive,
  };
}

export function updateUserPayload(f: UserForm, version: number): UpdateUserBody {
  const body: UpdateUserBody = {
    name: f.name.trim(),
    email: f.email.trim().toLowerCase(),
    role: f.role as Role,
    branch: f.branch,
    version,
  };
  if (f.password !== '') body.password = f.password;
  return body;
}

export const ROLE_OPTIONS = ROLES.map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));
