import type { ListQuery, Page } from '../../../shared/application';
import type { AgingReport, paymentPayload } from '../../../shared/domain';
import type {
  BillableDo,
  DeliveryOrder,
  DeliveryOrderPrint,
  DeliveryOrderRow,
  DispatchResult,
  DoStatus,
  doPayload,
  Invoice,
  invoicePayload,
  InvoicePrint,
  InvoiceRow,
  InvPaymentResult,
  InvStatus,
  SalesOrder,
  SalesOrderRow,
  SoStatus,
  soPayload,
} from '../domain/sales';

export type SoBody = ReturnType<typeof soPayload>;
export type DoBody = ReturnType<typeof doPayload>;
export type InvoiceBody = ReturnType<typeof invoicePayload>;
export type PaymentBody = ReturnType<typeof paymentPayload>;
export interface ShippingBody {
  driver: string;
  plate: string;
  expedition?: string;
}

/** Available stock per item code in the user's warehouse scope (GET /stock). */
export type StockAvailability = Record<string, string>;

export interface SalesRepository {
  listSalesOrders(q: ListQuery): Promise<Page<SalesOrderRow>>;
  getSalesOrder(code: string): Promise<SalesOrder>;
  createSalesOrder(body: SoBody): Promise<SalesOrder>;
  /** `version` goes as If-Match. */
  updateSalesOrder(code: string, body: SoBody, version: number): Promise<SalesOrder>;
  deleteSalesOrder(code: string): Promise<void>;
  cancelSalesOrder(code: string): Promise<{ code: string; status: SoStatus; releasedReservation: boolean }>;

  listDeliveryOrders(q: ListQuery): Promise<Page<DeliveryOrderRow>>;
  getDeliveryOrder(code: string): Promise<DeliveryOrder>;
  printDeliveryOrder(code: string): Promise<DeliveryOrderPrint>;
  createDeliveryOrder(body: DoBody): Promise<DeliveryOrder>;
  dispatchDeliveryOrder(code: string, body: ShippingBody, idempotencyKey: string): Promise<DispatchResult>;
  deliverDeliveryOrder(code: string): Promise<{ code: string; status: DoStatus }>;
  confirmDeliveryOrder(code: string): Promise<{ code: string; status: DoStatus }>;
  cancelDeliveryOrder(code: string): Promise<{ code: string; status: DoStatus }>;

  listInvoices(q: ListQuery): Promise<Page<InvoiceRow>>;
  getInvoice(code: string): Promise<Invoice>;
  printInvoice(code: string): Promise<InvoicePrint>;
  billableDeliveryOrders(q: { customer?: string; branch?: string }): Promise<BillableDo[]>;
  createInvoice(body: InvoiceBody): Promise<Invoice>;
  payInvoice(code: string, body: PaymentBody, idempotencyKey: string): Promise<InvPaymentResult>;
  cancelInvoice(code: string): Promise<{ code: string; status: InvStatus; reversalJournal: string | null }>;

  arAging(q: { branch?: string }): Promise<AgingReport>;
  stockAvailability(): Promise<StockAvailability>;
}
