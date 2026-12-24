import { describe, expect, it } from 'vitest';
import type { Actor } from '../../../shared/domain';
import {
  apDraft,
  apPaymentPreview,
  apPayload,
  apPermissions,
  canReceive,
  grnErrorIndex,
  grnLinesFor,
  emptyPoForm,
  grnPayload,
  grnReceiptValue,
  lineAmountIdr,
  withCurrency,
  lineAmount,
  overdueAmount,
  payableRefs,
  payableStep,
  poFormTotals,
  poPayload,
  poPermissions,
  poToForm,
  receiptVariance,
  sumQty,
  validateAp,
  validateGrn,
  validatePoForm,
  type BillableGrn,
  type GrnLineForm,
  type Payable,
  type PoForm,
  type PurchaseOrder,
} from './purchasing';

const budi: Actor = { id: 'u-budi', name: 'Budi Santoso', role: 'data_entry' };
const sari: Actor = { id: 'u-sari', name: 'Sari Wulandari', role: 'data_entry' };
const dewi: Actor = { id: 'u-dewi', name: 'Dewi Kusuma', role: 'manager' };

function po(p: Partial<PurchaseOrder> = {}): PurchaseOrder {
  return {
    code: 'PO-2026-0001',
    branch: 'JKT',
    date: '2026-10-01',
    dueDate: '2026-10-31',
    supplier: { code: 'S-00001', name: 'PT 3M Indonesia', pic: '', isActive: true },
    termDays: 30,
    term: 'Net 30',
    note: 'Restock',
    status: 'draft',
    statusLabel: 'Draft',
    approvalStatus: 'draft',
    version: 1,
    createdBy: 'Budi Santoso',
    lines: [
      { id: 'l1', lineNo: 1, itemCode: 'A', itemName: 'Film A', uom: 'Roll', qty: '10', unitCost: '6972210.00', amount: '69722100.00', qtyReceived: '4', qtyRemaining: '6' },
      { id: 'l2', lineNo: 2, itemCode: 'B', itemName: 'Film B', uom: 'Roll', qty: '5', unitCost: '100.00', amount: '500.00', qtyReceived: '5', qtyRemaining: '0' },
    ],
    subtotal: '69722600.00',
    vat: '7669486.00',
    total: '77392086.00',
    goodsReceipts: [],
    ...p,
  };
}

const form = (p: Partial<PoForm> = {}): PoForm => ({
  supplierCode: 'S-00001',
  date: '2026-10-02',
  note: ' Restock ',
  currency: 'IDR',
  exchangeRate: '',
  vatIncluded: true,
  lines: [
    { itemCode: 'A', qty: '10', unitCost: '6972210' },
    { itemCode: 'B', qty: '6', unitCost: '6426001' },
  ],
  ...p,
});

describe('poPermissions', () => {
  it('only the creating Data Entry edits a draft/rejected PO, and deletes only a draft', () => {
    expect(poPermissions(po(), budi)).toMatchObject({ edit: true, delete: true });
    expect(poPermissions(po({ status: 'rejected', approvalStatus: 'rejected' }), budi)).toMatchObject({ edit: true, delete: false });
    expect(poPermissions(po(), sari)).toMatchObject({ edit: false, delete: false });
    expect(poPermissions(po({ status: 'waiting_spv', approvalStatus: 'waiting_spv' }), budi)).toMatchObject({ edit: false, delete: false });
  });

  it('matches the creator on createdById when the API sends it, before the name', () => {
    expect(poPermissions(po({ createdById: 'u-budi', createdBy: 'Budi S.' }), budi)).toMatchObject({ edit: true, delete: true });
    expect(poPermissions(po({ createdById: 'u-other', createdBy: 'Budi Santoso' }), budi)).toMatchObject({ edit: false, delete: false });
  });

  it('Manager closes an approved or partially received PO; receiving needs approval', () => {
    const approved = po({ status: 'approved', approvalStatus: 'approved' });
    const partial = po({ status: 'partially_received', approvalStatus: 'approved' });
    expect(poPermissions(approved, dewi)).toMatchObject({ close: true, receive: true });
    expect(poPermissions(partial, dewi).close).toBe(true);
    expect(poPermissions(approved, budi).close).toBe(false);
    expect(poPermissions(po({ status: 'received', approvalStatus: 'approved' }), dewi)).toMatchObject({ close: false, receive: false });
    expect(canReceive({ status: 'closed' })).toBe(false);
  });
});

