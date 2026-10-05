import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface PayableNewVals {
  gotoApList: () => void;
  apDraft: () => void;
  apPrint: () => void;
  apSubmit: () => void;
  apSup: string;
  onApSup: (e: FieldEvent) => void;
  apSupOptions: { value: string; label: string }[];
  apPickCount: string;
  apNewHead: { sup: string; branch: string };
  apPickAll: () => void;
  apPickAllLabel: string;
  apGrnChecks: {
    code: string;
    date: string;
    po: string;
    qty: string;
    value: string;
    checked: boolean;
    onToggle: () => void;
    rowStyle: string;
  }[];
  apGrnEmpty: boolean;
  apNewLines: {
    name: string;
    code: string;
    src: string;
    qty: string;
    cost: string;
    subtotal: string;
    rowStyle: string;
  }[];
  apLinesEmpty: boolean;
  apNewSubFmt: string;
  apNewPpnFmt: string;
  apNewTotalFmt: string;
}

export function PayableNew({ v }: { v: PayableNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoApList}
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>
            Buat Account Payable
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Tagihan supplier dari GRN ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>nomor otomatis</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.apDraft}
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
            onClick={v.apPrint}
            style={{
              background: '#fff',
              color: '#3B5BF6',
              border: '1px solid #C7D2FE',
              borderRadius: 7,
              padding: '10px 15px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cetak AP
          </button>
          <button
            onClick={v.apSubmit}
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
            Terbitkan AP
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
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gap: 16, alignItems: 'end' }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Supplier / PT <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={v.apSup}
              onChange={v.onApSup}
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
              {v.apSupOptions.map((o, i) => (
                <option key={i} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 6 }}>
              Filter utama — daftar GRN di bawah mengikuti supplier terpilih.
            </div>
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              GRN Terpilih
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
              {v.apPickCount}
            </div>
          </div>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Branch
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
              {v.apNewHead.branch}
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          overflow: 'hidden',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 600 }}>GRN {v.apNewHead.sup}</span>
          <button
            onClick={v.apPickAll}
            style={{
              background: 'none',
              border: 'none',
              color: '#3B5BF6',
              fontFamily: 'inherit',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {v.apPickAllLabel}
          </button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th style={{ width: 48, padding: '10px 0 10px 20px' }} />
              <th
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                }}
              >
                No GRN
              </th>
              <th
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                }}
              >
                Tanggal
              </th>
              <th
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                }}
              >
                Ref. PO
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
                Qty Diterima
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
                Nilai
              </th>
            </tr>
          </thead>
          <tbody>
            {v.apGrnChecks.map((g, i) => (
              <tr key={i} style={css(g.rowStyle)}>
                <td style={{ padding: '11px 0 11px 20px' }}>
                  <input
                    type="checkbox"
                    checked={g.checked}
                    onChange={g.onToggle}
                    style={{ width: 15, height: 15, accentColor: '#3B5BF6', cursor: 'pointer', margin: 0 }}
                  />
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#3B5BF6',
                    fontWeight: 500,
                  }}
                >
                  {g.code}
                </td>
                <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B' }}>{g.date}</td>
                <td
                  style={{
                    padding: '11px 12px',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#64748B',
                  }}
                >
                  {g.po}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                  }}
                >
                  {g.qty}
                </td>
                <td
                  style={{
                    padding: '11px 20px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 500,
                  }}
                >
                  {g.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {v.apGrnEmpty && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#64748B' }}>
              Tidak ada GRN terkonfirmasi untuk supplier ini
            </div>
            <div style={{ fontSize: 12.5, marginTop: 5 }}>
              Pilih supplier lain atau konfirmasi GRN terlebih dahulu.
            </div>
          </div>
        )}
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
        >
          Item Ditagih ({v.apPickCount})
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
                  width: 90,
                }}
              >
                Qty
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
                  width: 150,
                }}
              >
                Harga Beli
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
                  width: 160,
                }}
              >
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody>
            {v.apNewLines.map((l, i) => (
              <tr key={i} style={css(l.rowStyle)}>
                <td style={{ padding: '11px 20px' }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                    {l.code} · {l.src}
                  </div>
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 600,
                  }}
                >
                  {l.qty}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#64748B',
                  }}
                >
                  {l.cost}
                </td>
                <td
                  style={{
                    padding: '11px 20px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 600,
                  }}
                >
                  {l.subtotal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {v.apLinesEmpty && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#64748B' }}>Belum ada GRN dipilih</div>
            <div style={{ fontSize: 12.5, marginTop: 5 }}>
              Centang satu atau lebih GRN di atas untuk digabung ke dalam satu AP.
            </div>
          </div>
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '16px 20px',
            background: '#F8FAFC',
            borderTop: '1px solid #EEF2F6',
          }}
        >
          <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>Subtotal</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                {v.apNewSubFmt}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>PPN Masukan 11%</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                {v.apNewPpnFmt}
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
              <span style={{ fontSize: 13, fontWeight: 700 }}>Total Hutang</span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  color: '#0F1C2E',
                }}
              >
                {v.apNewTotalFmt}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
