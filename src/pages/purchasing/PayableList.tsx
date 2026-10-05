import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface PayableListVals {
  branchLabel: string;
  apCanCreate: boolean;
  gotoApNew: () => void;
  apStats: { label: string; value: string; note: string }[];
  apStatusPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  apQuery: string;
  onApQuery: (e: FieldEvent) => void;
  apListRows: {
    code: string;
    date: string;
    due: string;
    sup: string;
    grn: string;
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
  }[];
  apListEmpty: boolean;
}

export function PayableList({ v }: { v: PayableListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Account Payable</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Hutang &amp; pembayaran supplier · {v.branchLabel}
          </p>
        </div>
        {v.apCanCreate && (
          <button
            onClick={v.gotoApNew}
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
            Buat AP
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.apStats.map((s, i) => (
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
            flexWrap: 'wrap',
          }}
        >
          {v.apStatusPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.apQuery}
          onChange={v.onApQuery}
          placeholder="Cari no AP, supplier, atau GRN..."
          style={{
            marginLeft: 'auto',
            minWidth: 280,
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
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1060 }}>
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
                  No AP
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
                  Supplier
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
                  Ref. GRN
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
              {v.apListRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td
                    style={{
                      padding: '11px 20px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#3B5BF6',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.code}
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{r.sup}</td>
                  <td
                    style={{
                      padding: '11px 12px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12,
                      color: '#64748B',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.grn}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <span style={css(r.dueStyle)}>{r.due}</span>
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
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 600,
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
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.apListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>
              Tidak ada tagihan yang cocok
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
