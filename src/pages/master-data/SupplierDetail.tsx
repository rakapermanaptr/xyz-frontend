import { css } from '../../lib/css';

export interface SupplierDetailVals {
  supD: {
    code: string;
    name: string;
    cat: string;
    active: boolean;
    statusLabel: string;
    catStyle: string;
    avatar: string;
    fields: { label: string; value: string }[];
    apFmt: string;
    billCountFmt: string;
    billRows: {
      code: string;
      date: string;
      grn: string;
      total: string;
      sisa: string;
      statusLabel: string;
      badgeStyle: string;
    }[];
    hasBill: boolean;
  } | null;
  gotoSupList: () => void;
}

export function SupplierDetail({ v }: { v: SupplierDetailVals }) {
  const { supD } = v;
  if (!supD) return null;
  return (
    <div>
      <button
        onClick={v.gotoSupList}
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 13,
            flexShrink: 0,
            background: '#0F1C2E',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 700,
            fontSize: 18,
            fontFamily: "'JetBrains Mono',monospace",
          }}
        >
          {supD.avatar}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>{supD.name}</h1>
            <span style={css(supD.catStyle)}>{supD.cat}</span>
          </div>
          <p
            style={{
              margin: '4px 0 0',
              fontSize: 13,
              color: '#94A3B8',
              fontFamily: "'JetBrains Mono',monospace",
            }}
          >
            {supD.code} · {supD.statusLabel}
          </p>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Informasi Supplier</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {supD.fields.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}
                >
                  <span style={{ color: '#94A3B8' }}>{f.label}</span>
                  <span style={{ fontWeight: 500, textAlign: 'right' }}>{f.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div>
              <div
                style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                Hutang Berjalan
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 16,
                  fontWeight: 600,
                  marginTop: 4,
                  color: '#D97706',
                }}
              >
                {supD.apFmt}
              </div>
            </div>
            <div>
              <div
                style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                Jumlah Tagihan
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 16,
                  fontWeight: 600,
                  marginTop: 4,
                }}
              >
                {supD.billCountFmt}
              </div>
            </div>
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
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
            <span style={{ fontSize: 14, fontWeight: 600 }}>Riwayat Tagihan (AP)</span>
            <span style={{ fontSize: 12, color: '#94A3B8' }}>{supD.billCountFmt} tagihan</span>
          </div>
          {supD.hasBill && (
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
                    No AP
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
                    Ref. GRN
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
                    Total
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
                    Sisa
                  </th>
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
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {supD.billRows.map((b, i) => (
                  <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                    <td
                      style={{
                        padding: '11px 20px',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12.5,
                        color: '#3B5BF6',
                        fontWeight: 500,
                      }}
                    >
                      {b.code}
                    </td>
                    <td
                      style={{
                        padding: '11px 12px',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12,
                        color: '#64748B',
                      }}
                    >
                      {b.grn}
                    </td>
                    <td
                      style={{
                        padding: '11px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12.5,
                      }}
                    >
                      {b.total}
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
                      {b.sisa}
                    </td>
                    <td style={{ padding: '11px 20px' }}>
                      <span style={css(b.badgeStyle)}>{b.statusLabel}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
