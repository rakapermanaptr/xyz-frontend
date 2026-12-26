import { beforeEach, describe, expect, it } from 'vitest';
import { AppError, fieldErrors, IdempotentIntent, type ListQuery, type Page } from '../../../shared/application';
import type { PaymentForm } from '../../../shared/domain';
import type { GrnLineForm, Payable, PayableRow, PoForm, PurchaseOrder } from '../domain/purchasing';
import type { ApBody, GrnBody, PaymentBody, PoBody, PurchasingRepository } from './ports';
import { PurchasingService } from './purchasing.service';

const page = <T,>(rows: T[], q: ListQuery): Page<T> => ({ data: rows.slice(0, q.pageSize ?? 20), meta: { page: q.page ?? 1, pageSize: q.pageSize ?? 20, total: rows.length } });

/** In-memory API double: version check on PUT, Idempotency-Key replay on postings, OVER_RECEIPT. */
class FakeRepo implements PurchasingRepository {
  pos = new Map<string, { body: PoBody; version: number; status: string }>();
  confirmed = new Map<string, string>();
  payments: { key: string; body: PaymentBody }[] = [];
  grnBodies: GrnBody[] = [];
  remaining = '6';

  async listPurchaseOrders(q: ListQuery) {
    return page([...this.pos.keys()].map((code) => ({ code }) as never), q);
  }
  async getPurchaseOrder(code: string) {
    const p = this.pos.get(code);
    if (!p) throw new AppError(404, 'NOT_FOUND', 'Purchase Order tidak ditemukan');
    return { code, version: p.version, status: p.status } as PurchaseOrder;
  }
  async createPurchaseOrder(body: PoBody) {
    const code = `PO-${this.pos.size + 1}`;
    this.pos.set(code, { body, version: 1, status: 'draft' });
    return this.getPurchaseOrder(code);
  }
  async updatePurchaseOrder(code: string, body: PoBody, version: number) {
    const p = this.pos.get(code)!;
    if (p.version !== version) throw new AppError(409, 'VERSION_CONFLICT', 'Dokumen sudah diubah');
    this.pos.set(code, { ...p, body, version: version + 1 });
    return this.getPurchaseOrder(code);
  }
  async deletePurchaseOrder(code: string) {
    this.pos.delete(code);
  }
  async closePurchaseOrder(code: string) {
    return { code, status: 'closed' };
  }
  async listGoodsReceipts(q: ListQuery) {
    return page([{ code: 'GRN-1' } as never, { code: 'GRN-2' } as never], q);
  }
  async getGoodsReceipt(code: string) {
    return { code } as never;
  }
  async createGoodsReceipt(body: GrnBody) {
    this.grnBodies.push(body);
    const i = body.lines.findIndex((l) => Number(l.qtyReceived) > Number(this.remaining));
    if (i >= 0) throw new AppError(422, 'OVER_RECEIPT', 'Qty diterima melebihi sisa PO', [{ field: `lines[${i}].qtyReceived`, message: '' }]);
    return { code: 'GRN-9' } as never;
  }
  async confirmGoodsReceipt(code: string, key: string) {
    if (!this.confirmed.has(key)) this.confirmed.set(key, code);
    return { code, status: 'confirmed' } as never;
  }
  async listPayables(q: ListQuery) {
    return page([] as PayableRow[], q);
  }
  async printPurchaseOrder(code: string) {
    return { code, document: 'PO' } as never;
  }
  async printGoodsReceipt(code: string) {
    return { code, document: 'GRN' } as never;
  }
  async printPayable(code: string) {
    return { code, document: 'AP' } as never;
  }
  async getPayable(code: string) {
    return { code } as Payable;
  }
  async billableGrns(supplier: string) {
    return [{ code: `GRN-of-${supplier}` } as never];
  }
  async createPayable(body: ApBody) {
    return { code: 'AP-1', grnCodes: body.grnCodes } as never;
  }
  async deletePayable() {}
  failNextPayment = false;
  async payPayable(code: string, body: PaymentBody, key: string) {
    this.payments.push({ key, body });
    if (this.failNextPayment) {
      this.failNextPayment = false;
      throw AppError.network();
    }
    return { code, status: 'partial', paid: body.amount, remaining: '0', journal: { code: 'JV-1', total: body.amount } } as never;
  }
  async apAging() {
    return { asOf: '2026-10-02', rows: [], totals: { total: '0', current: '0' } };
  }
}

