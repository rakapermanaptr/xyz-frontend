import { describe, expect, it } from 'vitest';
import { formatQty, formatRupiah, type Actor } from '../../../shared/domain';
import {
  approvable,
  canDeliver,
  doErrorIndex,
  doLinesFor,
  doPayload,
  doPermissions,
  doSteps,
  exceedsStock,
  invoicePayload,
  invPaymentSteps,
  invPermissions,
  isPosted,
  salesRuleMessage,
  soFormTotals,
  soFulfilmentSteps,
  soLineAmount,
  soPayload,
  soPermissions,
  soToForm,
  sumQty,
  validateDo,
  validateInvoice,
  validateShipping,
  validateSoForm,
  type DoLineForm,
  type Invoice,
  type SalesOrder,
  type SoForm,
} from './sales';

const budi: Actor = { id: 'u-budi', name: 'Budi Santoso', role: 'data_entry' };
const sari: Actor = { id: 'u-sari', name: 'Sari Wulandari', role: 'data_entry' };
const lukas: Actor = { id: 'u-lukas', name: 'Lukas Pratama', role: 'spv' };
const dewi: Actor = { id: 'u-dewi', name: 'Dewi Kusuma', role: 'manager' };

function so(p: Partial<SalesOrder> = {}): SalesOrder {
  return {
    code: 'SO-2026-0001',
    branch: 'JKT',
    date: '2026-10-01',
    dueDate: '2026-10-31',
    customer: { code: 'C-00001', name: 'PT Dealer Auto Prima', type: 'Dealer', isActive: true, creditLimit: '500000000.00' },
    pic: 'Andi',
    termDays: 30,
    term: 'Net 30',
    withVat: true,
    note: '',
    status: 'draft',
    statusLabel: 'Draft',
    approvalStatus: 'draft',
    version: 1,
    createdBy: 'Budi Santoso',
    lines: [
      { id: 'l1', lineNo: 1, itemCode: 'A', itemName: 'Film A', uom: 'Roll', qty: '10', price: '1000.00', disc: '5', amount: '9500.00', qtyDelivered: '4', qtyPendingDo: '2', qtyRemaining: '4', stockAvailable: '20' },
      { id: 'l2', lineNo: 2, itemCode: 'B', itemName: 'Film B', uom: 'Roll', qty: '5', price: '200.00', disc: '0', amount: '1000.00', qtyDelivered: '5', qtyPendingDo: '0', qtyRemaining: '0', stockAvailable: '3' },
    ],
    subtotal: '10500.00',
    vat: '1155.00',
    total: '11655.00',
    deliveryOrders: [],
    ...p,
  };
}

const soForm = (p: Partial<SoForm> = {}): SoForm => ({
  customerCode: 'C-00001',
  date: '2026-10-02',
  note: ' Kirim pagi ',
  lines: [
    { itemCode: 'A', qty: '10', price: '1000', disc: '5' },
    { itemCode: 'B', qty: '2.5', price: '333.333', disc: '0' },
  ],
  ...p,
});

const doLine = (p: Partial<DoLineForm> = {}): DoLineForm => ({
  soLineId: 'l1',
  itemCode: 'A',
  itemName: 'Film A',
  uom: 'Roll',
  qtyOrdered: '10',
  qtyRemaining: '4',
  qty: '4',
  ...p,
});

function inv(p: Partial<Invoice> = {}): Pick<Invoice, 'status' | 'approvalStatus' | 'createdBy' | 'paid' | 'credited'> {
  return { status: 'draft', approvalStatus: 'draft', createdBy: 'Budi Santoso', paid: '0.00', credited: '0.00', ...p };
}

describe('approvable', () => {
  it('exposes a sales document to the shared approval policy', () => {
    expect(approvable('SO', so())).toEqual({ type: 'SO', status: 'draft', createdByName: 'Budi Santoso' });
  });
});

describe('soPermissions', () => {
  it('only the creating Data Entry edits a draft/rejected SO, and deletes only a draft', () => {
    expect(soPermissions(so(), budi)).toMatchObject({ edit: true, delete: true });
    expect(soPermissions(so({ status: 'rejected', approvalStatus: 'rejected' }), budi)).toMatchObject({ edit: true, delete: false });
    expect(soPermissions(so(), sari)).toMatchObject({ edit: false, delete: false });
    expect(soPermissions(so({ status: 'waiting_spv', approvalStatus: 'waiting_spv' }), budi)).toMatchObject({ edit: false, delete: false });
  });

  it('cancel: before shipping, by the creator or a Manager', () => {
    for (const status of ['draft', 'rejected', 'approved'] as const) {
      expect(soPermissions(so({ status }), budi).cancel).toBe(true);
      expect(soPermissions(so({ status }), dewi).cancel).toBe(true);
      expect(soPermissions(so({ status }), lukas).cancel).toBe(false);
    }
    for (const status of ['waiting_spv', 'partial', 'completed', 'cancelled'] as const) expect(soPermissions(so({ status }), dewi).cancel).toBe(false);
  });

  it('deliver only once approved and not fully shipped', () => {
    expect(canDeliver({ status: 'approved' })).toBe(true);
    expect(canDeliver({ status: 'partial' })).toBe(true);
    expect(canDeliver({ status: 'completed' })).toBe(false);
    expect(soPermissions(so({ status: 'draft' }), budi).deliver).toBe(false);
  });
});

