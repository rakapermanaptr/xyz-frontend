import { Fragment } from 'react';
import { css } from '../../lib/css';

export interface ProfitLossVals {
  reportPeriodLabel: string;
  branchLabel: string;
  onPnlExport: () => void;
  pnlCards: { label: string; value: string; sub: string; c: string }[];
  pnlCurLabel: string;
  pnlPrevLabel: string;
  pnlGroups: {
    head: string | null;
    rows:
      | never[]
      | {
          label: string;
          cur: string;
          prev: string;
          pct: string;
          delta: string;
          deltaStyle: string;
          indent: boolean;
          labelStyle: string;
          rowStyle: string;
        }[];
    total: {
      label: string;
      cur: string;
      prev: string;
      pct: string;
      delta: string;
      deltaStyle: string;
      indent: boolean;
      labelStyle: string;
      rowStyle: string;
    };
    totalRowStyle: string;
    totalLabelStyle: string;
  }[];
  pnlNet: {
    label: string;
    cur: string;
    prev: string;
    pct: string;
    delta: string;
    deltaStyle: string;
    indent: boolean;
    labelStyle: string;
    rowStyle: string;
  };
}

export function ProfitLoss({ v }: { v: ProfitLossVals }) {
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Laporan Laba Rugi</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Profit &amp; Loss · Periode {v.reportPeriodLabel} · {v.branchLabel}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.onPnlExport}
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
            Export PDF
          </button>
          <button
            onClick={v.onPnlExport}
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
            Export Excel
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.pnlCards.map((c, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '17px 18px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: c.c }} />
            <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>{c.label}</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 19,
                fontWeight: 600,
                letterSpacing: -0.5,
                marginTop: 9,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {c.value}
            </div>
            <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 6 }}>{c.sub}</div>
          </div>
        ))}
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 780 }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #EEF2F6' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Keterangan
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#1E293B',
                    width: 170,
                  }}
                >
                  {v.pnlCurLabel}
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#94A3B8',
                    width: 170,
                  }}
                >
                  {v.pnlPrevLabel}
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#94A3B8',
                    width: 120,
                  }}
                >
                  % Pdptn
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#94A3B8',
                    width: 110,
                  }}
                >
                  M/M
                </th>
              </tr>
            </thead>
            <tbody>
              {v.pnlGroups.map((g, i) => (
                <Fragment key={i}>
                  {g.head ? (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          padding: '13px 16px 5px',
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: 0.6,
                          color: '#94A3B8',
                        }}
                      >
                        {g.head}
                      </td>
                    </tr>
                  ) : null}
                  {g.rows.map((r, j) => (
                    <tr key={j} style={css(r.rowStyle)}>
                      <td style={css(r.labelStyle)}>{r.label}</td>
                      <td
                        style={{
                          padding: '9px 12px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12.5,
                          color: '#1E293B',
                        }}
                      >
                        {r.cur}
                      </td>
                      <td
                        style={{
                          padding: '9px 12px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12,
                          color: '#94A3B8',
                        }}
                      >
                        {r.prev}
                      </td>
                      <td
                        style={{
                          padding: '9px 12px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12,
                          color: '#94A3B8',
                        }}
                      >
                        {r.pct}
                      </td>
                      <td style={{ padding: '9px 16px', textAlign: 'right' }}>
                        <span style={css(r.deltaStyle)}>{r.delta}</span>
                      </td>
                    </tr>
                  ))}
                  <tr style={css(g.totalRowStyle)}>
                    <td style={css(g.totalLabelStyle)}>{g.total.label}</td>
                    <td
                      style={{
                        padding: '11px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#1E293B',
                      }}
                    >
                      {g.total.cur}
                    </td>
                    <td
                      style={{
                        padding: '11px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      {g.total.prev}
                    </td>
                    <td
                      style={{
                        padding: '11px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#64748B',
                      }}
                    >
                      {g.total.pct}
                    </td>
                    <td style={{ padding: '11px 16px', textAlign: 'right' }}>
                      <span style={css(g.total.deltaStyle)}>{g.total.delta}</span>
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#0F1C2E', color: '#fff' }}>
                <td style={{ padding: '14px 16px', fontSize: 13.5, fontWeight: 700 }}>{v.pnlNet.label}</td>
                <td
                  style={{
                    padding: '14px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#86EFAC',
                  }}
                >
                  {v.pnlNet.cur}
                </td>
                <td
                  style={{
                    padding: '14px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: '#93C5FD',
                  }}
                >
                  {v.pnlNet.prev}
                </td>
                <td
                  style={{
                    padding: '14px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: '#93C5FD',
                  }}
                >
                  {v.pnlNet.pct}
                </td>
                <td
                  style={{
                    padding: '14px 16px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#86EFAC',
                  }}
                >
                  {v.pnlNet.delta}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
