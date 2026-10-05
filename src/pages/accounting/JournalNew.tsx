import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface JournalNewVals {
  gotoJeList: () => void;
  jeDraft: () => void;
  jePost: () => void;
  jeDate: string;
  onJeDate: (e: FieldEvent) => void;
  jeRef: string;
  onJeRef: (e: FieldEvent) => void;
  jeDesc: string;
  onJeDesc: (e: FieldEvent) => void;
  jeNewLines: {
    idx: number;
    acc: string;
    dr: number;
    cr: number;
    accName: string;
    rowStyle: string;
    accStyle: string;
    drStyle: string;
    crStyle: string;
    onAcc: (e: FieldEvent) => void;
    onDr: (e: FieldEvent) => void;
    onCr: (e: FieldEvent) => void;
    onRemove: () => void;
  }[];
  coaOptions: { value: string; label: string }[];
  addJeLine: () => void;
  jeTotDrFmt: string;
  jeTotCrFmt: string;
  jeDiffColor: string;
  jeDiffFmt: string;
  jeBalanceStyle: string;
  jeBalanced: boolean;
  jeUnbalanced: boolean;
}

export function JournalNew({ v }: { v: JournalNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoJeList}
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Buat Jurnal Entry</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Jurnal manual baru ·{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>JV-2026-0232</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.jeDraft}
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
            onClick={v.jePost}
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
            Post Jurnal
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
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Tanggal Jurnal <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              type="date"
              value={v.jeDate}
              onChange={v.onJeDate}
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
              No. Referensi
            </label>
            <input
              value={v.jeRef}
              onChange={v.onJeRef}
              placeholder="No. bukti / dokumen"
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
          <div>
            <label
              style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
            >
              Deskripsi / Memo <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              value={v.jeDesc}
              onChange={v.onJeDesc}
              placeholder="cth. Pembayaran sewa gudang Juni 2026"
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
          <span style={{ fontSize: 14, fontWeight: 600 }}>Baris Jurnal</span>
          <span style={{ fontSize: 12, color: '#94A3B8' }}>
            Setiap baris diisi Debit <strong>atau</strong> Kredit · total wajib balance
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
                Akun COA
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
                  width: 180,
                }}
              >
                Debit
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
                  width: 180,
                }}
              >
                Kredit
              </th>
              <th style={{ width: 48 }} />
            </tr>
          </thead>
          <tbody>
            {v.jeNewLines.map((r, i) => (
              <tr key={i} style={css(r.rowStyle)}>
                <td style={{ padding: '9px 20px' }}>
                  <select value={r.acc} onChange={r.onAcc} style={css(r.accStyle)}>
                    {v.coaOptions.map((o, j) => (
                      <option key={j} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={{ padding: '9px 12px' }}>
                  <input type="number" value={r.dr} onChange={r.onDr} style={css(r.drStyle)} />
                </td>
                <td style={{ padding: '9px 12px' }}>
                  <input type="number" value={r.cr} onChange={r.onCr} style={css(r.crStyle)} />
                </td>
                <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                  <button
                    onClick={r.onRemove}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#CBD5E1',
                      fontSize: 18,
                      cursor: 'pointer',
                      lineHeight: '1',
                    }}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #EEF2F6' }}>
          <button
            onClick={v.addJeLine}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#F8FAFC',
              color: '#3B5BF6',
              border: '1px dashed #C7D2FE',
              borderRadius: 8,
              padding: '9px 14px',
              fontFamily: 'inherit',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 15, lineHeight: '1' }}>+</span>
            Tambah Baris
          </button>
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
          <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>Total Debit</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>
                {v.jeTotDrFmt}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
              <span>Total Kredit</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>
                {v.jeTotCrFmt}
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
              <span style={{ fontSize: 13, fontWeight: 700 }}>Selisih</span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  color: v.jeDiffColor,
                }}
              >
                {v.jeDiffFmt}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div style={css(v.jeBalanceStyle)}>
        {v.jeBalanced && <span>✓ Jurnal balance — debit dan kredit sama. Siap untuk diposting.</span>}{' '}
        {v.jeUnbalanced && (
          <span>
            ⚠ Jurnal belum balance. Total debit harus sama dengan total kredit dan tidak boleh nol sebelum
            bisa diposting.
          </span>
        )}
      </div>
    </div>
  );
}
