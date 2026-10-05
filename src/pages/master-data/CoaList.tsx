import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface CoaListVals {
  canEditMaster: boolean;
  onAddCoa: () => void;
  coaStats: { label: string; value: string; note: string }[];
  coaPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  coaQuery: string;
  onCoaQuery: (e: FieldEvent) => void;
  coaRows: {
    code: string;
    name: string;
    type: string;
    normal: string;
    rowStyle: string;
    typeStyle: string;
    dotStyle: string;
    normalStyle: string;
  }[];
  coaListEmpty: boolean;
}

export function CoaList({ v }: { v: CoaListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Chart of Account</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Struktur akun buku besar · COA
          </p>
        </div>
        {v.canEditMaster && (
          <button
            onClick={v.onAddCoa}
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
            Tambah Akun
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.coaStats.map((s, i) => (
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
            gap: 4,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 9,
            padding: 4,
            flexWrap: 'wrap',
          }}
        >
          {v.coaPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.coaQuery}
          onChange={v.onCoaQuery}
          placeholder="Cari kode atau nama akun..."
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
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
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
                    width: 160,
                  }}
                >
                  Kode Akun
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
                  Nama Akun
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
                  Tipe Akun
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                    width: 120,
                  }}
                >
                  Saldo Normal
                </th>
              </tr>
            </thead>
            <tbody>
              {v.coaRows.map((r, i) => (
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
                  <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{r.name}</td>
                  <td style={{ padding: '11px 12px' }}>
                    <span style={css(r.typeStyle)}>
                      <span style={css(r.dotStyle)} />
                      {r.type}
                    </span>
                  </td>
                  <td style={{ padding: '11px 20px' }}>
                    <span style={css(r.normalStyle)}>{r.normal}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.coaListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada akun yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 5 }}>Coba ubah filter tipe atau kata kunci.</div>
          </div>
        )}
      </div>
    </div>
  );
}