describe('soFulfilmentSteps', () => {
  const states = (s: Parameters<typeof soFulfilmentSteps>[0]) => soFulfilmentSteps(s).map((x) => x.state);
  it('tracks delivery progress after approval', () => {
    expect(states('approved')).toEqual(['done', 'current', 'todo']);
    expect(states('partial')).toEqual(['done', 'current', 'todo']);
    expect(states('completed')).toEqual(['done', 'done', 'done']);
    expect(states('draft')).toEqual(['current', 'todo', 'todo']);
    expect(states('cancelled')).toEqual(['todo', 'todo', 'todo']);
  });
});

describe('validateSoForm', () => {
  it('accepts a valid form', () => {
    expect(validateSoForm(soForm())).toEqual({});
  });

  it('uses the API field paths', () => {
    const e = validateSoForm({
      customerCode: ' ',
      date: '2026-13-01',
      note: 'x'.repeat(1001),
      lines: [
        { itemCode: '', qty: '0', price: '-1', disc: '101' },
        { itemCode: 'A', qty: 'abc', price: 'x', disc: '-1' },
        { itemCode: 'A', qty: '1', price: '1', disc: '0' },
      ],
    });
    expect(e).toEqual({
      customerCode: 'Pilih customer',
      date: 'Tanggal SO tidak valid',
      note: 'Catatan maksimal 1000 karakter',
      'lines[0].itemCode': 'Pilih item',
      'lines[0].qty': 'Qty harus lebih dari 0',
      'lines[0].price': 'Harga tidak boleh negatif',
      'lines[0].disc': 'Diskon harus 0–100%',
      'lines[1].qty': 'Qty harus lebih dari 0',
      'lines[1].price': 'Harga tidak boleh negatif',
      'lines[1].disc': 'Diskon harus 0–100%',
      'lines[2].itemCode': 'Item yang sama tidak boleh muncul dua kali',
    });
  });

  it('requires at least one line', () => {
    expect(validateSoForm(soForm({ lines: [] }))).toEqual({ lines: 'SO minimal memiliki 1 baris item' });
  });
});

describe('soPayload', () => {
  it('normalises numbers, trims the note and carries the version only when given', () => {
    expect(soPayload(soForm())).toEqual({
      customerCode: 'C-00001',
      date: '2026-10-02',
      note: 'Kirim pagi',
      lines: [
        { itemCode: 'A', qty: '10', price: '1000.00', disc: '5' },
        { itemCode: 'B', qty: '2.5', price: '333.33', disc: '0' },
      ],
    });
    expect(soPayload(soForm({ note: '  ', lines: [{ itemCode: 'A', qty: '1', price: '1', disc: '' }] }), 3)).toEqual({
      customerCode: 'C-00001',
      date: '2026-10-02',
      note: undefined,
      lines: [{ itemCode: 'A', qty: '1', price: '1.00', disc: '0' }],
      version: 3,
    });
  });
});

describe('SO totals', () => {
  it('line amount applies the discount', () => {
    expect(soLineAmount({ itemCode: 'A', qty: '10', price: '1000', disc: '5' }).toString()).toBe('9500.00');
    expect(soLineAmount({ itemCode: 'A', qty: '', price: 'abc', disc: '' }).toString()).toBe('0.00');
  });

  it('PPN once per document, only for PPN customers', () => {
    const lines = [
      { itemCode: 'A', qty: '1', price: '0.45', disc: '0' },
      { itemCode: 'B', qty: '1', price: '0.45', disc: '0' },
    ];
    const withVat = soFormTotals(lines, true);
    expect(withVat.subtotal.toString()).toBe('0.90');
    expect(withVat.vat.toString()).toBe('0.00');
    const big = soFormTotals([{ itemCode: 'A', qty: '10', price: '1000', disc: '5' }], true);
    expect(big.vat.toString()).toBe('1045.00');
    expect(big.total.toString()).toBe('10545.00');
    expect(soFormTotals([{ itemCode: 'A', qty: '10', price: '1000', disc: '5' }], false).vat.toString()).toBe('0.00');
  });
});

