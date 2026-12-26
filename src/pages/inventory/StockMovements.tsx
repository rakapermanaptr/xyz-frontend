import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface StockMovementsVals {
  branchLabel: string;
  onMutExport: () => void;
  mutExportBusy: boolean;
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
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Mutasi Stok</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Kartu stok &amp; riwayat pergerakan barang · {v.branchLabel}
          </p>
        </div>
        <button
          onClick={v.onMutExport}
          disabled={v.mutExportBusy}
          style={{
            opacity: v.mutExportBusy ? 0.6 : 1,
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
          {v.mutExportBusy ? 'Menyiapkan…' : 'Export Excel'}
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.mutStats.map((s, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 20px',
            }}
          >
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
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
              {s.value}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>{s.note}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'flex',
            gap: 4,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            padding: 4,
            maxWidth: '100%',
            overflowX: 'auto',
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
            padding: '8px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
          }}
        />
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1040 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 120,
                  }}
                >
                  Tanggal
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 160,
                  }}
                >
                  Referensi
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Barang
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Tipe
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Lokasi
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 90,
                  }}
                >
                  Qty
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 100,
                  }}
                >
                  Saldo
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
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
                  <td data-label="Tanggal"
                    style={{ padding: '12px 20px', fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}
                  >
                    {r.date}
                  </td>
                  <td data-label="Referensi"
                    style={{
                      padding: '12px 12px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      color: '#3B5BF6',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.ref}
                  </td>
                  <td data-label="Barang" style={{ padding: '12px 12px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                      {r.code}
                    </div>
                  </td>
                  <td data-label="Tipe" style={{ padding: '12px 12px' }}>
                    <span style={css(r.typeStyle)}>{r.typeLabel}</span>
                  </td>
                  <td data-label="Lokasi" style={{ padding: '12px 12px', fontSize: 13, color: '#475569' }}>{r.loc}</td>
                  <td data-label="Qty" style={{ padding: '12px 12px', textAlign: 'right' }}>
                    <span style={css(r.qtyStyle)}>{r.qty}</span>
                  </td>
                  <td data-label="Saldo"
                    style={{
                      padding: '12px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#1E293B',
                    }}
                  >
                    {r.saldo}
                  </td>
                  <td data-label="Oleh" style={{ padding: '12px 20px', fontSize: 12, color: '#64748B', whiteSpace: 'nowrap' }}>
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
            <div style={{ fontSize: 13, marginTop: 4 }}>Coba ubah filter tipe, kata kunci, atau branch.</div>
          </div>
        )}
      </div>
    </div>
  );
}
