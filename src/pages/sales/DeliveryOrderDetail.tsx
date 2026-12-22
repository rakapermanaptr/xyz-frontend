import type { ReactNode } from 'react';
import { css } from '../../lib/css';
import { Glyph } from '../../shared/ui/Icon';

export interface DeliveryOrderDetailVals {
  doD: {
    code: string;
    statusLabel: string;
    cust: string;
    so: string;
    date: string;
    cancelled: boolean;
    badgeStyle: string;
    canConfirm: boolean;
    canInvoice: boolean;
    onConfirm: () => void;
    onPrint: () => void;
    onInvoice: () => void;
    actions: ReactNode;
    panel: ReactNode;
    steps: {
      label: string;
      icon: string;
      hasConnector: boolean;
      wrapStyle: string;
      circleStyle: string;
      labelStyle: string;
      connectorStyle: string;
    }[];
    lines: {
      name: string;
      code: string;
      uom: string;
      qtySo: string;
      qtyKirim: string;
      selisih: string;
      selStyle: string;
      rowStyle: string;
    }[];
    fields: { label: string; value: string }[];
  } | null;
  gotoDoList: () => void;
}

export function DeliveryOrderDetail({ v }: { v: DeliveryOrderDetailVals }) {
  const { doD } = v;
  if (!doD) return null;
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 24,
                fontWeight: 600,
                fontFamily: "'JetBrains Mono',monospace",
                whiteSpace: 'nowrap',
              }}
            >
              {doD.code}
            </h1>
            <span style={css(doD.badgeStyle)}>{doD.statusLabel}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            {doD.cust} · dari{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>{doD.so}</span> ·{' '}
            {doD.date}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {doD.actions}
          <button
            onClick={doD.onPrint}
            style={{
              background: '#fff',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '10px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cetak DO
          </button>
          {doD.canConfirm && (
            <button
              onClick={doD.onConfirm}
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
              Konfirmasi Penerimaan
            </button>
          )}
          {doD.canInvoice && (
            <button
              onClick={doD.onInvoice}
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
              Buat Invoice
            </button>
          )}
        </div>
      </div>
      {doD.panel}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '24px 28px',
          marginBottom: 16,
        }}
      >
        <div className="stepper" style={{ display: 'flex', alignItems: 'center' }}>
          {doD.steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', ...css(st.wrapStyle) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={css(st.circleStyle)}><Glyph ch={st.icon} /></span>
                <span style={css(st.labelStyle)}>{st.label}</span>
              </div>
              {st.hasConnector && <div className="stepper-line" style={css(st.connectorStyle)} />}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '20px 24px',
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))',
          gap: '20px 24px',
        }}
      >
        {doD.fields.map((fld, i) => (
          <div key={i}>
            <div
              style={{
                fontSize: 12,
                color: '#94A3B8',
                marginBottom: 4,
              }}
            >
              {fld.label}
            </div>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{fld.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{ padding: '16px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
        >
          Item Pengiriman
        </div>
        <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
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
                }}
              >
                Qty SO
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                }}
              >
                Qty Kirim
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '10px 20px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                }}
              >
                Selisih
              </th>
            </tr>
          </thead>
          <tbody>
            {doD.lines.map((l, i) => (
              <tr key={i} style={css(l.rowStyle)}>
                <td data-label="Item" style={{ padding: '12px 20px' }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                  <div style={{ fontSize: 12, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                    {l.code}
                  </div>
                </td>
                <td data-label="UOM" style={{ padding: '12px 12px', fontSize: 13, color: '#64748B' }}>{l.uom}</td>
                <td data-label="Qty SO"
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    color: '#64748B',
                  }}
                >
                  {l.qtySo}
                </td>
                <td data-label="Qty Kirim"
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {l.qtyKirim}
                </td>
                <td data-label="Selisih" style={{ padding: '12px 20px', textAlign: 'right' }}>
                  <span style={css(l.selStyle)}>{l.selisih}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
