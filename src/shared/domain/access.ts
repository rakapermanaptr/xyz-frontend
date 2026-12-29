import type { Role } from './role';

export const ACCESS_MODULES = [
  'dashboard',
  'master_data',
  'purchase_order',
  'quotation',
  'sales_order',
  'grn_do',
  'invoice_ap',
  'inventory',
  'opname_scrap',
  'accounting',
  'reports',
  'approval',
  'user_management',
] as const;
export type AccessModule = (typeof ACCESS_MODULES)[number];

export const ACCESS_LEVELS = ['none', 'view', 'edit', 'full'] as const;
export type AccessLevel = (typeof ACCESS_LEVELS)[number];

export type AccessMap = Partial<Record<AccessModule, AccessLevel>>;

/** True when `access` grants at least `required` on `module`. Unknown modules count as `none`. */
export function can(access: AccessMap | null | undefined, module: AccessModule, required: AccessLevel = 'view'): boolean {
  const granted = access?.[module] ?? 'none';
  return ACCESS_LEVELS.indexOf(granted) >= ACCESS_LEVELS.indexOf(required);
}

/** Module that guards each frontend page (`none` hides the menu entry and the route). */
export const PAGE_MODULE: Record<string, AccessModule> = {
  dashboard: 'dashboard',
  customer: 'master_data', customer_detail: 'master_data', customer_new: 'master_data', customer_edit: 'master_data',
  supplier: 'master_data', supplier_detail: 'master_data', supplier_new: 'master_data', supplier_edit: 'master_data',
  coa: 'master_data', coa_new: 'master_data', item_new: 'master_data', import: 'master_data', kategori_item: 'master_data',
  inventory: 'inventory', item_detail: 'inventory', item_edit: 'master_data', item_mutasi: 'inventory', mutasi: 'inventory',
  po: 'purchase_order', po_new: 'purchase_order', po_detail: 'purchase_order',
  grn: 'grn_do', grn_new: 'grn_do', grn_detail: 'grn_do',
  ap: 'invoice_ap', ap_new: 'invoice_ap', ap_detail: 'invoice_ap',
  scrap: 'opname_scrap', scrap_new: 'opname_scrap', scrap_detail: 'opname_scrap', opname: 'opname_scrap', opname_new: 'opname_scrap', opname_detail: 'opname_scrap',
  qt: 'quotation', qt_new: 'quotation', qt_detail: 'quotation',
  so: 'sales_order', so_new: 'sales_order', so_detail: 'sales_order',
  do: 'grn_do', do_new: 'grn_do', do_detail: 'grn_do',
  ar: 'invoice_ap', ar_new: 'invoice_ap', ar_detail: 'invoice_ap',
  jurnal: 'accounting', jurnal_new: 'accounting', jurnal_detail: 'accounting',
  trial: 'reports', pnl: 'reports', balance: 'reports',
  cn: 'invoice_ap', cn_new: 'invoice_ap', cn_detail: 'invoice_ap',
  aset: 'accounting', aset_new: 'accounting', aset_detail: 'accounting',
  users: 'user_management', user_new: 'user_management', roles: 'user_management', monitoring: 'user_management', perusahaan: 'user_management',
  saldo_awal: 'accounting', pemetaan_akun: 'accounting',
};

/** Admin actions: creating/editing users, the go-live opening balances, the posting map and item categories. */
const FULL_PAGES = new Set(['user_new', 'saldo_awal', 'pemetaan_akun', 'kategori_item']);

/** Pages that change data without the `_new`/`_edit` suffix. */
const EDIT_PAGES = new Set(['import']);

/** Level a page needs: create/edit screens need `edit`, everything else `view`. */
export function pageRequirement(page: string): { module: AccessModule; level: AccessLevel } | null {
  const module = PAGE_MODULE[page];
  if (!module) return null;
  const level: AccessLevel = FULL_PAGES.has(page) ? 'full' : EDIT_PAGES.has(page) || /_new$|_edit$/.test(page) ? 'edit' : 'view';
  return { module, level };
}

/**
 * "Perlu Tindakan" follows the role, not the `approval` module (which means the right to approve):
 * approvers see what waits for them, Data Entry sees their own rejected documents. Admin has neither.
 */
export function canSeeInbox(user: { role: Role; access?: AccessMap | null } | null | undefined): boolean {
  if (!user) return false;
  return user.role === 'data_entry' || can(user.access, 'approval', 'view');
}

export function canOpenPage(access: AccessMap | null | undefined, page: string, role?: Role): boolean {
  if (page === 'perlu') return !!role && canSeeInbox({ role, access });
  // The API imports opening balances for the Admin role only, whatever the matrix says.
  if (page === 'saldo_awal' && role !== 'admin') return false;
  const req = pageRequirement(page);
  return !req || can(access, req.module, req.level);
}
