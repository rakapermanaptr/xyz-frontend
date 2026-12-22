import { Fragment } from 'react';
import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface SalesOrderNewVals {
  gotoSoList: () => void;
  soDraft: () => void;
  soSubmit: () => void;
  soCustomer: string;
  onSoCustomer: (e: FieldEvent) => void;
  customerOptions: { value: string; label: string }[];
  soDate: string;
  onSoDate: (_e: FieldEvent) => void;
  branchLabel: string;
  soPic: string;
  soRows: {
    idx: number;
    itemCode: string;
    qty: number;
    price: number;
    disc: number;
    stock: string;
    subtotal: string;
    over: boolean;
    stockText: string;
    stockStyle: string;
    rowStyle: string;
    warn: string;
    qtyStyle: string;
    priceStyle: string;
    discStyle: string;
    onItem: (e: FieldEvent) => void;
    onQty: (e: FieldEvent) => void;
    onPrice: (e: FieldEvent) => void;
    onDisc: (e: FieldEvent) => void;
    onRemove: () => void;
  }[];
  itemOptions: { value: string; label: string }[];
  addSoLine: () => void;
  soSubFmt: string;
  soPpnFmt: string;
  soTotalFmt: string;
}

export function SalesOrderNew({ v }: { v: SalesOrderNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoSoList}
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Buat Sales Order</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Draft baru ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>nomor otomatis</span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.soDraft}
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
            onClick={v.soSubmit}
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
            Submit SO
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
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, 2fr 1fr 1fr 1fr)', gap: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Customer <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={v.soCustomer}
              onChange={v.onSoCustomer}
              style={{
                width: '100%',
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
              {v.customerOptions.map((o, i) => (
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
              Tanggal SO <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              type="date"
              value={v.soDate}
              onChange={v.onSoDate}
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
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Sales PIC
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
              {v.soPic}
            </div>
          </div>
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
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
                  width: '34%',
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
                Harga Jual
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                  width: '12%',
                }}
              >
                Disc %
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
            {v.soRows.map((r, i) => (
              <Fragment key={i}>
                <tr style={css(r.rowStyle)}>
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
                    <div style={{ ...css(r.stockStyle), marginTop: 4 }}>{r.stockText}</div>
                  </td>
                  <td data-label="Qty" style={{ padding: '8px 12px', verticalAlign: 'top' }}>
                    <input type="number" value={r.qty} onChange={r.onQty} style={css(r.qtyStyle)} />
                  </td>
                  <td data-label="Harga Jual" style={{ padding: '8px 12px', verticalAlign: 'top' }}>
                    <input type="number" value={r.price} onChange={r.onPrice} style={css(r.priceStyle)} />
                  </td>
                  <td data-label="Disc %" style={{ padding: '8px 12px', verticalAlign: 'top' }}>
                    <input type="number" value={r.disc} onChange={r.onDisc} style={css(r.discStyle)} />
                  </td>
                  <td data-label="Subtotal"
                    style={{
                      padding: '8px 12px',
                      textAlign: 'right',
                      verticalAlign: 'top',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    {r.subtotal}
                  </td>
                  <td data-label="" style={{ padding: '8px 12px', textAlign: 'center', verticalAlign: 'top' }}>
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
                {r.over ? (
                  <tr style={{ background: '#FEF6F6' }}>
                    <td colSpan={6} style={{ padding: '0 20px 8px' }}>
                      <span style={{ fontSize: 12, color: '#DC2626', fontWeight: 500 }}>{r.warn}</span>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #EEF2F6' }}>
          <button
            onClick={v.addSoLine}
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
            padding: '16px 20px',
            background: '#F8FAFC',
            borderTop: '1px solid #EEF2F6',
          }}
        >
          <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>Subtotal</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>{v.soSubFmt}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>PPN 11%</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>{v.soPpnFmt}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 8,
                borderTop: '1px solid #E2E8F0',
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600 }}>Total Akhir</span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#3B5BF6',
                }}
              >
                {v.soTotalFmt}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
