import { describe, expect, it } from 'vitest';
import { apPrintDocument, grnPrintDocument, poPrintDocument, type GoodsReceiptPrint, type PayablePrint, type PurchaseOrderPrint } from './purchasing-print';

const base = { company: { name: 'PT' }, supplier: { code: 'S-1', name: 'CV Sumber' }, contact: { address: '', city: 'Bekasi', phone: '', pic: 'Budi', npwp: '01' }, date: '2026-06-01', createdBy: 'Budi', note: '' };
const values = (rows: { label: string; value: string }[]) => rows.map((r) => `${r.label} ${r.value}`);

describe('purchasing print documents', () => {
  it('PO in a foreign currency shows that currency only: no rate, no rupiah', () => {
    const po = {
      ...base, document: 'PURCHASE ORDER', code: 'PO-1', approvalStatus: 'approved', term: 'Net 30', currency: 'USD', exchangeRate: '16000', vatIncluded: false,
      lines: [{ itemName: 'Film', itemCode: 'A3M', uom: 'Roll', qty: '10', unitCost: '5.50', amount: '55.00' }], subtotal: '55.00', vat: '0.00', total: '55.00', totalIdr: '880000.00',
    } as unknown as PurchaseOrderPrint;
    const d = poPrintDocument(po, 'Head Office');
    expect(d.rows).toEqual([['1', 'Film\nA3M', '10', 'Roll', '5,50', '55,00']]);
    expect(values(d.totals)).toEqual(['Subtotal USD 55,00', 'Total USD 55,00']);
    expect(JSON.stringify([d.fields, d.totals])).not.toMatch(/16\.?000|880/);
    expect(d.party.lines).toEqual(['Bekasi', 'U.p. Budi', 'NPWP 01']);
  });

  it('GRN lists quantities with the difference to four decimals, and no prices', () => {
    const grn = {
      ...base, document: 'BUKTI PENERIMAAN BARANG', code: 'GRN-1', status: 'draft', poCode: 'PO-1', warehouse: '', confirmedBy: null, value: '999',
      lines: [
        { itemName: 'Film', itemCode: 'A', uom: 'Roll', qtyPo: '10.0000', qtyReceived: '9.8750', unitCost: '999' },
        { itemName: 'Lem', itemCode: 'B', uom: 'Pcs', qtyPo: '1', qtyReceived: '2', unitCost: '999' },
      ],
    } as unknown as GoodsReceiptPrint;
    const d = grnPrintDocument(grn, 'Head Office');
    expect(d.stamp).toBe('BELUM DIKONFIRMASI');
    expect(d.rows.map((r) => r.slice(3))).toEqual([['10', '9,875', '-0,125'], ['1', '2', '1']]);
    expect(values(d.totals)).toEqual(['Total diterima 11,875']);
    expect(JSON.stringify([d.rows, d.totals])).not.toContain('999');
    expect(grnPrintDocument({ ...grn, status: 'confirmed' }, 'HO').stamp).toBeNull();
  });

  it('AP shows what was paid, credited and is still owed; a paid one is marked', () => {
    const ap = {
      ...base, document: 'TAGIHAN SUPPLIER', code: 'AP-1', status: 'partial', approvalStatus: 'approved', dueDate: '2026-07-01', term: 'Net 30', supplierInvoiceNo: '', journal: 'JV-1', currency: 'USD', vatIncluded: true,
      lines: [{ itemName: 'Film', itemCode: 'A', grnCode: 'GRN-1', poCode: 'PO-1', qty: '1', unitCost: '100.00', amount: '100.00', exchangeRate: '16000' }],
      subtotal: '100.00', vat: '11.00', total: '111.00', totalIdr: '1776000.00', paid: '50.00', credited: '1.00', remaining: '60.00',
      payments: [{ date: '2026-06-10', amount: '50.00', method: 'Transfer Bank', reference: '' }],
    } as unknown as PayablePrint;
    const d = apPrintDocument(ap, 'Head Office');
    expect(values(d.totals)).toEqual(['Subtotal USD 100,00', 'PPN Masukan USD 11,00', 'Total USD 111,00', 'Nilai Rupiah Rp 1.776.000', 'Dibayar USD 50,00', 'Nota Kredit USD 1,00', 'Sisa USD 60,00']);
    expect(d.notes[0].lines[0]).toContain('USD 50,00 · Transfer Bank');
    expect(d.stamp).toBeNull();
    const paid = apPrintDocument({ ...ap, status: 'paid', currency: 'IDR', credited: '0.00', payments: [] }, 'HO');
    expect(paid.stamp).toBe('LUNAS');
    expect(paid.notes).toEqual([]);
    expect(paid.fields.map((f) => f.label)).not.toContain('Kurs');
  });
});