describe('soToForm', () => {
  it('pre-fills the edit form from a loaded SO', () => {
    expect(soToForm(so({ note: null as never }))).toEqual({
      customerCode: 'C-00001',
      date: '2026-10-01',
      note: '',
      lines: [
        { itemCode: 'A', qty: '10', price: '1000.00', disc: '5' },
        { itemCode: 'B', qty: '5', price: '200.00', disc: '0' },
      ],
    });
  });
});

describe('exceedsStock', () => {
  const line = { itemCode: 'A', qty: '5', price: '1', disc: '0' };
  it('flags only a typed qty above what is available', () => {
    expect(exceedsStock(line, '4')).toBe(true);
    expect(exceedsStock(line, '5')).toBe(false);
    expect(exceedsStock(line, undefined)).toBe(false);
    expect(exceedsStock({ ...line, itemCode: '' }, '0')).toBe(false);
    expect(exceedsStock({ ...line, qty: 'x' }, '0')).toBe(false);
  });
});

describe('sumQty', () => {
  it('adds decimal strings exactly and treats invalid input as zero', () => {
    expect(sumQty(['0.1', '0.2', 'abc', ''])).toBe('0.3');
  });
});

describe('delivery orders', () => {
  it('permissions follow draft → transit → delivered → confirmed', () => {
    expect(doPermissions({ status: 'draft', invoice: null })).toEqual({ dispatch: true, deliver: false, confirm: false, cancel: true, invoice: false });
    expect(doPermissions({ status: 'transit', invoice: null })).toMatchObject({ deliver: true, cancel: false });
    expect(doPermissions({ status: 'delivered', invoice: null })).toMatchObject({ confirm: true });
    expect(doPermissions({ status: 'confirmed', invoice: null }).invoice).toBe(true);
    expect(doPermissions({ status: 'confirmed', invoice: { code: 'INV-1', status: 'issued' } }).invoice).toBe(false);
  });

  it('step bar', () => {
    const states = (s: Parameters<typeof doSteps>[0]) => doSteps(s).map((x) => x.state);
    expect(states('draft')).toEqual(['done', 'current', 'todo', 'todo']);
    expect(states('confirmed')).toEqual(['done', 'done', 'done', 'done']);
    expect(states('cancelled')).toEqual(['todo', 'todo', 'todo', 'todo']);
  });

  it('lines for an SO: only what is left to ship, defaulting to all of it', () => {
    expect(doLinesFor(so())).toEqual([doLine()]);
  });

  it('validates date and quantities against the SO', () => {
    expect(validateDo([doLine()], '2026-10-02', '2026-10-01')).toEqual({});
    expect(validateDo([doLine()], '2026-09-30', '2026-10-01')).toEqual({ date: 'Tanggal DO tidak boleh sebelum tanggal SO' });
    expect(validateDo([doLine()], 'kemarin', null)).toEqual({ date: 'Tanggal DO tidak valid' });
    expect(validateDo([doLine({ qty: '-1' }), doLine({ qty: '5' })], '2026-10-02', null)).toEqual({
      'lines[0].qty': 'Qty kirim tidak boleh negatif',
      'lines[1].qty': 'Qty kirim melebihi sisa SO',
    });
    expect(validateDo([doLine({ qty: '0' })], '2026-10-02', null)).toEqual({ lines: 'Isi qty kirim minimal 1 item' });
  });

  it('shipping data is required before dispatch', () => {
    expect(validateShipping({ driver: ' ', plate: '' })).toEqual({
      driver: 'Nama driver wajib diisi sebelum DO diterbitkan',
      plate: 'Plat nomor wajib diisi sebelum DO diterbitkan',
    });
    expect(validateShipping({ driver: 'Joko', plate: 'B 1 X' })).toEqual({});
  });

  it('payload leaves out zero lines; error indexes map back to form rows', () => {
    const lines = [doLine({ qty: '0' }), doLine({ soLineId: 'l2', qty: '1.50' }), doLine({ soLineId: 'l3', qty: 'x' })];
    expect(doPayload({ soCode: 'SO-1', date: '2026-10-02', lines, driver: ' Joko ', plate: '', expedition: '', note: ' n ' })).toEqual({
      soCode: 'SO-1',
      date: '2026-10-02',
      lines: [{ soLineId: 'l2', qty: '1.5' }],
      expedition: undefined,
      driver: 'Joko',
      plate: undefined,
      note: 'n',
    });
    expect(doErrorIndex(lines)).toEqual([1]);
  });
});

