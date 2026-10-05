import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface PurchaseOrderNewVals {
  gotoPoList: () => void;
  poDraft: () => void;
  poSubmit: () => void;
  poSupplier: string;
  onPoSupplier: (e: FieldEvent) => void;
  supplierOptions: { value: string; label: string }[];
  poDate: string;
  onPoDate: (_e: FieldEvent) => void;
  branchLabel: string;
  poNote: string;
  onPoNote: (e: FieldEvent) => void;
  poRows: {
    idx: number;
    itemCode: string;
    qty: number;
    price: number;
    subtotal: string;
    rowStyle: string;
    qtyStyle: string;
    priceStyle: string;
    onItem: (e: FieldEvent) => void;
    onQty: (e: FieldEvent) => void;
    onPrice: (e: FieldEvent) => void;
    onRemove: () => void;
  }[];
  itemOptions: { value: string; label: string }[];
  addPoLine: () => void;
  poQtyTotal: string;
  poTotalFmt: string;
}

export function PurchaseOrderNew({ v }: { v: PurchaseOrderNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoPoList}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: 'none',
          color: '#64748B',
          fontFamily: 'inherit',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
          padding: 0,
          marginBottom: 14,
        }}
      >
        ← Kembali ke daftar
      </button>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>
            Buat Purchase Order
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Draft baru ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>nomor otomatis</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.poDraft}
            style={{
              background: '#fff',
              color: '#3B5BF6',
              border: '1px solid #C7D2FE',
              borderRadius: 7,
              padding: '10px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Simpan Draft
          </button>
          <button
            onClick={v.poSubmit}
            style={{
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '10px 18px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Submit PO
          </button>
        </div>
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '20px 22px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Supplier <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={v.poSupplier}
              onChange={v.onPoSupplier}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                fontSize: 13,
                padding: '9px 12px',
                border: '1px solid #E2E8F0',
                borderRadius: 7,
                background: '#fff',
                color: '#1E293B',
                cursor: 'pointer',
              }}
            >
              {v.supplierOptions.map((o, i) => (
                <option key={i} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Tanggal PO <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              type="date"
              value={v.poDate}
              onChange={v.onPoDate}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                fontSize: 13,
                padding: '8px 12px',
                border: '1px solid #E2E8F0',
                borderRadius: 7,
                background: '#fff',
                color: '#1E293B',
              }}
            />
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Branch
            </label>
            <div
              style={{
                fontFamily: 'inherit',
                fontSize: 13,
                padding: '9px 12px',
                border: '1px solid #EEF2F6',
                borderRadius: 7,
                background: '#F8FAFC',
                color: '#64748B',
              }}
            >
              {v.branchLabel}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label
            style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
          >
            Catatan
          </label>
          <textarea
            value={v.poNote}
            onChange={v.onPoNote}
            placeholder="Catatan untuk supplier (opsional)..."
            rows={2}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              resize: 'vertical',
              fontFamily: 'inherit',
              fontSize: 13,
              padding: '9px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: 7,
              background: '#fff',
              color: '#1E293B',
            }}
          />
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 600 }}>Item Pembelian</span>
          <span style={{ fontSize: 12, color: '#94A3B8' }}>
            Field bertanda <span style={{ color: '#DC2626' }}>*</span> wajib · qty tidak boleh 0
          </span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th
                style={{
                  textAlign: 'left',
                  padding: '10px 20px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                  width: '42%',
                }}
              >
                Item <span style={{ color: '#DC2626' }}>*</span>
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                  width: '14%',
                }}
              >
                Qty <span style={{ color: '#DC2626' }}>*</span>
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                  width: '18%',
                }}
              >
                Harga Satuan
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                  width: '18%',
                }}
              >
                Subtotal
              </th>
              <th style={{ width: 48 }} />
            </tr>
          </thead>
          <tbody>
            {v.poRows.map((r, i) => (
              <tr key={i} style={css(r.rowStyle)}>
                <td style={{ padding: '9px 20px' }}>
                  <select
                    value={r.itemCode}
                    onChange={r.onItem}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit',
                      fontSize: 13,
                      padding: '8px 10px',
                      border: '1px solid #E2E8F0',
                      borderRadius: 6,
                      background: '#fff',
                      color: '#1E293B',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="">Pilih item...</option>
                    {v.itemOptions.map((o, j) => (
                      <option key={j} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={{ padding: '9px 12px' }}>
                  <input type="number" value={r.qty} onChange={r.onQty} style={css(r.qtyStyle)} />
                </td>
                <td style={{ padding: '9px 12px' }}>
                  <input type="number" value={r.price} onChange={r.onPrice} style={css(r.priceStyle)} />
                </td>
                <td
                  style={{
                    padding: '9px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {r.subtotal}
                </td>
                <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                  <button
                    onClick={r.onRemove}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#CBD5E1',
                      fontSize: 18,
                      cursor: 'pointer',
                      lineHeight: '1',
                      padding: '2px 6px',
                    }}
                    title="Hapus baris"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #EEF2F6' }}>
          <button
            onClick={v.addPoLine}
            style={{
              background: '#EEF2FF',
              color: '#3B5BF6',
              border: '1px dashed #C7D2FE',
              borderRadius: 7,
              padding: '8px 14px',
              fontFamily: 'inherit',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            + Tambah Baris
          </button>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 48,
            padding: '16px 20px',
            background: '#F8FAFC',
            borderTop: '1px solid #EEF2F6',
          }}
        >
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Total Qty
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 15,
                fontWeight: 600,
                marginTop: 3,
              }}
            >
              {v.poQtyTotal}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Total PO
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                color: '#3B5BF6',
                marginTop: 3,
              }}
            >
              {v.poTotalFmt}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
