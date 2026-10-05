import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface SalesOrderListVals {
  branchLabel: string;
  soCanCreate: boolean;
  gotoSoNew: () => void;
  soStats: { label: string; value: string; note: string }[];
  soStatusPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  soQuery: string;
  onSoQuery: (e: FieldEvent) => void;
  soListRows: {
    code: string;
    date: string;
    cust: string;
    branch: string;
    items: string;
    total: string;
    statusLabel: string;
    canDo: boolean;
    rowStyle: string;
    badgeStyle: string;
    onDetail: () => void;
    onDo: () => void;
  }[];
  soListEmpty: boolean;
}

export function SalesOrderList({ v }: { v: SalesOrderListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Sales Order</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Kelola seluruh pesanan penjualan · {v.branchLabel}
          </p>
        </div>
        {v.soCanCreate && (
          <button
            onClick={v.gotoSoNew}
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
            Buat Sales Order
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.soStats.map((s, i) => (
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
          {v.soStatusPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.soQuery}
          onChange={v.onSoQuery}
          placeholder="Cari no SO atau customer..."
          style={{
            marginLeft: 'auto',
            minWidth: 250,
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
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 920 }}>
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
                  No SO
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
                  Tanggal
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
                    textAlign: 'left',
                    padding: '11px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Branch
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
                  Items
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
              {v.soListRows.map((r, i) => (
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
                  <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{r.cust}</td>
                  <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B' }}>{r.branch}</td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#64748B',
                    }}
                  >
                    {r.items}
                  </td>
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
                    {r.canDo && (
                      <button
                        onClick={r.onDo}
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
                        + DO
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.soListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>
              Tidak ada Sales Order yang cocok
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
