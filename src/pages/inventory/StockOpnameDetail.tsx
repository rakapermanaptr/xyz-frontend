import type { ReactNode } from 'react';
import type { FieldEvent } from '../../logic/types';
import { css } from '../../lib/css';

export interface StockOpnameDetailVals {
  opnD: {
    code: string;
    statusLabel: string;
    wh: string;
    date: string;
    by: string;
    branch: string;
    badgeStyle: string;
    rows: {
      code: string;
      name: string;
      uom: string;
      sysQty: string;
      phys: string;
      editable: boolean;
      count: string;
      countStyle: string;
      onCount: (_e: FieldEvent) => void;
      selFmt: string;
      valFmt: string;
      rowStyle: string;
      selStyle: string;
    }[];
    isEmpty: boolean;
    actions: ReactNode;
    panel: ReactNode;
    notice: ReactNode;
    history: ReactNode;
    steps: {
      label: string;
      icon: string;
      hasConnector: boolean;
      wrapStyle: string;
      circleStyle: string;
      labelStyle: string;
      connectorStyle: string;
    }[];
    countedFmt: string;
    varCntFmt: string;
    varValFmt: string;
    varValColor: string;
  } | null;
  gotoOpnList: () => void;
}

export function StockOpnameDetail({ v }: { v: StockOpnameDetailVals }) {
  const { opnD } = v;
  if (!opnD) return null;
  return (
    <div>
      <button
        onClick={v.gotoOpnList}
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
              {opnD.code}
            </h1>
            <span style={css(opnD.badgeStyle)}>{opnD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {opnD.wh} · {opnD.date}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>{opnD.actions}</div>
      </div>
      {opnD.notice}
      {opnD.steps.length > 0 && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '16px 22px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {opnD.steps.map((st, i) => (
            <div key={i} style={{ ...css(st.wrapStyle), display: 'flex', alignItems: 'center', gap: 9 }}>
              <span style={css(st.circleStyle)}>{st.icon}</span>
              <span style={css(st.labelStyle)}>{st.label}</span>
              {st.hasConnector && <span style={css(st.connectorStyle)} />}
            </div>
          ))}
        </div>
      )}
      {opnD.panel}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 16 }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 18px' }}
        >
          <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>Item Dihitung</div>
          <div
            style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 18, fontWeight: 600, marginTop: 9 }}
          >
            {opnD.countedFmt}
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 18px' }}
        >
          <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>Item Selisih</div>
          <div
            style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 18, fontWeight: 600, marginTop: 9 }}
          >
            {opnD.varCntFmt}
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 18px' }}
        >
          <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>Nilai Penyesuaian</div>
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: 18,
              fontWeight: 600,
              marginTop: 9,
              color: opnD.varValColor,
            }}
          >
            {opnD.varValFmt}
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 18px' }}
        >
          <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>Petugas</div>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 11 }}>{opnD.by}</div>
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
        >
          Hasil Hitung Fisik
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
                Item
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
                Stok Sistem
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
                Hitung Fisik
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
                Selisih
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
                Nilai Selisih
              </th>
            </tr>
          </thead>
          <tbody>
            {opnD.rows.map((r, i) => (
              <tr key={i} style={css(r.rowStyle)}>
                <td style={{ padding: '11px 20px' }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                    {r.code} · {r.uom}
                  </div>
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12.5,
                    color: '#64748B',
                  }}
                >
                  {r.sysQty}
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
                  {r.editable ? (
                    <input
                      value={r.count}
                      onChange={r.onCount}
                      inputMode="decimal"
                      placeholder="—"
                      style={css(r.countStyle)}
                    />
                  ) : (
                    r.phys
                  )}
                </td>
                <td style={{ padding: '11px 12px' }}>
                  <div style={css(r.selStyle)}>{r.selFmt}</div>
                </td>
                <td
                  style={{
                    padding: '11px 20px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12,
                    color: '#64748B',
                  }}
                >
                  {r.valFmt}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {opnD.isEmpty && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
            Sesi opname ini belum dimulai — stok sistem dikunci saat hitung fisik dimulai.
          </div>
        )}
      </div>
      {opnD.history}
    </div>
  );
}
