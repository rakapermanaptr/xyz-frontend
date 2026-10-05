import { ACCESS_LEVELS, type AccessLevel, type AccessModule, type Role } from '../../../shared/domain';

// ---------- GET/PUT /access-matrix ----------

export interface AccessMatrix {
  roles: { key: Role; name: string }[];
  modules: {
    key: AccessModule;
    label: string;
    levels: Record<Role, AccessLevel>;
  }[];
}

export interface AccessCell {
  role: Role;
  module: AccessModule;
  level: AccessLevel;
}

export const LEVEL_STYLE: Record<AccessLevel, { label: string; bg: string; fg: string }> = {
  full: { label: 'Penuh', bg: '#DCFCE7', fg: '#15803D' },
  edit: { label: 'Ubah', bg: '#DBEAFE', fg: '#1D4ED8' },
  view: { label: 'Lihat', bg: '#F1F5F9', fg: '#64748B' },
  none: { label: '—', bg: 'transparent', fg: '#CBD5E1' },
};

export const LEVEL_OPTIONS = ACCESS_LEVELS.map((l) => ({
  value: l,
  label: l === 'none' ? 'Tidak ada' : LEVEL_STYLE[l].label,
}));

/** Returns a copy with one cell changed. */
export function setLevel(m: AccessMatrix, module: AccessModule, role: Role, level: AccessLevel): AccessMatrix {
  return {
    ...m,
    modules: m.modules.map((row) => (row.key === module ? { ...row, levels: { ...row.levels, [role]: level } } : row)),
  };
}

/** Only the cells that differ from `original` (PUT accepts a partial list). */
export function changedCells(original: AccessMatrix, edited: AccessMatrix): AccessCell[] {
  const out: AccessCell[] = [];
  for (const row of edited.modules) {
    const before = original.modules.find((r) => r.key === row.key);
    for (const { key: role } of edited.roles) {
      if (before?.levels[role] !== row.levels[role]) out.push({ role, module: row.key, level: row.levels[role] });
    }
  }
  return out;
}

/** Cells the API refuses (AccessMatrixRules): Admin keeps full user management and never approves. */
export function lockedLevel(module: AccessModule, role: Role): AccessLevel | null {
  if (role !== 'admin') return null;
  if (module === 'user_management') return 'full';
  if (module === 'approval') return 'none';
  return null;
}

export function matrixErrors(m: AccessMatrix): string[] {
  const errors: string[] = [];
  for (const row of m.modules) {
    const locked = lockedLevel(row.key, 'admin');
    if (locked && row.levels.admin !== locked) {
      errors.push(row.key === 'user_management' ? 'Akses Manajemen User untuk Admin harus tetap Penuh' : 'Admin Sistem tidak boleh diberi akses approval');
    }
  }
  return errors;
}
