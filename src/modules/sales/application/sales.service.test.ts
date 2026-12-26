import { beforeEach, describe, expect, it } from 'vitest';
import { AppError, fieldErrors, IdempotentIntent, type ListQuery, type Page } from '../../../shared/application';
import type { PaymentForm } from '../../../shared/domain';
import type { DoLineForm, SalesOrder, SoForm } from '../domain/sales';
import type { QtForm, Quotation } from '../domain/quotation';
import type { DoBody, InvoiceBody, PaymentBody, QtBody, SalesRepository, ShippingBody, SoBody } from './ports';
import { SalesService } from './sales.service';

const page = <T,>(rows: T[], q: ListQuery): Page<T> => ({ data: rows.slice(0, q.pageSize ?? 20), meta: { page: q.page ?? 1, pageSize: q.pageSize ?? 20, total: rows.length } });

/** In-memory API double: version check on PUT, Idempotency-Key replay on postings, DO line errors. */
class FakeRepo implements SalesRepository {
  sos = new Map<string, { body: SoBody; version: number; status: string }>();
  qts = new Map<string, { body: QtBody; version: number; status: string }>();
  qtCalls: string[] = [];
  doBodies: DoBody[] = [];
  invoiceBodies: InvoiceBody[] = [];
  dispatches: { code: string; key: string; body: ShippingBody }[] = [];
  payments: { key: string; body: PaymentBody }[] = [];
  remaining = '4';
  failNext = false;

  private maybeFail() {
    if (this.failNext) {
      this.failNext = false;
      throw AppError.network();
    }
  }

