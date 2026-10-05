import { Fragment } from 'react';
import { css } from '../../lib/css';

export interface DashboardVals {
  subtitle: string;
  period: string;
  periodOptions: { value: string; label: string }[];
  onPeriod: (e: { target: { value: string } }) => void;
  branchPills: { label: string; style: string; onClick: () => void }[];
  cards: {
    label: string;
    value: string;
    delta: string;
    deltaNote: string;
    dotStyle: string;
    deltaStyle: string;
  }[];
  showPerlu: boolean;
  perluCount: number;
  perluRoleLabel: string;
  gotoPerlu: () => void;
  perluEmpty: boolean;
  perluHasRows: boolean;
  perluTop: {
    code: string;
    typeLabel: string;
    party: string;
    badgeStyle: string;
    statusLabel: string;
    onOpen: () => void;
  }[];
  chart: {
    revPoly: string;
    cogsPoly: string;
    revArea: string;
    revDots: { cx: string; cy: string }[];
    xLabels: { x: string; label: string }[];
    yTicks: { y: string; ty: string; label: string }[];
  };
  reorderCount: number;
  reorderAlerts: {
    name: string;
    qty: string;
    min: string;
    status: string;
    iconStyle: string;
    badgeStyle: string;
  }[];
  reorderEmpty: boolean;
  gotoInventory: (() => void) | null;
  topItems: { code: string; name: string; qty: string; rowStyle: string }[];
  topEmpty: boolean;
}

