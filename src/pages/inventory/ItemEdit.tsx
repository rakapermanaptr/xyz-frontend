import { css } from '../../lib/css';
import { FieldError } from '../../shared/ui/FieldError';
import type { FieldEvent } from '../../logic/types';

export interface ItemEditVals {
  gotoDetailFromEdit: () => void;
  editItemCode: string | null;
  editCodeLocked: boolean;
  editCats: { value: string; label: string }[];
  editUoms: string[];
  editWarning: string | null;
  editBackLabel: string;
  saveEdit: () => void;
  editForm: {
    code: string;
    name: string;
    cat: string;
    uom: string;
    reorder: number;
    cost: number;
    price: number;
    margin: number;
  };
  editH: Record<string, (e: FieldEvent) => void>;
  editErr: Record<string, string> | undefined;
  editMarginStyle: string;
  editMarginPct: string;
}

export function ItemEdit({ v }: { v: ItemEditVals }) {
  return (
    <div>
      <button
        onClick={v.gotoDetailFromEdit}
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
        {v.editBackLabel}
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Edit Item</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Ubah data master barang · kode{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>
              {v.editItemCode}
            </span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoDetailFromEdit}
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
            onClick={v.saveEdit}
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
            Simpan Perubahan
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
              Informasi Barang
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
                  Kode Item
                </label>
                {v.editCodeLocked ? (
                  <>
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
                      {v.editItemCode}
                    </div>
                    <div style={{ marginTop: 4, fontSize: 12, color: '#64748B' }}>
                      Kode terkunci karena item sudah dipakai transaksi
                    </div>
                  </>
                ) : (
                  <>
                    <input
                      aria-label="Kode Item"
                      value={v.editForm.code}
                      onChange={v.editH.code}
                      maxLength={40}
                      autoComplete="off"
                      spellCheck={false}
                      style={{
                        width: '100%',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 13,
                        padding: '8px 12px',
                        border: '1px solid #E2E8F0',
                        borderRadius: 8,
                        background: '#fff',
                        color: '#1E293B',
                        textTransform: 'uppercase',
                      }}
                    />
                    <FieldError msg={v.editErr?.code} />
                  </>
                )}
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
                  Kategori <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <select
                  aria-label="Kategori"
                  value={v.editForm.cat}
                  onChange={v.editH.cat}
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
                  {v.editCats.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <FieldError msg={v.editErr?.cat} />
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
                  Nama Item <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  value={v.editForm.name}
                  onChange={v.editH.name}
                  placeholder="Nama lengkap barang"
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
                <FieldError msg={v.editErr?.name} />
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
                  Satuan (UOM)
                </label>
                <select
                  value={v.editForm.uom}
                  onChange={v.editH.uom}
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
                  {v.editUoms.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <FieldError msg={v.editErr?.uom} />
              </div>
              {v.editWarning && (
                <div
                  role="status"
                  style={{
                    gridColumn: '1 / -1',
                    order: 1,
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: '#FEF3C7',
                    color: '#92400E',
                    fontSize: 13,
                  }}
                >
                  {v.editWarning}
                </div>
              )}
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
                  Titik Reorder
                </label>
                <input
                  type="number"
                  value={v.editForm.reorder}
                  onChange={v.editH.reorder}
                  placeholder="0"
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
                <FieldError msg={v.editErr?.reorder} />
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
              Harga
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
                  HPP Rata-rata (IDR)
                </label>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px dashed #E2E8F0',
                    borderRadius: 8,
                    background: '#F8FAFC',
                    color: '#64748B',
                  }}
                >
                  {v.editForm.cost}
                </div>
                <div style={{ marginTop: 4, fontSize: 11, color: '#94A3B8' }}>
                  Moving average dari GRN, tidak bisa diubah manual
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
                  Harga Jual (IDR) <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="number"
                  value={v.editForm.price}
                  onChange={v.editH.price}
                  placeholder="0"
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
                <FieldError msg={v.editErr?.price} />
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
                  Target Margin (%)
                </label>
                <input
                  type="number"
                  value={v.editForm.margin}
                  onChange={v.editH.margin}
                  placeholder="25"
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
                <FieldError msg={v.editErr?.margin} />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <div
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    background: '#F8FAFC',
                    border: '1px solid #EEF2F6',
                    borderRadius: 8,
                    padding: '8px 16px',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Margin aktual</span>
                  <span style={css(v.editMarginStyle)}>{v.editMarginPct}</span>
                </div>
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
            Perubahan langsung tercermin di listing inventory, detail item, dan kartu stok. Field bertanda{' '}
            <span style={{ color: '#DC2626' }}>*</span> wajib diisi.
          </p>
          <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />
          <p style={{ margin: 0, fontSize: 12, lineHeight: '1.6', color: '#94A3B8' }}>
            Stok tidak diubah dari sini — gunakan menu <strong>Mutasi / Kartu Stok</strong> untuk menyesuaikan
            kuantitas.
          </p>
        </div>
      </div>
    </div>
  );
}
