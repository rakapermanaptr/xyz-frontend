import { css } from '../../lib/css';
import { FieldError } from '../../shared/ui/FieldError';
import type { FieldEvent } from '../../logic/types';

export interface ItemNewVals {
  gotoInvList: () => void;
  itemNewCode: string;
  saveItem: () => void;
  itemForm: {
    name: string;
    cat: string;
    uom: string;
    qty: number;
    cost: number;
    reorder: number;
    price: number;
    margin: number;
  };
  itemH: Record<string, (e: FieldEvent) => void>;
  itemErr: Record<string, string> | undefined;
  itemMarginRp: string;
  itemMarginStyle: string;
  itemMarginPct: string;
  branchLabel: string;
}

export function ItemNew({ v }: { v: ItemNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoInvList}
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
        ← Kembali ke daftar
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            Tambah Item Inventory
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Daftarkan barang baru · kode{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>
              {v.itemNewCode}
            </span>
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoInvList}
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
            onClick={v.saveItem}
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
            Simpan Item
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
                  {v.itemNewCode}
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
                  value={v.itemForm.cat}
                  onChange={v.itemH.cat}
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
                  <option value="AUTO FILM">Auto Film</option>
                  <option value="WINDOW FILM">Window Film</option>
                  <option value="SPECIAL PACK">Special Pack</option>
                </select>
                <FieldError msg={v.itemErr?.cat} />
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
                  value={v.itemForm.name}
                  onChange={v.itemH.name}
                  placeholder="cth: 3M Auto Film Black Beauty 50 BB-50"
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
                <FieldError msg={v.itemErr?.name} />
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
                  value={v.itemForm.uom}
                  onChange={v.itemH.uom}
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
                  <option value="Roll">Roll</option>
                  <option value="Lembar">Lembar</option>
                  <option value="Pcs">Pcs</option>
                  <option value="Set">Set</option>
                </select>
                <FieldError msg={v.itemErr?.uom} />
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
                  Titik Reorder
                </label>
                <input
                  type="number"
                  value={v.itemForm.reorder}
                  onChange={v.itemH.reorder}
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
                <FieldError msg={v.itemErr?.reorder} />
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
              Stok &amp; Harga
            </div>
            <div
              style={{
                padding: '20px 24px',
                display: 'grid',
                gridTemplateColumns: 'var(--stack-sm, 1fr 1fr 1fr)',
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
                  Stok Awal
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
                  0
                </div>
                <div style={{ marginTop: 4, fontSize: 11, color: '#94A3B8' }}>
                  Stok masuk lewat GRN atau saldo awal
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
                  Estimasi Harga Beli (IDR)
                </label>
                <input
                  type="number"
                  value={v.itemForm.cost}
                  onChange={v.itemH.cost}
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
                <div style={{ marginTop: 4, fontSize: 11, color: '#94A3B8' }}>
                  Hanya untuk pratinjau margin; HPP dihitung moving average dari GRN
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
                  value={v.itemForm.price}
                  onChange={v.itemH.price}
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
                <FieldError msg={v.itemErr?.price} />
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
                  value={v.itemForm.margin}
                  onChange={v.itemH.margin}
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
                <FieldError msg={v.itemErr?.margin} />
              </div>
              <div style={{ gridColumn: '2 / -1', display: 'flex', alignItems: 'flex-end' }}>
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
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>
                    Margin aktual · laba {v.itemMarginRp}
                  </span>
                  <span style={css(v.itemMarginStyle)}>{v.itemMarginPct}</span>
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
            Stok awal akan tercatat sebagai saldo pembuka di cabang aktif. Harga jual wajib lebih besar dari
            0. Titik reorder memicu alert stok rendah di listing inventory.
          </p>
          <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94A3B8' }}>Kode otomatis</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: '#3B5BF6' }}>
                {v.itemNewCode}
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
