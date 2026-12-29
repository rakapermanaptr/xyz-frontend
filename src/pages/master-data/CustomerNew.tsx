import { FieldError } from '../../shared/ui/FieldError';
import type { FieldEvent } from '../../logic/types';

export interface CustomerNewVals {
  gotoCustList: () => void;
  custNewCode: string;
  /** Edit an existing customer instead of adding one. */
  custEditing?: boolean;
  custCities: string[];
  custTerms: string[];
  saveCust: () => void;
  custForm: {
    name: string;
    type: string;
    pic: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    npwp: string;
    term: string;
    limit: number;
    unlimited: boolean;
    ppn: string;
    active: boolean;
  };
  custH: Record<string, (e: FieldEvent) => void>;
  custErr: Record<string, string> | undefined;
  custLimitOn: boolean;
  custLimitOff: boolean;
  branchLabel: string;
}

/** Customer form, for adding (default) and editing (`custEditing`). */
export function CustomerNew({ v }: { v: CustomerNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoCustList}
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
        {v.custEditing ? '← Kembali ke detail customer' : '← Kembali ke daftar'}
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{v.custEditing ? 'Edit Customer' : 'Tambah Customer'}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            {v.custEditing ? 'Ubah data pelanggan' : 'Daftarkan pelanggan baru'} · kode{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>
              {v.custNewCode}
            </span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoCustList}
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
            onClick={v.saveCust}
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
            {v.custEditing ? 'Simpan Perubahan' : 'Simpan Customer'}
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
              Identitas Customer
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
                  Kode Customer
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
                  {v.custNewCode}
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
                  Tipe Customer
                </label>
                <select
                  value={v.custForm.type}
                  onChange={v.custH.type}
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
                  <option value="Dealer">Dealer</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Retail">Retail</option>
                  {!v.custEditing && <option value="Korporat">Korporat</option>}
                </select>
                <FieldError msg={v.custErr?.type} />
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
                  Nama Customer <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  value={v.custForm.name}
                  onChange={v.custH.name}
                  placeholder="cth: PT Dealer Auto Prima"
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
                <FieldError msg={v.custErr?.name} />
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
                  Status
                </label>
                {v.custEditing ? (
                  <div
                    style={{
                      fontSize: 13,
                      padding: '8px 12px',
                      border: '1px solid #EEF2F6',
                      borderRadius: 8,
                      background: '#F8FAFC',
                      color: '#64748B',
                    }}
                  >
                    {String(v.custForm.active) === 'true' ? 'Aktif' : 'Nonaktif'} · ubah dari halaman detail
                  </div>
                ) : (
                  <select
                    value={String(v.custForm.active)}
                    onChange={v.custH.active}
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
                )}
                <FieldError msg={v.custErr?.active} />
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
                <select
                  value={v.custForm.city}
                  onChange={v.custH.city}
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
                  {v.custCities.map((c) => (
                    <option key={c} value={c}>
                      {c || 'Belum diisi'}
                    </option>
                  ))}
                </select>
                <FieldError msg={v.custErr?.city} />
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
                  value={v.custForm.address}
                  onChange={v.custH.address}
                  placeholder="cth: Jl. Gatot Subroto No. 24, Jakarta Selatan"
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
                <FieldError msg={v.custErr?.address} />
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
              Kontak &amp; Finansial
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
                  value={v.custForm.pic}
                  onChange={v.custH.pic}
                  placeholder="cth: Andi Wijaya"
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
                <FieldError msg={v.custErr?.pic} />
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
                  value={v.custForm.phone}
                  onChange={v.custH.phone}
                  placeholder="cth: 021-7280-1199"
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
                <FieldError msg={v.custErr?.phone} />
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
                  value={v.custForm.email}
                  onChange={v.custH.email}
                  placeholder="cth: sales@autoprima.co.id"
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
                <FieldError msg={v.custErr?.email} />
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
                  value={v.custForm.npwp}
                  onChange={v.custH.npwp}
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
                <FieldError msg={v.custErr?.npwp} />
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
                  Termin Pembayaran
                </label>
                <select
                  value={v.custForm.term}
                  onChange={v.custH.term}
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
                  {v.custTerms.map((t) => (
                    <option key={t} value={t}>
                      {t === 'COD' ? 'COD / Tunai' : t}
                    </option>
                  ))}
                </select>
                <FieldError msg={v.custErr?.term} />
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
                  Limit Kredit (IDR)
                </label>
                {v.custLimitOn ? (
                  <>
                    <input
                      type="number"
                      value={v.custForm.limit}
                      onChange={v.custH.limit}
                      placeholder="0"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 13,
                        padding: '8px 12px',
                        border: '1px solid #E2E8F0',
                        borderRadius: 8,
                        background: '#fff',
                        color: '#1E293B',
                      }}
                    />
                    <FieldError msg={v.custErr?.limit} />{' '}
                  </>
                ) : null}
                {v.custLimitOff ? (
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      padding: '8px 12px',
                      border: '1px dashed #C7D2FE',
                      borderRadius: 8,
                      background: '#EEF2FF',
                      color: '#3B5BF6',
                      fontWeight: 600,
                    }}
                  >
                    Unlimited
                  </div>
                ) : null}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 8,
                    fontSize: 13,
                    color: '#475569',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={v.custForm.unlimited}
                    onChange={v.custH.unlimited}
                    style={{ width: 15, height: 15, accentColor: '#3B5BF6', cursor: 'pointer', margin: 0 }}
                  />
                  Limit kredit unlimited (tanpa blokir SO)
                </label>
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
                  PPN
                </label>
                <select
                  value={v.custForm.ppn}
                  onChange={v.custH.ppn}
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
                  <option value="PPN 11%">PPN 11%</option>
                  {/* Only PPN / Non-PPN is stored, so the edit form offers just those two. */}
                  {!v.custEditing && <option value="PPN 12%">PPN 12%</option>}
                  {!v.custEditing && <option value="Termasuk PPN">Termasuk PPN (inklusif)</option>}
                  <option value="Non-PPN">Non-PPN</option>
                </select>
                <FieldError msg={v.custErr?.ppn} />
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
          {v.custEditing ? (
            <p style={{ margin: 0, fontSize: 13, lineHeight: '1.6', color: '#64748B' }}>
              Nama, alamat, dan NPWP baru juga tampil di dokumen lama customer ini, termasuk saat dicetak ulang.
              Termin baru berlaku untuk dokumen yang dibuat setelah ini. Status PPN baru berlaku untuk Quotation dan
              Sales Order yang dibuat atau diedit setelah ini.
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: 13, lineHeight: '1.6', color: '#64748B' }}>
              Kode customer dibuat otomatis berurutan. Field bertanda{' '}
              <span style={{ color: '#DC2626' }}>*</span> wajib diisi. Limit kredit menjadi acuan blokir pada
              saat pembuatan Sales Order.
            </p>
          )}
          <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94A3B8' }}>{v.custEditing ? 'Kode customer' : 'Kode otomatis'}</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: '#3B5BF6' }}>
                {v.custNewCode}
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
