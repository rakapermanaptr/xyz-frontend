import { AppError, IdempotentIntent, type ListQuery } from '../../../shared/application';
import { paymentPayload, validatePayment, type PaymentForm } from '../../../shared/domain';
import {
  doErrorIndex,
  doPayload,
  invoicePayload,
  soPayload,
  validateDo,
  validateInvoice,
  validateShipping,
  validateSoForm,
  type DoLineForm,
  type FieldErrors,
  type SoForm,
} from '../domain/sales';
import { qtPayload, validateQtForm, type QtForm } from '../domain/quotation';
import { layoutPayload, type PrintLayout } from '../domain/print-bundle';
import type { SalesRepository } from './ports';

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

/** Use cases of sales: Sales Order, Delivery Order and Invoice (AR). */
export class SalesService {
  private readonly repo: SalesRepository;
  /** One posting intent per document; a retry of the same request reuses its key. */
  private readonly intents = new Map<string, IdempotentIntent>();
  private readonly newIntent: () => IdempotentIntent;

  constructor(repo: SalesRepository, newIntent: () => IdempotentIntent = () => new IdempotentIntent()) {
    this.repo = repo;
    this.newIntent = newIntent;
  }

  private intent(id: string): IdempotentIntent {
    let i = this.intents.get(id);
    if (!i) this.intents.set(id, (i = this.newIntent()));
    return i;
  }

