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
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            Invoice / Account Receivable
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Penagihan &amp; piutang customer · {v.branchLabel}
          </p>
        </div>
        {v.arCanCreate && (
          <button
            onClick={v.gotoArNew}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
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
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.arStats.map((s, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 20px',
            }}
          >
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                marginTop: 8,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>{s.note}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'flex',
            gap: 4,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            padding: 4,
            maxWidth: '100%',
            overflowX: 'auto',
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
            padding: '8px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
          }}
        />
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  No Invoice
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Terbit
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Jatuh Tempo
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Customer
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Total
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Sisa
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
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
                  <td data-label="No Invoice"
                    style={{
                      padding: '12px 20px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#3B5BF6',
                      fontWeight: 500,
                    }}
                  >
                    {r.code}
                  </td>
                  <td data-label="Terbit"
                    style={{ padding: '12px 12px', fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}
                  >
                    {r.date}
                  </td>
                  <td data-label="Jatuh Tempo" style={{ padding: '12px 12px' }}>
                    <span style={css(r.dueStyle)}>{r.due}</span>
                  </td>
                  <td data-label="Customer" style={{ padding: '12px 12px', fontSize: 13, fontWeight: 500 }}>{r.cust}</td>
                  <td data-label="Total"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    {r.total}
                  </td>
                  <td data-label="Sisa"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {r.sisa}
                  </td>
                  <td data-label="Status" style={{ padding: '12px 12px' }}>
                    <span style={css(r.badgeStyle)}>{r.statusLabel}</span>
                  </td>
                  <td data-label="Aksi" style={{ padding: '8px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={r.onDetail}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#64748B',
                        fontFamily: 'inherit',
                        fontSize: 13,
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
                          fontSize: 13,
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
                        fontSize: 13,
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
            <div style={{ fontSize: 13, marginTop: 4 }}>
              Coba ubah filter status, kata kunci, atau branch.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