const poForm: PoForm = { supplierCode: 'S-1', date: '2026-10-02', note: '', currency: 'IDR', exchangeRate: '', vatIncluded: true, lines: [{ itemCode: 'A', qty: '2', unitCost: '1000' }] };
const grnLine: GrnLineForm = { poLineId: 'l1', itemCode: 'A', itemName: 'A', uom: 'Roll', qtyOrdered: '10', qtyRemaining: '6', qtyReceived: '6' };
const pay: PaymentForm = { amount: '500', date: '2026-10-02', method: 'Transfer Bank', reference: '', bankAccountCode: '2000011' };

let repo: FakeRepo;
let service: PurchasingService;
let n: number;
beforeEach(() => {
  repo = new FakeRepo();
  n = 0;
  service = new PurchasingService(repo, () => new IdempotentIntent(() => `key-${++n}`));
});

describe('purchase orders', () => {
  it('creates, updates with If-Match version and maps a stale version to VERSION_CONFLICT', async () => {
    const created = await service.createPurchaseOrder(poForm);
    const updated = await service.updatePurchaseOrder(created.code, { ...poForm, note: 'baru' }, 1);
    expect(updated.version).toBe(2);
    expect(repo.pos.get(created.code)!.body.version).toBe(1);
    await expect(service.updatePurchaseOrder(created.code, poForm, 1)).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
  });

  it('validates before sending', async () => {
    const err = await service.createPurchaseOrder({ ...poForm, lines: [{ itemCode: 'A', qty: '0', unitCost: '1' }] }).catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ 'lines[0].qty': 'Qty harus lebih dari 0' });
    await expect(service.updatePurchaseOrder('PO-1', { ...poForm, supplierCode: '' }, 1)).rejects.toBeInstanceOf(AppError);
    expect(repo.pos.size).toBe(0);
  });

  it('counts, reads, closes and deletes', async () => {
    const { code } = await service.createPurchaseOrder(poForm);
    expect(await service.countPurchaseOrders({ status: 'draft' })).toBe(1);
    expect((await service.listPurchaseOrders({})).data).toHaveLength(1);
    expect((await service.getPurchaseOrder(code)).status).toBe('draft');
    expect(await service.closePurchaseOrder(code)).toEqual({ code, status: 'closed' });
    await service.deletePurchaseOrder(code);
    await expect(service.getPurchaseOrder(code)).rejects.toMatchObject({ status: 404 });
  });
});

