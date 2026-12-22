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
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 24,
                fontWeight: 600,
                fontFamily: "'JetBrains Mono',monospace",
                whiteSpace: 'nowrap',
              }}
            >
              {jeD.code}
            </h1>
            <span style={css(jeD.badgeStyle)}>{jeD.statusLabel}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>{jeD.desc}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={jeD.onPrint}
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
            Cetak Bukti
          </button>
          {jeD.isDraft && (
            <button
              onClick={jeD.onPost}
              style={{
                background: '#16A34A',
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
          padding: '20px 24px',
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))',
          gap: '20px 24px',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Tanggal
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{jeD.date}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Sumber / Ref
          </div>
          <div style={{ fontSize: 14, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace" }}>
            {jeD.src}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Tipe Jurnal
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{jeD.type}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Branch
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{jeD.branch}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Dibuat Oleh
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{jeD.by}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Total Debit
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>
            {jeD.drFmt}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Total Kredit
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>
            {jeD.crFmt}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#94A3B8',
              marginBottom: 4,
            }}
          >
            Status
          </div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{jeD.statusLabel}</div>
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{ padding: '16px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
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
                    padding: '12px 20px',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    color: '#3B5BF6',
                    fontWeight: 500,
                  }}
                >
                  {l.code}
                </td>
                <td style={{ padding: '12px 12px', fontSize: 13, fontWeight: 500 }}>{l.name}</td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {l.dr}
                </td>
                <td
                  style={{
                    padding: '12px 20px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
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
              <td colSpan={2} style={{ padding: '12px 20px', fontSize: 13, fontWeight: 600 }}>
                TOTAL
              </td>
              <td
                style={{
                  padding: '12px 12px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 600,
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
                  fontWeight: 600,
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
