import { Dec, isDecimalString, Money, toDec } from '../../../shared/domain';
import { HOME_COUNTRY, isCountryCode } from './countries';

export const CUSTOMER_TYPES = ['Dealer', 'Workshop', 'Retail'] as const;
export const SUPPLIER_CATEGORIES = ['Principal', 'Distributor', 'Sub-dealer'] as const;
export const ACCOUNT_TYPES = [
  'Aset Lancar',
  'Aset Tetap',
  'Kewajiban',
  'Ekuitas',
  'Pendapatan',
  'HPP',
  'Beban Operasional',
  'Pendapatan Lain',
  'Beban Lain',
] as const;

export type CustomerType = (typeof CUSTOMER_TYPES)[number];
/** Units offered in the item forms; imports accept any other text. */
export const ITEM_UOMS = ['Roll', 'Lembar', 'Pcs', 'Set'] as const;

export type SupplierCategory = (typeof SUPPLIER_CATEGORIES)[number];
export type AccountType = (typeof ACCOUNT_TYPES)[number];
export type NormalSide = 'D' | 'K';

interface Party {
  code: string;
  name: string;
  pic: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  npwp: string;
  termDays: number;
  term: string;
  isActive: boolean;
  version: number;
}

export interface Customer extends Party {
  type: CustomerType;
  /** Decimal string; null = unlimited credit. */
  creditLimit: string | null;
  unlimitedCredit: boolean;
  isPpn: boolean;
}

export interface Supplier extends Party {
  /** ISO 3166-1 alpha-2. */
  country: string;
  category: SupplierCategory;
}

export interface Item {
  code: string;
  name: string;
  category: string;
  uom: string;
  reorderPoint: string;
  sellPrice: string;
  targetMargin: string;
  avgCost: string;
  isActive: boolean;
  version: number;
  /** Referred to by a transaction, so its code is locked. Only sent for a single item. */
  isUsed?: boolean;
}

/** Managed by the Admin; items refer to it by name. */
export interface ItemCategory {
  id: string;
  name: string;
  isActive: boolean;
  version: number;
  /** Items using it, inactive ones included. */
  itemCount: number;
}

export interface Account {
  code: string;
  name: string;
  type: AccountType;
  normalSide: NormalSide;
  isSystem: boolean;
  isActive: boolean;
  version: number;
}

export type FieldErrors = Record<string, string>;

// ---------- Forms (strings straight from inputs; no floating point) ----------

export interface CustomerForm {
  name: string;
  type: string;
  pic: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  npwp: string;
  term: string;
  limit: string;
  unlimited: boolean;
  ppn: string;
  active: boolean | string;
}

export interface SupplierForm {
  name: string;
  cat: string;
  pic: string;
  phone: string;
  email: string;
  country: string;
  city: string;
  address: string;
  npwp: string;
  term: string;
  active: boolean | string;
}

export interface ItemForm {
  code: string;
  name: string;
  cat: string;
  uom: string;
  reorder: string;
  price: string;
  margin: string;
}

export interface AccountForm {
  code: string;
  name: string;
  type: string;
  normal: string;
}

export const TERM_OPTIONS = ['COD', 'Net 7', 'Net 14', 'Net 30', 'Net 45', 'Net 60'] as const;

/** "Net 30" → 30, "COD" → 0; null when unparseable. Mirrors the API's Terms.parse. */
export function parseTerm(input: string): number | null {
  const s = input.trim();
  if (s.toUpperCase() === 'COD') return 0;
  const m = /^net\s*(\d{1,3})$/i.exec(s);
  if (!m) return null;
  const n = Number(m[1]);
  return n <= 365 ? n : null;
}

const NPWP = /^(\d{2}\.\d{3}\.\d{3}\.\d-\d{3}\.\d{3}|\d{15,16})$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ITEM_CODE = /^[A-Z0-9][A-Z0-9-]{1,39}$/;

function activeFlag(v: boolean | string): boolean {
  return v === true || v === 'true' || v === 'Aktif';
}

function validateParty(f: { name: string; email: string; npwp: string; term: string }): FieldErrors {
  const e: FieldErrors = {};
  if (!f.name.trim()) e.name = 'Nama wajib diisi';
  if (f.email.trim() && !EMAIL.test(f.email.trim())) e.email = 'Format email tidak valid';
  if (f.npwp.trim() && !NPWP.test(f.npwp.trim())) e.npwp = 'Format NPWP tidak valid (00.000.000.0-000.000)';
  if (parseTerm(f.term) === null) e.term = 'Termin tidak dikenal (COD / Net 14 / Net 30)';
  return e;
}

function nonNegDecimal(value: string): boolean {
  const s = value.trim();
  return isDecimalString(s) && !toDec(s).isNegative();
}

export function validateCustomer(f: CustomerForm): FieldErrors {
  const e = validateParty(f);
  if (!(CUSTOMER_TYPES as readonly string[]).includes(f.type)) e.type = 'Tipe customer tidak dikenal';
  if (!f.unlimited && !nonNegDecimal(f.limit || '0')) e.limit = 'Plafon kredit harus angka ≥ 0';
  return e;
}

