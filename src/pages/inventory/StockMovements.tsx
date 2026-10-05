import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface StockMovementsVals {
  branchLabel: string;
  onMutExport: () => void;
  mutStats: { label: string; value: string; note: string }[];
  mutPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  mutQuery: string;
  onMutQuery: (e: FieldEvent) => void;
  mutRows: {
    date: string;
    ref: string;
    name: string;
    code: string;
    loc: string;
    by: string;
    typeLabel: string;
    typeStyle: string;
    qty: string;
    qtyStyle: string;
    saldo: string;
    saldoMuted: boolean;
    rowStyle: string;
  }[];
  mutListEmpty: boolean;
}

export function StockMovements({ v }: { v: StockMovementsVals }) {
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Mutasi Stok</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Kartu stok &amp; riwayat pergerakan barang · {v.branchLabel}
          </p>
        </div>
        <button
          onClick={v.onMutExport}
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
          Export Kartu Stok
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.mutStats.map((s, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: -0.5,
                marginTop: 9,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 6 }}>{s.note}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'flex',
            gap: 4,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 9,
            padding: 4,
            flexWrap: 'wrap',
          }}
        >
          {v.mutPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.mutQuery}
          onChange={v.onMutQuery}
          placeholder="Cari referensi atau nama barang..."
          style={{
            marginLeft: 'auto',
            minWidth: 260,
            fontFamily: 'inherit',
            fontSize: 13,
            padding: '9px 13px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
          }}
        />
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1040 }}>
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
                    width: 120,
                  }}
                >
                  Tanggal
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
                    width: 160,
                  }}
                >
                  Referensi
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
                  Barang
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
                  Lokasi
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
                    width: 90,
                  }}
                >
                  Qty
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
                    width: 100,
                  }}
                >
                  Saldo
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                    width: 130,
                  }}
                >
                  Oleh
                </th>
              </tr>
            </thead>
            <tbody>
              {v.mutRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td
                    style={{ padding: '11px 20px', fontSize: 12.5, color: '#64748B', whiteSpace: 'nowrap' }}
                  >
                    {r.date}
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#3B5BF6',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.ref}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                      {r.code}
                    </div>
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <span style={css(r.typeStyle)}>{r.typeLabel}</span>
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#475569' }}>{r.loc}</td>
                  <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                    <span style={css(r.qtyStyle)}>{r.qty}</span>
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: '#1E293B',
                    }}
                  >
                    {r.saldo}
                  </td>
                  <td style={{ padding: '11px 20px', fontSize: 12, color: '#64748B', whiteSpace: 'nowrap' }}>
                    {r.by}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.mutListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada mutasi yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 5 }}>Coba ubah filter tipe, kata kunci, atau branch.</div>
          </div>
        )}
      </div>
    </div>
  );
}
