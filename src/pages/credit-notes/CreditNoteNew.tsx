import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface CreditNoteNewVals {
  gotoCnList: () => void;
  cnFormTitle: string;
  cnNewCode: string;
  saveCn: () => void;
  cnSetTypeAr: () => void;
  cnTypeArStyle: string;
  cnSetTypeAp: () => void;
  cnTypeApStyle: string;
  cnForm: { type: string; ref: string; reason: string; amount: number | string; note: string };
  cnH: Record<string, (e: FieldEvent) => void>;
  cnRefOptions: { value: string; label: string }[];
  cnReasonOptions: string[];
  cnPreview: { label: string; value: string; color: string }[];
}

export function CreditNoteNew({ v }: { v: CreditNoteNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoCnList}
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
        ← Kembali ke daftar nota kredit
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>{v.cnFormTitle}</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Koreksi karena kesalahan pada invoice/tagihan · kode{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>{v.cnNewCode}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoCnList}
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
            onClick={v.saveCn}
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
            Simpan Nota Kredit
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, alignItems: 'start' }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Informasi Koreksi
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
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Tipe
              </label>
              <div style={{ display: 'flex', gap: 4, background: '#F1F5F9', borderRadius: 8, padding: 3 }}>
                <button onClick={v.cnSetTypeAr} style={css(v.cnTypeArStyle)}>
                  Piutang (AR)
                </button>
                <button onClick={v.cnSetTypeAp} style={css(v.cnTypeApStyle)}>
                  Utang (AP)
                </button>
              </div>
            </div>
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Kode Nota Kredit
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
                {v.cnNewCode}
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Referensi Dokumen <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <select
                value={v.cnForm.ref}
                onChange={v.cnH.ref}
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
                <option value="">Pilih dokumen...</option>
                {v.cnRefOptions.map((o, i) => (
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
                Alasan <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <select
                value={v.cnForm.reason}
                onChange={v.cnH.reason}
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
                {v.cnReasonOptions.map((o, i) => (
                  <option key={i} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Jumlah Koreksi (IDR) <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="number"
                value={v.cnForm.amount}
                onChange={v.cnH.amount}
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
            <div style={{ gridColumn: '1 / -1' }}>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Catatan
              </label>
              <textarea
                value={v.cnForm.note}
                onChange={v.cnH.note}
                placeholder="Jelaskan detail kesalahan yang dikoreksi..."
                rows={3}
                style={{
                  width: '100%',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '9px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 7,
                  background: '#fff',
                  color: '#1E293B',
                  resize: 'vertical',
                }}
              />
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
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Preview Dampak</div>
          <div style={{ fontSize: 11.5, color: '#94A3B8', marginBottom: 14 }}>
            Terhadap saldo dokumen referensi
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 12.5 }}>
            {v.cnPreview.map((f, i) => (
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
            <strong style={{ color: '#475569' }}>Catatan:</strong> Nota kredit menurunkan saldo piutang/utang
            pada dokumen referensi. Status awal <strong>Draft</strong>, jurnal otomatis dibuat setelah
            diposting.
          </div>
        </div>
      </div>
    </div>
  );
}
