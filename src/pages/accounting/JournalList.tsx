import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface JournalListVals {
  branchLabel: string;
  jeCanCreate: boolean;
  gotoJeNew: () => void;
  jeStats: { label: string; value: string; note: string }[];
  jeStatusPills: { label: string; count: number; onClick: () => void; style: string; countStyle: string }[];
  jeQuery: string;
  onJeQuery: (e: FieldEvent) => void;
  jeListRows: {
    code: string;
    date: string;
    desc: string;
    src: string;
    type: string;
    drFmt: string;
    crFmt: string;
    statusLabel: string;
    isDraft: boolean;
    rowStyle: string;
    badgeStyle: string;
    typeStyle: string;
    onDetail: () => void;
    onPost: () => void;
  }[];
  jeListEmpty: boolean;
}

export function JournalList({ v }: { v: JournalListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Jurnal Entry</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Jurnal umum &amp; penyesuaian · {v.branchLabel}
          </p>
        </div>
        {v.jeCanCreate && (
          <button
            onClick={v.gotoJeNew}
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
            Buat Jurnal
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.jeStats.map((s, i) => (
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
          {v.jeStatusPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.jeQuery}
          onChange={v.onJeQuery}
          placeholder="Cari no jurnal, deskripsi, atau sumber..."
          style={{
            marginLeft: 'auto',
            minWidth: 280,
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
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1040 }}>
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
                  No Jurnal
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
                  Tanggal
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
                  Deskripsi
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
                  Tipe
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
                  Debit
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
                  Kredit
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
              {v.jeListRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td data-label="No Jurnal"
                    style={{
                      padding: '12px 20px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#3B5BF6',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.code}
                  </td>
                  <td data-label="Tanggal"
                    style={{ padding: '12px 12px', fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}
                  >
                    {r.date}
                  </td>
                  <td data-label="Deskripsi" style={{ padding: '12px 12px', fontSize: 13, fontWeight: 500, maxWidth: 280 }}>
                    {r.desc}
                  </td>
                  <td data-label="Tipe" style={{ padding: '12px 12px' }}>
                    <span style={css(r.typeStyle)}>{r.type}</span>
                  </td>
                  <td data-label="Debit"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    {r.drFmt}
                  </td>
                  <td data-label="Kredit"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {r.crFmt}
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
                    {r.isDraft && (
                      <button
                        onClick={r.onPost}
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
                        Post
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.jeListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada jurnal yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>
              Coba ubah filter status, kata kunci, atau branch.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