describe('invoices', () => {
  it('posted statuses', () => {
    expect(['issued', 'partial', 'paid'].every((s) => isPosted(s as never))).toBe(true);
    expect(isPosted('draft')).toBe(false);
  });

  it('pay only while something is owed', () => {
    expect(invPermissions(inv({ status: 'issued', approvalStatus: 'approved' }), budi).pay).toBe(true);
    expect(invPermissions(inv({ status: 'partial', approvalStatus: 'approved' }), budi).pay).toBe(true);
    expect(invPermissions(inv({ status: 'paid', approvalStatus: 'approved' }), budi).pay).toBe(false);
  });

  it('cancel: unposted by its editor; posted by the creator or a Manager; never with payments or credit notes', () => {
    expect(invPermissions(inv(), budi).cancel).toBe(true);
    expect(invPermissions(inv(), sari).cancel).toBe(false);
    expect(invPermissions(inv(), dewi).cancel).toBe(false);
    const issued = inv({ status: 'issued', approvalStatus: 'approved' });
    expect(invPermissions(issued, budi).cancel).toBe(true);
    expect(invPermissions(issued, dewi).cancel).toBe(true);
    expect(invPermissions(issued, lukas).cancel).toBe(false);
    expect(invPermissions({ ...issued, paid: '1.00' }, dewi).cancel).toBe(false);
    expect(invPermissions({ ...issued, credited: '1.00' }, dewi).cancel).toBe(false);
    expect(invPermissions(inv({ status: 'waiting_spv', approvalStatus: 'waiting_spv' }), budi).cancel).toBe(false);
    expect(invPermissions(inv({ status: 'cancelled' }), budi).cancel).toBe(false);
  });

  it('payment steps after approval', () => {
    const states = (s: Parameters<typeof invPaymentSteps>[0]) => invPaymentSteps(s).map((x) => x.state);
    expect(states('issued')).toEqual(['done', 'current', 'todo']);
    expect(states('partial')).toEqual(['done', 'done', 'current']);
    expect(states('paid')).toEqual(['done', 'done', 'done']);
    expect(states('draft')).toEqual(['current', 'todo', 'todo']);
    expect(states('cancelled')).toEqual(['todo', 'todo', 'todo']);
  });

  it('validates the DO and date', () => {
    expect(validateInvoice('DO-1', '2026-10-02', '2026-10-01')).toEqual({});
    expect(validateInvoice('', 'x', null)).toEqual({ doCode: 'Pilih Delivery Order yang sudah dikonfirmasi', date: 'Tanggal invoice tidak valid' });
    expect(validateInvoice('DO-1', '2026-09-30', '2026-10-01')).toEqual({ date: 'Tanggal invoice tidak boleh sebelum tanggal DO' });
  });

  it('payload sends the date only when given', () => {
    expect(invoicePayload('DO-1', '2026-10-02')).toEqual({ doCode: 'DO-1', date: '2026-10-02' });
    expect(invoicePayload('DO-1')).toEqual({ doCode: 'DO-1' });
  });
});

describe('salesRuleMessage', () => {
  it('spells out which items lack stock', () => {
    const e: Parameters<typeof salesRuleMessage>[0] = {
      code: 'STOCK_INSUFFICIENT',
      message: 'Stok tidak cukup',
      details: [
        { field: 'lines[0].qty', message: '', meta: { item: 'A', available: '2.5' } },
        { field: 'lines[1].qty', message: '', meta: { item: 'B' } },
        { field: 'x', message: '' },
      ],
    };
    expect(salesRuleMessage(e, (c) => 'Film ' + c)).toBe(`Stok tidak cukup — Film A tersedia ${formatQty('2.5')}; Film B tersedia ${formatQty('0')}.`);
    expect(salesRuleMessage({ ...e, details: [] })).toBe('Stok tidak cukup');
  });

  it('spells out by how much the credit limit is exceeded', () => {
    const meta = { creditLimit: '100.00', openReceivables: '80.00', orderTotal: '30.00', exceededBy: '10.00' };
    const e = { code: 'CREDIT_LIMIT_EXCEEDED', message: 'Plafon terlampaui', details: [{ field: 'customerCode', message: '', meta }] };
    expect(salesRuleMessage(e)).toBe(
      `Melebihi plafon kredit customer sebesar ${formatRupiah('10.00')}: piutang terbuka ${formatRupiah('80.00')} + SO ini ${formatRupiah('30.00')} > plafon ${formatRupiah('100.00')}.`,
    );
    expect(salesRuleMessage({ ...e, details: [] })).toBe('Plafon terlampaui');
  });

  it('leaves other errors to the generic banner', () => {
    expect(salesRuleMessage({ code: 'PERIOD_CLOSED', message: 'x', details: [] })).toBeNull();
  });
});
