import { css } from '../../lib/css';
import type { StatCard } from '../view-types';

export interface ItemDetailVals {
  diHeader: {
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
  gotoInvFromDetail: () => void;
  diEdit: () => void;
  diOpenMutasi: () => void;
  diInfo: StatCard[];
  diPricing: StatCard[];
  diStats: StatCard[];
  diHasMoves: boolean;
  diMoves: {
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
  diNoMoves: boolean;
}

export function ItemDetail({ v }: { v: ItemDetailVals }) {
  const { diHeader } = v;
  if (!diHeader) return null;
  return (
    <div>
      <button
        onClick={v.gotoInvFromDetail}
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={css(diHeader.avatarStyle)}>{diHeader.abbr}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>
                {diHeader.name}
              </h1>
              <span style={css(diHeader.catStyle)}>{diHeader.cat}</span>
              <span style={css(diHeader.statusStyle)}>{diHeader.statusLabel}</span>
            </div>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 13,
                color: '#94A3B8',
                fontFamily: "'JetBrains Mono',monospace",
              }}
            >
              {diHeader.code} · satuan {diHeader.uom}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.diEdit}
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
            Edit Item
          </button>
          <button
            onClick={v.diOpenMutasi}
            style={{
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '10px 18px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Buka Kartu Stok
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Informasi Item</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {v.diInfo.map((f, i) => (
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
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Harga &amp; Margin</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {v.diPricing.map((f, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 }}
                >
                  <span style={{ color: '#94A3B8' }}>{f.label}</span>
                  <span
                    style={{ fontWeight: 500, textAlign: 'right', fontFamily: "'JetBrains Mono',monospace" }}
                  >
                    {f.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
            {v.diStats.map((s, i) => (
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
              <span style={{ fontSize: 14, fontWeight: 600 }}>Mutasi Terakhir</span>
              <button
                onClick={v.diOpenMutasi}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#3B5BF6',
                  fontFamily: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Lihat kartu stok →
              </button>
            </div>
            {v.diHasMoves ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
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
                    {v.diMoves.map((r, i) => (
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
            {v.diNoMoves ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: '#64748B' }}>
                  Belum ada mutasi untuk item ini
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
