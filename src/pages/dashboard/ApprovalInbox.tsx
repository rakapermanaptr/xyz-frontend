import { css } from '../../lib/css';

export interface ApprovalInboxVals {
  perluRoleName: string;
  perluRoleLabel: string;
  perluCount: number;
  perluEmpty: boolean;
  perluHasRows: boolean;
  perluSummary: { type: string; count: number }[];
  perluRows: {
    code: string;
    typeLabel: string;
    party: string;
    branch: string;
    total: string;
    statusLabel: string;
    rowStyle: string;
    badgeStyle: string;
    isApprover: boolean;
    isRej: boolean;
    onOpen: () => void;
    onApprove: () => void;
    onReject: () => void;
    onResubmit: () => void;
  }[];
}

export function ApprovalInbox({ v }: { v: ApprovalInboxVals }) {
  return (
    <div>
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Perlu Tindakan</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Dokumen yang menunggu tindakan {v.perluRoleName} · {v.perluRoleLabel}
          </p>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '9px 16px',
          }}
        >
          <span style={{ fontSize: 11.5, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.4 }}>
            Total Antrian
          </span>
          <span
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: 18,
              fontWeight: 600,
              color: '#3B5BF6',
            }}
          >
            {v.perluCount}
          </span>
        </div>
      </div>
      {v.perluEmpty && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: 56,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: '#DCFCE7',
              color: '#15803D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              fontWeight: 700,
              margin: '0 auto 14px',
            }}
          >
            ✓
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>
            Tidak ada dokumen yang menunggu Anda
          </div>
          <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 5 }}>
            Semua dokumen untuk peran ini sudah tertangani. Ganti role di kanan atas untuk melihat antrean
            peran lain.
          </div>
        </div>
      )}
      {v.perluHasRows ? (
        <div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            {v.perluSummary.map((s, i) => (
              <div
                key={i}
                style={{
                  background: '#fff',
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  padding: '9px 15px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 600, color: '#475569' }}>{s.type}</span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#3B5BF6',
                  }}
                >
                  {s.count}
                </span>
              </div>
            ))}
          </div>
          <div
            style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 920 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC' }}>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '11px 20px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Dokumen
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '11px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Tipe
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '11px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Pihak
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '11px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Branch
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '11px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Nilai
                    </th>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '11px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '11px 20px',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.4,
                        color: '#64748B',
                      }}
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {v.perluRows.map((r, i) => (
                    <tr key={i} style={css(r.rowStyle)}>
                      <td
                        style={{
                          padding: '11px 20px',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12.5,
                          color: '#3B5BF6',
                          fontWeight: 500,
                        }}
                      >
                        {r.code}
                      </td>
                      <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{r.typeLabel}</td>
                      <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#475569' }}>{r.party}</td>
                      <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B' }}>{r.branch}</td>
                      <td
                        style={{
                          padding: '11px 12px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12.5,
                          fontWeight: 500,
                        }}
                      >
                        {r.total}
                      </td>
                      <td style={{ padding: '11px 12px' }}>
                        <span style={css(r.badgeStyle)}>{r.statusLabel}</span>
                      </td>
                      <td style={{ padding: '9px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            gap: 5,
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            flexWrap: 'wrap',
                          }}
                        >
                          <button
                            onClick={r.onOpen}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#64748B',
                              fontFamily: 'inherit',
                              fontSize: 12.5,
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: '4px 6px',
                            }}
                          >
                            Buka
                          </button>
                          {r.isApprover && (
                            <button
                              onClick={r.onApprove}
                              style={{
                                background: '#16A34A',
                                border: 'none',
                                color: '#fff',
                                fontFamily: 'inherit',
                                fontSize: 12.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '5px 11px',
                                borderRadius: 6,
                              }}
                            >
                              Setujui
                            </button>
                          )}
                          {r.isApprover && (
                            <button
                              onClick={r.onReject}
                              style={{
                                background: '#FEE2E2',
                                border: 'none',
                                color: '#DC2626',
                                fontFamily: 'inherit',
                                fontSize: 12.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '5px 11px',
                                borderRadius: 6,
                              }}
                            >
                              Tolak
                            </button>
                          )}
                          {r.isRej && (
                            <button
                              onClick={r.onResubmit}
                              style={{
                                background: '#FEF3C7',
                                border: 'none',
                                color: '#B45309',
                                fontFamily: 'inherit',
                                fontSize: 12.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '5px 11px',
                                borderRadius: 6,
                              }}
                            >
                              Revisi &amp; Resubmit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
