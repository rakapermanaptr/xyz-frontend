import type { ReactNode } from 'react';
import { css } from '../../lib/css';

export interface InvoiceDetailVals {
  arD: {
    code: string;
    statusLabel: string;
    cust: string;
    do: string;
    date: string;
    due: string;
    cancelled: boolean;
    badgeStyle: string;
    canSettle: boolean;
    onSettle: () => void;
    onPrint: () => void;
    actions: ReactNode;
    notice: ReactNode;
    history: ReactNode;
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
      qty: string;
      price: string;
      disc: string;
      subtotal: string;
      rowStyle: string;
    }[];
    fields: { label: string; value: string }[];
    payRows: { date: string; method: string; ref: string; amount: string }[];
    hasPay: boolean;
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    paidFmt: string;
    sisaFmt: string;
    sisaColor: string;
  } | null;
  gotoArList: () => void;
}

export function InvoiceDetail({ v }: { v: InvoiceDetailVals }) {
  const { arD } = v;
  if (!arD) return null;
  return (
    <div>
      <button
        onClick={v.gotoArList}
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
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 23,
                fontWeight: 700,
                letterSpacing: -0.3,
                fontFamily: "'JetBrains Mono',monospace",
                whiteSpace: 'nowrap',
              }}
            >
              {arD.code}
            </h1>
            <span style={css(arD.badgeStyle)}>{arD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {arD.cust} · dari{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>{arD.do}</span> ·
            jatuh tempo {arD.due}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {arD.actions}
          <button
            onClick={arD.onPrint}
            style={{
              background: '#fff',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 7,
              padding: '10px 15px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cetak Invoice
          </button>
          {arD.canSettle && (
            <button
              onClick={arD.onSettle}
              style={{
                background: '#16A34A',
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
              Catat Pembayaran
            </button>
          )}
        </div>
      </div>
      {arD.notice}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '22px 26px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {arD.steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', ...css(st.wrapStyle) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={css(st.circleStyle)}>{st.icon}</span>
                <span style={css(st.labelStyle)}>{st.label}</span>
              </div>
              {st.hasConnector && <div style={css(st.connectorStyle)} />}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '20px 22px',
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: '18px 24px',
        }}
      >
        {arD.fields.map((fld, i) => (
          <div key={i}>
            <div
              style={{
                fontSize: 11.5,
                color: '#94A3B8',
                textTransform: 'uppercase',
                letterSpacing: 0.4,
                marginBottom: 5,
              }}
            >
              {fld.label}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 500, color: '#1E293B' }}>{fld.value}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 16, alignItems: 'start' }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Rincian Tagihan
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
                  }}
                >
                  Item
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
                  }}
                >
                  Qty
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
                  }}
                >
                  Harga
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
                  }}
                >
                  Disc
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '10px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {arD.lines.map((l, i) => (
                <tr key={i} style={css(l.rowStyle)}>
                  <td style={{ padding: '11px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                    <div
                      style={{ fontSize: 11.5, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}
                    >
                      {l.code}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                    }}
                  >
                    {l.qty}
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#64748B',
                    }}
                  >
                    {l.price}
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#64748B',
                    }}
                  >
                    {l.disc}
                  </td>
                  <td
                    style={{
                      padding: '11px 20px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 500,
                    }}
                  >
                    {l.subtotal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              padding: '16px 20px',
              background: '#F8FAFC',
              borderTop: '1px solid #EEF2F6',
            }}
          >
            <div style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
              >
                <span>Subtotal</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {arD.subFmt}
                </span>
              </div>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
              >
                <span>PPN 11%</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {arD.ppnFmt}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 9,
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 700 }}>Total Tagihan</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 600 }}>
                  {arD.totalFmt}
                </span>
              </div>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#16A34A' }}
              >
                <span>Terbayar</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {arD.paidFmt}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 9,
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 13.5, fontWeight: 700 }}>Sisa Tagihan</span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 17,
                    fontWeight: 600,
                    color: arD.sisaColor,
                  }}
                >
                  {arD.sisaFmt}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '18px 20px' }}
        >
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Riwayat Pembayaran</div>
          {arD.hasPay && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {arD.payRows.map((p, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 11,
                    paddingBottom: 12,
                    borderBottom: '1px solid #F1F5F9',
                  }}
                >
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      flexShrink: 0,
                      background: '#DCFCE7',
                      color: '#15803D',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    ✓
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>
                      {p.amount}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2 }}>
                      {p.method} · {p.date}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#CBD5E1',
                        fontFamily: "'JetBrains Mono',monospace",
                        marginTop: 1,
                      }}
                    >
                      Ref {p.ref}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {arD.canSettle && (
            <>
              <button
                onClick={arD.onSettle}
                style={{
                  width: '100%',
                  marginTop: 14,
                  background: '#EEF2FF',
                  color: '#3B5BF6',
                  border: '1px dashed #C7D2FE',
                  borderRadius: 8,
                  padding: 10,
                  fontFamily: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                + Catat Pembayaran
              </button>{' '}
            </>
          )}
        </div>
      </div>
      {arD.history}
    </div>
  );
}