describe('validatePoForm', () => {
  it('accepts a complete form', () => {
    expect(validatePoForm(form())).toEqual({});
  });

  it('uses the API field paths for every rule', () => {
    const e = validatePoForm(
      form({
        supplierCode: '',
        date: '2026-13-01',
        note: 'x'.repeat(1001),
        lines: [
          { itemCode: '', qty: '0', unitCost: '-1' },
          { itemCode: 'A', qty: 'abc', unitCost: '' },
          { itemCode: 'A', qty: '1', unitCost: '5' },
        ],
      }),
    );
    expect(e).toEqual({
      supplierCode: 'Pilih supplier',
      date: 'Tanggal PO tidak valid',
      note: 'Catatan maksimal 1000 karakter',
      'lines[0].itemCode': 'Pilih item',
      'lines[0].qty': 'Qty harus lebih dari 0',
      'lines[0].unitCost': 'Harga beli tidak boleh negatif',
      'lines[1].qty': 'Qty harus lebih dari 0',
      'lines[1].unitCost': 'Isi harga beli',
      'lines[2].itemCode': 'Item yang sama tidak boleh muncul dua kali dalam satu PO',
    });
    expect(validatePoForm(form({ lines: [] })).lines).toMatch(/minimal/);
  });
});

describe('poPayload / poFormTotals / poToForm', () => {
  it('normalizes numbers to decimal strings and carries the version on update', () => {
    expect(poPayload(form())).toEqual({
      supplierCode: 'S-00001',
      date: '2026-10-02',
      note: 'Restock',
      currency: 'IDR',
      vatIncluded: true,
      lines: [
        { itemCode: 'A', qty: '10', unitCost: '6972210.00' },
        { itemCode: 'B', qty: '6', unitCost: '6426001.00' },
      ],
    });
    expect(poPayload(form(), 3).version).toBe(3);
  });

  it('totals match the server: PPN once per document, rounded to rupiah', () => {
    const t = poFormTotals(form());
    expect(t.subtotal.toString()).toBe('108278106.00');
    expect(t.vat.toString()).toBe('11910592.00');
    expect(t.total.toString()).toBe('120188698.00');
    expect(t.qty).toBe('16');
  });

  it('line amount = qty × price, zero while a field is incomplete', () => {
    expect(lineAmount({ itemCode: 'A', qty: '2.5', unitCost: '1000.005' }).toString()).toBe('2500.03');
    expect(lineAmount({ itemCode: 'A', qty: '', unitCost: '1000' }).toString()).toBe('0.00');
  });

  it('counts incomplete lines as zero while typing', () => {
    const t = poFormTotals(form({ lines: [{ itemCode: 'A', qty: '', unitCost: '1,5' }] }));
    expect(t.total.toString()).toBe('0.00');
  });

  it('pre-fills the edit form from a loaded PO', () => {
    expect(poToForm(po({ note: null as never }))).toEqual({
      supplierCode: 'S-00001',
      date: '2026-10-01',
      note: '',
      currency: 'IDR',
      exchangeRate: '',
      vatIncluded: true,
      lines: [
        { itemCode: 'A', qty: '10', unitCost: '6972210.00' },
        { itemCode: 'B', qty: '5', unitCost: '100.00' },
      ],
    });
  });
});

