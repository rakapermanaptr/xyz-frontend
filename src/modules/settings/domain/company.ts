import type { BankAccount, CompanyIdentity } from '../../../shared/domain';
import type { FieldErrors } from './users';

// ---------- GET/PUT /company ----------

export interface CompanyProfile extends CompanyIdentity {
  version: number;
}

export type CompanyForm = CompanyIdentity;

type TextField = Exclude<keyof CompanyForm, 'bankAccounts'>;
type Fields<K extends string> = Record<K, { label: string; max: number }>;

/** Same limits as the API's CompanyRules. */
export const COMPANY_FIELDS: Fields<TextField> = {
  name: { label: 'Nama perusahaan', max: 100 },
  logoText: { label: 'Inisial logo', max: 4 },
  address: { label: 'Alamat', max: 250 },
  phone: { label: 'Nomor telepon', max: 40 },
  npwp: { label: 'NPWP', max: 30 },
};
export const BANK_FIELDS: Fields<keyof BankAccount> = {
  bankName: { label: 'Nama bank', max: 60 },
  accountNo: { label: 'Nomor rekening', max: 40 },
  accountName: { label: 'Atas nama rekening', max: 100 },
};
export const MAX_BANK_ACCOUNTS = 5;

const NPWP = /^(\d{2}\.\d{3}\.\d{3}\.\d-\d{3}\.\d{3}|\d{15,16})$/;

const keysOf = <K extends string>(fields: Fields<K>) => Object.keys(fields) as K[];

function trimmed<K extends string>(values: Record<K, string>, fields: Fields<K>): Record<K, string> {
  return Object.fromEntries(keysOf(fields).map((k) => [k, values[k].trim()])) as Record<K, string>;
}

function fieldErrors<K extends string>(values: Record<K, string>, fields: Fields<K>, path = ''): FieldErrors {
  const e: FieldErrors = {};
  for (const k of keysOf(fields)) {
    const { label, max } = fields[k];
    const length = values[k].trim().length;
    if (length === 0) e[path + k] = `${label} wajib diisi`;
    else if (length > max) e[path + k] = `${label} maksimal ${max} karakter`;
  }
  return e;
}

/** Trimmed copy of the editable fields (drops `version`). */
export function companyToForm(c: CompanyForm): CompanyForm {
  return { ...trimmed(c, COMPANY_FIELDS), bankAccounts: c.bankAccounts.map((b) => trimmed(b, BANK_FIELDS)) };
}

/** A new row usually belongs to the same holder as the previous one. */
export function addBankAccount(f: CompanyForm): CompanyForm {
  if (f.bankAccounts.length >= MAX_BANK_ACCOUNTS) return f;
  return { ...f, bankAccounts: [...f.bankAccounts, { bankName: '', accountNo: '', accountName: f.bankAccounts.at(-1)?.accountName ?? f.name }] };
}

/** At least one account stays: the invoice always tells where to pay. */
export function removeBankAccount(f: CompanyForm, index: number): CompanyForm {
  if (f.bankAccounts.length <= 1) return f;
  return { ...f, bankAccounts: f.bankAccounts.filter((_, i) => i !== index) };
}

export function setBankAccount(f: CompanyForm, index: number, patch: Partial<BankAccount>): CompanyForm {
  return { ...f, bankAccounts: f.bankAccounts.map((b, i) => (i === index ? { ...b, ...patch } : b)) };
}

/** Bank errors use the API's paths, e.g. `bankAccounts[1].accountNo`. */
export function validateCompany(f: CompanyForm): FieldErrors {
  const e = fieldErrors(f, COMPANY_FIELDS);
  if (!e.npwp && !NPWP.test(f.npwp.trim())) e.npwp = 'Format NPWP tidak valid (00.000.000.0-000.000)';
  f.bankAccounts.forEach((b, i) => Object.assign(e, fieldErrors(b, BANK_FIELDS, `bankAccounts[${i}].`)));
  return e;
}

export function sameCompany(a: CompanyForm, b: CompanyForm): boolean {
  return JSON.stringify(companyToForm(a)) === JSON.stringify(companyToForm(b));
}

const allZero = (s: string) => /^0+$/.test(s.replace(/\D/g, ''));

/** Seeded NPWP/account numbers are all zeros; they must be replaced before real invoices go out. */
export function placeholderFields(f: CompanyForm): string[] {
  const out: string[] = [];
  if (allZero(f.npwp)) out.push(COMPANY_FIELDS.npwp.label);
  if (f.bankAccounts.some((b) => allZero(b.accountNo))) out.push(BANK_FIELDS.accountNo.label);
  return out;
}
