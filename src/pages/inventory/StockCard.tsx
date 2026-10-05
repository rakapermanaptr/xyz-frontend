import { css } from '../../lib/css';
import type { StatCard } from '../view-types';

export interface StockCardVals {
  miHeader: {
    code: string;
    name: string;
    cat: string;
    uom: string;
    abbr: string;
    statusLabel: string;
    avatarStyle: string;
    catStyle: string;
    statusStyle: string;
  } | null;
  gotoInvFromMutasi: () => void;
  miStats: StatCard[];
  miPanel: React.ReactNode;
  miHasMoves: boolean;
  miMoves: {
    date: string;
    ref: string;
    loc: string;
    by: string;
    typeLabel: string;
    typeStyle: string;
    qty: string;
    qtyStyle: string;
    saldo: string;
    rowStyle: string;
  }[];
  miNoMoves: boolean;
}

export function StockCard({ v }: { v: StockCardVals }) {
  const { miHeader } = v;
  if (!miHeader) return null;
  return (
    <div>
      <button
        onClick={v.gotoInvFromMutasi}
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
        ← Kembali ke listing inventory
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div style={css(miHeader.avatarStyle)}>{miHeader.abbr}</div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>{miHeader.name}</h1>
            <span style={css(miHeader.catStyle)}>{miHeader.cat}</span>
            <span style={css(miHeader.statusStyle)}>{miHeader.statusLabel}</span>
          </div>
          <p
            style={{
              margin: '4px 0 0',
              fontSize: 13,
              color: '#94A3B8',
              fontFamily: "'JetBrains Mono',monospace",
            }}
          >
            {miHeader.code} · satuan {miHeader.uom}
          </p>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {v.miStats.map((s, i) => (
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
      {v.miPanel}
      <div>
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
            <span style={{ fontSize: 14, fontWeight: 600 }}>Riwayat Mutasi</span>
            <span style={{ fontSize: 12, color: '#94A3B8' }}>kartu stok · semua cabang</span>
          </div>
          {v.miHasMoves ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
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
                        width: 108,
                      }}
                    >
                      Tanggal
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
                      Referensi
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
                      Tipe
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
                      Lokasi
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
                        width: 84,
                      }}
                    >
                      Qty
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
                        width: 84,
                      }}
                    >
                      Saldo
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {v.miMoves.map((r, i) => (
                    <tr key={i} style={css(r.rowStyle)}>
                      <td
                        style={{
                          padding: '11px 20px',
                          fontSize: 12.5,
                          color: '#64748B',
                          whiteSpace: 'nowrap',
                        }}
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
                        <span style={css(r.typeStyle)}>{r.typeLabel}</span>
                      </td>
                      <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#475569' }}>{r.loc}</td>
                      <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                        <span style={css(r.qtyStyle)}>{r.qty}</span>
                      </td>
                      <td
                        style={{
                          padding: '11px 20px',
                          textAlign: 'right',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: 12.5,
                          fontWeight: 500,
                          color: '#1E293B',
                        }}
                      >
                        {r.saldo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {v.miNoMoves ? (
            <div style={{ padding: 44, textAlign: 'center', color: '#94A3B8' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Belum ada mutasi</div>
              <div style={{ fontSize: 13, marginTop: 5 }}>
                Belum ada pergerakan stok tercatat untuk item ini.
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
