import { describe, expect, it } from 'vitest';
import { can, canOpenPage, canSeeInbox, pageRequirement, type AccessMap } from './access';
import {
  allowedActions,
  awaitsActor,
  canApprove,
  canEdit,
  isNoteValid,
  levelFor,
  nextStatusOnApprove,
  noteRequired,
  type Actor,
  type ApprovableDoc,
  type ApprovalDocType,
  type ApprovalStatus,
} from './approval-policy';
import { canPickBranch, ROLES, type Role } from './role';
import { statusBadge } from './status';

describe('access', () => {
  const access: AccessMap = { dashboard: 'view', master_data: 'edit', reports: 'full', approval: 'none' };

  it('compares levels none < view < edit < full', () => {
    expect(can(access, 'dashboard', 'view')).toBe(true);
    expect(can(access, 'dashboard', 'edit')).toBe(false);
    expect(can(access, 'master_data', 'edit')).toBe(true);
    expect(can(access, 'master_data', 'full')).toBe(false);
    expect(can(access, 'reports', 'full')).toBe(true);
    expect(can(access, 'approval')).toBe(false);
  });

  it('treats missing modules and a missing map as none', () => {
    expect(can(access, 'user_management')).toBe(false);
    expect(can(null, 'dashboard')).toBe(false);
  });

  it('guards pages: list/detail need view, new/edit screens need edit', () => {
    expect(pageRequirement('customer')).toEqual({ module: 'master_data', level: 'view' });
    expect(pageRequirement('customer_new')).toEqual({ module: 'master_data', level: 'edit' });
    expect(pageRequirement('item_edit')).toEqual({ module: 'master_data', level: 'edit' });
    expect(pageRequirement('unknown')).toBeNull();
    expect(canOpenPage({ master_data: 'view' }, 'customer')).toBe(true);
    expect(canOpenPage({ master_data: 'view' }, 'customer_new')).toBe(false);
    expect(canOpenPage({ master_data: 'view' }, 'customer_edit')).toBe(false);
    expect(canOpenPage({ master_data: 'edit' }, 'customer_edit')).toBe(true);
    expect(canOpenPage({ master_data: 'view' }, 'supplier_edit')).toBe(false);
    // Fase 6: user forms need full user management; opening balances are Admin-only whatever the matrix says.
    expect(canOpenPage({ user_management: 'view' }, 'users')).toBe(true);
    expect(canOpenPage({ user_management: 'view' }, 'user_new')).toBe(false);
    expect(canOpenPage({ user_management: 'full' }, 'user_new')).toBe(true);
    expect(canOpenPage({ user_management: 'view' }, 'monitoring')).toBe(true);
    expect(canOpenPage({}, 'perusahaan')).toBe(false);
    expect(canOpenPage({ accounting: 'edit' }, 'pemetaan_akun', 'manager')).toBe(false);
    expect(canOpenPage({ accounting: 'full' }, 'pemetaan_akun', 'admin')).toBe(true);
    expect(canOpenPage({ accounting: 'full' }, 'saldo_awal', 'manager')).toBe(false);
    expect(canOpenPage({ accounting: 'full' }, 'saldo_awal', 'admin')).toBe(true);
    expect(canOpenPage({ accounting: 'edit' }, 'saldo_awal', 'admin')).toBe(false);
    expect(canOpenPage({ master_data: 'edit' }, 'kategori_item', 'manager')).toBe(false);
    expect(canOpenPage({ master_data: 'full' }, 'kategori_item', 'admin')).toBe(true);
    expect(canOpenPage({}, 'users')).toBe(false);
    expect(canOpenPage({}, 'forbidden')).toBe(true);
  });

  it('lets only Manager and Admin pick a branch', () => {
    expect(ROLES.filter(canPickBranch)).toEqual(['manager', 'admin']);
  });
});

