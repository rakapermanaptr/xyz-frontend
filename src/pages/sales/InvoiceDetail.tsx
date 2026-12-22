import type { ReactNode } from 'react';
import { css } from '../../lib/css';
import { Glyph, Icon } from '../../shared/ui/Icon';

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
              {arD.code}
            </h1>
            <span style={css(arD.badgeStyle)}>{arD.statusLabel}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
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
              borderRadius: 8,
              padding: '10px 16px',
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
                borderRadius: 8,
                padding: '10px 20px',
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
          padding: '24px 28px',
          marginBottom: 16,
        }}
      >
        <div className="stepper" style={{ display: 'flex', alignItems: 'center' }}>
          {arD.steps.map((st, i) => (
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
        {arD.fields.map((fld, i) => (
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
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 1.55fr 1fr)', gap: 16, alignItems: 'start' }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '16px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Rincian Tagihan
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
                    padding: '10px 12px',
                    fontSize: 11,
                    fontWeight: 600,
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
                  <td data-label="Item" style={{ padding: '12px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                    <div
                      style={{ fontSize: 12, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}
                    >
                      {l.code}
                    </div>
                  </td>
                  <td data-label="Qty"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                    }}
                  >
                    {l.qty}
                  </td>
                  <td data-label="Harga"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {l.price}
                  </td>
                  <td data-label="Disc"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {l.disc}
                  </td>
                  <td data-label="Subtotal"
                    style={{
                      padding: '12px 20px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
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
            <div style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 8 }}>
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
                  paddingTop: 8,
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600 }}>Total Tagihan</span>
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
                  paddingTop: 8,
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 600 }}>Sisa Tagihan</span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 16,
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
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '20px 20px' }}
        >
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Riwayat Pembayaran</div>
          {arD.hasPay && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {arD.payRows.map((p, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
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
                      fontWeight: 600,
                    }}
                  >
                    <Icon name="check" size={14} stroke={2} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>
                      {p.amount}
                    </div>
                    <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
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
                  marginTop: 16,
                  background: '#EEF2FF',
                  color: '#3B5BF6',
                  border: '1px dashed #C7D2FE',
                  borderRadius: 8,
                  padding: 10,
                  fontFamily: 'inherit',
                  fontSize: 13,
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
