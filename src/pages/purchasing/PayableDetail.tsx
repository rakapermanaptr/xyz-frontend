import type { ReactNode } from 'react';
import { css } from '../../lib/css';

export interface PayableDetailVals {
  apD: {
    code: string;
    statusLabel: string;
    sup: string;
    grn: string;
    date: string;
    due: string;
    badgeStyle: string;
    canSettle: boolean;
    onSettle: () => void;
    steps: {
      label: string;
      icon: string;
      hasConnector: boolean;
      wrapStyle: string;
      circleStyle: string;
      labelStyle: string;
      connectorStyle: string;
    }[];
    lines: { name: string; code: string; qty: string; cost: string; subtotal: string; rowStyle: string }[];
    fields: { label: string; value: string }[];
    payRows: { date: string; method: string; ref: string; amount: string }[];
    hasPay: boolean;
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    paidFmt: string;
    sisaFmt: string;
    actions: ReactNode;
    notice: ReactNode;
    history: ReactNode;
    sisaColor: string;
  } | null;
  gotoApList: () => void;
}

export function PayableDetail({ v }: { v: PayableDetailVals }) {
  const { apD } = v;
  if (!apD) return null;
  return (
    <div>
      <button
        onClick={v.gotoApList}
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
              {apD.code}
            </h1>
            <span style={css(apD.badgeStyle)}>{apD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {apD.sup} · {apD.grn}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {apD.actions}
          {apD.canSettle && (
            <button
              onClick={apD.onSettle}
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
              Bayar / Catat Pembayaran
            </button>
          )}
        </div>
      </div>
      {apD.notice}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: 22,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {apD.steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', ...css(s.wrapStyle) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={css(s.circleStyle)}>{s.icon}</span>
                <span style={css(s.labelStyle)}>{s.label}</span>
              </div>
              {s.hasConnector && <span style={css(s.connectorStyle)} />}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Item Tagihan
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
              {apD.lines.map((l, i) => (
                <tr key={i} style={css(l.rowStyle)}>
                  <td style={{ padding: '11px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                      {l.code}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    {l.qty}
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12,
                      color: '#64748B',
                    }}
                  >
                    {l.cost}
                  </td>
                  <td
                    style={{
                      padding: '11px 20px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    {l.subtotal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {apD.hasPay && (
            <>
              <div
                style={{
                  padding: '14px 20px',
                  borderTop: '8px solid #F8FAFC',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Riwayat Pembayaran
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC' }}>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '9px 20px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Tanggal
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '9px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Metode
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '9px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Referensi
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '9px 20px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Jumlah
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {apD.payRows.map((p, i) => (
                    <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '10px 20px', fontSize: 12.5 }}>{p.date}</td>
                      <td style={{ padding: '10px 12px', fontSize: 12.5 }}>{p.method}</td>
                      <td
                        style={{
                          padding: '10px 12px',
                          fontSize: 12.5,
                          fontFamily: "'JetBrains Mono',monospace",
                          color: '#64748B',
                        }}
                      >
                        {p.ref}
                      </td>
                      <td
                        style={{
                          padding: '10px 20px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: '#16A34A',
                        }}
                      >
                        {p.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Informasi Tagihan</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {apD.fields.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}
                >
                  <span style={{ color: '#94A3B8' }}>{f.label}</span>
                  <span style={{ fontWeight: 500, textAlign: 'right' }}>{f.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#475569' }}
              >
                <span>Subtotal</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {apD.subFmt}
                </span>
              </div>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#475569' }}
              >
                <span>PPN Masukan</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {apD.ppnFmt}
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
                <span style={{ fontSize: 13, fontWeight: 700 }}>Total Hutang</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 700 }}>
                  {apD.totalFmt}
                </span>
              </div>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#16A34A' }}
              >
                <span>Terbayar</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {apD.paidFmt}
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
                <span style={{ fontSize: 13, fontWeight: 700 }}>Sisa Hutang</span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 15,
                    fontWeight: 700,
                    color: apD.sisaColor,
                  }}
                >
                  {apD.sisaFmt}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {apD.history}
    </div>
  );
}