describe('approval policy', () => {
  const actors: Record<Role, Actor> = {
    data_entry: { id: 'u-de', name: 'Sari Wulandari', role: 'data_entry' },
    spv: { id: 'u-spv', name: 'Andi Rahman', role: 'spv' },
    manager: { id: 'u-mgr', name: 'Dewi Kusuma', role: 'manager' },
    admin: { id: 'u-adm', name: 'Maria Lim', role: 'admin' },
  };
  const doc = (type: ApprovalDocType, status: ApprovalStatus, creator: Partial<ApprovableDoc> = { createdById: 'u-de' }) => ({
    type,
    status,
    ...creator,
  });

  it('canApprove: SPV only on waiting_spv, Manager only on waiting_manager, Admin never', () => {
    const statuses: ApprovalStatus[] = ['draft', 'waiting_spv', 'waiting_manager', 'approved', 'rejected'];
    const table = Object.fromEntries(
      ROLES.map((r) => [r, statuses.filter((s) => canApprove(doc('PO', s), actors[r]))]),
    );
    expect(table).toEqual({ data_entry: [], spv: ['waiting_spv'], manager: ['waiting_manager'], admin: [] });
  });

  it('single-level documents (invoice, opname, scrap) finish at SPV', () => {
    for (const t of ['INV', 'OPN', 'SCR'] as const) {
      expect(levelFor(t, 'waiting_manager')).toBeNull();
      expect(canApprove(doc(t, 'waiting_manager'), actors.manager)).toBe(false);
      expect(nextStatusOnApprove(t, 'waiting_spv')).toBe('approved');
    }
    expect(nextStatusOnApprove('PO', 'waiting_spv')).toBe('waiting_manager');
    expect(nextStatusOnApprove('PO', 'waiting_manager')).toBe('approved');
    expect(nextStatusOnApprove('PO', 'approved')).toBe('approved');
  });

  it('canEdit: only the creating Data Entry, only on draft or rejected', () => {
    const statuses: ApprovalStatus[] = ['draft', 'waiting_spv', 'waiting_manager', 'approved', 'rejected'];
    expect(statuses.filter((s) => canEdit(doc('SO', s), actors.data_entry))).toEqual(['draft', 'rejected']);
    const other: Actor = { id: 'u-other', name: 'Bayu Pratama', role: 'data_entry' };
    expect(canEdit(doc('SO', 'draft'), other)).toBe(false);
    expect(canEdit(doc('SO', 'draft'), actors.manager)).toBe(false);
  });

  it('falls back to the creator name when the API sends no id', () => {
    const byName = doc('PO', 'draft', { createdByName: 'sari wulandari ' });
    expect(canEdit(byName, actors.data_entry)).toBe(true);
    expect(canEdit(doc('PO', 'draft', { createdByName: null }), actors.data_entry)).toBe(false);
    // An id, when present, wins over the name.
    expect(canEdit(doc('PO', 'draft', { createdById: 'u-x', createdByName: 'Sari Wulandari' }), actors.data_entry)).toBe(false);
  });

  it('lists the buttons each role sees', () => {
    expect(allowedActions(doc('PO', 'draft'), actors.data_entry)).toEqual(['submit']);
    expect(allowedActions(doc('PO', 'rejected'), actors.data_entry)).toEqual(['resubmit']);
    expect(allowedActions(doc('PO', 'waiting_spv'), actors.spv)).toEqual(['approve', 'reject']);
    expect(allowedActions(doc('PO', 'waiting_manager'), actors.manager)).toEqual(['approve', 'reject']);
    expect(allowedActions(doc('PO', 'waiting_spv'), actors.admin)).toEqual([]);
    expect(allowedActions(doc('PO', 'approved'), actors.manager)).toEqual([]);
  });

  it('requires a note of at least 10 characters for reject and resubmit', () => {
    expect(noteRequired('approve')).toBe(false);
    expect(isNoteValid('approve', '')).toBe(true);
    expect(isNoteValid('reject', 'terlalu')).toBe(false);
    expect(isNoteValid('reject', '   pendek   ')).toBe(false);
    expect(isNoteValid('reject', 'harga tidak sesuai')).toBe(true);
    expect(isNoteValid('resubmit', null)).toBe(false);
  });

  it('knows whose turn it is (inbox badge)', () => {
    expect(awaitsActor(doc('PO', 'waiting_spv'), actors.spv)).toBe(true);
    expect(awaitsActor(doc('PO', 'waiting_spv'), actors.manager)).toBe(false);
    expect(awaitsActor(doc('PO', 'rejected'), actors.data_entry)).toBe(true);
    expect(awaitsActor(doc('PO', 'rejected'), actors.spv)).toBe(false);
  });
});

describe('statusBadge', () => {
  it('prefers the computed displayStatus over the stored status', () => {
    expect(statusBadge({ status: 'issued', displayStatus: 'overdue' }).label).toBe('Jatuh tempo');
    expect(statusBadge({ status: 'waiting_spv' }).label).toBe('Menunggu SPV');
    expect(statusBadge({ status: 'in_progress' }).label).toBe('Berjalan');
  });

  it('humanizes unknown statuses instead of failing', () => {
    expect(statusBadge({ status: 'on_hold' }).label).toBe('On hold');
    expect(statusBadge({}).label).toBe('—');
  });
});

describe('Perlu Tindakan (inbox) follows the role, not the approval module', () => {
  // Seeded matrix: approval = none for data_entry and admin, edit for spv and manager.
  const none: AccessMap = { approval: 'none' };
  const approver: AccessMap = { approval: 'edit' };

  it('Data Entry sees it without approval rights (own rejected documents)', () => {
    expect(canSeeInbox({ role: 'data_entry', access: none })).toBe(true);
    expect(canOpenPage(none, 'perlu', 'data_entry')).toBe(true);
  });

  it('SPV and Manager see it through their approval access', () => {
    expect(canSeeInbox({ role: 'spv', access: approver })).toBe(true);
    expect(canSeeInbox({ role: 'manager', access: approver })).toBe(true);
    expect(canSeeInbox({ role: 'spv', access: none })).toBe(false);
    expect(canOpenPage(approver, 'perlu', 'manager')).toBe(true);
  });

  it('Admin and anonymous never see it', () => {
    expect(canSeeInbox({ role: 'admin', access: none })).toBe(false);
    expect(canSeeInbox(null)).toBe(false);
    expect(canOpenPage(none, 'perlu', 'admin')).toBe(false);
    expect(canOpenPage(approver, 'perlu')).toBe(false);
  });

  it('does not grant approval rights', () => {
    expect(can(none, 'approval', 'view')).toBe(false);
    expect(pageRequirement('perlu')).toBeNull();
  });
});
