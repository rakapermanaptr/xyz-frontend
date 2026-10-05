import { css } from '../../lib/css';

export interface JournalDetailVals {
  jeD: {
    code: string;
    date: string;
    desc: string;
    src: string;
    type: string;
    branch: string;
    by: string;
    statusLabel: string;
    isDraft: boolean;
    badgeStyle: string;
    drFmt: string;
    crFmt: string;
    onPost: () => void;
    onPrint: () => void;
    lines: { code: string; name: string; dr: string; cr: string; rowStyle: string }[];
  } | null;
  gotoJeList: () => void;
}

export function JournalDetail({ v }: { v: JournalDetailVals }) {
  const { jeD } = v;
  if (!jeD) return null;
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
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 23,
                fontWeight: 700,
                letterSpacing: -0.3,
                fontFamily: "'JetBrains Mono',monospace",
                whiteSpace: 'nowrap',
              }}
            >
              {jeD.code}
            </h1>
            <span style={css(jeD.badgeStyle)}>{jeD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>{jeD.desc}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={jeD.onPrint}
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
            Cetak Bukti
          </button>
          {jeD.isDraft && (
            <button
              onClick={jeD.onPost}
              style={{
                background: '#16A34A',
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
          )}
        </div>
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '20px 22px',
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: '18px 24px',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Tanggal
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{jeD.date}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Sumber / Ref
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace" }}>
            {jeD.src}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Tipe Jurnal
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{jeD.type}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Branch
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{jeD.branch}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Dibuat Oleh
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{jeD.by}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Total Debit
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>
            {jeD.drFmt}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Total Kredit
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>
            {jeD.crFmt}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 5,
            }}
          >
            Status
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{jeD.statusLabel}</div>
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
        >
          Baris Jurnal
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
                Kode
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
                Nama Akun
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
            {jeD.lines.map((l, i) => (
              <tr key={i} style={css(l.rowStyle)}>
                <td
                  style={{
                    padding: '11px 20px',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#3B5BF6',
                    fontWeight: 500,
                  }}
                >
                  {l.code}
                </td>
                <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{l.name}</td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 500,
                  }}
                >
                  {l.dr}
                </td>
                <td
                  style={{
                    padding: '11px 20px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#64748B',
                  }}
                >
                  {l.cr}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: '#0F1C2E', color: '#fff' }}>
              <td colSpan={2} style={{ padding: '12px 20px', fontSize: 12.5, fontWeight: 700 }}>
                TOTAL
              </td>
              <td
                style={{
                  padding: '12px 12px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#93C5FD',
                }}
              >
                {jeD.drFmt}
              </td>
              <td
                style={{
                  padding: '12px 20px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#93C5FD',
                }}
              >
                {jeD.crFmt}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
