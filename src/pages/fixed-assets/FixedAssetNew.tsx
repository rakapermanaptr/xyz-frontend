import type { FieldEvent } from '../../logic/types';

export interface FixedAssetNewVals {
  gotoAsetList: () => void;
  asetFormTitle: string;
  asetFormSubtitle: string;
  asetNewCode: string;
  saveAset: () => void;
  asetForm: {
    name: string;
    cat: string;
    acqDate: string;
    cost: number | string;
    residu: number | string;
    life: number | string;
    branch: string;
  };
  asetH: Record<string, (e: FieldEvent) => void>;
  asetCatOptions: { value: string; label: string }[];
  asetPreview: { label: string; value: string; color: string }[];
}

export function FixedAssetNew({ v }: { v: FixedAssetNewVals }) {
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
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>{v.asetFormTitle}</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {v.asetFormSubtitle} · kode{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>
              {v.asetNewCode}
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoAsetList}
            style={{
              background: '#fff',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 7,
              padding: '10px 15px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Batal
          </button>
          <button
            onClick={v.saveAset}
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
            Simpan Aset
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '14px 20px',
                borderBottom: '1px solid #EEF2F6',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Informasi Aset
            </div>
            <div
              style={{
                padding: '20px 22px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px 20px',
              }}
            >
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Kode Aset
                </label>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #EEF2F6',
                    borderRadius: 7,
                    background: '#F8FAFC',
                    color: '#64748B',
                  }}
                >
                  {v.asetNewCode}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Kategori
                </label>
                <select
                  value={v.asetForm.cat}
                  onChange={v.asetH.cat}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  {v.asetCatOptions.map((o, i) => (
                    <option key={i} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Nama Aset <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  value={v.asetForm.name}
                  onChange={v.asetH.name}
                  placeholder="cth: Toyota Avanza 1.5 G — Operasional"
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Tanggal Perolehan
                </label>
                <input
                  type="date"
                  value={v.asetForm.acqDate}
                  onChange={v.asetH.acqDate}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Cabang
                </label>
                <select
                  value={v.asetForm.branch}
                  onChange={v.asetH.branch}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  <option value="JKT">Jakarta</option>
                  <option value="SBY">Surabaya</option>
                  <option value="BOD">Head Office (BOD)</option>
                </select>
              </div>
            </div>
          </div>
          <div
            style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '14px 20px',
                borderBottom: '1px solid #EEF2F6',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Nilai &amp; Umur Ekonomis
            </div>
            <div
              style={{
                padding: '20px 22px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '16px 20px',
              }}
            >
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Harga Perolehan (IDR) <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="number"
                  value={v.asetForm.cost}
                  onChange={v.asetH.cost}
                  placeholder="0"
                  style={{
                    width: '100%',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Nilai Residu (IDR)
                </label>
                <input
                  type="number"
                  value={v.asetForm.residu}
                  onChange={v.asetH.residu}
                  placeholder="0"
                  style={{
                    width: '100%',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: 6,
                  }}
                >
                  Umur Ekonomis (tahun) <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="number"
                  value={v.asetForm.life}
                  onChange={v.asetH.life}
                  placeholder="5"
                  style={{
                    width: '100%',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Perhitungan Penyusutan</div>
          <div style={{ fontSize: 11.5, color: '#94A3B8', marginBottom: 14 }}>
            Metode Garis Lurus (Straight Line)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 12.5 }}>
            {v.asetPreview.map((f, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: '#94A3B8' }}>{f.label}</span>
                <span
                  style={{
                    fontWeight: 600,
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: f.color,
                  }}
                >
                  {f.value}
                </span>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />
          <div style={{ fontSize: 12, lineHeight: '1.65', color: '#64748B' }}>
            <strong style={{ color: '#475569' }}>Rumus:</strong> Penyusutan / tahun = (Harga Perolehan − Nilai
            Residu) ÷ Umur Ekonomis. Beban penyusutan dicatat sama besar setiap tahun selama masa manfaat
            aset.
          </div>
        </div>
      </div>
    </div>
  );
}
