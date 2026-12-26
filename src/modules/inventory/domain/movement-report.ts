import type { ReportTable } from '../../../shared/domain';
import type { MovementRow } from './inventory';

export function movementReport(rows: MovementRow[], filterLabel: string, fileName: string): ReportTable {
  return {
    title: 'Mutasi Stok',
    subtitle: filterLabel,
    fileName,
    landscape: true,
    columns: [
      { label: 'Tanggal', kind: 'date', width: 12 },
      { label: 'Referensi', kind: 'text', width: 18 },
      { label: 'Jenis', kind: 'text', width: 16 },
      { label: 'Kode Item', kind: 'text', width: 18 },
      { label: 'Nama Item', kind: 'text', width: 36 },
      { label: 'Lokasi', kind: 'text', width: 22 },
      { label: 'Qty', kind: 'qty', width: 12 },
      { label: 'Harga Satuan', kind: 'rupiah', width: 16 },
      { label: 'Saldo', kind: 'qty', width: 12 },
      { label: 'Catatan', kind: 'text', width: 30 },
      { label: 'Oleh', kind: 'text', width: 20 },
    ],
    rows: rows.map((m) => ({
      style: 'normal',
      cells: [m.date, m.reference, m.typeLabel, m.item, m.itemName, m.location, m.qty, m.unitCost, m.balance, m.note, m.by],
    })),
  };
}
