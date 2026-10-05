import { AppError, IdempotentIntent, type ListQuery } from '../../../shared/application';
import { paymentPayload, validatePayment, type PaymentForm } from '../../../shared/domain';
import {
  apPayload,
  grnErrorIndex,
  grnPayload,
  poPayload,
  validateAp,
  validateGrn,
  validatePoForm,
  type FieldErrors,
  type GrnLineForm,
  type PoForm,
} from '../domain/purchasing';
import type { PurchasingRepository } from './ports';

/** Local validation failure, shaped like the API's 400 so the UI handles both the same way. */
function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length === 0) return;
  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

/** Rewrites `lines[i]` of a filtered payload back to the form's row numbers. */
function remapLines(e: unknown, rows: number[]): never {
  if (e instanceof AppError && e.details.length > 0) {
    const details = e.details.map((d) => ({
      ...d,
      field: d.field.replace(/^lines\[(\d+)\]/, (_, i: string) => `lines[${rows[Number(i)] ?? i}]`),
    }));
    throw new AppError(e.status, e.code, e.message, details, e.traceId);
  }
  throw e;
}

/** Use cases of purchasing: Purchase Order, Goods Receipt (GRN) and Account Payable. */
export class PurchasingService {
  private readonly repo: PurchasingRepository;
  /** One posting intent per document; a retry of the same request reuses its key. */
  private readonly intents = new Map<string, IdempotentIntent>();
  private readonly newIntent: () => IdempotentIntent;

  constructor(repo: PurchasingRepository, newIntent: () => IdempotentIntent = () => new IdempotentIntent()) {
    this.repo = repo;
    this.newIntent = newIntent;
  }

  private intent(id: string): IdempotentIntent {
    let i = this.intents.get(id);
    if (!i) this.intents.set(id, (i = this.newIntent()));
    return i;
  }

  // ----- Purchase Order -----
  listPurchaseOrders(q: ListQuery) {
    return this.repo.listPurchaseOrders(q);
  }
  getPurchaseOrder(code: string) {
    return this.repo.getPurchaseOrder(code);
  }
  async countPurchaseOrders(q: ListQuery): Promise<number> {
    return (await this.repo.listPurchaseOrders({ ...q, page: 1, pageSize: 1 })).meta.total;
  }

  async createPurchaseOrder(form: PoForm) {
    assertValid(validatePoForm(form));
    return this.repo.createPurchaseOrder(poPayload(form));
  }

  /** Optimistic lock: the version that was loaded goes as If-Match. */
  async updatePurchaseOrder(code: string, form: PoForm, version: number) {
    assertValid(validatePoForm(form));
    return this.repo.updatePurchaseOrder(code, poPayload(form, version), version);
  }

  deletePurchaseOrder(code: string) {
    return this.repo.deletePurchaseOrder(code);
  }
  closePurchaseOrder(code: string) {
    return this.repo.closePurchaseOrder(code);
  }

  // ----- Goods Receipt -----
  listGoodsReceipts(q: ListQuery) {
    return this.repo.listGoodsReceipts(q);
  }
  getGoodsReceipt(code: string) {
    return this.repo.getGoodsReceipt(code);
  }
  async countGoodsReceipts(q: ListQuery): Promise<number> {
    return (await this.repo.listGoodsReceipts({ ...q, page: 1, pageSize: 1 })).meta.total;
  }

  async createGoodsReceipt(input: { poCode: string; poDate: string | null; date: string; note: string; lines: GrnLineForm[] }) {
    if (!input.poCode) assertValid({ poCode: 'Pilih nomor PO terlebih dahulu' });
    assertValid(validateGrn(input.lines, input.date, input.poDate));
    return this.repo
      .createGoodsReceipt(grnPayload(input.poCode, input.lines, input.date, input.note))
      .catch((e: unknown) => remapLines(e, grnErrorIndex(input.lines)));
  }

  /** Stock, moving-average cost and the GR/IR journal are posted once, even on a double click. */
  async confirmGoodsReceipt(code: string) {
    const intent = this.intent(`grn-confirm:${code}`);
    const result = await this.repo.confirmGoodsReceipt(code, intent.keyFor(code));
    intent.done();
    return result;
  }

  // ----- Account Payable -----
  listPayables(q: ListQuery) {
    return this.repo.listPayables(q);
  }
  getPayable(code: string) {
    return this.repo.getPayable(code);
  }
  async countPayables(q: ListQuery): Promise<number> {
    return (await this.repo.listPayables({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  billableGrns(supplierCode: string) {
    return supplierCode ? this.repo.billableGrns(supplierCode) : Promise.resolve([]);
  }
  apAging(q: { branch?: string } = {}) {
    return this.repo.apAging(q);
  }

  async createPayable(supplierCode: string, picked: string[], supplierInvoiceNo = '') {
    assertValid(validateAp(supplierCode, picked));
    return this.repo.createPayable(apPayload(supplierCode, picked, supplierInvoiceNo));
  }

  deletePayable(code: string) {
    return this.repo.deletePayable(code);
  }

  /** Partial or full settlement; never more than what is still owed. */
  async payPayable(code: string, form: PaymentForm, remaining: string) {
    assertValid(validatePayment(form, remaining));
    const body = paymentPayload(form);
    const intent = this.intent(`ap-pay:${code}`);
    const result = await this.repo.payPayable(code, body, intent.keyFor(body));
    intent.done();
    return result;
  }
}
