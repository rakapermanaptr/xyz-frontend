import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface FixedAssetListVals {
  branchLabel: string;
  asetCanCreate: boolean;
  onAddAset: () => void;
  asetStats: { label: string; value: string; note: string }[];
  asetPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  asetQuery: string;
  onAsetQuery: (e: FieldEvent) => void;
  asetRows: {
    code: string;
    name: string;
    cat: string;
    acq: string;
    life: string;
    cost: string;
    annual: string;
    accum: string;
    book: string;
    status: string;
    rowStyle: string;
    catStyle: string;
    dotStyle: string;
    statusStyle: string;
    onDetail: () => void;
  }[];
  asetListEmpty: boolean;
}

export function FixedAssetList({ v }: { v: FixedAssetListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Aset Tetap</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Daftar aset &amp; penyusutan metode garis lurus · {v.branchLabel}
          </p>
        </div>
        {v.asetCanCreate && (
          <button
            onClick={v.onAddAset}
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
            Tambah Aset
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.asetStats.map((s, i) => (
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
          {v.asetPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.asetQuery}
          onChange={v.onAsetQuery}
          placeholder="Cari kode atau nama aset..."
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
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1080 }}>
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
                  Kode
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
                  Nama Aset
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
                  Kategori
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
                  Perolehan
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
                  Harga Perolehan
                </th>
                <th
                  style={{
                    textAlign: 'center',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Umur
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
                  Penyusutan / Th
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
                  Akm. Penyusutan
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
                  Nilai Buku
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
              {v.asetRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td data-label="Kode"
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
                  <td data-label="Nama Aset" style={{ padding: '12px 12px', fontSize: 13, fontWeight: 500 }}>{r.name}</td>
                  <td data-label="Kategori" style={{ padding: '12px 12px' }}>
                    <span style={css(r.catStyle)}>
                      <span style={css(r.dotStyle)} />
                      {r.cat}
                    </span>
                  </td>
                  <td data-label="Perolehan"
                    style={{ padding: '12px 12px', fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}
                  >
                    {r.acq}
                  </td>
                  <td data-label="Harga Perolehan"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                    }}
                  >
                    {r.cost}
                  </td>
                  <td data-label="Umur"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'center',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {r.life}
                  </td>
                  <td data-label="Penyusutan / Th"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#64748B',
                    }}
                  >
                    {r.annual}
                  </td>
                  <td data-label="Akm. Penyusutan"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#B45309',
                    }}
                  >
                    {r.accum}
                  </td>
                  <td data-label="Nilai Buku"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {r.book}
                  </td>
                  <td data-label="Status" style={{ padding: '12px 12px' }}>
                    <span style={css(r.statusStyle)}>{r.status}</span>
                  </td>
                  <td data-label="Aksi" style={{ padding: '12px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={r.onDetail}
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
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.asetListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada aset yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Coba ubah filter kategori atau kata kunci.</div>
          </div>
        )}
      </div>
    </div>
  );
}