export function Dashboard({ v }: { v: DashboardVals }) {
  return (
    <div>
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
          <h1
            style={{
              margin: 0,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: -0.3,
            }}
          >
            Dashboard
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>{v.subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select
            aria-label="Periode"
            value={v.period}
            onChange={v.onPeriod}
            style={{
              fontFamily: 'inherit',
              fontSize: 12.5,
              fontWeight: 600,
              color: '#334155',
              padding: '8px 10px',
              border: '1px solid #E2E8F0',
              borderRadius: 9,
              background: '#fff',
            }}
          >
            {v.periodOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {v.branchPills.length > 0 && (
            <div
              style={{
                display: 'flex',
                gap: 6,
                background: '#fff',
                border: '1px solid #E2E8F0',
                borderRadius: 9,
                padding: 4,
              }}
            >
              {v.branchPills.map((p, i) => (
                <button key={i} onClick={p.onClick} style={css(p.style)}>
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* summary cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: 16,
          marginBottom: 18,
        }}
      >
        {v.cards.map((c, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '17px 18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>{c.label}</span>
              <span style={css(c.dotStyle)} />
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 19,
                fontWeight: 600,
                letterSpacing: -0.6,
                marginTop: 11,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {c.value}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
              }}
            >
              <span style={css(c.deltaStyle)}>{c.delta}</span>
              <span style={{ fontSize: 11.5, color: '#94A3B8' }}>{c.deltaNote}</span>
            </div>
          </div>
        ))}
      </div>
      {/* perlu tindakan widget */}
      {v.showPerlu && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '18px 20px',
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: '#EEF2FF',
                  color: '#3B5BF6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                }}
              >
                🔔
              </span>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>Perlu Tindakan Anda</div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 1 }}>
                  {v.perluCount} dokumen menunggu tindakan {v.perluRoleLabel}
                </div>
              </div>
            </div>
            <button
              onClick={v.gotoPerlu}
              style={{
                background: '#3B5BF6',
                color: '#fff',
                border: 'none',
                borderRadius: 7,
                padding: '9px 15px',
                fontFamily: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Lihat Semua
            </button>
          </div>
          {v.perluEmpty && (
            <div style={{ fontSize: 13, color: '#94A3B8', padding: '6px 0' }}>
              Tidak ada dokumen yang menunggu Anda saat ini.
            </div>
          )}
          {v.perluHasRows ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {v.perluTop.map((r, i) => (
                <button
                  key={i}
                  onClick={r.onOpen}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    width: '100%',
                    textAlign: 'left',
                    background: '#F8FAFC',
                    border: '1px solid #EEF2F6',
                    borderRadius: 9,
                    padding: '10px 14px',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#3B5BF6',
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {r.code}
                  </span>
                  <span
                    style={{
                      fontSize: 12.5,
                      color: '#475569',
                      flex: 1,
                      minWidth: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {r.typeLabel} · {r.party}
                  </span>
                  <span style={css(r.badgeStyle)}>{r.statusLabel}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.55fr 1fr',
          gap: 16,
          marginBottom: 18,
        }}
      >
        {/* chart */}
        <div
          style={{
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}
          >
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 600 }}>Revenue vs COGS</div>
              <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
                6 bulan terakhir (dalam juta IDR)
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  color: '#64748B',
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 3,
                    borderRadius: 2,
                    background: '#3B5BF6',
                  }}
                />
                Revenue
              </span>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  color: '#64748B',
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 3,
                    borderRadius: 2,
                    background: '#94A3B8',
                  }}
                />
                COGS
              </span>
            </div>
          </div>
          <svg viewBox="0 0 640 240" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <linearGradient id="revgrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B5BF6" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#3B5BF6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {v.chart.yTicks.map((t, i) => (
              <Fragment key={i}>
                <line x1="50" x2="626" y1={t.y} y2={t.y} stroke="#EEF2F6" strokeWidth="1" />
                <text
                  x="42"
                  y={t.ty}
                  textAnchor="end"
                  fontSize="10.5"
                  fill="#94A3B8"
                  fontFamily="JetBrains Mono"
                >
                  {t.label}
                </text>
              </Fragment>
            ))}
            <path d={v.chart.revArea} fill="url(#revgrad)" />
            <polyline
              points={v.chart.cogsPoly}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            <polyline
              points={v.chart.revPoly}
              fill="none"
              stroke="#3B5BF6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {v.chart.revDots.map((d, i) => (
              <circle key={i} cx={d.cx} cy={d.cy} r="3.5" fill="#fff" stroke="#3B5BF6" strokeWidth="2" />
            ))}
            {v.chart.xLabels.map((x, i) => (
              <text
                key={i}
                x={x.x}
                y="233"
                textAnchor="middle"
                fontSize="11"
                fill="#94A3B8"
                fontFamily="Inter"
              >
                {x.label}
              </text>
            ))}
          </svg>
        </div>
        {/* reorder alerts */}
        <div
          style={{
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 13,
            }}
          >
            <div style={{ fontSize: 14.5, fontWeight: 600 }}>Reorder Alert</div>
            <span
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 11,
                fontWeight: 600,
                color: '#D97706',
                background: '#FEF3C7',
                padding: '3px 8px',
                borderRadius: 20,
              }}
            >
              {v.reorderCount} item
            </span>
          </div>
          {v.reorderEmpty && (
            <div style={{ fontSize: 13, color: '#94A3B8', padding: '6px 0' }}>
              Semua item aktif di atas titik pemesanan ulang.
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {v.reorderAlerts.map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                <span style={css(r.iconStyle)} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {r.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: '#94A3B8',
                      fontFamily: "'JetBrains Mono',monospace",
                    }}
                  >
                    Stok {r.qty} / min {r.min}
                  </div>
                </div>
                <span style={css(r.badgeStyle)}>{r.status}</span>
              </div>
            ))}
          </div>
          {v.gotoInventory && (
            <button
              onClick={v.gotoInventory}
              style={{
                marginTop: 'auto',
                paddingTop: 14,
                background: 'none',
                border: 'none',
                color: '#3B5BF6',
                fontFamily: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              Lihat semua inventory →
            </button>
          )}
        </div>
      </div>
      {/* top moving items */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '15px 20px 13px',
            borderBottom: '1px solid #EEF2F6',
            fontSize: 14.5,
            fontWeight: 600,
          }}
        >
          Top 5 Item Paling Banyak Keluar
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr
              style={{
                background: '#F8FAFC',
                color: '#64748B',
                fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: 0.4,
              }}
            >
              <th
                style={{
                  textAlign: 'left',
                  fontWeight: 600,
                  padding: '9px 20px',
                }}
              >
                Kode
              </th>
              <th
                style={{
                  textAlign: 'left',
                  fontWeight: 600,
                  padding: '9px 12px',
                }}
              >
                Nama Item
              </th>
              <th
                style={{
                  textAlign: 'right',
                  fontWeight: 600,
                  padding: '9px 20px',
                }}
              >
                Qty Keluar
              </th>
            </tr>
          </thead>
          <tbody>
            {v.topItems.map((t, i) => (
              <tr key={i} style={css(t.rowStyle)}>
                <td
                  style={{
                    padding: '11px 20px',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#3B5BF6',
                    fontWeight: 500,
                  }}
                >
                  {t.code}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {t.name}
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
                  {t.qty}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {v.topEmpty && (
          <div style={{ padding: '22px 20px', fontSize: 13, color: '#94A3B8' }}>
            Belum ada barang keluar pada periode ini.
          </div>
        )}
      </div>
    </div>
  );
}
