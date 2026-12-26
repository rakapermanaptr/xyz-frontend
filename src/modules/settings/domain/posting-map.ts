import type { FieldErrors } from './users';

/** One automatic-journal function and the COA account that fills it (GET /posting-accounts). */
export interface PostingFunction {
  key: string;
  label: string;
  usage: string;
  types: string[];
  normalSide: 'D' | 'K' | null;
  accountCode: string | null;
  locked: boolean;
}

export interface PostingMap {
  complete: boolean;
  data: PostingFunction[];
}

/** Account code per function key; '' = not chosen yet. */
export type PostingMapForm = Record<string, string>;

export interface AccountOption {
  code: string;
  name: string;
  type: string;
  normalSide: 'D' | 'K';
  isActive: boolean;
}

const GROUPS: { title: string; keys: string[] }[] = [
  { title: 'Persediaan dan pembelian', keys: ['inventory', 'grir', 'ap', 'vat_in', 'stock_variance', 'scrap_expense', 'interbranch', 'fx_gain_loss'] },
  { title: 'Penjualan', keys: ['ar_dealer', 'ar_workshop', 'ar_retail', 'sales', 'sales_return', 'vat_out', 'cogs'] },
  { title: 'Aset tetap', keys: ['depreciation_expense', 'accumulated_depreciation'] },
  { title: 'Ekuitas', keys: ['opening_equity', 'retained_earnings'] },
];

/** Functions per section; a function this version does not know yet still shows, under "Lainnya". */
export function groupFunctions(data: PostingFunction[]): { title: string; items: PostingFunction[] }[] {
  const known = new Set(GROUPS.flatMap((g) => g.keys));
  return [
    ...GROUPS.map((g) => ({ title: g.title, items: g.keys.flatMap((k) => data.filter((d) => d.key === k)) })),
    { title: 'Lainnya', items: data.filter((d) => !known.has(d.key)) },
  ].filter((g) => g.items.length > 0);
}

export function mapToForm(data: PostingFunction[]): PostingMapForm {
  return Object.fromEntries(data.map((d) => [d.key, d.accountCode ?? '']));
}

/** Accounts the API would accept for this function. */
export function accountsFor(f: PostingFunction, accounts: AccountOption[]): AccountOption[] {
  return accounts.filter((a) => a.isActive && f.types.includes(a.type) && (!f.normalSide || a.normalSide === f.normalSide));
}

export const filledCount = (form: PostingMapForm) => Object.values(form).filter(Boolean).length;

export function sameMap(a: PostingMapForm, b: PostingMapForm): boolean {
  return Object.keys(b).every((k) => a[k] === b[k]);
}

export function validateMap(form: PostingMapForm): FieldErrors {
  return Object.fromEntries(Object.entries(form).filter(([, code]) => !code).map(([key]) => [key, 'Pilih akun']));
}