  // ----- Quotation -----
  quotationDefaults() {
    return this.repo.quotationDefaults();
  }
  listQuotations(q: ListQuery) {
    return this.repo.listQuotations(q);
  }
  getQuotation(code: string, revision?: number) {
    return this.repo.getQuotation(code, revision);
  }
  async countQuotations(q: ListQuery): Promise<number> {
    return (await this.repo.listQuotations({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  async createQuotation(form: QtForm) {
    assertValid(validateQtForm(form));
    return this.repo.createQuotation(qtPayload(form));
  }
  async updateQuotation(code: string, form: QtForm, version: number) {
    assertValid(validateQtForm(form));
    return this.repo.updateQuotation(code, qtPayload(form, version), version);
  }
  deleteQuotation(code: string) {
    return this.repo.deleteQuotation(code);
  }
  sendQuotation(code: string) {
    return this.repo.quotationAction(code, 'send');
  }
  acceptQuotation(code: string) {
    return this.repo.quotationAction(code, 'accept');
  }
  reviseQuotation(code: string) {
    return this.repo.quotationAction(code, 'revise');
  }
  /** Reason of a lost deal: at least 10 characters, like approval notes. */
  async loseQuotation(code: string, reason: string) {
    const r = reason.trim();
    if (r.length < 10) assertValid({ reason: 'Alasan minimal 10 karakter' });
    return this.repo.loseQuotation(code, r);
  }
  convertQuotation(code: string) {
    return this.repo.convertQuotation(code);
  }
  printQuotation(code: string, revision?: number) {
    return this.repo.printQuotation(code, revision);
  }
  /** Items bundled on the PDF; the quotation itself does not change. */
  setQuotationLayout(code: string, layout: PrintLayout) {
    return this.repo.setQuotationLayout(code, layoutPayload(layout));
  }

  // ----- Sales Order -----
  listSalesOrders(q: ListQuery) {
    return this.repo.listSalesOrders(q);
  }
  getSalesOrder(code: string) {
    return this.repo.getSalesOrder(code);
  }
  printSalesOrder(code: string) {
    return this.repo.printSalesOrder(code);
  }
  async countSalesOrders(q: ListQuery): Promise<number> {
    return (await this.repo.listSalesOrders({ ...q, page: 1, pageSize: 1 })).meta.total;
  }

  async createSalesOrder(form: SoForm) {
    assertValid(validateSoForm(form));
    return this.repo.createSalesOrder(soPayload(form));
  }

  /** Optimistic lock: the version that was loaded goes as If-Match. */
  async updateSalesOrder(code: string, form: SoForm, version: number) {
    assertValid(validateSoForm(form));
    return this.repo.updateSalesOrder(code, soPayload(form, version), version);
  }

  deleteSalesOrder(code: string) {
    return this.repo.deleteSalesOrder(code);
  }
  cancelSalesOrder(code: string) {
    return this.repo.cancelSalesOrder(code);
  }
  stockAvailability() {
    return this.repo.stockAvailability();
  }

  // ----- Delivery Order -----
  listDeliveryOrders(q: ListQuery) {
    return this.repo.listDeliveryOrders(q);
  }
  getDeliveryOrder(code: string) {
    return this.repo.getDeliveryOrder(code);
  }
  printDeliveryOrder(code: string) {
    return this.repo.printDeliveryOrder(code);
  }
  async countDeliveryOrders(q: ListQuery): Promise<number> {
    return (await this.repo.listDeliveryOrders({ ...q, page: 1, pageSize: 1 })).meta.total;
  }

  async createDeliveryOrder(input: {
    soCode: string;
    soDate: string | null;
    date: string;
    lines: DoLineForm[];
    driver: string;
    plate: string;
    expedition: string;
    note: string;
  }) {
    if (!input.soCode) assertValid({ soCode: 'Pilih nomor SO terlebih dahulu' });
    assertValid(validateDo(input.lines, input.date, input.soDate));
    return this.repo.createDeliveryOrder(doPayload(input)).catch((e: unknown) => remapLines(e, doErrorIndex(input.lines)));
  }

  /** Stock out at HPP and the HPP / Persediaan journal are posted once, even on a double click. */
  async dispatchDeliveryOrder(code: string, shipping: { driver: string; plate: string; expedition: string }) {
    assertValid(validateShipping(shipping));
    const body = { driver: shipping.driver.trim(), plate: shipping.plate.trim(), expedition: shipping.expedition.trim() || undefined };
    const intent = this.intent(`do-dispatch:${code}`);
    const result = await this.repo.dispatchDeliveryOrder(code, body, intent.keyFor(body));
    intent.done();
    return result;
  }

  deliverDeliveryOrder(code: string) {
    return this.repo.deliverDeliveryOrder(code);
  }
  confirmDeliveryOrder(code: string) {
    return this.repo.confirmDeliveryOrder(code);
  }
  cancelDeliveryOrder(code: string) {
    return this.repo.cancelDeliveryOrder(code);
  }

  // ----- Invoice / AR -----
  listInvoices(q: ListQuery) {
    return this.repo.listInvoices(q);
  }
  getInvoice(code: string) {
    return this.repo.getInvoice(code);
  }
  printInvoice(code: string) {
    return this.repo.printInvoice(code);
  }
  setInvoiceLayout(code: string, layout: PrintLayout) {
    return this.repo.setInvoiceLayout(code, layoutPayload(layout));
  }
  async countInvoices(q: ListQuery): Promise<number> {
    return (await this.repo.listInvoices({ ...q, page: 1, pageSize: 1 })).meta.total;
  }
  billableDeliveryOrders(q: { customer?: string; branch?: string } = {}) {
    return this.repo.billableDeliveryOrders(q);
  }
  arAging(q: { branch?: string } = {}) {
    return this.repo.arAging(q);
  }

  /** Term and due date come from the customer on the server; SPV approval issues it (AR + journal). */
  async createInvoice(input: { doCode: string; doDate: string | null; date: string }) {
    assertValid(validateInvoice(input.doCode, input.date, input.doDate));
    return this.repo.createInvoice(invoicePayload(input.doCode, input.date));
  }

  cancelInvoice(code: string) {
    return this.repo.cancelInvoice(code);
  }

  /** Partial or full settlement; never more than what is still owed. */
  async payInvoice(code: string, form: PaymentForm, remaining: string) {
    assertValid(validatePayment(form, remaining));
    const body = paymentPayload(form);
    const intent = this.intent(`ar-pay:${code}`);
    const result = await this.repo.payInvoice(code, body, intent.keyFor(body));
    intent.done();
    return result;
  }
}
