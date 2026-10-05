import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface GoodsReceiptNewVals {
  gotoGrnList: () => void;
  grnNewCode: string;
  saveGrnNew: () => void;
  grnNewPo: string;
  onGrnNewPo: (e: FieldEvent) => void;
  grnPoOptions: { value: string; label: string }[];
  grnNewHead: { sup: string; gudang: string };
  grnNewDate: string;
  onGrnNewDate: (e: FieldEvent) => void;
  grnNewNote: string;
  onGrnNewNote: (e: FieldEvent) => void;
  grnNewRows: {
    name: string;
    code: string;
    qtyPo: string;
    rec: number;
    selisih: string;
    selStyle: string;
    statusText: string;
    statusStyle: string;
    recStyle: string;
    onRec: (e: FieldEvent) => void;
  }[];
  grnNewTotPo: string;
  grnNewTotRec: string;
  grnNewEmpty: boolean;
}

export function GoodsReceiptNew({ v }: { v: GoodsReceiptNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoGrnList}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>
              Buat Good Received Note
            </h1>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 600,
                padding: '3px 10px',
                borderRadius: 5,
                background: '#EEF2FF',
                color: '#3B5BF6',
              }}
            >
              Role: Data Entry
            </span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Penerimaan barang atas PO disetujui ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>{v.grnNewCode}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoGrnList}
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
            onClick={v.saveGrnNew}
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
            Simpan GRN
          </button>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: '#ECFEFF',
          border: '1px solid #A5F3FC',
          borderRadius: 9,
          padding: '11px 16px',
          marginBottom: 16,
        }}
      >
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: '#0891B2',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 11,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          i
        </span>
        <span style={{ fontSize: 13, color: '#0E7490' }}>
          Alur: PO disetujui → Data Entry membuat GRN (status Menunggu Konfirmasi) → Gudang konfirmasi → stok
          &amp; jurnal penerimaan terbentuk.
        </span>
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
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Nomor PO <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={v.grnNewPo}
              onChange={v.onGrnNewPo}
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
                cursor: 'pointer',
              }}
            >
              {v.grnPoOptions.map((o, i) => (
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
              Supplier
            </label>
            <div
              style={{
                fontFamily: 'inherit',
                fontSize: 13,
                padding: '9px 12px',
                border: '1px solid #EEF2F6',
                borderRadius: 7,
                background: '#F8FAFC',
                color: '#64748B',
              }}
            >
              {v.grnNewHead.sup}
            </div>
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Tanggal Terima <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              type="date"
              value={v.grnNewDate}
              onChange={v.onGrnNewDate}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                fontSize: 13,
                padding: '8px 12px',
                border: '1px solid #E2E8F0',
                borderRadius: 7,
                background: '#fff',
                color: '#1E293B',
              }}
            />
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Gudang Penerima
            </label>
            <div
              style={{
                fontFamily: 'inherit',
                fontSize: 13,
                padding: '9px 12px',
                border: '1px solid #EEF2F6',
                borderRadius: 7,
                background: '#F8FAFC',
                color: '#64748B',
              }}
            >
              {v.grnNewHead.gudang}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label
            style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
          >
            Catatan Penerimaan
          </label>
          <textarea
            value={v.grnNewNote}
            onChange={v.onGrnNewNote}
            placeholder="cth: 1 roll kemasan penyok, dicatat sebagai selisih..."
            rows={2}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              resize: 'vertical',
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
          <span style={{ fontSize: 14, fontWeight: 600 }}>Item Diterima</span>
          <span style={{ fontSize: 12, color: '#94A3B8' }}>
            Qty diterima terisi otomatis dari PO · sesuaikan bila ada selisih
          </span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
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
                  width: 110,
                }}
              >
                Qty PO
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
                  width: 160,
                }}
              >
                Qty Diterima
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
                  width: 120,
                }}
              >
                Selisih
              </th>
              <th
                style={{
                  textAlign: 'center',
                  padding: '10px 20px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                  width: 110,
                }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {v.grnNewRows.map((r, i) => (
              <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                <td style={{ padding: '11px 20px' }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                  <div style={{ fontSize: 11.5, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                    {r.code}
                  </div>
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    color: '#64748B',
                  }}
                >
                  {r.qtyPo}
                </td>
                <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                  <input type="number" value={r.rec} onChange={r.onRec} style={css(r.recStyle)} />
                </td>
                <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                  <span style={css(r.selStyle)}>{r.selisih}</span>
                </td>
                <td style={{ padding: '11px 20px', textAlign: 'center' }}>
                  <span style={css(r.statusStyle)}>{r.statusText}</span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: '#F8FAFC', borderTop: '2px solid #E2E8F0' }}>
              <td style={{ padding: '12px 20px', fontSize: 12.5, fontWeight: 700, color: '#475569' }}>
                TOTAL
              </td>
              <td
                style={{
                  padding: '12px 12px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {v.grnNewTotPo}
              </td>
              <td
                style={{
                  padding: '12px 12px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {v.grnNewTotRec}
              </td>
              <td />
              <td />
            </tr>
          </tfoot>
        </table>
        {v.grnNewEmpty && (
          <div style={{ padding: 44, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>
              Belum ada PO disetujui yang bisa diterima
            </div>
            <div style={{ fontSize: 13, marginTop: 5 }}>
              GRN hanya dapat dibuat dari PO berstatus Disetujui.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
