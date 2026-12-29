import { FieldError } from '../../shared/ui/FieldError';
import type { FieldEvent } from '../../logic/types';

export interface SupplierNewVals {
  gotoSupList: () => void;
  supNewCode: string;
  /** Edit an existing supplier instead of adding one. */
  supEditing?: boolean;
  supCountries: { code: string; name: string }[];
  /** null = free text (supplier abroad). */
  supCities: string[] | null;
  supTerms: string[];
  saveSup: () => void;
  supForm: {
    name: string;
    cat: string;
    pic: string;
    phone: string;
    email: string;
    country: string;
    city: string;
    address: string;
    npwp: string;
    term: string;
    active: boolean;
  };
  supH: Record<string, (e: FieldEvent) => void>;
  supErr: Record<string, string> | undefined;
  branchLabel: string;
}

/** Supplier form, for adding (default) and editing (`supEditing`). */
export function SupplierNew({ v }: { v: SupplierNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoSupList}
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
        {v.supEditing ? '← Kembali ke detail supplier' : '← Kembali ke daftar'}
      </button>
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{v.supEditing ? 'Edit Supplier' : 'Tambah Supplier'}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            {v.supEditing ? 'Ubah data pemasok' : 'Daftarkan pemasok baru'} · kode{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>{v.supNewCode}</span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoSupList}
            style={{
              background: '#fff',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '10px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Batal
          </button>
          <button
            onClick={v.saveSup}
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
            {v.supEditing ? 'Simpan Perubahan' : 'Simpan Supplier'}
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 2fr 1fr)', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #EEF2F6',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Identitas Supplier
            </div>
            <div
              style={{
                padding: '20px 24px',
                display: 'grid',
                gridTemplateColumns: 'var(--stack-sm, 1fr 1fr)',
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
                  Kode Supplier
                </label>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #EEF2F6',
                    borderRadius: 8,
                    background: '#F8FAFC',
                    color: '#64748B',
                  }}
                >
                  {v.supNewCode}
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
                  value={v.supForm.cat}
                  onChange={v.supH.cat}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  <option value="Principal">Principal</option>
                  <option value="Distributor">Distributor</option>
                  <option value="Sub-dealer">Sub-dealer</option>
                </select>
                <FieldError msg={v.supErr?.cat} />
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
                  Nama Supplier <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  value={v.supForm.name}
                  onChange={v.supH.name}
                  placeholder="cth: PT Sumber Film Nusantara"
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
                <FieldError msg={v.supErr?.name} />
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
                  Status
                </label>
                <select
                  value={String(v.supForm.active)}
                  onChange={v.supH.active}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  <option value="true">Aktif</option>
                  <option value="false">Nonaktif</option>
                </select>
                <FieldError msg={v.supErr?.active} />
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
                  Negara
                </label>
                <select
                  value={v.supForm.country}
                  onChange={v.supH.country}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  {v.supCountries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <FieldError msg={v.supErr?.country} />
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
                  Kota
                </label>
                {v.supCities ? (
                  <select
                    value={v.supForm.city}
                    onChange={v.supH.city}
                    style={{
                      width: '100%',
                      fontFamily: 'inherit',
                      fontSize: 13,
                      padding: '8px 12px',
                      border: '1px solid #E2E8F0',
                      borderRadius: 8,
                      background: '#fff',
                      color: '#1E293B',
                      cursor: 'pointer',
                    }}
                  >
                    {v.supCities.map((c) => (
                      <option key={c} value={c}>
                        {c || 'Belum diisi'}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={v.supForm.city}
                    onChange={v.supH.city}
                    maxLength={80}
                    placeholder="cth: Shenzhen"
                    style={{
                      width: '100%',
                      fontFamily: 'inherit',
                      fontSize: 13,
                      padding: '8px 12px',
                      border: '1px solid #E2E8F0',
                      borderRadius: 8,
                      background: '#fff',
                      color: '#1E293B',
                    }}
                  />
                )}
                <FieldError msg={v.supErr?.city} />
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
                  Alamat
                </label>
                <textarea
                  value={v.supForm.address}
                  onChange={v.supH.address}
                  placeholder="cth: Jl. Industri Raya No. 8, Kawasan Pergudangan Surabaya"
                  rows={2}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
                <FieldError msg={v.supErr?.address} />
              </div>
            </div>
          </div>
          <div
            style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #EEF2F6',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Kontak &amp; Pembayaran
            </div>
            <div
              style={{
                padding: '20px 24px',
                display: 'grid',
                gridTemplateColumns: 'var(--stack-sm, 1fr 1fr)',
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
                  Contact Person (PIC)
                </label>
                <input
                  value={v.supForm.pic}
                  onChange={v.supH.pic}
                  placeholder="cth: Bambang Sutejo"
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
                <FieldError msg={v.supErr?.pic} />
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
                  Telepon
                </label>
                <input
                  value={v.supForm.phone}
                  onChange={v.supH.phone}
                  placeholder="cth: 031-734-2200"
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
                <FieldError msg={v.supErr?.phone} />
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
                  Email
                </label>
                <input
                  value={v.supForm.email}
                  onChange={v.supH.email}
                  placeholder="cth: cs@sumberfilm.id"
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
                <FieldError msg={v.supErr?.email} />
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
                  NPWP
                </label>
                <input
                  value={v.supForm.npwp}
                  onChange={v.supH.npwp}
                  placeholder="00.000.000.0-000.000"
                  style={{
                    width: '100%',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
                <FieldError msg={v.supErr?.npwp} />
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
                  Termin Pembayaran
                </label>
                <select
                  value={v.supForm.term}
                  onChange={v.supH.term}
                  style={{
                    width: '100%',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  {v.supTerms.map((t) => (
                    <option key={t} value={t}>
                      {t === 'COD' ? 'COD / Tunai' : t}
                    </option>
                  ))}
                </select>
                <FieldError msg={v.supErr?.term} />
              </div>
            </div>
          </div>
        </div>
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '20px 20px',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Catatan</div>
          <p style={{ margin: 0, fontSize: 13, lineHeight: '1.6', color: '#64748B' }}>
            {v.supEditing
              ? 'Nama dan alamat baru juga tampil di dokumen lama supplier ini, termasuk saat dicetak ulang. Termin baru berlaku untuk Purchase Order dan Account Payable yang dibuat setelah ini. Supplier nonaktif tidak bisa dipakai di Purchase Order baru.'
              : 'Kode supplier dibuat otomatis. Termin menentukan jatuh tempo hutang (Account Payable) saat GRN dikonversi menjadi tagihan.'}
          </p>
          <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94A3B8' }}>{v.supEditing ? 'Kode supplier' : 'Kode otomatis'}</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: '#3B5BF6' }}>
                {v.supNewCode}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94A3B8' }}>Cabang aktif</span>
              <span style={{ fontWeight: 600 }}>{v.branchLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
