import { Fragment } from 'react';
import { css } from '../../lib/css';
import { Icon } from '../../shared/ui/Icon';

export interface BalanceSheetVals {
  reportPeriodLabel: string;
  branchLabel: string;
  onExportPdf: () => void;
  onExportExcel: () => void;
  bsBalanced: boolean;
  bsTotalAset: string;
  bsCards: { label: string; value: string; sub: string; c: string }[];
  bsAssetSecs: {
    group: string;
    rows: { label: string; val: string; rowStyle: string }[];
    subtotal: string;
    subtotalRaw: number;
  }[];
  bsLiabEqSecs: {
    group: string;
    rows: { label: string; val: string; rowStyle: string }[];
    subtotal: string;
    subtotalRaw: number;
  }[];
  bsTotalLE: string;
}

export function BalanceSheet({ v }: { v: BalanceSheetVals }) {
  return (
    <div>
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
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            Neraca / Balance Sheet
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Posisi keuangan per {v.reportPeriodLabel} · {v.branchLabel}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.onExportPdf}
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
            Export PDF
          </button>
          <button
            onClick={v.onExportExcel}
            style={{
              background: '#fff',
              color: '#3B5BF6',
              border: '1px solid #C7D2FE',
              borderRadius: 8,
              padding: '10px 16px',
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
      {v.bsBalanced && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: '#DCFCE7',
            border: '1px solid #86EFAC',
            borderRadius: 8,
            padding: '10px 16px',
            marginBottom: 16,
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#16A34A',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            <Icon name="check" size={14} stroke={2} />
          </span>
          <span style={{ fontSize: 13, color: '#15803D', fontWeight: 500 }}>
            Neraca seimbang — Total Aset = Total Kewajiban + Ekuitas (<strong>{v.bsTotalAset}</strong>
            ).
          </span>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.bsCards.map((c, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 20px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: c.c }} />
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{c.label}</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                marginTop: 8,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {c.value}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>{c.sub}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 1fr 1fr)', gap: 16, alignItems: 'start' }}>
        {/* ASET */}
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{
              padding: '12px 20px',
              background: '#F8FAFC',
              borderBottom: '1px solid #EEF2F6',
              fontSize: 14,
              fontWeight: 600,
              color: '#0F1C2E',
            }}
          >
            AKTIVA / ASET
          </div>
          {v.bsAssetSecs.map((sec, i) => (
            <Fragment key={i}>
              <div
                style={{
                  padding: '12px 20px 4px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#94A3B8',
                }}
              >
                {sec.group}
              </div>
              {sec.rows.map((r, j) => (
                <div
                  key={j}
                  style={{
                    ...css(r.rowStyle),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 20px',
                  }}
                >
                  <span style={{ fontSize: 13, color: '#475569' }}>{r.label}</span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#1E293B',
                      fontWeight: 500,
                    }}
                  >
                    {r.val}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 20px',
                  background: '#F8FAFC',
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
                  Subtotal {sec.group}
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#1E293B',
                  }}
                >
                  {sec.subtotal}
                </span>
              </div>
            </Fragment>
          ))}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 20px',
              background: '#0F1C2E',
              color: '#fff',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600 }}>TOTAL ASET</span>
            <span
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 14,
                fontWeight: 600,
                color: '#93C5FD',
              }}
            >
              {v.bsTotalAset}
            </span>
          </div>
        </div>
        {/* KEWAJIBAN + EKUITAS */}
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{
              padding: '12px 20px',
              background: '#F8FAFC',
              borderBottom: '1px solid #EEF2F6',
              fontSize: 14,
              fontWeight: 600,
              color: '#0F1C2E',
            }}
          >
            PASIVA / KEWAJIBAN &amp; EKUITAS
          </div>
          {v.bsLiabEqSecs.map((sec, i) => (
            <Fragment key={i}>
              <div
                style={{
                  padding: '12px 20px 4px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#94A3B8',
                }}
              >
                {sec.group}
              </div>
              {sec.rows.map((r, j) => (
                <div
                  key={j}
                  style={{
                    ...css(r.rowStyle),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 20px',
                  }}
                >
                  <span style={{ fontSize: 13, color: '#475569' }}>{r.label}</span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#1E293B',
                      fontWeight: 500,
                    }}
                  >
                    {r.val}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 20px',
                  background: '#F8FAFC',
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
                  Subtotal {sec.group}
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#1E293B',
                  }}
                >
                  {sec.subtotal}
                </span>
              </div>
            </Fragment>
          ))}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 20px',
              background: '#0F1C2E',
              color: '#fff',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600 }}>TOTAL PASIVA</span>
            <span
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 14,
                fontWeight: 600,
                color: '#93C5FD',
              }}
            >
              {v.bsTotalLE}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
