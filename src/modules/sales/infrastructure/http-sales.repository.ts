import type { HttpPort, ListQuery, Page } from '../../../shared/application';
import type { AgingReport } from '../../../shared/domain';
import type { DoBody, InvoiceBody, PaymentBody, QtBody, SalesRepository, ShippingBody, SoBody } from '../application/ports';
import type { layoutPayload } from '../domain/print-bundle';
import type { Quotation, QuotationDefaults, QuotationPrint, QuotationRow } from '../domain/quotation';
import type {
  BillableDo,
  DeliveryOrder,
  DeliveryOrderPrint,
  DeliveryOrderRow,
  DispatchResult,
  DoStatus,
  Invoice,
  InvoicePrint,
  InvoiceRow,
  InvPaymentResult,
  InvStatus,
  SalesOrder,
  SalesOrderRow,
  SoStatus,
} from '../domain/sales';
import type { SalesOrderPrint } from '../domain/so-print';

const enc = encodeURIComponent;

/** Sales over REST. Response JSON already matches the domain types field for field. */
export class HttpSalesRepository implements SalesRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  quotationDefaults() {
    return this.http.get<QuotationDefaults>('/quotations/defaults');
  }
  listQuotations(q: ListQuery) {
    return this.http.get<Page<QuotationRow>>('/quotations', { query: q });
  }
  getQuotation(code: string, revision?: number) {
    return this.http.get<Quotation>(`/quotations/${enc(code)}`, revision !== undefined ? { query: { rev: revision } } : undefined);
  }
  createQuotation(body: QtBody) {
    return this.http.post<Quotation>('/quotations', { body });
  }
  updateQuotation(code: string, body: QtBody, version: number) {
    return this.http.put<Quotation>(`/quotations/${enc(code)}`, { body, ifMatch: version });
  }
  deleteQuotation(code: string) {
    return this.http.delete<void>(`/quotations/${enc(code)}`);
  }
  quotationAction(code: string, action: 'send' | 'accept' | 'revise') {
    return this.http.post<Quotation>(`/quotations/${enc(code)}/${action}`, {});
  }
  loseQuotation(code: string, reason: string) {
    return this.http.post<Quotation>(`/quotations/${enc(code)}/lose`, { body: { reason } });
  }
  convertQuotation(code: string) {
    return this.http.post<{ code: string; soCode: string }>(`/quotations/${enc(code)}/convert`, {});
  }

  printQuotation(code: string, revision?: number) {
    return this.http.get<QuotationPrint>(`/quotations/${enc(code)}/print`, revision !== undefined ? { query: { rev: revision } } : undefined);
  }

  setQuotationLayout(code: string, body: ReturnType<typeof layoutPayload>) {
    return this.http.put<Quotation>(`/quotations/${enc(code)}/print-layout`, { body });
  }

  listSalesOrders(q: ListQuery) {
    return this.http.get<Page<SalesOrderRow>>('/sales-orders', { query: q });
  }
  getSalesOrder(code: string) {
    return this.http.get<SalesOrder>(`/sales-orders/${enc(code)}`);
  }
  printSalesOrder(code: string) {
    return this.http.get<SalesOrderPrint>(`/sales-orders/${enc(code)}/print`);
  }
  createSalesOrder(body: SoBody) {
    return this.http.post<SalesOrder>('/sales-orders', { body });
  }
  updateSalesOrder(code: string, body: SoBody, version: number) {
    return this.http.put<SalesOrder>(`/sales-orders/${enc(code)}`, { body, ifMatch: version });
  }
  deleteSalesOrder(code: string) {
    return this.http.delete<void>(`/sales-orders/${enc(code)}`);
  }
  cancelSalesOrder(code: string) {
    return this.http.post<{ code: string; status: SoStatus; releasedReservation: boolean }>(`/sales-orders/${enc(code)}/cancel`);
  }

  listDeliveryOrders(q: ListQuery) {
    return this.http.get<Page<DeliveryOrderRow>>('/delivery-orders', { query: q });
  }
  getDeliveryOrder(code: string) {
    return this.http.get<DeliveryOrder>(`/delivery-orders/${enc(code)}`);
  }
  printDeliveryOrder(code: string) {
    return this.http.get<DeliveryOrderPrint>(`/delivery-orders/${enc(code)}/print`);
  }
  createDeliveryOrder(body: DoBody) {
    return this.http.post<DeliveryOrder>('/delivery-orders', { body });
  }
  dispatchDeliveryOrder(code: string, body: ShippingBody, idempotencyKey: string) {
    return this.http.post<DispatchResult>(`/delivery-orders/${enc(code)}/dispatch`, { body, idempotencyKey });
  }
  deliverDeliveryOrder(code: string) {
    return this.http.post<{ code: string; status: DoStatus }>(`/delivery-orders/${enc(code)}/deliver`);
  }
  confirmDeliveryOrder(code: string) {
    return this.http.post<{ code: string; status: DoStatus }>(`/delivery-orders/${enc(code)}/confirm`);
  }
  cancelDeliveryOrder(code: string) {
    return this.http.post<{ code: string; status: DoStatus }>(`/delivery-orders/${enc(code)}/cancel`);
  }

  listInvoices(q: ListQuery) {
    return this.http.get<Page<InvoiceRow>>('/invoices', { query: q });
  }
  getInvoice(code: string) {
    return this.http.get<Invoice>(`/invoices/${enc(code)}`);
  }
  printInvoice(code: string) {
    return this.http.get<InvoicePrint>(`/invoices/${enc(code)}/print`);
  }
  setInvoiceLayout(code: string, body: ReturnType<typeof layoutPayload>) {
    return this.http.put<Invoice>(`/invoices/${enc(code)}/print-layout`, { body });
  }
  async billableDeliveryOrders(q: { customer?: string; branch?: string }) {
    return (await this.http.get<{ data: BillableDo[] }>('/invoices/billable-dos', { query: q })).data;
  }
  createInvoice(body: InvoiceBody) {
    return this.http.post<Invoice>('/invoices', { body });
  }
  payInvoice(code: string, body: PaymentBody, idempotencyKey: string) {
    return this.http.post<InvPaymentResult>(`/invoices/${enc(code)}/payments`, { body, idempotencyKey });
  }
  cancelInvoice(code: string) {
    return this.http.post<{ code: string; status: InvStatus; reversalJournal: string | null }>(`/invoices/${enc(code)}/cancel`, { body: {} });
  }

  arAging(q: { branch?: string }) {
    return this.http.get<AgingReport>('/reports/ar-aging', { query: q });
  }
  async stockAvailability() {
    const res = await this.http.get<{ data: { code: string; available: string }[] }>('/stock');
    return Object.fromEntries(res.data.map((r) => [r.code, r.available]));
  }
}
