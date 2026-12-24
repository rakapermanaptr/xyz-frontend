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
  /** Currency, manual rate and "Kena PPN". */
  currencyOptions: { value: string; label: string }[];
  poCurrency: string;
  onPoCurrency: (e: FieldEvent) => void;
  poForeign: boolean;
  poRate: string;
  onPoRate: (e: FieldEvent) => void;
  poRateStyle: string;
  poRateHint: string;
  poVatIncluded: boolean;
  onPoVatIncluded: (e: FieldEvent) => void;
  poVatHint: string;
  poRows: {
    idx: number;
    itemCode: string;
    qty: number;
    price: number;
    subtotal: string;
    /** "≈ Rp …" under a foreign-currency subtotal; empty for IDR. */
    subtotalIdr: string;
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
  poSubFmt: string;
  poVatFmt: string;
  poTotalFmt: string;
  /** Rupiah equivalent of the total at the typed rate; empty for IDR. */
  poTotalIdrFmt: string;
}

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 } as const;
const fieldStyle = {
  width: '100%',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  fontSize: 13,
  padding: '8px 12px',
  border: '1px solid #E2E8F0',
  borderRadius: 8,
  background: '#fff',
  color: '#1E293B',
} as const;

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
          marginBottom: 16,
        }}
      >
        ← Kembali ke daftar
      </button>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            Buat Purchase Order
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Draft baru ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>nomor otomatis</span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.poDraft}
            style={{
              background: '#fff',
              color: '#3B5BF6',
              border: '1px solid #C7D2FE',
              borderRadius: 8,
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
              borderRadius: 8,
              padding: '10px 20px',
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
          padding: '20px 24px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 2fr 1fr 1fr)', gap: 16 }}>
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
                padding: '8px 12px',
                border: '1px solid #E2E8F0',
                borderRadius: 8,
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
                borderRadius: 8,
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
                padding: '8px 12px',
                border: '1px solid #EEF2F6',
                borderRadius: 8,
                background: '#F8FAFC',
                color: '#64748B',
              }}
            >
              {v.branchLabel}
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 1fr 1fr 1fr)', gap: 16, marginTop: 16 }}>
          <div>
            <label style={labelStyle}>
              Mata Uang <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select value={v.poCurrency} onChange={v.onPoCurrency} style={{ ...fieldStyle, cursor: 'pointer' }}>
              {v.currencyOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {v.poForeign ? (
            <div>
              <label style={labelStyle}>
                Kurs ke Rupiah <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}>1 {v.poCurrency} = Rp</span>
                <input type="number" inputMode="decimal" min="0" step="any" value={v.poRate} onChange={v.onPoRate} placeholder="mis. 15875" style={css(v.poRateStyle)} />
              </div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{v.poRateHint}</div>
            </div>
          ) : (
            <div />
          )}
          <div>
            <label style={labelStyle}>PPN</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#1E293B', padding: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={v.poVatIncluded} onChange={v.onPoVatIncluded} />
              Kena PPN 11%
            </label>
            <div style={{ fontSize: 11, color: '#94A3B8' }}>{v.poVatHint}</div>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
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
              padding: '8px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              background: '#fff',
              color: '#1E293B',
            }}
          />
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{
            padding: '16px 20px',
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
        <table className="line-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th
                style={{
                  textAlign: 'left',
                  padding: '10px 20px',
                  fontSize: 11,
                  fontWeight: 600,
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
                  color: '#64748B',
                  width: '18%',
                }}
              >
                Harga Satuan{v.poForeign ? ` (${v.poCurrency})` : ''}
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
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
                <td data-label="Item" style={{ padding: '8px 20px' }}>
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
                <td data-label="Qty" style={{ padding: '8px 12px' }}>
                  <input type="number" value={r.qty} onChange={r.onQty} style={css(r.qtyStyle)} />
                </td>
                <td data-label="Harga Satuan" style={{ padding: '8px 12px' }}>
                  <input type="number" value={r.price} onChange={r.onPrice} style={css(r.priceStyle)} />
                </td>
                <td data-label="Subtotal"
                  style={{
                    padding: '8px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {r.subtotal}
                  {r.subtotalIdr && <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 400, marginTop: 2 }}>{r.subtotalIdr}</div>}
                </td>
                <td data-label="" style={{ padding: '8px 12px', textAlign: 'center' }}>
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
              borderRadius: 8,
              padding: '8px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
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
            <div style={{ fontSize: 12, color: '#94A3B8' }}>
              Total Qty
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 15,
                fontWeight: 600,
                marginTop: 4,
              }}
            >
              {v.poQtyTotal}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>Subtotal</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 500, marginTop: 4 }}>{v.poSubFmt}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>PPN</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 500, marginTop: 4 }}>{v.poVatFmt}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>
              Total PO
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                color: '#3B5BF6',
                marginTop: 4,
              }}
            >
              {v.poTotalFmt}
            </div>
            {v.poTotalIdrFmt && <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{v.poTotalIdrFmt}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
