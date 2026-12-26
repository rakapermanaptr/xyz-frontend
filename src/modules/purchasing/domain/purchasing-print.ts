import { approvalStamp, contactLines, formatDecimal, formatLocalDate, formatMoney, formatQty, formatRate, formatRupiah, isForeign, Money, toDec, type Printable, type PrintDocument } from '../../../shared/domain';
import { currencyOf, payableRefs, sumQty, type GoodsReceipt, type Payable, type PurchaseOrder } from './purchasing';

/** GET /purchase-orders|goods-receipts|payables/:code/print. */
export type PurchaseOrderPrint = PurchaseOrder & Printable;
export type GoodsReceiptPrint = GoodsReceipt & Printable;
export type PayablePrint = Payable & Printable;

const party = (d: { supplier: { name: string } } & Printable) => ({ label: 'Supplier', name: d.supplier.name, lines: contactLines(d.contact) });
const priceIn = (currency: string) => (v: string) => formatDecimal(v, 2, isForeign(currency) ? 2 : 0);

/** Goes to the supplier: the exchange rate and rupiah value are internal and left out. */
export function poPrintDocument(po: PurchaseOrderPrint, branchName: string): PrintDocument {
  const currency = currencyOf(po);
  const price = priceIn(currency);
  return {
    title: po.document,
    subtitle: 'PESANAN PEMBELIAN',
    code: po.code,
    company: po.company,
    stamp: approvalStamp(po.approvalStatus),
    party: party(po),
    fields: [
      { label: 'Tanggal', value: formatLocalDate(po.date) },
      { label: 'Termin', value: po.term },
      { label: 'Mata Uang', value: currency },
      { label: 'Branch', value: branchName },
    ],
    columns: [
      { label: 'No', width: 5 },
      { label: 'Nama Barang', width: 42 },
      { label: 'Qty', width: 10, align: 'right' },
      { label: 'Satuan', width: 10 },
      { label: 'Harga', width: 16, align: 'right' },
      { label: 'Subtotal', width: 17, align: 'right' },
    ],
    rows: po.lines.map((l, i) => [String(i + 1), `${l.itemName}\n${l.itemCode}`, formatQty(l.qty), l.uom, price(l.unitCost), price(l.amount)]),
    totals: [
      { label: 'Subtotal', value: formatMoney(po.subtotal, currency) },
      ...((po.vatIncluded ?? true) ? [{ label: 'PPN 11%', value: formatMoney(po.vat, currency) }] : []),
      { label: 'Total', value: formatMoney(po.total, currency), strong: true },
    ],
    notes: po.note ? [{ label: 'Catatan', lines: [po.note] }] : [],
    signatures: [
      { label: 'Dibuat oleh', name: po.createdBy ?? '' },
      { label: 'Disetujui oleh', name: '' },
      { label: 'Supplier', name: '' },
    ],
  };
}

/** Warehouse slip: quantities only, no prices. */
export function grnPrintDocument(grn: GoodsReceiptPrint, branchName: string): PrintDocument {
  return {
    title: grn.document,
    subtitle: 'GOODS RECEIPT NOTE',
    code: grn.code,
    company: grn.company,
    stamp: grn.status === 'confirmed' ? null : 'BELUM DIKONFIRMASI',
    party: party(grn),
    fields: [
      { label: 'Tanggal Terima', value: formatLocalDate(grn.date) },
      { label: 'Ref. Purchase Order', value: grn.poCode },
      { label: 'Gudang', value: grn.warehouse || branchName },
      { label: 'Dikonfirmasi oleh', value: grn.confirmedBy ?? '—' },
    ],
    columns: [
      { label: 'No', width: 5 },
      { label: 'Nama Barang', width: 47 },
      { label: 'Satuan', width: 12 },
      { label: 'Qty PO', width: 12, align: 'right' },
      { label: 'Diterima', width: 12, align: 'right' },
      { label: 'Selisih', width: 12, align: 'right' },
    ],
    rows: grn.lines.map((l, i) => [String(i + 1), `${l.itemName}\n${l.itemCode}`, l.uom, formatQty(l.qtyPo), formatQty(l.qtyReceived), formatQty(toDec(l.qtyReceived).minus(toDec(l.qtyPo)).toString())]),
    totals: [{ label: 'Total diterima', value: formatQty(sumQty(grn.lines.map((l) => l.qtyReceived))), strong: true }],
    notes: grn.note ? [{ label: 'Catatan', lines: [grn.note] }] : [],
    signatures: [
      { label: 'Diserahkan oleh', name: '' },
      { label: 'Diterima oleh', name: grn.createdBy ?? '' },
      { label: 'Mengetahui', name: '' },
    ],
  };
}

