import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface StockOpnameNewVals {
  gotoOpnList: () => void;
  opnDraft: () => void;
  opnBusy: boolean;
  opnSubmit: () => void;
  opnBranch: string;
  onOpnBranch: (e: FieldEvent) => void;
  opnBranchOptions: { value: string; label: string }[];
  opnNote: string;
  onOpnNote: (e: FieldEvent) => void;
  opnNewRows: {
    code: string;
    name: string;
    uom: string;
    sysQty: string;
    count: string;
    selFmt: string;
    valFmt: string;
    rowStyle: string;
    selStyle: string;
    countStyle: string;
    onCount: (e: FieldEvent) => void;
  }[];
  opnNewCountedFmt: string;
  opnNewVarCntFmt: string;
  opnNewVarColor: string;
  opnNewVarFmt: string;
}

export function StockOpnameNew({ v }: { v: StockOpnameNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoOpnList}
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
        ← Kembali ke daftar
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Buat Stock Opname</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Hitung fisik stok gudang · nomor dibuat otomatis saat disimpan
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.opnDraft}
            disabled={v.opnBusy}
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
            Simpan Draft
          </button>
          <button
            onClick={v.opnSubmit}
            disabled={v.opnBusy}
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
            Mulai Opname
          </button>
        </div>
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '20px 22px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Gudang / Lokasi <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={v.opnBranch}
              onChange={v.onOpnBranch}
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
              {v.opnBranchOptions.map((o, i) => (
                <option key={i} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Catatan
            </label>
            <input
              value={v.opnNote}
              onChange={v.onOpnNote}
              placeholder="cth. Opname rutin akhir bulan"
              style={{
                width: '100%',
                boxSizing: 'border-box',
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
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 600 }}>Hitung Fisik Item</span>
          <span style={{ fontSize: 12, color: '#94A3B8' }}>
            Isi qty fisik · kosongkan item yang belum dihitung · selisih terhadap stok sistem dihitung
            otomatis
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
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
                  Item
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
                  Stok Sistem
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
                    width: 140,
                  }}
                >
                  Hitung Fisik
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
                  Selisih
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
                  Nilai Selisih
                </th>
              </tr>
            </thead>
            <tbody>
              {v.opnNewRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td style={{ padding: '9px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                      {r.code} · {r.uom}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#64748B',
                    }}
                  >
                    {r.sysQty}
                  </td>
                  <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                    <input
                      type="number"
                      value={r.count}
                      onChange={r.onCount}
                      placeholder="0"
                      style={css(r.countStyle)}
                    />
                  </td>
                  <td style={{ padding: '9px 12px' }}>
                    <div style={css(r.selStyle)}>{r.selFmt}</div>
                  </td>
                  <td
                    style={{
                      padding: '9px 20px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12,
                      color: '#64748B',
                    }}
                  >
                    {r.valFmt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '16px 20px',
            background: '#F8FAFC',
            borderTop: '1px solid #EEF2F6',
          }}
        >
          <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>Item Dihitung</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>
                {v.opnNewCountedFmt}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>Item Selisih</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>
                {v.opnNewVarCntFmt}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 9,
                borderTop: '1px solid #E2E8F0',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700 }}>Nilai Penyesuaian</span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  color: v.opnNewVarColor,
                }}
              >
                {v.opnNewVarFmt}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
