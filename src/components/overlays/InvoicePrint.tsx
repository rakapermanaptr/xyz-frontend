import { css } from '../../lib/css';
import { useFitScale } from '../../shared/ui/breakpoints';
import { PANEL_SPACE, useBundlePanelDocked } from './bundle-panel-layout';
import { PrintBundlePanel, type PrintBundlePanelVals } from './PrintBundlePanel';

export interface InvoicePrintVals {
  invPrintDoc: {
    code: string;
    custName: string;
    date: string;
    due: string;
    term: string;
    so: string;
    doRef: string;
    branch: string;
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    paidFmt: string;
    sisaFmt: string;
    statusLabel: string;
    paidFull: boolean;
    terbilang: string;
    stampStyle: string;
    stampText: string;
    lines: {
      no: number;
      name: string;
      code: string;
      qty: string;
      price: string;
      disc: string;
      subtotal: string;
    }[];
  } | null;
  closeInvPrint: () => void;
  doPrintNow: () => void;
  openBundling?: () => void;
  bundlePanel: PrintBundlePanelVals | null;
}

export function InvoicePrint({ v }: { v: InvoicePrintVals }) {
  const docked = useBundlePanelDocked(!!v.bundlePanel);
  const scale = useFitScale(794, docked ? 24 + PANEL_SPACE : 24);
  if (!v.invPrintDoc) return null;
  return (
    <div
      id="do-print-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15,28,46,.55)',
        zIndex: 130,
        overflowY: 'auto',
        padding: docked ? `32px ${PANEL_SPACE}px 32px 0` : '32px 0',
        animation: 'xyzfade .14s cubic-bezier(.22,1,.36,1)',
      }}
    >
      <div
        id="do-print-toolbar"
        className="print-toolbar"
        style={{
          position: 'sticky',
          top: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: 794,
          margin: '0 auto 16px',
          padding: '0 4px',
        }}
      >
        <span style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 500 }}>Pratinjau Cetak Invoice · A4</span>
        <div style={{ display: 'flex', gap: 10 }}>
          {v.openBundling && (
            <button
              onClick={v.openBundling}
              style={{
                background: 'rgba(255,255,255,.14)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,.22)',
                borderRadius: 8,
                padding: '8px 16px',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Atur Bundling
            </button>
          )}
          <button
            onClick={v.closeInvPrint}
            style={{
              background: 'rgba(255,255,255,.14)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,.22)',
              borderRadius: 8,
              padding: '8px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Tutup
          </button>
          <button
            onClick={v.doPrintNow}
            style={{
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '8px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cetak / Simpan PDF
          </button>
        </div>
      </div>
      {v.bundlePanel && <PrintBundlePanel v={v.bundlePanel} docked={docked} />}
      <div
        id="do-print-doc"
        style={{
          width: 794,
          zoom: scale,
          minHeight: 1080,
          margin: '0 auto',
          background: '#fff',
          boxShadow: '0 24px 60px rgba(15,28,46,.3)',
          padding: '56px 56px',
          boxSizing: 'border-box',
          color: '#1E293B',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            borderBottom: '2px solid #0F1C2E',
            paddingBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 8,
                background: '#3B5BF6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 600,
                fontSize: 15,
                letterSpacing: 0.5,
              }}
            >
              XYZ
            </div>
            <div style={{ lineHeight: '1.35' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#0F1C2E' }}>PT. XYZ INDONESIA</div>
              <div style={{ fontSize: 11, color: '#64748B' }}>
                Jl. Kebon Jeruk Raya No. 27, Jakarta Barat 11530
              </div>
              <div style={{ fontSize: 11, color: '#64748B' }}>
                Telp (021) 5367-8800 · npwp 01.234.567.8-001.000
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: 0.5, color: '#0F1C2E' }}>
              FAKTUR / INVOICE
            </div>
            <div style={{ fontSize: 11, color: '#64748B', letterSpacing: 1 }}>TAX INVOICE</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 13,
                fontWeight: 600,
                color: '#3B5BF6',
                marginTop: 6,
              }}
            >
              {v.invPrintDoc.code}
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px', marginTop: 24 }}>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 118, color: '#94A3B8', flexShrink: 0 }}>Ditagihkan Kepada</span>
            <span style={{ fontWeight: 600 }}>{v.invPrintDoc.custName}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 118, color: '#94A3B8', flexShrink: 0 }}>Tanggal Terbit</span>
            <span style={{ fontWeight: 500 }}>{v.invPrintDoc.date}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 118, color: '#94A3B8', flexShrink: 0 }}>Ref. Sales Order</span>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
              {v.invPrintDoc.so}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 118, color: '#94A3B8', flexShrink: 0 }}>Jatuh Tempo</span>
            <span style={{ fontWeight: 500 }}>{v.invPrintDoc.due}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 118, color: '#94A3B8', flexShrink: 0 }}>Ref. Delivery Order</span>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
              {v.invPrintDoc.doRef}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 118, color: '#94A3B8', flexShrink: 0 }}>Termin · Branch</span>
            <span style={{ fontWeight: 500 }}>
              {v.invPrintDoc.term} · {v.invPrintDoc.branch}
            </span>
          </div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 24 }}>
          <thead>
            <tr style={{ background: '#F1F5F9' }}>
              <th
                style={{
                  textAlign: 'left',
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  width: 38,
                }}
              >
                No
              </th>
              <th
                style={{
                  textAlign: 'left',
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                }}
              >
                Deskripsi Barang
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  width: 64,
                }}
              >
                Qty
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  width: 104,
                }}
              >
                Harga
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  width: 58,
                }}
              >
                Disc
              </th>
              <th
                style={{
                  textAlign: 'right',
                  padding: '8px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  width: 118,
                }}
              >
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody>
            {v.invPrintDoc.lines.map((l, i) => (
              <tr key={i}>
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 12,
                    border: '1px solid #E2E8F0',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#64748B',
                  }}
                >
                  {l.no}
                </td>
                <td style={{ padding: '8px 12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                    {l.code}
                  </div>
                </td>
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 13,
                    border: '1px solid #E2E8F0',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontWeight: 600,
                  }}
                >
                  {l.qty}
                </td>
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 12,
                    border: '1px solid #E2E8F0',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#64748B',
                  }}
                >
                  {l.price}
                </td>
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 12,
                    border: '1px solid #E2E8F0',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#64748B',
                  }}
                >
                  {l.disc}
                </td>
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 13,
                    border: '1px solid #E2E8F0',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontWeight: 600,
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
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 24,
            marginTop: 20,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'inline-block' }}>
              <span style={css(v.invPrintDoc.stampStyle)}>{v.invPrintDoc.stampText}</span>
            </div>
            {v.invPrintDoc.terbilang && (
              <div
                style={{
                  marginTop: 16,
                  fontSize: 12,
                  color: '#475569',
                  fontStyle: 'italic',
                  lineHeight: '1.5',
                }}
              >
                Terbilang: {v.invPrintDoc.terbilang}
              </div>
            )}
            <div style={{ marginTop: 20, fontSize: 11, color: '#94A3B8', lineHeight: '1.55' }}>
              Pembayaran ditransfer ke a/n PT. XYZ Indonesia · BCA 588-301-7788
              <br />
              Mohon cantumkan nomor invoice sebagai berita transfer.
            </div>
          </div>
          <div style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
            >
              <span>Subtotal</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                {v.invPrintDoc.subFmt}
              </span>
            </div>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}
            >
              <span>PPN 11%</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                {v.invPrintDoc.ppnFmt}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 8,
                borderTop: '1px solid #E2E8F0',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>Total Tagihan</span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 15,
                  fontWeight: 600,
                  color: '#0F1C2E',
                }}
              >
                {v.invPrintDoc.totalFmt}
              </span>
            </div>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#16A34A' }}
            >
              <span>Terbayar</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
                {v.invPrintDoc.paidFmt}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 8,
                borderTop: '1px solid #E2E8F0',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>Sisa Tagihan</span>
              <span
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 15,
                  fontWeight: 600,
                  color: '#3B5BF6',
                }}
              >
                {v.invPrintDoc.sisaFmt}
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 48 }}>
          <div style={{ fontSize: 12, color: '#64748B', lineHeight: '1.6' }}>
            <div style={{ fontWeight: 600, color: '#475569', marginBottom: 4 }}>Catatan</div>
            Faktur sah tanpa tanda tangan basah bila dikirim secara elektronik. Keterlambatan pembayaran dapat
            dikenakan denda sesuai kesepakatan.
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 60 }}>Hormat Kami,</div>
            <div style={{ borderTop: '1px solid #94A3B8', paddingTop: 8, fontSize: 12, color: '#64748B' }}>
              Finance · PT. XYZ Indonesia
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 40,
            paddingTop: 12,
            borderTop: '1px solid #EEF2F6',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: '#94A3B8',
          }}
        >
          <span>Status: {v.invPrintDoc.statusLabel} · dicetak dari Trading System PT. XYZ</span>
          <span>{v.invPrintDoc.code}</span>
        </div>
      </div>
    </div>
  );
}