/** Internal voucher for a supplier bill, with what has been paid so far. */
export function apPrintDocument(ap: PayablePrint, branchName: string): PrintDocument {
  const currency = currencyOf(ap);
  const foreign = isForeign(currency);
  const price = priceIn(currency);
  const money = (v: string) => formatMoney(v, currency);
  const refs = payableRefs(ap);
  const rates = [...new Set(ap.lines.map((l) => l.exchangeRate))];
  return {
    title: ap.document,
    subtitle: 'ACCOUNT PAYABLE',
    code: ap.code,
    company: ap.company,
    stamp: ap.status === 'paid' ? 'LUNAS' : approvalStamp(ap.approvalStatus),
    party: party(ap),
    fields: [
      { label: 'Tanggal Tagihan', value: formatLocalDate(ap.date) },
      { label: 'Jatuh Tempo', value: `${formatLocalDate(ap.dueDate)} (${ap.term})` },
      { label: 'No. Faktur Supplier', value: ap.supplierInvoiceNo || '—' },
      { label: 'Ref. Purchase Order', value: refs.pos.join(', ') || '—' },
      { label: 'Branch', value: branchName },
      { label: 'Jurnal', value: ap.journal ?? '—' },
      ...(foreign ? [{ label: 'Kurs', value: rates.map((r) => formatRate(r, currency)).join(' · ') }] : []),
    ],
    columns: [
      { label: 'No', width: 5 },
      { label: 'Nama Barang', width: 34 },
      { label: 'Ref. GRN', width: 20 },
      { label: 'Qty', width: 9, align: 'right' },
      { label: 'Harga', width: 15, align: 'right' },
      { label: 'Subtotal', width: 17, align: 'right' },
    ],
    rows: ap.lines.map((l, i) => [String(i + 1), `${l.itemName}\n${l.itemCode}`, l.grnCode, formatQty(l.qty), price(l.unitCost), price(l.amount)]),
    totals: [
      { label: 'Subtotal', value: money(ap.subtotal) },
      ...((ap.vatIncluded ?? true) ? [{ label: 'PPN Masukan', value: money(ap.vat) }] : []),
      { label: 'Total', value: money(ap.total), strong: true },
      ...(foreign ? [{ label: 'Nilai Rupiah', value: formatRupiah(ap.totalIdr) }] : []),
      { label: 'Dibayar', value: money(ap.paid) },
      ...(Money.of(ap.credited).isPositive() ? [{ label: 'Nota Kredit', value: money(ap.credited) }] : []),
      { label: 'Sisa', value: money(ap.remaining), strong: true },
    ],
    notes: ap.payments.length
      ? [{ label: 'Pembayaran', lines: ap.payments.map((p) => [formatLocalDate(p.date), money(p.amount), p.method, p.reference].filter(Boolean).join(' · ')) }]
      : [],
    signatures: [
      { label: 'Dibuat oleh', name: ap.createdBy ?? '' },
      { label: 'Disetujui oleh', name: '' },
      { label: 'Dibayar oleh', name: '' },
    ],
  };
}