export function validateSupplier(f: SupplierForm): FieldErrors {
  const e = validateParty(f);
  if (!(SUPPLIER_CATEGORIES as readonly string[]).includes(f.cat)) e.cat = 'Kategori supplier tidak dikenal';
  if (!isCountryCode(f.country)) e.country = 'Negara tidak dikenal';
  return e;
}

/** Codes are stored in capitals; the inputs only look capitalised while typing. */
export function normalizeItemCode(code: string): string {
  return code.trim().toUpperCase();
}

export function validateItem(f: ItemForm): FieldErrors {
  const e: FieldErrors = {};
  const code = normalizeItemCode(f.code);
  if (!code) e.code = 'Kode item wajib diisi';
  else if (!ITEM_CODE.test(code)) e.code = 'Kode item hanya huruf, angka, dan tanda minus (2–40 karakter)';
  if (!f.name.trim()) e.name = 'Nama item wajib diisi';
  if (!f.cat) e.cat = 'Kategori wajib dipilih';
  if (!f.uom.trim()) e.uom = 'Satuan wajib diisi';
  if (!nonNegDecimal(f.reorder || '0')) e.reorder = 'Reorder point harus angka ≥ 0';
  if (!isDecimalString(f.price || '') || !toDec(f.price).gt(0)) e.price = 'Harga jual harus lebih dari 0';
  if (!nonNegDecimal(f.margin || '0') || toDec(f.margin || '0').gt(100)) e.margin = 'Target margin harus 0–100%';
  return e;
}

/** Same clean-up as the API: capitals and single spaces. */
export function normalizeCategoryName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toUpperCase();
}

export function validateCategoryName(name: string): FieldErrors {
  const n = normalizeCategoryName(name);
  if (!n) return { name: 'Nama kategori wajib diisi' };
  return n.length < 2 || n.length > 40 ? { name: 'Nama kategori 2–40 karakter' } : {};
}

export interface Choice {
  value: string;
  label: string;
}

/** Choices of the item forms: active categories, plus the item's own when that is switched off. */
export function categoryChoices(categories: ItemCategory[], stored = ''): Choice[] {
  const active = categories.filter((c) => c.isActive).map((c) => ({ value: c.name, label: c.name }));
  if (!stored) return [{ value: '', label: active.length ? 'Pilih kategori' : 'Belum ada kategori aktif' }, ...active];
  return active.some((c) => c.value === stored) ? active : [{ value: stored, label: `${stored} (nonaktif)` }, ...active];
}

/** Categories worth filtering on: a switched-off one stays as long as items still use it. */
export function categoryFilters(categories: ItemCategory[]): Choice[] {
  const shown = categories.filter((c) => c.isActive || c.itemCount > 0);
  return [{ value: 'all', label: 'Semua Kategori' }, ...shown.map((c) => ({ value: c.name, label: c.isActive ? c.name : `${c.name} (nonaktif)` }))];
}

/** Two letters for the item avatar: "AUTO FILM" → AF, "UPS" → UP. */
export function categoryAbbr(name: string): string {
  const words = name.split(' ').filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase() || 'IT';
}

export function validateAccount(f: AccountForm): FieldErrors {
  const e: FieldErrors = {};
  const code = f.code.trim();
  if (code.length < 4 || code.length > 12) e.code = 'Kode akun 4–12 karakter';
  if (!f.name.trim()) e.name = 'Nama akun wajib diisi';
  if (!(ACCOUNT_TYPES as readonly string[]).includes(f.type)) e.type = 'Tipe akun tidak dikenal';
  if (f.normal !== 'D' && f.normal !== 'K') e.normal = 'Saldo normal harus Debit atau Kredit';
  return e;
}

// ---------- Payloads (what the API's PUT/POST bodies expect; PUT replaces the whole record) ----------

export function customerPayload(f: CustomerForm, version?: number) {
  return {
    name: f.name.trim(),
    type: f.type as CustomerType,
    pic: f.pic.trim(),
    phone: f.phone.trim(),
    email: f.email.trim(),
    city: f.city.trim(),
    address: f.address.trim(),
    npwp: f.npwp.trim(),
    term: f.term.trim(),
    creditLimit: f.unlimited ? null : toDec(f.limit || '0').toFixed(2),
    isPpn: !/non/i.test(f.ppn),
    isActive: activeFlag(f.active),
    ...(version !== undefined ? { version } : {}),
  };
}

export function supplierPayload(f: SupplierForm, version?: number) {
  return {
    name: f.name.trim(),
    category: f.cat as SupplierCategory,
    pic: f.pic.trim(),
    phone: f.phone.trim(),
    email: f.email.trim(),
    country: f.country,
    city: f.city.trim(),
    address: f.address.trim(),
    npwp: f.npwp.trim(),
    term: f.term.trim(),
    isActive: activeFlag(f.active),
    ...(version !== undefined ? { version } : {}),
  };
}

