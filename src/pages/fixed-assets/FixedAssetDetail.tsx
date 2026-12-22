import { css } from '../../lib/css';

export interface FixedAssetDetailVals {
  gotoAsetList: () => void;
  adHeader: {
    name: string;
    code: string;
    cat: string;
    life: number;
    abbr: string;
    avatarStyle: string;
    catStyle: string;
    statusStyle: string;
    statusLabel: string;
  };
  asetCanCreate: boolean;
  onEditAset: () => void;
  adEditLabel: string;
  adInfo: { label: string; value: string }[];
  adBasis: { label: string; value: string }[];
  adStats: { label: string; value: string; note: string }[];
  adProgress: { pct: string; book: string; label: string; barStyle: string };
  setSchedTahun: () => void;
  schedTahunStyle: string;
  setSchedBulan: () => void;
  schedBulanStyle: string;
  isSchedTahun: boolean;
  adSchedule: {
    year: number;
    tag: string;
    open: string;
    dep: string;
    accum: string;
    close: string;
    rowStyle: string;
  }[];
  isSchedBulan: boolean;
  adScheduleMonthly: {
    label: string;
    isCurrent: boolean;
    open: string;
    dep: string;
    accum: string;
    close: string;
    rowStyle: string;
  }[];
}

export function FixedAssetDetail({ v }: { v: FixedAssetDetailVals }) {
  return (
    <div>
      <button
        onClick={v.gotoAsetList}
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
        ← Kembali ke daftar aset
      </button>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={css(v.adHeader.avatarStyle)}>{v.adHeader.abbr}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
                {v.adHeader.name}
              </h1>
              <span style={css(v.adHeader.catStyle)}>{v.adHeader.cat}</span>
              <span style={css(v.adHeader.statusStyle)}>{v.adHeader.statusLabel}</span>
            </div>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 13,
                color: '#94A3B8',
                fontFamily: "'JetBrains Mono',monospace",
              }}
            >
              {v.adHeader.code} · metode garis lurus
            </p>
          </div>
        </div>
        {v.asetCanCreate && (
          <button
            onClick={v.onEditAset}
            style={{
              background: '#3B5BF6',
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
            {v.adEditLabel}
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 1fr 2fr)', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '20px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Informasi Aset</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {v.adInfo.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}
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
              padding: '20px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Dasar Penyusutan</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {v.adBasis.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}
                >
                  <span style={{ color: '#94A3B8' }}>{f.label}</span>
                  <span
                    style={{ fontWeight: 500, textAlign: 'right', fontFamily: "'JetBrains Mono',monospace" }}
                  >
                    {f.value}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: '#EEF2F6', margin: '16px 0' }} />
            <div style={{ fontSize: 12, lineHeight: '1.6', color: '#94A3B8' }}>
              Penyusutan / tahun = (Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, repeat(2,1fr))', gap: 16 }}>
            {v.adStats.map((s, i) => (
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
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '20px 20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>Penyusutan Berjalan</span>
              <span style={{ fontSize: 12, color: '#64748B', fontFamily: "'JetBrains Mono',monospace" }}>
                {v.adProgress.label}
              </span>
            </div>
            <div style={{ height: 9, borderRadius: 6, background: '#F1F5F9', overflow: 'hidden' }}>
              <div style={css(v.adProgress.barStyle)} />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 8,
                fontSize: 12,
                color: '#94A3B8',
              }}
            >
              <span>Sudah disusutkan {v.adProgress.pct}</span>
              <span>Nilai buku saat ini {v.adProgress.book}</span>
            </div>
          </div>
          <div
            style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #EEF2F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600 }}>Jadwal Penyusutan — Garis Lurus</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', gap: 4, background: '#F1F5F9', borderRadius: 8, padding: 4 }}>
                  <button onClick={v.setSchedTahun} style={css(v.schedTahunStyle)}>
                    Tahunan
                  </button>
                  <button onClick={v.setSchedBulan} style={css(v.schedBulanStyle)}>
                    Bulanan
                  </button>
                </div>
                <span style={{ fontSize: 12, color: '#94A3B8' }}>{v.adHeader.life} tahun</span>
              </div>
            </div>
            <div style={{ overflowX: 'auto', maxHeight: 420, overflowY: 'auto' }}>
              {v.isSchedTahun && (
                <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', position: 'sticky', top: 0 }}>
                      <th
                        style={{
                          textAlign: 'left',
                          padding: '10px 20px',
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#64748B',
                        }}
                      >
                        Tahun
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
                        Nilai Buku Awal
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
                        Beban Penyusutan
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
                        Akm. Penyusutan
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
                        Nilai Buku Akhir
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.adSchedule.map((r, i) => (
                      <tr key={i} style={css(r.rowStyle)}>
                        <td data-label="Tahun" style={{ padding: '10px 20px', fontSize: 13 }}>
                          <span style={{ fontWeight: 600 }}>{r.year}</span>{' '}
                          <span
                            style={{
                              color: '#94A3B8',
                              fontFamily: "'JetBrains Mono',monospace",
                              fontSize: 11,
                            }}
                          >
                            {r.tag}
                          </span>
                        </td>
                        <td data-label="Nilai Buku Awal"
                          style={{
                            padding: '10px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 13,
                            color: '#64748B',
                          }}
                        >
                          {r.open}
                        </td>
                        <td data-label="Beban Penyusutan"
                          style={{
                            padding: '10px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 13,
                            color: '#B45309',
                          }}
                        >
                          {r.dep}
                        </td>
                        <td data-label="Akm. Penyusutan"
                          style={{
                            padding: '10px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 13,
                            color: '#64748B',
                          }}
                        >
                          {r.accum}
                        </td>
                        <td data-label="Nilai Buku Akhir"
                          style={{
                            padding: '10px 20px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          {r.close}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {v.isSchedBulan && (
                <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', position: 'sticky', top: 0 }}>
                      <th
                        style={{
                          textAlign: 'left',
                          padding: '10px 20px',
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#64748B',
                        }}
                      >
                        Bulan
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
                        Nilai Buku Awal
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
                        Beban Penyusutan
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
                        Akm. Penyusutan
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
                        Nilai Buku Akhir
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.adScheduleMonthly.map((r, i) => (
                      <tr key={i} style={css(r.rowStyle)}>
                        <td data-label="Bulan" style={{ padding: '8px 20px', fontSize: 12 }}>
                          <span style={{ fontWeight: 600 }}>{r.label}</span>{' '}
                          {r.isCurrent && (
                            <span
                              style={{
                                color: '#3B5BF6',
                                fontFamily: "'JetBrains Mono',monospace",
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              · berjalan
                            </span>
                          )}
                        </td>
                        <td data-label="Nilai Buku Awal"
                          style={{
                            padding: '8px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            color: '#64748B',
                          }}
                        >
                          {r.open}
                        </td>
                        <td data-label="Beban Penyusutan"
                          style={{
                            padding: '8px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            color: '#B45309',
                          }}
                        >
                          {r.dep}
                        </td>
                        <td data-label="Akm. Penyusutan"
                          style={{
                            padding: '8px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            color: '#64748B',
                          }}
                        >
                          {r.accum}
                        </td>
                        <td data-label="Nilai Buku Akhir"
                          style={{
                            padding: '8px 20px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {r.close}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