describe('PO valas', () => {
  const usdForm = (p: Partial<PoForm> = {}) =>
    form({ currency: 'USD', exchangeRate: '15875.5', vatIncluded: false, lines: [{ itemCode: 'A', qty: '10', unitCost: '450.25' }, { itemCode: 'B', qty: '4', unitCost: '1200' }], ...p });

  it('totals in USD and in rupiah with the server arithmetic (unit price × rate rounded, then × qty)', () => {
    const t = poFormTotals(usdForm());
    expect([t.subtotal.toString(), t.vat.toString(), t.total.toString()]).toEqual(['9302.50', '0.00', '9302.50']);
    expect(t.totalIdr.toString()).toBe('147681838.80');
    const vat = poFormTotals(usdForm({ vatIncluded: true }));
    expect([vat.vat.toString(), vat.vatIdr.toString(), vat.totalIdr.toString()]).toEqual(['1023.28', '16245002.00', '163926840.80']);
    expect(poFormTotals(usdForm({ exchangeRate: '' })).totalIdr.toString()).toBe('0.00');
    expect(lineAmountIdr(usdForm().lines[0], usdForm()).toString()).toBe('71479438.80');
  });

  it('requires a valid rate and a price for a foreign currency', () => {
    expect(validatePoForm(usdForm({ exchangeRate: '' })).exchangeRate).toBe('Isi kurs USD (angka > 0, maks. 6 desimal)');
    expect(validatePoForm(usdForm({ exchangeRate: '0' })).exchangeRate).toBeDefined();
    expect(validatePoForm(usdForm({ exchangeRate: '1.1234567' })).exchangeRate).toBeDefined();
    expect(validatePoForm(usdForm({ lines: [{ itemCode: 'A', qty: '1', unitCost: '' }] }))['lines[0].unitCost']).toBe('Isi harga beli dalam USD');
    expect(validatePoForm(usdForm())).toEqual({});
  });

  it('sends currency, rate and PPN flag; IDR never sends a rate', () => {
    expect(poPayload(usdForm())).toMatchObject({ currency: 'USD', exchangeRate: '15875.5', vatIncluded: false });
    expect(poPayload(form({ exchangeRate: '99' }))).not.toHaveProperty('exchangeRate');
  });

  it('switching currency resets Kena PPN to its default', () => {
    const usd = withCurrency(form(), 'USD');
    expect([usd.currency, usd.vatIncluded]).toEqual(['USD', false]);
    const back = withCurrency({ ...usd, exchangeRate: '16000' }, 'IDR');
    expect([back.currency, back.vatIncluded, back.exchangeRate]).toEqual(['IDR', true, '']);
    expect(withCurrency({ ...usd, exchangeRate: '16000' }, 'EUR').exchangeRate).toBe('16000');
  });

  it('edit form keeps the PO currency, rate and PPN flag', () => {
    expect(poToForm(po({ currency: 'SGD', exchangeRate: '12000', vatIncluded: false }))).toMatchObject({ currency: 'SGD', exchangeRate: '12000', vatIncluded: false });
    expect(emptyPoForm('2026-12-24')).toMatchObject({ currency: 'IDR', exchangeRate: '', vatIncluded: true });
  });

  it('GRN: receipt value in PO currency and rupiah at the receipt rate; rate required', () => {
    const usdPo = po({ currency: 'USD', exchangeRate: '15800', lines: [{ ...po().lines[0], id: 'l1', unitCost: '520.00' }] });
    const lines = [{ poLineId: 'l1', itemCode: 'A', itemName: 'A', uom: 'Roll', qtyOrdered: '10', qtyRemaining: '6', qtyReceived: '4' }];
    const v = grnReceiptValue(usdPo, lines, '16000');
    expect([v.value.toString(), v.valueIdr.toString()]).toEqual(['2080.00', '33280000.00']);
    expect(grnReceiptValue(usdPo, lines, 'x').valueIdr.toString()).toBe('0.00');
    expect(validateGrn(lines, '2026-10-05', null, { currency: 'USD', rate: '' }).exchangeRate).toContain('kurs USD');
    expect(validateGrn(lines, '2026-10-05', null, { currency: 'IDR', rate: '' })).toEqual({});
    expect(grnPayload('PO-1', lines, '2026-10-05', '', '16000')).toMatchObject({ exchangeRate: '16000' });
    expect(grnPayload('PO-1', lines, '2026-10-05', '')).not.toHaveProperty('exchangeRate');
  });
});

