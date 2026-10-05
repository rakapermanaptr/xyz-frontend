import { describe, expect, it } from 'vitest';
import {
  accountPayload,
  customerPayload,
  itemPayload,
  itemToForm,
  marginAmount,
  marginPct,
  meetsMarginTarget,
  outstanding,
  parseTerm,
  partyAvatar,
  suggestItemCode,
  supplierPayload,
  validateAccount,
  validateCustomer,
  validateItem,
  validateSupplier,
  type CustomerForm,
  type ItemForm,
  type SupplierForm,
} from './master';

const customer: CustomerForm = {
  name: 'PT Baru',
  type: 'Dealer',
  pic: ' Andi ',
  phone: '',
  email: 'a@b.co',
  city: 'Jakarta',
  address: '',
  npwp: '01.557.220.3-017.000',
  term: 'Net 30',
  limit: '500000000',
  unlimited: false,
  ppn: 'PPN 11%',
  active: 'true',
};
const supplier: SupplierForm = { name: 'PT S', cat: 'Principal', pic: '', phone: '', email: '', city: '', address: '', npwp: '', term: 'COD', active: true };
const item: ItemForm = { name: 'Film', cat: 'AUTO FILM', uom: 'Roll', reorder: '10', price: '9450000', margin: '25' };

describe('terms', () => {
  it('parses COD / Net n like the API', () => {
    expect(parseTerm('COD')).toBe(0);
    expect(parseTerm(' net 14 ')).toBe(14);
    expect(parseTerm('Net 400')).toBeNull();
    expect(parseTerm('30 hari')).toBeNull();
  });
});

describe('validation mirrors the API rules', () => {
  it('accepts a valid customer and flags each bad field', () => {
    expect(validateCustomer(customer)).toEqual({});
    expect(
      validateCustomer({ ...customer, name: ' ', email: 'x', npwp: '123', term: 'besok', type: 'Grosir', limit: '-1' }),
    ).toEqual({
      name: expect.any(String),
      email: expect.any(String),
      npwp: expect.any(String),
      term: expect.any(String),
      type: expect.any(String),
      limit: expect.any(String),
    });
  });

  it('ignores the credit limit when unlimited', () => {
    expect(validateCustomer({ ...customer, unlimited: true, limit: 'abc' })).toEqual({});
  });

  it('validates suppliers, items and accounts', () => {
    expect(validateSupplier(supplier)).toEqual({});
    expect(validateSupplier({ ...supplier, cat: 'Importir' })).toHaveProperty('cat');
    expect(validateItem(item, 'A3M-NEW-001')).toEqual({});
    expect(validateItem({ ...item, name: '', cat: 'X', uom: '', reorder: '-1', price: '0', margin: '101' }, 'bad code')).toEqual({
      code: expect.any(String),
      name: expect.any(String),
      cat: expect.any(String),
      uom: expect.any(String),
      reorder: expect.any(String),
      price: expect.any(String),
      margin: expect.any(String),
    });
    expect(validateItem({ ...item, price: '' })).toHaveProperty('price');
    expect(validateAccount({ code: '4000010', name: 'Penjualan', type: 'Pendapatan', normal: 'K' })).toEqual({});
    expect(validateAccount({ code: '12', name: '', type: 'X', normal: 'Z' })).toEqual({
      code: expect.any(String),
      name: expect.any(String),
      type: expect.any(String),
      normal: expect.any(String),
    });
  });
});

describe('payloads', () => {
  it('builds the customer body with decimal strings and trimmed text', () => {
    expect(customerPayload(customer, 3)).toEqual({
      name: 'PT Baru',
      type: 'Dealer',
      pic: 'Andi',
      phone: '',
      email: 'a@b.co',
      city: 'Jakarta',
      address: '',
      npwp: '01.557.220.3-017.000',
      term: 'Net 30',
      creditLimit: '500000000.00',
      isPpn: true,
      isActive: true,
      version: 3,
    });
    const p = customerPayload({ ...customer, unlimited: true, ppn: 'Non-PPN', active: 'false' });
    expect(p).toMatchObject({ creditLimit: null, isPpn: false, isActive: false });
    expect(p).not.toHaveProperty('version');
  });

  it('builds supplier, item and account bodies', () => {
    expect(supplierPayload(supplier, 2)).toMatchObject({ category: 'Principal', term: 'COD', isActive: true, version: 2 });
    expect(supplierPayload({ ...supplier, active: 'Aktif' })).toMatchObject({ isActive: true });
    expect(itemPayload(item, 4)).toEqual({
      name: 'Film',
      category: 'AUTO FILM',
      uom: 'Roll',
      reorderPoint: '10',
      sellPrice: '9450000.00',
      targetMargin: '25.00',
      version: 4,
    });
    expect(itemPayload({ ...item, reorder: '', margin: '' })).toMatchObject({ reorderPoint: '0', targetMargin: '0.00' });
    expect(accountPayload({ code: ' 4000010 ', name: 'Penjualan ', type: 'Pendapatan', normal: 'K' })).toEqual({
      code: '4000010',
      name: 'Penjualan',
      type: 'Pendapatan',
      normalSide: 'K',
    });
  });

  it('pre-fills the edit form from an item', () => {
    expect(
      itemToForm({
        code: 'A',
        name: 'N',
        category: 'WINDOW FILM',
        uom: 'Roll',
        reorderPoint: '12',
        sellPrice: '6800000.00',
        targetMargin: '25.00',
        avgCost: '5000000.00',
        isActive: true,
        version: 1,
      }),
    ).toEqual({ name: 'N', cat: 'WINDOW FILM', uom: 'Roll', reorder: '12', price: '6800000.00', margin: '25.00' });
  });
});

describe('rules', () => {
  it('computes margin percent and amount from decimal strings', () => {
    expect(marginPct('6972210.00', '9450000.00')).toBe('26.2');
    expect(marginPct('', '9450000')).toBe('0.0');
    expect(marginPct('1', '0')).toBe('0.0');
    expect(marginPct('1', null)).toBe('0.0');
    expect(marginAmount('6972210.00', '9450000.00')).toBe('2477790.00');
    expect(marginAmount('10', '5')).toBe('0.00');
    expect(marginAmount(undefined, 'abc')).toBe('0.00');
    expect(meetsMarginTarget('26.2', '25')).toBe(true);
    expect(meetsMarginTarget('24.9', '25.00')).toBe(false);
    expect(meetsMarginTarget('0', '')).toBe(true);
  });

  it('suggests the next free A3M-NEW code', () => {
    expect(suggestItemCode([])).toBe('A3M-NEW-001');
    expect(suggestItemCode(['A3M-NEW-001', 'A3M-NEW-009', 'A3M-BB50-R', 'A3M-NEW-X'])).toBe('A3M-NEW-010');
  });

  it('sums outstanding amounts of open documents only', () => {
    expect(
      outstanding([
        { status: 'partial', remaining: '9400550.00' },
        { status: 'issued', remaining: '0.45' },
        { status: 'open', remaining: '100.10' },
        { status: 'paid', remaining: '0.00' },
        { status: 'waiting_spv', remaining: '35964000.00' },
      ]),
    ).toBe('9400650.55');
  });

  it('derives avatars without the legal prefix', () => {
    expect(partyAvatar('PT 3M Indonesia')).toBe('3M');
    expect(partyAvatar('CV. Sumber Film')).toBe('SU');
  });
});
