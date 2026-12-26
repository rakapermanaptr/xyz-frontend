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
  /** No accounts at all, as on a new installation. */
  coaNone: boolean;
}

export function CoaList({ v }: { v: CoaListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Chart of Account</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Struktur akun buku besar · COA
          </p>
        </div>
        {v.canEditMaster && (
          <button
            onClick={v.onAddCoa}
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
            Tambah Akun
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.coaStats.map((s, i) => (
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
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 160,
                  }}
                >
                  Kode Akun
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
                  Nama Akun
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
                  Tipe Akun
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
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
                  <td data-label="Kode Akun"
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
                  <td data-label="Nama Akun" style={{ padding: '12px 12px', fontSize: 13, fontWeight: 500 }}>{r.name}</td>
                  <td data-label="Tipe Akun" style={{ padding: '12px 12px' }}>
                    <span style={css(r.typeStyle)}>
                      <span style={css(r.dotStyle)} />
                      {r.type}
                    </span>
                  </td>
                  <td data-label="Saldo Normal" style={{ padding: '12px 20px' }}>
                    <span style={css(r.normalStyle)}>{r.normal}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.coaListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>{v.coaNone ? 'Belum ada akun' : 'Tidak ada akun yang cocok'}</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>{v.coaNone ? 'Tambah akun satu per satu, atau unggah sekaligus lewat Import Data.' : 'Coba ubah filter tipe atau kata kunci.'}</div>
          </div>
        )}
      </div>
    </div>
  );
}
