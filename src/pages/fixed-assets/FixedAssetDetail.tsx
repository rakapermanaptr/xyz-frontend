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
          marginBottom: 14,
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
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>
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
              borderRadius: 7,
              padding: '10px 18px',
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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Informasi Aset</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {v.adInfo.map((f, i) => (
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
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Dasar Penyusutan</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {v.adBasis.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}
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
            <div style={{ height: 1, background: '#EEF2F6', margin: '14px 0' }} />
            <div style={{ fontSize: 11.5, lineHeight: '1.6', color: '#94A3B8' }}>
              Penyusutan / tahun = (Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
            {v.adStats.map((s, i) => (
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
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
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
                marginTop: 9,
                fontSize: 11.5,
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
                padding: '14px 20px',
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
                <div style={{ display: 'flex', gap: 4, background: '#F1F5F9', borderRadius: 8, padding: 3 }}>
                  <button onClick={v.setSchedTahun} style={css(v.schedTahunStyle)}>
                    Tahunan
                  </button>
                  <button onClick={v.setSchedBulan} style={css(v.schedBulanStyle)}>
                    Bulanan
                  </button>
                </div>
                <span style={{ fontSize: 11.5, color: '#94A3B8' }}>{v.adHeader.life} tahun</span>
              </div>
            </div>
            <div style={{ overflowX: 'auto', maxHeight: 420, overflowY: 'auto' }}>
              {v.isSchedTahun && (
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', position: 'sticky', top: 0 }}>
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
                        Tahun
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
                        Nilai Buku Awal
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
                        Beban Penyusutan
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
                        Akm. Penyusutan
                      </th>
                      <th
                        style={{
                          textAlign: 'right',
                          padding: '10px 20px',
                          fontSize: 11,
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: 0.4,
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
                        <td style={{ padding: '10px 20px', fontSize: 12.5 }}>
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
                        <td
                          style={{
                            padding: '10px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12.5,
                            color: '#64748B',
                          }}
                        >
                          {r.open}
                        </td>
                        <td
                          style={{
                            padding: '10px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12.5,
                            color: '#B45309',
                          }}
                        >
                          {r.dep}
                        </td>
                        <td
                          style={{
                            padding: '10px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12.5,
                            color: '#64748B',
                          }}
                        >
                          {r.accum}
                        </td>
                        <td
                          style={{
                            padding: '10px 20px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12.5,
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
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', position: 'sticky', top: 0 }}>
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
                        Bulan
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
                        Nilai Buku Awal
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
                        Beban Penyusutan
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
                        Akm. Penyusutan
                      </th>
                      <th
                        style={{
                          textAlign: 'right',
                          padding: '10px 20px',
                          fontSize: 11,
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: 0.4,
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
                        <td style={{ padding: '9px 20px', fontSize: 12 }}>
                          <span style={{ fontWeight: 600 }}>{r.label}</span>{' '}
                          {r.isCurrent && (
                            <span
                              style={{
                                color: '#3B5BF6',
                                fontFamily: "'JetBrains Mono',monospace",
                                fontSize: 10.5,
                                fontWeight: 600,
                              }}
                            >
                              · berjalan
                            </span>
                          )}
                        </td>
                        <td
                          style={{
                            padding: '9px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            color: '#64748B',
                          }}
                        >
                          {r.open}
                        </td>
                        <td
                          style={{
                            padding: '9px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            color: '#B45309',
                          }}
                        >
                          {r.dep}
                        </td>
                        <td
                          style={{
                            padding: '9px 12px',
                            textAlign: 'right',
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: 12,
                            color: '#64748B',
                          }}
                        >
                          {r.accum}
                        </td>
                        <td
                          style={{
                            padding: '9px 20px',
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