describe('goods receipts', () => {
  it('requires a PO and valid lines before sending', async () => {
    await expect(service.createGoodsReceipt({ poCode: '', poDate: null, date: '2026-10-02', note: '', lines: [grnLine] })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(
      service.createGoodsReceipt({ poCode: 'PO-1', poDate: null, date: '2026-10-02', note: '', lines: [{ ...grnLine, qtyReceived: '7' }] }),
    ).rejects.toMatchObject({ details: [{ field: 'lines[0].qtyReceived' }] });
    expect(repo.grnBodies).toHaveLength(0);
  });

  it('maps server line errors back to the form row (zero lines are not sent)', async () => {
    repo.remaining = '1';
    const lines = [{ ...grnLine, qtyReceived: '0' }, { ...grnLine, poLineId: 'l2', qtyReceived: '1' }, { ...grnLine, poLineId: 'l3', qtyReceived: '2' }];
    const err = await service.createGoodsReceipt({ poCode: 'PO-1', poDate: null, date: '2026-10-02', note: '', lines }).catch((e: unknown) => e);
    expect(repo.grnBodies[0].lines.map((l) => l.poLineId)).toEqual(['l2', 'l3']);
    expect(err).toMatchObject({ code: 'OVER_RECEIPT', details: [{ field: 'lines[2].qtyReceived' }] });
  });

  it('passes errors without field details through untouched', async () => {
    const boom = new AppError(422, 'BUSINESS_RULE', 'PO belum disetujui');
    repo.createGoodsReceipt = async () => {
      throw boom;
    };
    await expect(service.createGoodsReceipt({ poCode: 'PO-1', poDate: null, date: '2026-10-02', note: '', lines: [grnLine] })).rejects.toBe(boom);
  });

  it('confirms with an Idempotency-Key; a later confirm is a new intent', async () => {
    await service.confirmGoodsReceipt('GRN-1');
    await service.confirmGoodsReceipt('GRN-1');
    expect([...repo.confirmed.keys()]).toEqual(['key-1', 'key-2']);
  });

  it('lists and counts', async () => {
    expect(await service.countGoodsReceipts({})).toBe(2);
    expect((await service.listGoodsReceipts({})).data).toHaveLength(2);
    expect((await service.getGoodsReceipt('GRN-1')).code).toBe('GRN-1');
  });
});

describe('payables', () => {
  it('creates from picked GRNs after validation', async () => {
    await expect(service.createPayable('S-1', [])).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(await service.createPayable('S-1', ['GRN-1'])).toMatchObject({ code: 'AP-1', grnCodes: ['GRN-1'] });
  });

  it('billable GRNs need a supplier', async () => {
    expect(await service.billableGrns('')).toEqual([]);
    expect(await service.billableGrns('S-1')).toEqual([{ code: 'GRN-of-S-1' }]);
  });

  it('refuses overpayment locally', async () => {
    const err = await service.payPayable('AP-1', { ...pay, amount: '500.01' }, '500.00').catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ amount: 'Jumlah pembayaran melebihi sisa tagihan' });
    expect(repo.payments).toHaveLength(0);
  });

  it('retries a failed payment with the same key, so the server posts it once', async () => {
    repo.failNextPayment = true;
    await expect(service.payPayable('AP-1', pay, '1000')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    await service.payPayable('AP-1', pay, '1000');
    await service.payPayable('AP-1', pay, '1000');
    expect(repo.payments.map((p) => p.key)).toEqual(['key-1', 'key-1', 'key-2']);
    expect(repo.payments[0].body).toEqual({ amount: '500.00', date: '2026-10-02', method: 'Transfer Bank', reference: undefined, bankAccountCode: '2000011' });
  });

  it('foreign-currency AP: rate required, sent with the payment; a changed rate is a new intent', async () => {
    const usd = { currency: 'USD', rate: '' };
    const err = await service.payPayable('AP-1', pay, '1000', usd).catch((e: unknown) => e);
    expect(fieldErrors(err)).toEqual({ exchangeRate: 'Isi kurs USD hari pembayaran (angka > 0, maks. 6 desimal)' });
    expect(repo.payments).toHaveLength(0);
    await service.payPayable('AP-1', pay, '1000', { currency: 'USD', rate: ' 16250 ' });
    await service.payPayable('AP-1', pay, '1000', { currency: 'USD', rate: '16300' });
    expect(repo.payments.map((p) => [p.key, p.body.exchangeRate])).toEqual([
      ['key-1', '16250'],
      ['key-2', '16300'],
    ]);
    await service.payPayable('AP-1', pay, '1000', { currency: 'IDR', rate: '99' });
    expect(repo.payments[2].body).not.toHaveProperty('exchangeRate');
  });

  it('GRN of a foreign-currency PO sends the receipt-date rate', async () => {
    const err = await service.createGoodsReceipt({ poCode: 'PO-1', poDate: null, date: '2026-10-02', note: '', lines: [grnLine], fx: { currency: 'USD', rate: '0' } }).catch((e: unknown) => e);
    expect(fieldErrors(err)).toHaveProperty('exchangeRate');
    await service.createGoodsReceipt({ poCode: 'PO-1', poDate: null, date: '2026-10-02', note: '', lines: [grnLine], fx: { currency: 'USD', rate: '16000' } });
    await service.createGoodsReceipt({ poCode: 'PO-1', poDate: null, date: '2026-10-02', note: '', lines: [grnLine], fx: { currency: 'IDR', rate: '' } });
    expect(repo.grnBodies.map((b) => b.exchangeRate)).toEqual(['16000', undefined]);
  });

  it('a changed amount after a failure is a new intent', async () => {
    repo.failNextPayment = true;
    await service.payPayable('AP-1', pay, '1000').catch(() => {});
    await service.payPayable('AP-1', { ...pay, amount: '400' }, '1000');
    expect(repo.payments.map((p) => p.key)).toEqual(['key-1', 'key-2']);
  });

  it('reads, counts, deletes and reports aging', async () => {
    expect(await service.countPayables({})).toBe(0);
    expect((await service.listPayables({})).meta.total).toBe(0);
    expect((await service.getPayable('AP-1')).code).toBe('AP-1');
    expect([(await service.printPurchaseOrder('X')).document, (await service.printGoodsReceipt('X')).document, (await service.printPayable('X')).document]).toEqual(['PO', 'GRN', 'AP']);
    await service.deletePayable('AP-1');
    expect((await service.apAging()).totals.total).toBe('0');
  });
});

describe('default wiring', () => {
  it('uses random UUID keys by default', async () => {
    const s = new PurchasingService(repo);
    await s.confirmGoodsReceipt('GRN-1');
    expect([...repo.confirmed.keys()][0]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
