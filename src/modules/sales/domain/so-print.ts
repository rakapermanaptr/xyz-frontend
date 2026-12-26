import { approvalStamp, contactLines, formatDecimal, formatLocalDate, formatQty, formatRupiah, type Printable, type PrintDocument } from '../../../shared/domain';
import type { SalesOrder } from './sales';

/** GET /sales-orders/:code/print. */
export type SalesOrderPrint = SalesOrder & Printable;

export function soPrintDocument(so: SalesOrderPrint, branchName: string): PrintDocument {
  return {
    title: so.document,
    subtitle: 'PESANAN PENJUALAN',
    code: so.code,
    company: so.company,
    stamp: so.status === 'cancelled' ? 'DIBATALKAN' : approvalStamp(so.approvalStatus),
    party: { label: 'Customer', name: so.customer.name, lines: contactLines(so.contact) },
    fields: [
      { label: 'Tanggal', value: formatLocalDate(so.date) },
      { label: 'Termin', value: so.term },
      { label: 'Jatuh Tempo', value: formatLocalDate(so.dueDate) },
      { label: 'Sales PIC', value: so.pic || '—' },
      { label: 'Branch', value: branchName },
      ...(so.quotation ? [{ label: 'Ref. Quotation', value: so.quotation.code + (so.quotation.revision > 0 ? ` Rev.${so.quotation.revision}` : '') }] : []),
    ],
    columns: [
      { label: 'No', width: 5 },
      { label: 'Nama Barang', width: 37 },
      { label: 'Qty', width: 9, align: 'right' },
      { label: 'Satuan', width: 9 },
      { label: 'Harga', width: 15, align: 'right' },
      { label: 'Disc', width: 8, align: 'right' },
      { label: 'Subtotal', width: 17, align: 'right' },
    ],
    rows: so.lines.map((l, i) => [String(i + 1), `${l.itemName}\n${l.itemCode}`, formatQty(l.qty), l.uom, formatDecimal(l.price), `${formatDecimal(l.disc)}%`, formatDecimal(l.amount)]),
    totals: [
      { label: 'Subtotal', value: formatRupiah(so.subtotal) },
      ...(so.withVat ? [{ label: 'PPN 11%', value: formatRupiah(so.vat) }] : []),
      { label: 'Total', value: formatRupiah(so.total), strong: true },
    ],
    notes: so.note ? [{ label: 'Catatan', lines: [so.note] }] : [],
    signatures: [
      { label: 'Dibuat oleh', name: so.createdBy ?? '' },
      { label: 'Disetujui oleh', name: '' },
      { label: 'Customer', name: '' },
    ],
  };
}
