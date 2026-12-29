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
    onEdit: () => void;
  } | null;
  gotoSupList: () => void;
  canEditMaster: boolean;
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
          marginBottom: 16,
        }}
      >
        ← Kembali ke daftar
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 12,
            flexShrink: 0,
            background: '#0F1C2E',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 600,
            fontSize: 18,
            fontFamily: "'JetBrains Mono',monospace",
          }}
        >
          {supD.avatar}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{supD.name}</h1>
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
        {v.canEditMaster && (
          <button
            onClick={supD.onEdit}
            style={{
              marginLeft: 'auto',
              background: '#fff',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '8px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
          >
            Edit Supplier
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 1fr 2fr)', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '20px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Informasi Supplier</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {supD.fields.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}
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
              padding: '20px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div>
              <div
                style={{ fontSize: 12, color: '#94A3B8' }}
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
                style={{ fontSize: 12, color: '#94A3B8' }}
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
              padding: '16px 20px',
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
            <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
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
                    No AP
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
                    Ref. GRN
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
                    Total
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
                    Sisa
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '10px 20px',
                      fontSize: 11,
                      fontWeight: 600,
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
                    <td data-label="No AP"
                      style={{
                        padding: '12px 20px',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 13,
                        color: '#3B5BF6',
                        fontWeight: 500,
                      }}
                    >
                      {b.code}
                    </td>
                    <td data-label="Ref. GRN"
                      style={{
                        padding: '12px 12px',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12,
                        color: '#64748B',
                      }}
                    >
                      {b.grn}
                    </td>
                    <td data-label="Total"
                      style={{
                        padding: '12px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 13,
                      }}
                    >
                      {b.total}
                    </td>
                    <td data-label="Sisa"
                      style={{
                        padding: '12px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      {b.sisa}
                    </td>
                    <td data-label="Status" style={{ padding: '12px 20px' }}>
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
