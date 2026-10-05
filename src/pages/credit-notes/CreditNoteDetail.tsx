import { css } from '../../lib/css';

export interface CreditNoteDetailVals {
  gotoCnList: () => void;
  cnDetail: {
    code: string;
    date: string;
    by: string;
    reason: string;
    note: string;
    ref: string;
    party: string;
    typeLabel: string;
    typeStyle: string;
    statusLabel: string;
    isDraft: boolean;
    badgeStyle: string;
    amount: string;
    refTotal: string;
    sisaBefore: string;
    sisaAfter: string;
    journal: { acc: string; dr: string; cr: string }[];
    onPost: () => void;
    canEdit: boolean;
    canPost: boolean;
    posting: boolean;
    onEdit: () => void;
    onGotoRef: () => void;
  };
}

export function CreditNoteDetail({ v }: { v: CreditNoteDetailVals }) {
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
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>
              {v.cnDetail.code}
            </h1>
            <span style={css(v.cnDetail.typeStyle)}>{v.cnDetail.typeLabel}</span>
            <span style={css(v.cnDetail.badgeStyle)}>{v.cnDetail.statusLabel}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94A3B8' }}>
            {v.cnDetail.date} · dibuat oleh {v.cnDetail.by}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {v.cnDetail.canEdit && (
            <button
              onClick={v.cnDetail.onEdit}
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
              Edit
            </button>
          )}
          {v.cnDetail.canPost && (
            <button
              onClick={v.cnDetail.onPost}
              disabled={v.cnDetail.posting}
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
              Posting ke Jurnal
            </button>
          )}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Detail Koreksi</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Referensi</span>
                <span
                  style={{
                    fontWeight: 500,
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#3B5BF6',
                  }}
                >
                  {v.cnDetail.ref}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Pihak</span>
                <span style={{ fontWeight: 500, textAlign: 'right' }}>{v.cnDetail.party}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Alasan</span>
                <span style={{ fontWeight: 500, textAlign: 'right' }}>{v.cnDetail.reason}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Jumlah Koreksi</span>
                <span
                  style={{
                    fontWeight: 700,
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#DC2626',
                  }}
                >
                  {v.cnDetail.amount}
                </span>
              </div>
            </div>
            <div style={{ height: 1, background: '#EEF2F6', margin: '14px 0' }} />
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 6, fontWeight: 600 }}>Catatan</div>
            <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: '1.6' }}>{v.cnDetail.note}</div>
            <button
              onClick={v.cnDetail.onGotoRef}
              style={{
                marginTop: 16,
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
              Lihat dokumen referensi →
            </button>
          </div>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Dampak Saldo</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Total Dokumen</span>
                <span
                  style={{ fontWeight: 500, textAlign: 'right', fontFamily: "'JetBrains Mono',monospace" }}
                >
                  {v.cnDetail.refTotal}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Sisa Sebelum NK</span>
                <span
                  style={{ fontWeight: 500, textAlign: 'right', fontFamily: "'JetBrains Mono',monospace" }}
                >
                  {v.cnDetail.sisaBefore}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}>
                <span style={{ color: '#94A3B8' }}>Sisa Setelah NK</span>
                <span
                  style={{
                    fontWeight: 700,
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#16A34A',
                  }}
                >
                  {v.cnDetail.sisaAfter}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Jurnal Koreksi (Preview)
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
                  Akun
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
                  Debit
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
                  Kredit
                </th>
              </tr>
            </thead>
            <tbody>
              {v.cnDetail.journal.map((j, i) => (
                <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '11px 20px', fontSize: 12.5, fontWeight: 500 }}>{j.acc}</td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                    }}
                  >
                    {j.dr}
                  </td>
                  <td
                    style={{
                      padding: '11px 20px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                    }}
                  >
                    {j.cr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div
            style={{ padding: '14px 20px', fontSize: 11.5, color: '#94A3B8', borderTop: '1px solid #EEF2F6' }}
          >
            Jurnal otomatis akan diposting ke Buku Besar saat status "Diposting".
          </div>
        </div>
      </div>
    </div>
  );
}
