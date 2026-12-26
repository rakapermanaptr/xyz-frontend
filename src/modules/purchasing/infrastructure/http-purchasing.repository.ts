import type { HttpPort, ListQuery, Page } from '../../../shared/application';
import type { ApBody, GrnBody, PaymentBody, PoBody, PurchasingRepository } from '../application/ports';
import type {
  AgingReport,
  BillableGrn,
  GoodsReceipt,
  GoodsReceiptRow,
  GrnConfirmation,
  Payable,
  PayableRow,
  PaymentResult,
  PurchaseOrder,
  PurchaseOrderRow,
} from '../domain/purchasing';
import type { PurchaseOrderPrint, GoodsReceiptPrint, PayablePrint } from '../domain/purchasing-print';

const enc = encodeURIComponent;

/** Purchasing over REST. Response JSON already matches the domain types field for field. */
export class HttpPurchasingRepository implements PurchasingRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  listPurchaseOrders(q: ListQuery) {
    return this.http.get<Page<PurchaseOrderRow>>('/purchase-orders', { query: q });
  }
  getPurchaseOrder(code: string) {
    return this.http.get<PurchaseOrder>(`/purchase-orders/${enc(code)}`);
  }
  printPurchaseOrder(code: string) {
    return this.http.get<PurchaseOrderPrint>(`/purchase-orders/${enc(code)}/print`);
  }
  createPurchaseOrder(body: PoBody) {
    return this.http.post<PurchaseOrder>('/purchase-orders', { body });
  }
  updatePurchaseOrder(code: string, body: PoBody, version: number) {
    return this.http.put<PurchaseOrder>(`/purchase-orders/${enc(code)}`, { body, ifMatch: version });
  }
  deletePurchaseOrder(code: string) {
    return this.http.delete<void>(`/purchase-orders/${enc(code)}`);
  }
  closePurchaseOrder(code: string) {
    return this.http.post<{ code: string; status: string }>(`/purchase-orders/${enc(code)}/close`);
  }

  listGoodsReceipts(q: ListQuery) {
    return this.http.get<Page<GoodsReceiptRow>>('/goods-receipts', { query: q });
  }
  getGoodsReceipt(code: string) {
    return this.http.get<GoodsReceipt>(`/goods-receipts/${enc(code)}`);
  }
  printGoodsReceipt(code: string) {
    return this.http.get<GoodsReceiptPrint>(`/goods-receipts/${enc(code)}/print`);
  }
  createGoodsReceipt(body: GrnBody) {
    return this.http.post<GoodsReceipt>('/goods-receipts', { body });
  }
  confirmGoodsReceipt(code: string, idempotencyKey: string) {
    return this.http.post<GrnConfirmation>(`/goods-receipts/${enc(code)}/confirm`, { idempotencyKey });
  }

  listPayables(q: ListQuery) {
    return this.http.get<Page<PayableRow>>('/payables', { query: q });
  }
  getPayable(code: string) {
    return this.http.get<Payable>(`/payables/${enc(code)}`);
  }
  printPayable(code: string) {
    return this.http.get<PayablePrint>(`/payables/${enc(code)}/print`);
  }
  async billableGrns(supplierCode: string) {
    return (await this.http.get<{ data: BillableGrn[] }>('/payables/billable-grns', { query: { supplier: supplierCode } })).data;
  }
  createPayable(body: ApBody) {
    return this.http.post<Payable>('/payables', { body });
  }
  deletePayable(code: string) {
    return this.http.delete<void>(`/payables/${enc(code)}`);
  }
  payPayable(code: string, body: PaymentBody, idempotencyKey: string) {
    return this.http.post<PaymentResult>(`/payables/${enc(code)}/payments`, { body, idempotencyKey });
  }

  apAging(q: { branch?: string }) {
    return this.http.get<AgingReport>('/reports/ap-aging', { query: q });
  }
}
