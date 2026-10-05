import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface InventoryListVals {
  branchLabel: string;
  onAddItem: () => void;
  invQuery: string;
  onInvQuery: (e: FieldEvent) => void;
  invCat: string;
  onInvCat: (e: FieldEvent) => void;
  catSelOptions: { value: string; label: string }[];
  invCount: number;
  invRows: {
    marginPct: string;
    marginTarget: string;
    marginStyle: string;
    code: string;
    name: string;
    cat: string;
    uom: string;
    qty: string;
    cost: string;
    value: string;
    reorder: string;
    status: string;
    rowStyle: string;
    badgeStyle: string;
    onDetail: () => void;
    onMutasi: () => void;
  }[];
  invEmpty: boolean;
}

export function InventoryList({ v }: { v: InventoryListVals }) {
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Listing Inventory</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Kelola seluruh stok barang · {v.branchLabel}
          </p>
        </div>
        <button
          onClick={v.onAddItem}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            background: '#3B5BF6',
            color: '#fff',
            border: 'none',
            borderRadius: 7,
            padding: '10px 16px',
            fontFamily: 'inherit',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: 16, lineHeight: '1' }}>+</span>
          Tambah Item
        </button>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
        <input
          value={v.invQuery}
          onChange={v.onInvQuery}
          placeholder="Cari kode atau nama item..."
          style={{
            flex: 1,
            maxWidth: 340,
            fontFamily: 'inherit',
            fontSize: 13,
            padding: '9px 13px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
          }}
        />
        <select
          value={v.invCat}
          onChange={v.onInvCat}
          style={{
            fontFamily: 'inherit',
            fontSize: 13,
            padding: '9px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
            cursor: 'pointer',
          }}
        >
          {v.catSelOptions.map((o, i) => (
            <option key={i} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <div
          style={{
            marginLeft: 'auto',
            fontSize: 12.5,
            color: '#94A3B8',
            fontFamily: "'JetBrains Mono',monospace",
          }}
        >
          {v.invCount} item
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 980 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 18px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Kode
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
                  Nama Item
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
                  Kategori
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
                  UOM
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
                  }}
                >
                  Avg Cost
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
                  Total Value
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
                  Margin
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
                  Reorder Pt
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
                    padding: '11px 18px',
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
              {v.invRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td
                    style={{
                      padding: '11px 18px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#3B5BF6',
                      fontWeight: 500,
                    }}
                  >
                    {r.code}
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 13, fontWeight: 500 }}>{r.name}</td>
                  <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B' }}>{r.cat}</td>
                  <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#64748B' }}>{r.uom}</td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                    }}
                  >
                    {r.qty}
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
                    {r.cost}
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      fontWeight: 500,
                    }}
                  >
                    {r.value}
                  </td>
                  <td style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <span style={css(r.marginStyle)}>{r.marginPct}</span>
                    <div
                      style={{
                        fontSize: 10.5,
                        color: '#94A3B8',
                        marginTop: 3,
                        fontFamily: "'JetBrains Mono',monospace",
                      }}
                    >
                      target {r.marginTarget}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: '11px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12.5,
                      color: '#94A3B8',
                    }}
                  >
                    {r.reorder}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <span style={css(r.badgeStyle)}>{r.status}</span>
                  </td>
                  <td style={{ padding: '11px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={r.onMutasi}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#3B5BF6',
                        fontFamily: 'inherit',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 6px',
                      }}
                    >
                      Mutasi
                    </button>{' '}
                    <button
                      onClick={r.onDetail}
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
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.invEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada item yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 5 }}>Coba ubah kata kunci atau filter kategori.</div>
          </div>
        )}
      </div>
    </div>
  );
}
