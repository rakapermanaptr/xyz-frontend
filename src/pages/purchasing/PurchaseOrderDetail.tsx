import type { FieldEvent } from '../../logic/types';
import { css } from '../../lib/css';

export interface PurchaseOrderDetailVals {
  poD: {
    code: string;
    statusLabel: string;
    sup: string;
    date: string;
    rejected: boolean;
    rejNote: string | undefined;
    rejBy: string;
    note: string;
    hasNote: boolean;
    badgeStyle: string;
    canGrn: boolean;
    canPrint: boolean;
    canSubmit: boolean;
    canDelete: boolean;
    canClose: boolean;
    onDelete: () => void;
    onClose: () => void;
    canApprove: boolean;
    canResubmit: boolean;
    approveLabel: string;
    editing: boolean;
    canEdit: boolean;
    noteDraft: string;
    onNote: (e: FieldEvent) => void;
    onEdit: () => void;
    onSaveEdit: () => void;
    onCancelEdit: () => void;
    onGrn: () => void;
    onPrint: () => void;
    onSubmit: () => void;
    onApprove: () => void;
    onReject: () => void;
    onResubmit: () => void;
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
      uom: string;
      subtotal: string;
      rowStyle: string;
      editing: boolean;
      viewing: boolean;
      qtyVal: number;
      priceVal: number;
      inpStyle: string;
      onQty: (e: FieldEvent) => void;
      onPrice: (e: FieldEvent) => void;
    }[];
    fields: { label: string; value: string }[];
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    log: { title: string; who: string; when: string; dotStyle: string; lineStyle: string }[];
  } | null;
  gotoPoList: () => void;
}

export function PurchaseOrderDetail({ v }: { v: PurchaseOrderDetailVals }) {
  const { poD } = v;
  if (!poD) return null;
  return (
    <div>
      <button
        onClick={v.gotoPoList}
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
              {poD.code}
            </h1>
            <span style={css(poD.badgeStyle)}>{poD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {poD.sup} · {poD.date}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {poD.canSubmit && (
            <button
              onClick={poD.onSubmit}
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
              Submit untuk Approval
            </button>
          )}
          {poD.canDelete && (
            <button
              onClick={poD.onDelete}
              style={{
                background: '#fff',
                color: '#DC2626',
                border: '1px solid #FCA5A5',
                borderRadius: 7,
                padding: '10px 16px',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Hapus Draft
            </button>
          )}
          {poD.canClose && (
            <button
              onClick={poD.onClose}
              style={{
                background: '#fff',
                color: '#475569',
                border: '1px solid #CBD5E1',
                borderRadius: 7,
                padding: '10px 16px',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Tutup PO
            </button>
          )}
          {poD.canEdit && (
            <button
              onClick={poD.onEdit}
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
          {poD.editing && (
            <button
              onClick={poD.onCancelEdit}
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
          {poD.editing && (
            <button
              onClick={poD.onSaveEdit}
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
          {poD.canResubmit && (
            <button
              onClick={poD.onResubmit}
              style={{
                background: '#D97706',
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
              Revisi &amp; Resubmit
            </button>
          )}
          {poD.canApprove && (
            <button
              onClick={poD.onReject}
              style={{
                background: '#fff',
                color: '#DC2626',
                border: '1px solid #FCA5A5',
                borderRadius: 7,
                padding: '10px 16px',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Tolak
            </button>
          )}
          {poD.canApprove && (
            <button
              onClick={poD.onApprove}
              style={{
                background: '#16A34A',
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
              {poD.approveLabel}
            </button>
          )}
          {poD.canPrint && (
            <button
              onClick={poD.onPrint}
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
              Cetak PO
            </button>
          )}
          {poD.canGrn && (
            <button
              onClick={poD.onGrn}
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
              Buat GRN
            </button>
          )}
        </div>
      </div>
      {poD.rejected && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            background: '#FEE2E2',
            border: '1px solid #FCA5A5',
            borderRadius: 9,
            padding: '12px 16px',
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
              marginTop: 1,
            }}
          >
            !
          </span>
          <div>
            <div style={{ fontSize: 13, color: '#B91C1C', fontWeight: 600 }}>Ditolak oleh {poD.rejBy}</div>
            <div style={{ fontSize: 12.5, color: '#B91C1C', marginTop: 3 }}>{poD.rejNote}</div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 5 }}>
              Data Entry dapat mengedit item, qty, harga &amp; catatan dokumen ini lalu submit ulang tanpa
              membuat PO baru.
            </div>
          </div>
        </div>
      )}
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
          {poD.steps.map((st, i) => (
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
            {poD.fields.map((fld, i) => (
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
            {poD.hasNote && (
              <div style={{ gridColumn: '1 / -1', paddingTop: 4, borderTop: '1px solid #F1F5F9' }}>
                <div
                  style={{
                    fontSize: 11.5,
                    color: '#94A3B8',
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    margin: '8px 0 5px',
                  }}
                >
                  Catatan
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: '#1E293B' }}>{poD.note}</div>
              </div>
            )}
            {poD.editing && (
              <div style={{ gridColumn: '1 / -1', paddingTop: 4, borderTop: '1px solid #F1F5F9' }}>
                <div
                  style={{
                    fontSize: 11.5,
                    color: '#94A3B8',
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    margin: '8px 0 6px',
                  }}
                >
                  Catatan (dapat diedit)
                </div>
                <textarea
                  value={poD.noteDraft}
                  onChange={poD.onNote}
                  rows={2}
                  placeholder="Tulis revisi catatan untuk approver..."
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    padding: '9px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 7,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
            )}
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
              Item Pembelian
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
                    Harga Satuan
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
                {poD.lines.map((l, i) => (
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
                        padding: '9px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12.5,
                      }}
                    >
                      {l.viewing && <>{l.qty}</>}{' '}
                      {l.editing && (
                        <input type="number" value={l.qtyVal} onChange={l.onQty} style={css(l.inpStyle)} />
                      )}
                    </td>
                    <td
                      style={{
                        padding: '9px 12px',
                        textAlign: 'right',
                        fontFamily: "'JetBrains Mono',monospace",
                        fontSize: 12.5,
                        color: '#64748B',
                      }}
                    >
                      {l.viewing && <>{l.price}</>}{' '}
                      {l.editing && (
                        <input
                          type="number"
                          value={l.priceVal}
                          onChange={l.onPrice}
                          style={css(l.inpStyle)}
                        />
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
                    {poD.subFmt}
                  </span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
                >
                  <span>PPN 11%</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                    {poD.ppnFmt}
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
                    {poD.totalFmt}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '18px 20px' }}
        >
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Riwayat Aktivitas</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {poD.log.map((e, i) => (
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
