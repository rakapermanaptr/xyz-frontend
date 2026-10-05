import type { ReactNode } from 'react';
import type { FieldEvent } from '../../logic/types';
import { css } from '../../lib/css';

export interface SalesOrderDetailVals {
  soD: {
    code: string;
    statusLabel: string;
    cust: string;
    date: string;
    cancelled: boolean;
    badgeStyle: string;
    canDo: boolean;
    onDo: () => void;
    editing: boolean;
    canEdit: boolean;
    saving: boolean;
    onEdit: () => void;
    onSaveEdit: () => void;
    onCancelEdit: () => void;
    actions: ReactNode;
    notice: ReactNode;
    steps: {
      label: string;
      icon: string;
      hasConnector: boolean;
      wrapStyle: string;
      circleStyle: string;
      labelStyle: string;
      connectorStyle: string;
    }[];
    lines: {
      name: string;
      code: string;
      qty: string;
      price: string;
      disc: string;
      subtotal: string;
      rowStyle: string;
      editing: boolean;
      viewing: boolean;
      qtyVal: string;
      priceVal: string;
      discVal: string;
      qtyStyle: string;
      priceStyle: string;
      discStyle: string;
      onQty: (_e: FieldEvent) => void;
      onPrice: (_e: FieldEvent) => void;
      onDisc: (_e: FieldEvent) => void;
    }[];
    fields: { label: string; value: string }[];
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    log: { dotStyle: string; lineStyle: string; title: string; who: string; when: string }[];
  } | null;
  gotoSoList: () => void;
  onPrint: () => void;
}

export function SalesOrderDetail({ v }: { v: SalesOrderDetailVals }) {
  const { soD } = v;
  if (!soD) return null;
  return (
    <div>
      <button
        onClick={v.gotoSoList}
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
              {soD.code}
            </h1>
            <span style={css(soD.badgeStyle)}>{soD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {soD.cust} · {soD.date}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {soD.actions}
          {soD.canEdit && (
            <button
              onClick={soD.onEdit}
              style={{
                background: '#fff',
                color: '#3B5BF6',
                border: '1px solid #C7D2FE',
                borderRadius: 7,
                padding: '10px 16px',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Edit Dokumen
            </button>
          )}
          {soD.editing && (
            <button
              onClick={soD.onCancelEdit}
              style={{
                background: '#fff',
                color: '#475569',
                border: '1px solid #E2E8F0',
                borderRadius: 7,
                padding: '10px 16px',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Batal
            </button>
          )}
          {soD.editing && (
            <button
              onClick={soD.onSaveEdit}
              disabled={soD.saving}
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
              Simpan Perubahan
            </button>
          )}
          <button
            onClick={v.onPrint}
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
            Cetak SO
          </button>
          {soD.canDo && (
            <button
              onClick={soD.onDo}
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
              Buat Delivery Order
            </button>
          )}
        </div>
      </div>
      {soD.cancelled && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            background: '#FEE2E2',
            border: '1px solid #FCA5A5',
            borderRadius: 9,
            padding: '11px 16px',
            marginBottom: 16,
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#DC2626',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            ×
          </span>
          <span style={{ fontSize: 13, color: '#B91C1C', fontWeight: 500 }}>
            Sales Order ini telah dibatalkan. Tidak ada stok yang dialokasikan dan dokumen lanjutan tidak
            dapat dibuat.
          </span>
        </div>
      )}
      {soD.notice}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '22px 26px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {soD.steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', ...css(st.wrapStyle) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={css(st.circleStyle)}>{st.icon}</span>
                <span style={css(st.labelStyle)}>{st.label}</span>
              </div>
              {st.hasConnector && <div style={css(st.connectorStyle)} />}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 16, alignItems: 'start' }}>
        {/* left: info + items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '20px 22px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '18px 24px',
            }}
          >
            {soD.fields.map((fld, i) => (
              <div key={i}>
                <div
                  style={{
                    fontSize: 11.5,
                    color: '#94A3B8',
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    marginBottom: 5,
                  }}
                >
                  {fld.label}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: '#1E293B' }}>{fld.value}</div>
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
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Item Pesanan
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
                    Qty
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
                    Harga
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
                    Disc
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
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {soD.lines.map((l, i) => (
                  <tr key={i} style={css(l.rowStyle)}>
                    <td style={{ padding: '11px 20px' }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                      <div
                        style={{ fontSize: 11.5, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}
                      >
                        {l.code}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: '11px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12.5,
                      }}
                    >
                      {l.viewing && <>{l.qty}</>}
                      {l.editing && (
                        <input type="number" value={l.qtyVal} onChange={l.onQty} style={css(l.qtyStyle)} />
                      )}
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
                      {l.viewing && <>{l.price}</>}
                      {l.editing && (
                        <input
                          type="number"
                          value={l.priceVal}
                          onChange={l.onPrice}
                          style={css(l.priceStyle)}
                        />
                      )}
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
                      {l.viewing && <>{l.disc}</>}
                      {l.editing && (
                        <input type="number" value={l.discVal} onChange={l.onDisc} style={css(l.discStyle)} />
                      )}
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
                      {l.subtotal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                padding: '16px 20px',
                background: '#F8FAFC',
                borderTop: '1px solid #EEF2F6',
              }}
            >
              <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
                >
                  <span>Subtotal</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                    {soD.subFmt}
                  </span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
                >
                  <span>PPN 11%</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                    {soD.ppnFmt}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 9,
                    borderTop: '1px solid #E2E8F0',
                  }}
                >
                  <span style={{ fontSize: 13.5, fontWeight: 700 }}>Total Akhir</span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 17,
                      fontWeight: 600,
                      color: '#3B5BF6',
                    }}
                  >
                    {soD.totalFmt}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* right: activity */}
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '18px 20px' }}
        >
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Riwayat Aktivitas</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {soD.log.map((e, i) => (
              <div key={i} style={{ display: 'flex', gap: 12 }}>
                <div
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}
                >
                  <span style={css(e.dotStyle)} />
                  <span style={css(e.lineStyle)} />
                </div>
                <div style={{ paddingBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1E293B', lineHeight: '1.35' }}>
                    {e.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 3 }}>
                    {e.who} · {e.when}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
