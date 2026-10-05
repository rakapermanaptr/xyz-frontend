import type { FieldEvent } from '../../logic/types';
import { css } from '../../lib/css';

export interface GoodsReceiptDetailVals {
  grnD: {
    code: string;
    po: string;
    sup: string;
    date: string;
    by: string;
    branch: string;
    statusLabel: string;
    editable: boolean;
    confirmed: boolean;
    badgeStyle: string;
    rows: {
      idx: number;
      name: string;
      code: string;
      qtyPo: string;
      rec: number;
      editable: boolean;
      confirmedRow: boolean;
      selisih: string;
      selStyle: string;
      statusText: string;
      statusStyle: string;
      recStyle: string;
      onRec: (e: FieldEvent) => void;
    }[];
    totPo: string;
    totRec: string;
    onConfirm: () => void;
    onPrint: () => void;
  } | null;
  gotoGrnList: () => void;
}

export function GoodsReceiptDetail({ v }: { v: GoodsReceiptDetailVals }) {
  const { grnD } = v;
  if (!grnD) return null;
  return (
    <div>
      <button
        onClick={v.gotoGrnList}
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
          marginBottom: 18,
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
              {grnD.code}
            </h1>
            <span style={css(grnD.badgeStyle)}>{grnD.statusLabel}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            {grnD.sup} · dari{' '}
            <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#64748B' }}>{grnD.po}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={grnD.onPrint}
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
            Cetak GRN
          </button>
          {grnD.editable ? (
            <button
              onClick={grnD.onConfirm}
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
              Konfirmasi GRN
            </button>
          ) : null}
        </div>
      </div>
      {grnD.editable ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#ECFEFF',
            border: '1px solid #A5F3FC',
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
              background: '#0891B2',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            i
          </span>
          <span style={{ fontSize: 13, color: '#0E7490' }}>
            Sesuaikan qty diterima bila ada selisih, lalu konfirmasi. Stok item dan jurnal penerimaan akan
            otomatis diperbarui.
          </span>
        </div>
      ) : null}
      {grnD.confirmed && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            background: '#DCFCE7',
            border: '1px solid #86EFAC',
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
              background: '#16A34A',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            ✓
          </span>
          <span style={{ fontSize: 13, color: '#15803D', fontWeight: 500 }}>
            GRN ini sudah dikonfirmasi — stok dan jurnal penerimaan telah diperbarui.
          </span>
        </div>
      )}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '18px 22px',
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: 18,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 4,
            }}
          >
            Nomor PO
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: 13.5,
              fontWeight: 600,
              color: '#3B5BF6',
            }}
          >
            {grnD.po}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 4,
            }}
          >
            Supplier
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{grnD.sup}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 4,
            }}
          >
            Tanggal Terima
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{grnD.date}</div>
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: 4,
            }}
          >
            Diterima Oleh
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{grnD.by}</div>
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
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
                }}
              >
                Item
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
                Qty PO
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
                  width: 160,
                }}
              >
                Qty Diterima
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
                Selisih
              </th>
              <th
                style={{
                  textAlign: 'center',
                  padding: '11px 20px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#64748B',
                }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {grnD.rows.map((r, i) => (
              <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                <td style={{ padding: '11px 20px' }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</div>
                  <div style={{ fontSize: 11.5, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                    {r.code}
                  </div>
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    color: '#64748B',
                  }}
                >
                  {r.qtyPo}
                </td>
                <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                  {r.editable ? (
                    <input type="number" value={r.rec} onChange={r.onRec} style={css(r.recStyle)} />
                  ) : null}{' '}
                  {r.confirmedRow ? (
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600 }}>
                      {r.rec}
                    </span>
                  ) : null}
                </td>
                <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                  <span style={css(r.selStyle)}>{r.selisih}</span>
                </td>
                <td style={{ padding: '11px 20px', textAlign: 'center' }}>
                  <span style={css(r.statusStyle)}>{r.statusText}</span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: '#F8FAFC', borderTop: '2px solid #E2E8F0' }}>
              <td style={{ padding: '12px 20px', fontSize: 12.5, fontWeight: 700, color: '#475569' }}>
                TOTAL
              </td>
              <td
                style={{
                  padding: '12px 12px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {grnD.totPo}
              </td>
              <td
                style={{
                  padding: '12px 12px',
                  textAlign: 'right',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {grnD.totRec}
              </td>
              <td />
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
