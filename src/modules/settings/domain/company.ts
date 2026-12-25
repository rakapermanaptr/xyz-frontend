import type { CompanyIdentity } from '../../../shared/domain';
import type { FieldErrors } from './users';

// ---------- GET/PUT /company ----------

export interface CompanyProfile extends CompanyIdentity {
  version: number;
}

export type CompanyForm = CompanyIdentity;

/** Same limits as the API's CompanyRules. */
export const COMPANY_FIELDS: Record<keyof CompanyForm, { label: string; max: number }> = {
  name: { label: 'Nama perusahaan', max: 100 },
  logoText: { label: 'Inisial logo', max: 4 },
  address: { label: 'Alamat', max: 250 },
  phone: { label: 'Nomor telepon', max: 40 },
  npwp: { label: 'NPWP', max: 30 },
  bankName: { label: 'Nama bank', max: 60 },
  bankAccountNo: { label: 'Nomor rekening', max: 40 },
  bankAccountName: { label: 'Atas nama rekening', max: 100 },
};
const KEYS = Object.keys(COMPANY_FIELDS) as (keyof CompanyForm)[];

const NPWP = /^(\d{2}\.\d{3}\.\d{3}\.\d-\d{3}\.\d{3}|\d{15,16})$/;

/** Trimmed copy of the editable fields (drops `version`). */
export function companyToForm(c: CompanyForm): CompanyForm {
  return Object.fromEntries(KEYS.map((k) => [k, c[k].trim()])) as unknown as CompanyForm;
}

export function validateCompany(f: CompanyForm): FieldErrors {
  const e: FieldErrors = {};
  for (const k of KEYS) {
    const { label, max } = COMPANY_FIELDS[k];
    const length = f[k].trim().length;
    if (length === 0) e[k] = `${label} wajib diisi`;
    else if (length > max) e[k] = `${label} maksimal ${max} karakter`;
  }
  if (!e.npwp && !NPWP.test(f.npwp.trim())) e.npwp = 'Format NPWP tidak valid (00.000.000.0-000.000)';
  return e;
}

export function sameCompany(a: CompanyForm, b: CompanyForm): boolean {
  return KEYS.every((k) => a[k].trim() === b[k].trim());
}

const allZero = (s: string) => /^0+$/.test(s.replace(/\D/g, ''));

/** Seeded NPWP/account numbers are all zeros; they must be replaced before real invoices go out. */
export function placeholderFields(f: CompanyForm): string[] {
  return (['npwp', 'bankAccountNo'] as const).filter((k) => allZero(f[k])).map((k) => COMPANY_FIELDS[k].label);
}
