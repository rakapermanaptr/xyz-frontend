import { Fragment } from 'react';
import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';
import type { DoNewLine } from '../view-types';

export interface DeliveryOrderNewVals {
  gotoDoList: () => void;
  doSubmit: () => void;
  doSo: string;
  onDoSo: (e: FieldEvent) => void;
  doSoOptions: { value: string; label: string }[];
  doNewHead: { cust: string; branch: string; pic: string } | null;
  doDate: string;
  onDoDate: (_e: FieldEvent) => void;
  doDriver: string;
  onDoDriver: (e: FieldEvent) => void;
  doPlate: string;
  onDoPlate: (e: FieldEvent) => void;
  doNewLines: DoNewLine[];
  doShipTotal: string;
}

export function DeliveryOrderNew({ v }: { v: DeliveryOrderNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoDoList}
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
            Buat Delivery Order
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Surat jalan baru ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>nomor otomatis</span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.doSubmit}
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
            Terbitkan DO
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
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 2fr 1fr 1fr)', gap: 16, marginBottom: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Sumber Sales Order <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={v.doSo}
              onChange={v.onDoSo}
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
              {v.doSoOptions.map((o, i) => (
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
              Customer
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
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {v.doNewHead?.cust}
            </div>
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
              {v.doNewHead?.branch}
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 1fr 1fr 1fr)', gap: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Tanggal Kirim <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              type="date"
              value={v.doDate}
              onChange={v.onDoDate}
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
              Driver / Kurir
            </label>
            <input
              value={v.doDriver}
              onChange={v.onDoDriver}
              placeholder="Nama driver"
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
              No. Kendaraan
            </label>
            <input
              value={v.doPlate}
              onChange={v.onDoPlate}
              placeholder="B 1234 XYZ"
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
          <span style={{ fontSize: 14, fontWeight: 600 }}>Item yang Dikirim</span>
          <span style={{ fontSize: 12, color: '#94A3B8' }}>
            Qty kirim boleh ≤ qty SO (pengiriman sebagian)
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
                }}
              >
                Item
              </th>
              <th
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                  width: 90,
                }}
              >
                UOM
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                  width: 120,
                }}
              >
                Qty SO
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 20px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                  width: 160,
                }}
              >
                Qty Kirim <span style={{ color: '#DC2626' }}>*</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {v.doNewLines.map((r, i) => (
              <Fragment key={i}>
                <tr style={css(r.rowStyle)}>
                  <td data-label="Item" style={{ padding: '12px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                    <div
                      style={{ fontSize: 12, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}
                    >
                      {r.code}
                    </div>
                  </td>
                  <td data-label="UOM" style={{ padding: '12px 12px', fontSize: 13, color: '#64748B' }}>{r.uom}</td>
                  <td data-label="Qty SO"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {r.qtySo}
                  </td>
                  <td data-label="Qty Kirim" style={{ padding: '8px 20px' }}>
                    <input type="number" value={r.ship} onChange={r.onShip} style={css(r.shipStyle)} />
                  </td>
                </tr>
                {r.over ? (
                  <tr style={{ background: '#FEF6F6' }}>
                    <td colSpan={4} style={{ padding: '0 20px 8px' }}>
                      <span style={{ fontSize: 12, color: '#DC2626', fontWeight: 500 }}>{r.warn}</span>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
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
              Total Unit Dikirim
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 16,
                fontWeight: 600,
                color: '#3B5BF6',
                marginTop: 4,
              }}
            >
              {v.doShipTotal}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
