import type { ReactNode } from 'react';
import { css } from '../../lib/css';
import { Glyph } from '../../shared/ui/Icon';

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
    onPrint: () => void;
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
    /** `fx`: "@ kurs = Rp … · rugi/laba kurs Rp …" for a foreign-currency AP, else empty. */
    payRows: { date: string; method: string; ref: string; amount: string; fx: string }[];
    hasPay: boolean;
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    paidFmt: string;
    sisaFmt: string;
    ppnLabel: string;
    /** Foreign-currency AP: rupiah book value still owed (empty for IDR). */
    sisaIdrFmt: string;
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
              {apD.code}
            </h1>
            <span style={css(apD.badgeStyle)}>{apD.statusLabel}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            {apD.sup} · {apD.grn}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {apD.actions}
          <button
            onClick={apD.onPrint}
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
            Cetak AP
          </button>
          {apD.canSettle && (
            <button
              onClick={apD.onSettle}
              style={{
                background: '#16A34A',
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
          padding: 24,
          marginBottom: 16,
        }}
      >
        <div className="stepper" style={{ display: 'flex', alignItems: 'center' }}>
          {apD.steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', ...css(s.wrapStyle) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={css(s.circleStyle)}><Glyph ch={s.icon} /></span>
                <span style={css(s.labelStyle)}>{s.label}</span>
              </div>
              {s.hasConnector && <span className="stepper-line" style={css(s.connectorStyle)} />}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 2fr 1fr)', gap: 16 }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '16px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Item Tagihan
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
                    textAlign: 'right',
                    padding: '10px 12px',
                    fontSize: 11,
                    fontWeight: 600,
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
                  <td data-label="Item" style={{ padding: '12px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                      {l.code}
                    </div>
                  </td>
                  <td data-label="Qty"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {l.qty}
                  </td>
                  <td data-label="Harga"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12,
                      color: '#64748B',
                    }}
                  >
                    {l.cost}
                  </td>
                  <td data-label="Subtotal"
                    style={{
                      padding: '12px 20px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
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
                  padding: '16px 20px',
                  borderTop: '8px solid #F8FAFC',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Riwayat Pembayaran
              </div>
              <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC' }}>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '8px 20px',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      Tanggal
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '8px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      Metode
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '8px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      Referensi
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '8px 20px',
                        fontSize: 11,
                        fontWeight: 600,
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
                      <td data-label="Tanggal" style={{ padding: '10px 20px', fontSize: 13 }}>{p.date}</td>
                      <td data-label="Metode" style={{ padding: '10px 12px', fontSize: 13 }}>{p.method}</td>
                      <td data-label="Referensi"
                        style={{
                          padding: '10px 12px',
                          fontSize: 13,
                          fontFamily: "'JetBrains Mono',monospace",
                          color: '#64748B',
                        }}
                      >
                        {p.ref}
                      </td>
                      <td data-label="Jumlah"
                        style={{
                          padding: '10px 20px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#16A34A',
                        }}
                      >
                        {p.amount}
                        {p.fx && <div style={{ fontSize: 11, fontWeight: 400, color: '#64748B', marginTop: 2 }}>{p.fx}</div>}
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
              padding: '20px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Informasi Tagihan</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {apD.fields.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}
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
              padding: '20px 20px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
              >
                <span>Subtotal</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {apD.subFmt}
                </span>
              </div>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
              >
                <span>{apD.ppnLabel}</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                  {apD.ppnFmt}
                </span>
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
                <span style={{ fontSize: 13, fontWeight: 600 }}>Total Hutang</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 600 }}>
                  {apD.totalFmt}
                </span>
              </div>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#16A34A' }}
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
                  paddingTop: 8,
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600 }}>Sisa Hutang</span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 15,
                    fontWeight: 600,
                    color: apD.sisaColor,
                  }}
                >
                  {apD.sisaFmt}
                </span>
              </div>
              {apD.sisaIdrFmt && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748B' }}>
                  <span>Nilai buku sisa</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>{apD.sisaIdrFmt}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {apD.history}
    </div>
  );
}
