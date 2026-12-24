import type { ListQuery, Page } from '../../../shared/application';
import type { paymentPayload } from '../../../shared/domain';
import type {
  AgingReport,
  apPayload,
  BillableGrn,
  GoodsReceipt,
  GoodsReceiptRow,
  GrnConfirmation,
  grnPayload,
  Payable,
  PayableRow,
  PaymentResult,
  poPayload,
  PurchaseOrder,
  PurchaseOrderRow,
} from '../domain/purchasing';

export type PoBody = ReturnType<typeof poPayload>;
export type GrnBody = ReturnType<typeof grnPayload>;
export type ApBody = ReturnType<typeof apPayload>;
/** `exchangeRate` only for a foreign-currency AP (rate on the payment date). */
export type PaymentBody = ReturnType<typeof paymentPayload> & { exchangeRate?: string };

export interface PurchasingRepository {
  listPurchaseOrders(q: ListQuery): Promise<Page<PurchaseOrderRow>>;
  getPurchaseOrder(code: string): Promise<PurchaseOrder>;
  createPurchaseOrder(body: PoBody): Promise<PurchaseOrder>;
  /** `version` goes as If-Match. */
  updatePurchaseOrder(code: string, body: PoBody, version: number): Promise<PurchaseOrder>;
  deletePurchaseOrder(code: string): Promise<void>;
  closePurchaseOrder(code: string): Promise<{ code: string; status: string }>;

  listGoodsReceipts(q: ListQuery): Promise<Page<GoodsReceiptRow>>;
  getGoodsReceipt(code: string): Promise<GoodsReceipt>;
  createGoodsReceipt(body: GrnBody): Promise<GoodsReceipt>;
  confirmGoodsReceipt(code: string, idempotencyKey: string): Promise<GrnConfirmation>;

  listPayables(q: ListQuery): Promise<Page<PayableRow>>;
  getPayable(code: string): Promise<Payable>;
  billableGrns(supplierCode: string): Promise<BillableGrn[]>;
  createPayable(body: ApBody): Promise<Payable>;
  deletePayable(code: string): Promise<void>;
  payPayable(code: string, body: PaymentBody, idempotencyKey: string): Promise<PaymentResult>;

  apAging(q: { branch?: string }): Promise<AgingReport>;
}