export function itemPayload(f: ItemForm, version?: number) {
  return {
    code: normalizeItemCode(f.code),
    name: f.name.trim(),
    category: f.cat,
    uom: f.uom.trim(),
    reorderPoint: toDec(f.reorder || '0').toString(),
    sellPrice: toDec(f.price).toFixed(2),
    targetMargin: toDec(f.margin || '0').toFixed(2),
    ...(version !== undefined ? { version } : {}),
  };
}

export function accountPayload(f: AccountForm) {
  return { code: f.code.trim(), name: f.name.trim(), type: f.type as AccountType, normalSide: f.normal as NormalSide };
}

/** Form pre-filled from an existing customer (edit screen). */
export function customerToForm(c: Customer): CustomerForm {
  return {
    name: c.name,
    type: c.type,
    pic: c.pic,
    phone: c.phone,
    email: c.email,
    city: c.city,
    address: c.address,
    npwp: c.npwp,
    term: c.term,
    limit: c.creditLimit === null ? '0' : toDec(c.creditLimit).toFixed(),
    unlimited: c.creditLimit === null,
    ppn: c.isPpn ? 'PPN 11%' : 'Non-PPN',
    active: String(c.isActive),
  };
}

/** Form pre-filled from an existing supplier (edit screen). */
export function supplierToForm(s: Supplier): SupplierForm {
  return {
    name: s.name,
    cat: s.category,
    pic: s.pic,
    phone: s.phone,
    email: s.email,
    country: s.country,
    city: s.city,
    address: s.address,
    npwp: s.npwp,
    term: s.term,
    active: String(s.isActive),
  };
}

/** Cities offered in the forms; suppliers abroad type theirs. */
export const CITIES = ['Jakarta', 'Surabaya', 'Bandung', 'Bogor', 'Semarang', 'Medan'] as const;

/**
 * City after choosing another country: going abroad drops an Indonesian city but keeps one typed
 * by hand; coming back to Indonesia restores the form's original city, if that was Indonesian.
 */
export function cityForCountry(country: string, city: string, initial: { country: string; city: string }): string {
  if (country === HOME_COUNTRY) return initial.country === HOME_COUNTRY ? initial.city : '';
  return (CITIES as readonly string[]).includes(city) ? '' : city;
}

/**
 * Dropdown choices plus the stored value when it is not among them (imports accept any city and
 * term), so the edit form shows what is really saved instead of the first choice.
 */
export function withStored(options: readonly string[], stored: string): string[] {
  return options.includes(stored) ? [...options] : [stored, ...options];
}

/** What a name/unit change does to data already recorded; null when there is nothing to warn about. */
export function itemEditWarning(item: Item, f: ItemForm): string | null {
  if (!item.isUsed) return null;
  const uom = f.uom.trim() !== item.uom;
  if (!uom && f.name.trim() === item.name) return null;
  const docs = 'Item ini sudah dipakai transaksi. Perubahan juga tampil di dokumen lama saat dibuka atau dicetak ulang.';
  return uom ? `${docs} Jumlah stok tidak dikonversi: 10 ${item.uom} menjadi 10 ${f.uom.trim()}.` : docs;
}

/** Form pre-filled from an existing item (edit screen). */
export function itemToForm(i: Item): ItemForm {
  return {
    code: i.code,
    name: i.name,
    cat: i.category,
    uom: i.uom,
    reorder: i.reorderPoint,
    price: i.sellPrice,
    margin: i.targetMargin,
  };
}

// ---------- Rules ----------

/** Gross margin in percent of the sell price, 1 decimal ("26.2"); "0.0" when price ≤ 0 or blank. */
export function marginPct(cost: string | null | undefined, price: string | null | undefined): string {
  if (!price || !isDecimalString(price) || !cost || !isDecimalString(cost)) return '0.0';
  const p = toDec(price);
  if (p.lte(0)) return '0.0';
  return p.minus(toDec(cost)).div(p).times(100).toDecimalPlaces(1, Dec.ROUND_HALF_UP).toFixed(1);
}

/** Gross margin per unit in rupiah (price − cost), never below zero; blank input counts as 0. */
export function marginAmount(cost: string | null | undefined, price: string | null | undefined): string {
  const safe = (s: string | null | undefined) => (s && isDecimalString(s) ? s : '0');
  const diff = Money.of(safe(price)).sub(Money.of(safe(cost)));
  return diff.isNegative() ? '0.00' : diff.toString();
}

export function meetsMarginTarget(pct: string, target: string): boolean {
  return toDec(pct).gte(toDec(target || '0'));
}

/** Two-letter avatar from a company name, ignoring PT/CV prefixes. */
export function partyAvatar(name: string): string {
  return name.replace(/^(PT|CV)\.?\s+/i, '').slice(0, 2).toUpperCase();
}

/** Still-owed amount across open documents (issued/open/partial; overdue is derived from those). */
export function outstanding(docs: { status: string; remaining: string }[]): string {
  return Money.sum(docs.filter((d) => ['issued', 'open', 'partial'].includes(d.status)).map((d) => Money.of(d.remaining))).toString();
}
