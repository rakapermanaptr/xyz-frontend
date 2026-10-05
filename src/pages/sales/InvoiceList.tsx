import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface InvoiceListVals {
  branchLabel: string;
  arCanCreate: boolean;
  gotoArNew: () => void;
  arStats: { label: string; value: string; note: string }[];
  arStatusPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  arQuery: string;
  onArQuery: (e: FieldEvent) => void;
  arListRows: {
    code: string;
    date: string;
    due: string;
    cust: string;
    total: string;
    paidFmt: string;
    sisa: string;
    statusLabel: string;
    canSettle: boolean;
    rowStyle: string;
    badgeStyle: string;
    dueStyle: string;
    onDetail: () => void;
    onSettle: () => void;
    onPrint: () => void;
  }[];
  arListEmpty: boolean;
}

export function InvoiceList({ v }: { v: InvoiceListVals }) {
  return (
    <div>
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
            Invoice / Account Receivable
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Penagihan &amp; piutang customer · {v.branchLabel}
          </p>
        </div>
        {v.arCanCreate && (
          <button
            onClick={v.gotoArNew}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '10px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 16, lineHeight: '1' }}>+</span>
            Buat Invoice
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.arStats.map((s, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: -0.5,
                marginTop: 9,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 6 }}>{s.note}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'flex',
            gap: 5,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 9,
            padding: 4,
          }}
        >
          {v.arStatusPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.arQuery}
          onChange={v.onArQuery}
          placeholder="Cari no invoice, no DO, atau customer..."
          style={{
            marginLeft: 'auto',
            minWidth: 260,
            fontFamily: 'inherit',
            fontSize: 13,
            padding: '9px 13px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
          }}
        />
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 20px',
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
                    padding: '11px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Terbit
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Jatuh Tempo
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Customer
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '11px 12px',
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
                    padding: '11px 12px',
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
                    padding: '11px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '11px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {v.arListRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td
                    style={{
                      padding: '11px 20px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#3B5BF6',
                      fontWeight: 500,
                    }}
                  >
                    {r.code}
                  </td>
                  <td
                    style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B', whiteSpace: 'nowrap' }}
                  >
                    {r.date}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <span style={css(r.dueStyle)}>{r.due}</span>
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{r.cust}</td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 500,
                    }}
                  >
                    {r.total}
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
                    {r.sisa}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <span style={css(r.badgeStyle)}>{r.statusLabel}</span>
                  </td>
                  <td style={{ padding: '9px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={r.onDetail}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#64748B',
                        fontFamily: 'inherit',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 6px',
                      }}
                    >
                      Detail
                    </button>{' '}
                    {r.canSettle && (
                      <button
                        onClick={r.onSettle}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#16A34A',
                          fontFamily: 'inherit',
                          fontSize: 12.5,
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '4px 6px',
                        }}
                      >
                        Bayar
                      </button>
                    )}{' '}
                    <button
                      onClick={r.onPrint}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#3B5BF6',
                        fontFamily: 'inherit',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 6px',
                      }}
                    >
                      Cetak
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.arListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>
              Tidak ada invoice yang cocok
            </div>
            <div style={{ fontSize: 13, marginTop: 5 }}>
              Coba ubah filter status, kata kunci, atau branch.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