  async quotationDefaults() {
    return { validityDays: 14, terms: 'S&K' };
  }
  async listQuotations(q: ListQuery) {
    return page([...this.qts.keys()].map((code) => ({ code }) as never), q);
  }
  async getQuotation(code: string) {
    const s = this.qts.get(code);
    if (!s) throw new AppError(404, 'NOT_FOUND', 'Quotation tidak ditemukan');
    return { code, version: s.version, status: s.status } as Quotation;
  }
  async createQuotation(body: QtBody) {
    const code = `QT-${this.qts.size + 1}`;
    this.qts.set(code, { body, version: 1, status: 'draft' });
    return this.getQuotation(code);
  }
  async updateQuotation(code: string, body: QtBody, version: number) {
    const s = this.qts.get(code)!;
    if (s.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    this.qts.set(code, { ...s, body, version: version + 1 });
    return this.getQuotation(code);
  }
  async deleteQuotation(code: string) {
    this.qts.delete(code);
  }
  async quotationAction(code: string, action: 'send' | 'accept' | 'revise') {
    this.qtCalls.push(`${action}:${code}`);
    return this.getQuotation(code);
  }
  async loseQuotation(code: string, reason: string) {
    this.qtCalls.push(`lose:${code}:${reason}`);
    return this.getQuotation(code);
  }
  async printQuotation(code: string) {
    return { code, document: 'PENAWARAN HARGA' } as never;
  }
  layouts: unknown[] = [];
  async setQuotationLayout(code: string, body: object) {
    this.layouts.push([code, body]);
    return this.getQuotation(code);
  }
  async setInvoiceLayout(code: string, body: object) {
    this.layouts.push([code, body]);
    return this.getInvoice(code);
  }
  async convertQuotation(code: string) {
    this.qtCalls.push(`convert:${code}`);
    return { code, soCode: 'SO-9' };
  }

  async listSalesOrders(q: ListQuery) {
    return page([...this.sos.keys()].map((code) => ({ code }) as never), q);
  }
  async getSalesOrder(code: string) {
    const s = this.sos.get(code);
    if (!s) throw new AppError(404, 'NOT_FOUND', 'Sales Order tidak ditemukan');
    return { code, version: s.version, status: s.status } as SalesOrder;
  }
  async createSalesOrder(body: SoBody) {
    const code = `SO-${this.sos.size + 1}`;
    this.sos.set(code, { body, version: 1, status: 'draft' });
    return this.getSalesOrder(code);
  }
  async updateSalesOrder(code: string, body: SoBody, version: number) {
    const s = this.sos.get(code)!;
    if (s.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    this.sos.set(code, { ...s, body, version: version + 1 });
    return this.getSalesOrder(code);
  }
  async deleteSalesOrder(code: string) {
    this.sos.delete(code);
  }
  async cancelSalesOrder(code: string) {
    return { code, status: 'cancelled' as const, releasedReservation: true };
  }

  async listDeliveryOrders(q: ListQuery) {
    return page([{ code: 'DO-1' } as never, { code: 'DO-2' } as never, { code: 'DO-3' } as never], q);
  }
  async getDeliveryOrder(code: string) {
    return { code } as never;
  }
  async printSalesOrder(code: string) {
    return { code, document: 'SALES ORDER' } as never;
  }
  async printDeliveryOrder(code: string) {
    return { code, document: 'SURAT JALAN' } as never;
  }
  async createDeliveryOrder(body: DoBody) {
    this.doBodies.push(body);
    const i = body.lines.findIndex((l) => Number(l.qty) > Number(this.remaining));
    if (i >= 0) throw new AppError(422, 'BUSINESS_RULE', 'Qty kirim melebihi sisa SO', [{ field: `lines[${i}].qty`, message: '' }]);
    return { code: 'DO-9' } as never;
  }
  async dispatchDeliveryOrder(code: string, body: ShippingBody, key: string) {
    this.dispatches.push({ code, key, body });
    this.maybeFail();
    return { code, status: 'transit' } as never;
  }
  async deliverDeliveryOrder(code: string) {
    return { code, status: 'delivered' as const };
  }
  async confirmDeliveryOrder(code: string) {
    return { code, status: 'confirmed' as const };
  }
  async cancelDeliveryOrder(code: string) {
    return { code, status: 'cancelled' as const };
  }

  async listInvoices(q: ListQuery) {
    return page([{ code: 'INV-1' } as never], q);
  }
  async getInvoice(code: string) {
    return { code } as never;
  }
  async printInvoice(code: string) {
    return { code, terbilang: 'satu rupiah' } as never;
  }
  async billableDeliveryOrders(q: { customer?: string; branch?: string }) {
    return [{ code: `DO-of-${q.branch ?? 'own'}` } as never];
  }
  async createInvoice(body: InvoiceBody) {
    this.invoiceBodies.push(body);
    return { code: 'INV-9', doCode: body.doCode } as never;
  }
  async payInvoice(code: string, body: PaymentBody, key: string) {
    this.payments.push({ key, body });
    this.maybeFail();
    return { code, status: 'partial', paid: body.amount, remaining: '0', journal: { code: 'JV-1', total: body.amount } } as never;
  }
  async cancelInvoice(code: string) {
    return { code, status: 'cancelled' as const, reversalJournal: 'JV-R' };
  }

  async arAging(q: { branch?: string }) {
    return { asOf: '2026-10-02', branch: q.branch, rows: [], totals: { total: '0', current: '0' } } as never;
  }
  async stockAvailability() {
    return { A: '5' };
  }
}

const soForm: SoForm = { customerCode: 'C-1', date: '2026-10-02', note: '', lines: [{ itemCode: 'A', qty: '2', price: '1000', disc: '0' }] };
const doLine: DoLineForm = { soLineId: 'l1', itemCode: 'A', itemName: 'A', uom: 'Roll', qtyOrdered: '10', qtyRemaining: '4', qty: '4' };
const doInput = (lines: DoLineForm[] = [doLine], soCode = 'SO-1') => ({ soCode, soDate: '2026-10-01', date: '2026-10-02', lines, driver: 'Joko', plate: 'B 1 X', expedition: '', note: '' });
const ship = { driver: 'Joko', plate: 'B 1 X', expedition: ' ' };
const pay: PaymentForm = { amount: '500', date: '2026-10-02', method: 'Transfer Bank', reference: '', bankAccountCode: '1100001' };

let repo: FakeRepo;
let service: SalesService;
let n: number;
beforeEach(() => {
  repo = new FakeRepo();
  n = 0;
  service = new SalesService(repo, () => new IdempotentIntent(() => `key-${++n}`));
});

describe('sales orders', () => {
  it('creates, updates with If-Match version and maps a stale version to VERSION_CONFLICT', async () => {
    const created = await service.createSalesOrder(soForm);
    const updated = await service.updateSalesOrder(created.code, { ...soForm, note: 'baru' }, 1);
    expect(updated.version).toBe(2);
    expect(repo.sos.get(created.code)!.body).toMatchObject({ note: 'baru', version: 1 });
    await expect(service.updateSalesOrder(created.code, soForm, 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
  });

  it('validates before sending', async () => {
    const err = await service.createSalesOrder({ ...soForm, lines: [{ itemCode: 'A', qty: '0', price: '1', disc: '0' }] }).catch((e: unknown) => e);
    expect(err).toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
    expect(fieldErrors(err)).toEqual({ 'lines[0].qty': 'Qty harus lebih dari 0' });
    await expect(service.updateSalesOrder('SO-1', { ...soForm, customerCode: '' }, 1)).rejects.toBeInstanceOf(AppError);
    expect(repo.sos.size).toBe(0);
  });

  it('counts, reads, cancels and deletes', async () => {
    const { code } = await service.createSalesOrder(soForm);
    expect(await service.countSalesOrders({ status: 'draft' })).toBe(1);
    expect((await service.listSalesOrders({})).data).toHaveLength(1);
    expect((await service.getSalesOrder(code)).status).toBe('draft');
    expect(await service.cancelSalesOrder(code)).toEqual({ code, status: 'cancelled', releasedReservation: true });
    await service.deleteSalesOrder(code);
    await expect(service.getSalesOrder(code)).rejects.toMatchObject({ status: 404 });
    expect(await service.stockAvailability()).toEqual({ A: '5' });
  });
});

describe('delivery orders', () => {
  it('requires an SO and valid lines before sending', async () => {
    await expect(service.createDeliveryOrder(doInput([doLine], ''))).rejects.toMatchObject({ details: [{ field: 'soCode' }] });
    await expect(service.createDeliveryOrder(doInput([{ ...doLine, qty: '5' }]))).rejects.toMatchObject({ details: [{ field: 'lines[0].qty' }] });
    expect(repo.doBodies).toHaveLength(0);
  });

  it('maps server line errors back to the form row (zero lines are not sent)', async () => {
    repo.remaining = '1';
    const lines = [{ ...doLine, qty: '0' }, { ...doLine, soLineId: 'l2', qty: '1' }, { ...doLine, soLineId: 'l3', qty: '2' }];
    const err = await service.createDeliveryOrder(doInput(lines)).catch((e: unknown) => e);
    expect(repo.doBodies[0].lines.map((l) => l.soLineId)).toEqual(['l2', 'l3']);
    expect(err).toMatchObject({ code: 'BUSINESS_RULE', details: [{ field: 'lines[2].qty' }] });
  });

  it('passes errors without field details through untouched', async () => {
    const boom = new AppError(422, 'STOCK_INSUFFICIENT', 'Stok tidak cukup');
    repo.createDeliveryOrder = async () => {
      throw boom;
    };
    await expect(service.createDeliveryOrder(doInput())).rejects.toBe(boom);
  });

  it('dispatch needs driver and plate, trims the body and sends nothing when invalid', async () => {
    await expect(service.dispatchDeliveryOrder('DO-1', { driver: '', plate: '', expedition: '' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(repo.dispatches).toHaveLength(0);
    await service.dispatchDeliveryOrder('DO-1', { driver: ' Joko ', plate: 'B 1 X ', expedition: ' Internal ' });
    expect(repo.dispatches[0].body).toEqual({ driver: 'Joko', plate: 'B 1 X', expedition: 'Internal' });
  });

  it('retries a failed dispatch with the same key, so stock leaves once', async () => {
    repo.failNext = true;
    await expect(service.dispatchDeliveryOrder('DO-1', ship)).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    await service.dispatchDeliveryOrder('DO-1', ship);
    await service.dispatchDeliveryOrder('DO-2', ship);
    expect(repo.dispatches.map((d) => d.key)).toEqual(['key-1', 'key-1', 'key-2']);
    expect(repo.dispatches[0].body.expedition).toBeUndefined();
  });

  it('reads, counts, prints and moves through deliver/confirm/cancel', async () => {
    expect(await service.countDeliveryOrders({})).toBe(3);
    expect((await service.listDeliveryOrders({})).data).toHaveLength(3);
    expect((await service.getDeliveryOrder('DO-1')).code).toBe('DO-1');
    expect((await service.printSalesOrder('SO-1')).document).toBe('SALES ORDER');
    expect((await service.printDeliveryOrder('DO-1')).document).toBe('SURAT JALAN');
    expect((await service.deliverDeliveryOrder('DO-1')).status).toBe('delivered');
    expect((await service.confirmDeliveryOrder('DO-1')).status).toBe('confirmed');
    expect((await service.cancelDeliveryOrder('DO-1')).status).toBe('cancelled');
  });
});

describe('invoices', () => {
  it('validates, then sends only the DO and date', async () => {
    await expect(service.createInvoice({ doCode: '', doDate: null, date: '2026-10-02' })).rejects.toMatchObject({ details: [{ field: 'doCode' }] });
    await expect(service.createInvoice({ doCode: 'DO-1', doDate: '2026-10-03', date: '2026-10-02' })).rejects.toMatchObject({ details: [{ field: 'date' }] });
    expect(await service.createInvoice({ doCode: 'DO-1', doDate: '2026-10-01', date: '2026-10-02' })).toMatchObject({ code: 'INV-9' });
    expect(repo.invoiceBodies).toEqual([{ doCode: 'DO-1', date: '2026-10-02' }]);
  });

  it('refuses overpayment locally', async () => {
    const err = await service.payInvoice('INV-1', { ...pay, amount: '500.01' }, '500.00').catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ amount: 'Jumlah pembayaran melebihi sisa tagihan' });
    expect(repo.payments).toHaveLength(0);
  });

  it('retries a failed payment with the same key, so the server posts it once', async () => {
    repo.failNext = true;
    await expect(service.payInvoice('INV-1', pay, '1000')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    await service.payInvoice('INV-1', pay, '1000');
    await service.payInvoice('INV-1', pay, '1000');
    expect(repo.payments.map((p) => p.key)).toEqual(['key-1', 'key-1', 'key-2']);
    expect(repo.payments[0].body).toEqual({ amount: '500.00', date: '2026-10-02', method: 'Transfer Bank', reference: undefined, bankAccountCode: '1100001' });
  });

  it('a changed amount after a failure is a new intent', async () => {
    repo.failNext = true;
    await service.payInvoice('INV-1', pay, '1000').catch(() => {});
    await service.payInvoice('INV-1', { ...pay, amount: '400' }, '1000');
    expect(repo.payments.map((p) => p.key)).toEqual(['key-1', 'key-2']);
  });

  it('sends the PDF bundling of a quotation and an invoice', async () => {
    const layout = { parents: ['A'], hidden: { B: 'A' } };
    await service.setInvoiceLayout('INV-1', layout);
    const { code } = await repo.createQuotation({} as never);
    await service.setQuotationLayout(code, layout);
    const body = { bundles: [{ itemCode: 'B', parentCode: 'A' }] };
    expect(repo.layouts).toEqual([['INV-1', body], [code, body]]);
  });

  it('reads, counts, prints, cancels, lists billable DOs and reports aging', async () => {
    expect(await service.countInvoices({})).toBe(1);
    expect((await service.listInvoices({})).meta.total).toBe(1);
    expect((await service.getInvoice('INV-1')).code).toBe('INV-1');
    expect((await service.printInvoice('INV-1')).terbilang).toBe('satu rupiah');
    expect(await service.cancelInvoice('INV-1')).toEqual({ code: 'INV-1', status: 'cancelled', reversalJournal: 'JV-R' });
    expect(await service.billableDeliveryOrders()).toEqual([{ code: 'DO-of-own' }]);
    expect(await service.billableDeliveryOrders({ branch: 'SBY' })).toEqual([{ code: 'DO-of-SBY' }]);
    expect(await service.arAging()).toMatchObject({ totals: { total: '0' } });
    expect(await service.arAging({ branch: 'JKT' })).toMatchObject({ branch: 'JKT' });
  });
});

describe('default wiring', () => {
  it('uses random UUID keys by default', async () => {
    const s = new SalesService(repo);
    await s.dispatchDeliveryOrder('DO-1', ship);
    expect(repo.dispatches[0].key).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('SalesService — Quotation', () => {
  let repo: FakeRepo;
  let svc: SalesService;
  const form = (p: Partial<QtForm> = {}): QtForm => ({
    customerCode: 'C-00001',
    date: '2026-12-24',
    validUntil: '2027-01-07',
    terms: '  S&K standar  ',
    note: '',
    lines: [{ itemCode: 'A3M-WH70-R', qty: '2', price: '10800000', disc: '5' }],
    ...p,
  });
  beforeEach(() => {
    repo = new FakeRepo();
    svc = new SalesService(repo);
  });

  it('validasi lokal sebelum API: tanggal berlaku, baris', async () => {
    await expect(svc.createQuotation(form({ validUntil: '2026-12-01' }))).rejects.toMatchObject({ status: 400 });
    await expect(svc.createQuotation(form({ lines: [] }))).rejects.toMatchObject({ status: 400 });
    expect(repo.qts.size).toBe(0);
  });

  it('payload dirapikan; edit memakai versi sebagai If-Match', async () => {
    const qt = await svc.createQuotation(form());
    expect(repo.qts.get(qt.code)!.body).toEqual({
      customerCode: 'C-00001',
      date: '2026-12-24',
      validUntil: '2027-01-07',
      terms: 'S&K standar',
      note: undefined,
      lines: [{ itemCode: 'A3M-WH70-R', qty: '2', price: '10800000.00', disc: '5' }],
    });
    await svc.updateQuotation(qt.code, form({ note: 'revisi' }), 1);
    await expect(svc.updateQuotation(qt.code, form(), 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    expect(await svc.countQuotations({})).toBe(1);
  });

  it('aksi status diteruskan; alasan kalah minimal 10 karakter', async () => {
    const qt = await svc.createQuotation(form());
    await svc.sendQuotation(qt.code);
    await svc.acceptQuotation(qt.code);
    await svc.reviseQuotation(qt.code);
    await expect(svc.loseQuotation(qt.code, ' mahal ')).rejects.toMatchObject({ status: 400 });
    await svc.loseQuotation(qt.code, '  Harga kompetitor lebih murah ');
    expect(await svc.convertQuotation(qt.code)).toEqual({ code: qt.code, soCode: 'SO-9' });
    expect(repo.qtCalls).toEqual([`send:${qt.code}`, `accept:${qt.code}`, `revise:${qt.code}`, `lose:${qt.code}:Harga kompetitor lebih murah`, `convert:${qt.code}`]);
  });
});
