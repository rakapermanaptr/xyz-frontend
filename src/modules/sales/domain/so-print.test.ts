import { describe, expect, it } from 'vitest';
import { soPrintDocument, type SalesOrderPrint } from './so-print';

const so = {
  document: 'SALES ORDER', code: 'SO-1', company: { name: 'PT' }, status: 'approved', approvalStatus: 'approved', withVat: true,
  customer: { code: 'C-1', name: 'PT Maju' }, contact: { address: 'Jl. A', city: 'Bekasi', phone: '021', pic: '', npwp: '' },
  date: '2026-06-01', dueDate: '2026-07-01', term: 'Net 30', pic: null, note: '', createdBy: 'Sari', quotation: { code: 'QT-1', revision: 2 },
  lines: [{ itemName: 'Film', itemCode: 'A3M', uom: 'Roll', qty: '2.0000', price: '1500000.00', disc: '10.00', amount: '2700000.00' }],
  subtotal: '2700000.00', vat: '297000.00', total: '2997000.00',
} as unknown as SalesOrderPrint;

describe('soPrintDocument', () => {
  it('prints lines, totals and the customer address', () => {
    const d = soPrintDocument(so, 'Head Office');
    expect(d.stamp).toBeNull();
    expect(d.party).toEqual({ label: 'Customer', name: 'PT Maju', lines: ['Jl. A, Bekasi', 'Telp 021'] });
    expect(d.rows).toEqual([['1', 'Film\nA3M', '2', 'Roll', '1.500.000', '10%', '2.700.000']]);
    expect(d.rows[0]).toHaveLength(d.columns.length);
    expect(d.totals.map((t) => `${t.label} ${t.value}`)).toEqual(['Subtotal Rp 2.700.000', 'PPN 11% Rp 297.000', 'Total Rp 2.997.000']);
    expect(d.fields.at(-1)).toEqual({ label: 'Ref. Quotation', value: 'QT-1 Rev.2' });
  });

  it('marks documents that are not valid and leaves out PPN when there is none', () => {
    const stamp = (over: object) => soPrintDocument({ ...so, ...over } as SalesOrderPrint, 'HO').stamp;
    expect(stamp({ approvalStatus: 'waiting_spv' })).toBe('BELUM DISETUJUI');
    expect(stamp({ approvalStatus: 'rejected' })).toBe('DITOLAK');
    expect(stamp({ status: 'cancelled' })).toBe('DIBATALKAN');
    const plain = soPrintDocument({ ...so, withVat: false, quotation: null, note: 'Kirim pagi' }, 'HO');
    expect(plain.totals.map((t) => t.label)).toEqual(['Subtotal', 'Total']);
    expect(plain.notes).toEqual([{ label: 'Catatan', lines: ['Kirim pagi'] }]);
  });
});