describe('goods receipt rules', () => {
  const lines = (): GrnLineForm[] => grnLinesFor(po({ status: 'approved', approvalStatus: 'approved' }));

  it('offers only lines still open, defaulting to the remaining qty', () => {
    expect(lines()).toEqual([{ poLineId: 'l1', itemCode: 'A', itemName: 'Film A', uom: 'Roll', qtyOrdered: '10', qtyRemaining: '6', qtyReceived: '6' }]);
  });

  it('classifies the variance against the expected qty', () => {
    expect(receiptVariance('6', '4')).toEqual({ kind: 'short', diff: '2' });
    expect(receiptVariance('6', '7.5')).toEqual({ kind: 'over', diff: '1.5' });
    expect(receiptVariance('6', '6')).toEqual({ kind: 'exact', diff: '0' });
    expect(receiptVariance('6', '')).toEqual({ kind: 'short', diff: '6' });
  });

  it('rejects negative, over-receipt, all-zero receipts and dates before the PO', () => {
    const l = lines();
    expect(validateGrn(l, '2026-10-02', '2026-10-01')).toEqual({});
    expect(validateGrn([{ ...l[0], qtyReceived: '-1' }], '2026-10-02', null)).toEqual({ 'lines[0].qtyReceived': 'Qty diterima tidak boleh negatif' });
    expect(validateGrn([{ ...l[0], qtyReceived: '6.5' }], '2026-10-02', null)).toEqual({ 'lines[0].qtyReceived': 'Qty diterima melebihi sisa PO' });
    expect(validateGrn([{ ...l[0], qtyReceived: '0' }], '2026-10-02', null)).toEqual({ lines: 'Isi qty diterima minimal 1 item' });
    expect(validateGrn(l, '2026-09-30', '2026-10-01')).toEqual({ date: 'Tanggal GRN tidak boleh sebelum tanggal PO' });
    expect(validateGrn(l, 'besok', null)).toEqual({ date: 'Tanggal GRN tidak valid' });
  });

  it('sends only received lines and maps their error paths back to form rows', () => {
    const l = [
      { ...lines()[0], qtyReceived: '0' },
      { ...lines()[0], poLineId: 'l3', qtyReceived: '2.50' },
    ];
    expect(grnPayload('PO-1', l, '2026-10-02', '  ')).toEqual({ poCode: 'PO-1', date: '2026-10-02', note: undefined, lines: [{ poLineId: 'l3', qtyReceived: '2.5' }] });
    expect(grnPayload('PO-1', l, '2026-10-02', ' ok ').note).toBe('ok');
    expect(grnErrorIndex(l)).toEqual([1]);
    expect(sumQty(['1.5', '2', 'x'])).toBe('3.5');
  });
});

describe('account payable rules', () => {
  const billable: BillableGrn[] = [
    {
      code: 'GRN-1',
      date: '2026-10-01',
      poCode: 'PO-1',
      supplier: { code: 'S-00001', name: '3M' },
      value: '0',
      vat: '0',
      lines: [
        { grnLineId: 'g1', itemCode: 'A', itemName: 'Film A', qty: '10', unitCost: '6972210.00' },
        { grnLineId: 'g2', itemCode: 'B', itemName: 'Film B', qty: '3', unitCost: '0.335' },
      ],
    },
    { code: 'GRN-2', date: '2026-10-02', poCode: 'PO-2', supplier: { code: 'S-00001', name: '3M' }, value: '0', vat: '0', lines: [{ grnLineId: 'g3', itemCode: 'B', itemName: 'Film B', qty: '6', unitCost: '6426001.00' }] },
  ];

  it('previews the picked GRN lines with per-line rounding and PPN once', () => {
    const d = apDraft(billable, ['GRN-1', 'GRN-2']);
    expect(d.lines.map((l) => [l.grnCode, l.amount.toString()])).toEqual([
      ['GRN-1', '69722100.00'],
      ['GRN-1', '1.02'],
      ['GRN-2', '38556006.00'],
    ]);
    expect(d.subtotal.toString()).toBe('108278107.02');
    expect(d.vat.toString()).toBe('11910592.00');
    expect(d.total.toString()).toBe('120188699.02');
    expect(apDraft(billable, []).total.toString()).toBe('0.00');
  });

  it('needs a supplier and at least one GRN; dedupes picked codes', () => {
    expect(validateAp('', [])).toEqual({ supplierCode: 'Pilih supplier', grnCodes: 'Pilih minimal 1 GRN untuk ditagihkan' });
    expect(validateAp('S-1', ['GRN-1'])).toEqual({});
    expect(apPayload('S-1', ['GRN-1', 'GRN-1'], ' ')).toEqual({ supplierCode: 'S-1', grnCodes: ['GRN-1'], supplierInvoiceNo: undefined });
    expect(apPayload('S-1', ['GRN-1'], ' INV-9 ').supplierInvoiceNo).toBe('INV-9');
  });

  it('permissions: creator deletes draft/rejected; payments only on open or partial', () => {
    const ap = { status: 'draft', approvalStatus: 'draft', createdBy: 'Budi Santoso' } as Payable;
    expect(apPermissions(ap, budi)).toEqual({ delete: true, pay: false });
    expect(apPermissions({ ...ap, status: 'rejected', approvalStatus: 'rejected' }, budi).delete).toBe(true);
    expect(apPermissions({ ...ap, status: 'open', approvalStatus: 'approved' }, budi)).toEqual({ delete: false, pay: true });
    expect(apPermissions({ ...ap, status: 'partial', approvalStatus: 'approved' }, sari).pay).toBe(true);
    expect(apPermissions({ ...ap, status: 'paid', approvalStatus: 'approved' }, sari).pay).toBe(false);
  });

  it('collects distinct GRN and PO references from the lines', () => {
    const l = (grnCode: string, poCode: string) => ({ grnCode, poCode }) as Payable['lines'][number];
    expect(payableRefs({ lines: [l('GRN-1', 'PO-1'), l('GRN-2', 'PO-1'), l('GRN-1', 'PO-1')] })).toEqual({ grns: ['GRN-1', 'GRN-2'], pos: ['PO-1'] });
  });

  it('progress step and overdue amount', () => {
    expect(['draft', 'waiting_spv', 'open', 'partial', 'paid'].map((s) => payableStep(s as never))).toEqual([0, 0, 1, 2, 3]);
    expect(overdueAmount({ asOf: '2026-10-02', rows: [], totals: { total: '150.00', current: '100.00' } }).toString()).toBe('50.00');
    expect(overdueAmount({ asOf: '2026-10-02', rows: [], totals: { total: '150.00' } as never }).toString()).toBe('150.00');
  });
});

