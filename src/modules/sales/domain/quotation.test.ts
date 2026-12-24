import { describe, expect, it } from 'vitest';
import type { Actor } from '../../../shared/domain';
import { addDays, qtLabel, qtPayload, qtPermissions, qtProgressSteps, qtToForm, validateQtForm, type QtForm, type Quotation } from './quotation';

const sari: Actor = { id: 'u-sari', name: 'Sari Wulandari', role: 'data_entry' };
const budi: Actor = { id: 'u-budi', name: 'Budi Santoso', role: 'data_entry' };
const andi: Actor = { id: 'u-andi', name: 'Andi Rahman', role: 'spv' };

function qt(p: Partial<Quotation> = {}): Quotation {
  return {
    code: 'QT-2026-0012',
    revision: 0,
    isLatest: true,
    branch: 'JKT',
    date: '2026-12-24',
    validUntil: '2027-01-07',
    customer: { code: 'C-00001', name: 'PT Dealer Auto Prima', type: 'Dealer', isActive: true, creditLimit: null, pic: 'Andi', address: '', city: 'Jakarta' },
    pic: 'Andi',
    termDays: 30,
    term: 'Net 30',
    withVat: true,
    terms: 'S&K',
    note: '',
    lostReason: '',
    status: 'draft',
    statusLabel: 'Draft',
    approvalStatus: 'draft',
    version: 1,
    createdBy: 'Sari Wulandari',
    createdById: 'u-sari',
    approvedBy: null,
    lines: [{ id: 'l1', lineNo: 1, itemCode: 'A3M-WH70-R', itemName: 'WH70', uom: 'roll', qty: '2', price: '10800000.00', disc: '5', amount: '20520000.00', stockAvailable: '9' }],
    subtotal: '20520000.00',
    vat: '2257200.00',
    total: '22777200.00',
    creditWarning: null,
    salesOrder: null,
    revisions: [],
    ...p,
  };
}

const form = (p: Partial<QtForm> = {}): QtForm => ({
  customerCode: 'C-00001',
  date: '2026-12-24',
  validUntil: '2027-01-07',
  terms: 'S&K',
  note: '',
  lines: [{ itemCode: 'A3M-WH70-R', qty: '2', price: '10800000', disc: '5' }],
  ...p,
});

describe('Quotation form', () => {
  it('validasi tanggal berlaku, baris, dan panjang teks', () => {
    expect(validateQtForm(form())).toEqual({});
    expect(validateQtForm(form({ validUntil: '2026-12-23' }))).toHaveProperty('validUntil');
    expect(validateQtForm(form({ validUntil: '' }))).toHaveProperty('validUntil');
    expect(validateQtForm(form({ customerCode: '' }))).toHaveProperty('customerCode');
    expect(validateQtForm(form({ lines: [] }))).toHaveProperty('lines');
    const dup = form({ lines: [form().lines[0], form().lines[0]] });
    expect(validateQtForm(dup)).toHaveProperty(['lines[1].itemCode']);
    expect(validateQtForm(form({ lines: [{ itemCode: 'A', qty: '0', price: '-1', disc: '101' }] }))).toEqual({
      'lines[0].qty': expect.any(String),
      'lines[0].price': expect.any(String),
      'lines[0].disc': expect.any(String),
    });
    expect(validateQtForm(form({ terms: 'x'.repeat(4001) }))).toHaveProperty('terms');
  });

  it('payload dan form dari quotation yang dimuat', () => {
    expect(qtPayload(form({ note: '  ' }), 3)).toMatchObject({ note: undefined, version: 3, lines: [{ price: '10800000.00', disc: '5', qty: '2' }] });
    expect(qtToForm(qt())).toEqual({ customerCode: 'C-00001', date: '2026-12-24', validUntil: '2027-01-07', terms: 'S&K', note: '', lines: [{ itemCode: 'A3M-WH70-R', qty: '2', price: '10800000.00', disc: '5' }] });
  });

  it('tanggal + hari dan label revisi', () => {
    expect(addDays('2026-12-24', 14)).toBe('2027-01-07');
    expect(addDays('2028-02-20', 10)).toBe('2028-03-01');
    expect(qtLabel({ code: 'QT-2026-0012', revision: 0 })).toBe('QT-2026-0012');
    expect(qtLabel({ code: 'QT-2026-0012', revision: 2 })).toBe('QT-2026-0012 · Rev.2');
  });
});

describe('Quotation permissions', () => {
  const opts = { canCreateSo: true };
  it('draft: edit & hapus hanya pembuatnya', () => {
    expect(qtPermissions(qt(), sari, opts)).toMatchObject({ edit: true, delete: true, send: false, print: false });
    expect(qtPermissions(qt(), budi, opts)).toMatchObject({ edit: false, delete: false });
    expect(qtPermissions(qt({ status: 'rejected', approvalStatus: 'rejected' }), sari, opts)).toMatchObject({ edit: true, delete: false });
  });

  it('alur setelah disetujui oleh Data Entry mana pun di cabangnya', () => {
    const ok = { approvalStatus: 'approved' as const };
    expect(qtPermissions(qt({ ...ok, status: 'approved' }), budi, opts)).toMatchObject({ send: true, accept: true, lose: true, revise: true, convert: false, print: true, edit: false });
    expect(qtPermissions(qt({ ...ok, status: 'sent' }), budi, opts)).toMatchObject({ send: false, accept: true });
    expect(qtPermissions(qt({ ...ok, status: 'expired' }), budi, opts)).toMatchObject({ accept: false, revise: true, lose: true });
    expect(qtPermissions(qt({ ...ok, status: 'accepted' }), budi, opts)).toMatchObject({ convert: true, revise: true });
    expect(qtPermissions(qt({ ...ok, status: 'accepted' }), budi, { canCreateSo: false }).convert).toBe(false);
    expect(qtPermissions(qt({ ...ok, status: 'converted' }), budi, opts)).toMatchObject({ convert: false, revise: false, lose: false });
    expect(qtPermissions(qt({ ...ok, status: 'approved' }), andi, opts)).toMatchObject({ send: false, accept: false, revise: false, print: true });
  });

  it('revisi lama hanya baca', () => {
    const old = qt({ status: 'superseded', approvalStatus: 'approved', isLatest: false });
    expect(qtPermissions(old, sari, opts)).toEqual({ edit: false, delete: false, send: false, accept: false, lose: false, revise: false, convert: false, print: true, layout: false });
  });

  it('step bar penjualan', () => {
    expect(qtProgressSteps('approved').map((s) => s.state)).toEqual(['done', 'current', 'todo', 'todo']);
    expect(qtProgressSteps('accepted').map((s) => s.state)).toEqual(['done', 'done', 'done', 'current']);
    expect(qtProgressSteps('converted').map((s) => s.state)).toEqual(['done', 'done', 'done', 'done']);
    expect(qtProgressSteps('lost').map((s) => s.state)).toEqual(['done', 'todo', 'todo', 'todo']);
  });
});
