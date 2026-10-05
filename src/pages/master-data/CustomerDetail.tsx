import { Fragment } from 'react';
import { css } from '../../lib/css';

export interface CustomerDetailVals {
  custD: {
    code: string;
    name: string;
    type: string;
    active: boolean;
    statusLabel: string;
    typeStyle: string;
    avatar: string;
    fields: { label: string; value: string }[];
    limitFmt: string;
    arFmt: string;
    invCountFmt: string;
    toggleLabel: string;
    toggleStyle: string;
    onToggleStatus: () => void;
    invRows: {
      code: string;
      date: string;
      total: string;
      sisa: string;
      statusLabel: string;
      ppnFmt: string;
      badgeStyle: string;
      rowStyle: string;
      expanded: boolean;
      caretStyle: string;
      onToggle: () => void;
      items: { name: string; code: string; uom: string; qty: string; price: string; sub: string }[];
    }[];
    hasInv: boolean;
  } | null;
  gotoCustList: () => void;
  canEditMaster: boolean;
}

export function CustomerDetail({ v }: { v: CustomerDetailVals }) {
  const { custD } = v;
  if (!custD) return null;
  return (
    <div>
      <button
        onClick={v.gotoCustList}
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 13,
            flexShrink: 0,
            background: '#3B5BF6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 700,
            fontSize: 18,
            fontFamily: "'JetBrains Mono',monospace",
          }}
        >
          {custD.avatar}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>{custD.name}</h1>
            <span style={css(custD.typeStyle)}>{custD.type}</span>
          </div>
          <p
            style={{
              margin: '4px 0 0',
              fontSize: 13,
              color: '#94A3B8',
              fontFamily: "'JetBrains Mono',monospace",
            }}
          >
            {custD.code} · {custD.statusLabel}
          </p>
        </div>
        {v.canEditMaster && (
          <button onClick={custD.onToggleStatus} style={css(custD.toggleStyle)}>
            {custD.toggleLabel}
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Informasi Customer</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {custD.fields.map((f, i) => (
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
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div>
              <div
                style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                Limit Kredit
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 16,
                  fontWeight: 600,
                  marginTop: 4,
                }}
              >
                {custD.limitFmt}
              </div>
            </div>
            <div>
              <div
                style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                Piutang Berjalan
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 16,
                  fontWeight: 600,
                  marginTop: 4,
                  color: '#D97706',
                }}
              >
                {custD.arFmt}
              </div>
            </div>
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{
              padding: '14px 20px',
              borderBottom: '1px solid #EEF2F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 600 }}>Riwayat Invoice</span>
            <span style={{ fontSize: 12, color: '#94A3B8' }}>
              {custD.invCountFmt} invoice · klik no invoice untuk detail item
            </span>
          </div>
          {custD.hasInv && (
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
                    No Invoice
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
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
                      textAlign: 'right',
                      padding: '10px 12px',
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.4,
                      color: '#64748B',
                    }}
                  >
                    Total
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
                    Sisa
                  </th>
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
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {custD.invRows.map((row, i) => (
                  <Fragment key={i}>
                    <tr style={css(row.rowStyle)}>
                      <td style={{ padding: '11px 20px' }}>
                        <button
                          onClick={row.onToggle}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 7,
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12.5,
                            color: '#3B5BF6',
                            fontWeight: 500,
                          }}
                        >
                          <span style={css(row.caretStyle)}>▸</span>
                          {row.code}
                        </button>
                      </td>
                      <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B' }}>{row.date}</td>
                      <td
                        style={{
                          padding: '11px 12px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12.5,
                        }}
                      >
                        {row.total}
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
                        {row.sisa}
                      </td>
                      <td style={{ padding: '11px 20px' }}>
                        <span style={css(row.badgeStyle)}>{row.statusLabel}</span>
                      </td>
                    </tr>
                    {row.expanded && (
                      <tr style={{ background: '#F8FAFC', borderTop: '1px solid #F1F5F9' }}>
                        <td colSpan={5} style={{ padding: 0 }}>
                          <div style={{ padding: '6px 20px 16px' }}>
                            <div
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: 0.4,
                                color: '#94A3B8',
                                margin: '10px 0 8px',
                              }}
                            >
                              Detail Item
                            </div>
                            <table
                              style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                background: '#fff',
                                border: '1px solid #EEF2F6',
                                borderRadius: 8,
                                overflow: 'hidden',
                              }}
                            >
                              <thead>
                                <tr style={{ background: '#F1F5F9' }}>
                                  <th
                                    style={{
                                      textAlign: 'left',
                                      padding: '8px 14px',
                                      fontSize: 10.5,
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
                                      padding: '8px 12px',
                                      fontSize: 10.5,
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
                                      padding: '8px 12px',
                                      fontSize: 10.5,
                                      fontWeight: 600,
                                      textTransform: 'uppercase',
                                      letterSpacing: 0.4,
                                      color: '#64748B',
                                    }}
                                  >
                                    Harga Satuan
                                  </th>
                                  <th
                                    style={{
                                      textAlign: 'right',
                                      padding: '8px 14px',
                                      fontSize: 10.5,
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
                                {row.items.map((li, j) => (
                                  <tr key={j} style={{ borderTop: '1px solid #F1F5F9' }}>
                                    <td style={{ padding: '8px 14px' }}>
                                      <div style={{ fontSize: 12.5, fontWeight: 500 }}>{li.name}</div>
                                      <div
                                        style={{
                                          fontSize: 11,
                                          color: '#94A3B8',
                                          fontFamily: "'JetBrains Mono',monospace",
                                        }}
                                      >
                                        {li.code} · {li.uom}
                                      </div>
                                    </td>
                                    <td
                                      style={{
                                        padding: '8px 12px',
                                        textAlign: 'right',
                                        fontFamily: "'JetBrains Mono',monospace",
                                        fontSize: 12,
                                        color: '#64748B',
                                        whiteSpace: 'nowrap',
                                      }}
                                    >
                                      {li.qty}
                                    </td>
                                    <td
                                      style={{
                                        padding: '8px 12px',
                                        textAlign: 'right',
                                        fontFamily: "'JetBrains Mono',monospace",
                                        fontSize: 12,
                                        color: '#64748B',
                                      }}
                                    >
                                      {li.price}
                                    </td>
                                    <td
                                      style={{
                                        padding: '8px 14px',
                                        textAlign: 'right',
                                        fontFamily: "'JetBrains Mono',monospace",
                                        fontSize: 12,
                                        fontWeight: 500,
                                      }}
                                    >
                                      {li.sub}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot>
                                <tr style={{ borderTop: '1px solid #E2E8F0', background: '#FCFDFE' }}>
                                  <td
                                    colSpan={3}
                                    style={{
                                      padding: '8px 14px',
                                      textAlign: 'right',
                                      fontSize: 11.5,
                                      fontWeight: 600,
                                      color: '#64748B',
                                    }}
                                  >
                                    Subtotal · PPN {row.ppnFmt} · Total
                                  </td>
                                  <td
                                    style={{
                                      padding: '8px 14px',
                                      textAlign: 'right',
                                      fontFamily: "'JetBrains Mono',monospace",
                                      fontSize: 12,
                                      fontWeight: 700,
                                      color: '#1E293B',
                                    }}
                                  >
                                    {row.total}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