describe('AP valas', () => {
  const usdGrn = (code: string, rate: string, p: Partial<BillableGrn> = {}): BillableGrn => ({
    code,
    date: '2026-07-01',
    poCode: 'PO-9',
    supplier: { code: 'S-1', name: 'Supplier LN' },
    currency: 'USD',
    exchangeRate: rate,
    vatIncluded: false,
    value: '0',
    vat: '0',
    lines: [{ grnLineId: code + '-l', itemCode: 'A', itemName: 'A', qty: '10', unitCost: '450.25' }],
    ...p,
  });

  it('draft: USD totals without PPN, rupiah book value at each GRN rate', () => {
    const b = usdGrn('GRN-B', '16100', { lines: [{ grnLineId: 'b', itemCode: 'B', itemName: 'B', qty: '4', unitCost: '1200' }] });
    const d = apDraft([usdGrn('GRN-A', '16000'), b], ['GRN-A', 'GRN-B']);
    expect([d.currency, d.vatIncluded, d.subtotal.toString(), d.vat.toString(), d.total.toString()]).toEqual(['USD', false, '9302.50', '0.00', '9302.50']);
    expect(d.totalIdr.toString()).toBe('149320000.00'); // 10 × 450,25 × 16.000 + 4 × 1.200 × 16.100
  });

  it('one AP = one currency and one PPN treatment', () => {
    const idr: BillableGrn = { ...usdGrn('GRN-I', '1'), currency: 'IDR', vatIncluded: true };
    expect(validateAp('S-1', ['GRN-A', 'GRN-I'], [usdGrn('GRN-A', '16000'), idr]).grnCodes).toBe('GRN dalam satu AP harus bermata uang sama');
    expect(validateAp('S-1', ['GRN-A', 'GRN-V'], [usdGrn('GRN-A', '16000'), usdGrn('GRN-V', '16000', { vatIncluded: true })]).grnCodes).toContain('status PPN');
    expect(validateAp('S-1', ['GRN-A'], [usdGrn('GRN-A', '16000')])).toEqual({});
  });

  it('payment preview: cash at the payment rate vs book value; the last payment clears the whole book value', () => {
    const ap = { currency: 'USD', total: '9342.50', remaining: '9342.50', totalIdr: '149964000.00', remainingIdr: '149964000.00' };
    const p1 = apPaymentPreview(ap, '5000', '16200')!;
    expect([p1.cashIdr.toString(), p1.carryingIdr.toString(), p1.fxDiff.toString()]).toEqual(['81000000.00', '80259031.31', '740968.69']);
    const last = apPaymentPreview({ ...ap, remaining: '4342.50', remainingIdr: '69704968.69' }, '4342.5', '15900')!;
    expect([last.carryingIdr.toString(), last.fxDiff.toString()]).toEqual(['69704968.69', '-659218.69']);
    expect(apPaymentPreview(ap, '5000', '')).toBeNull();
    expect(apPaymentPreview({ ...ap, currency: 'IDR' }, '5000', '1')).toBeNull();
  });
});
