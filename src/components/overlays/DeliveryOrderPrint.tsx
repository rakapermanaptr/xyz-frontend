import { useFitScale } from '../../shared/ui/breakpoints';

export interface DeliveryOrderPrintVals {
  doPrintDoc: {
    code: string;
    so: string;
    custName: string;
    date: string;
    branch: string;
    driver: string;
    plate: string;
    exped: string;
    qtyTot: string;
    lines: { no: number; name: string; code: string; qty: string; uom: string }[];
  } | null;
  closePrint: () => void;
  doPrintNow: () => void;
}

export function DeliveryOrderPrint({ v }: { v: DeliveryOrderPrintVals }) {
  const scale = useFitScale(794);
  if (!v.doPrintDoc) return null;
  return (
    <div
      id="do-print-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15,28,46,.55)',
        zIndex: 130,
        overflowY: 'auto',
        padding: '32px 0',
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
        <span style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 500 }}>Pratinjau Cetak · A4</span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.closePrint}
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
              SURAT JALAN
            </div>
            <div style={{ fontSize: 11, color: '#64748B', letterSpacing: 1 }}>DELIVERY ORDER</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 13,
                fontWeight: 600,
                color: '#3B5BF6',
                marginTop: 6,
              }}
            >
              {v.doPrintDoc.code}
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px', marginTop: 24 }}>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 110, color: '#94A3B8', flexShrink: 0 }}>Kepada</span>
            <span style={{ fontWeight: 600 }}>{v.doPrintDoc.custName}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 110, color: '#94A3B8', flexShrink: 0 }}>Tanggal Kirim</span>
            <span style={{ fontWeight: 500 }}>{v.doPrintDoc.date}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 110, color: '#94A3B8', flexShrink: 0 }}>Ref. Sales Order</span>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 500 }}>
              {v.doPrintDoc.so}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 110, color: '#94A3B8', flexShrink: 0 }}>Branch Asal</span>
            <span style={{ fontWeight: 500 }}>{v.doPrintDoc.branch}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 110, color: '#94A3B8', flexShrink: 0 }}>Ekspedisi</span>
            <span style={{ fontWeight: 500 }}>{v.doPrintDoc.exped}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
            <span style={{ width: 110, color: '#94A3B8', flexShrink: 0 }}>Driver / Plat</span>
            <span style={{ fontWeight: 500 }}>
              {v.doPrintDoc.driver} · {v.doPrintDoc.plate}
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
                  width: 40,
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
                Nama Barang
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
                  width: 140,
                }}
              >
                Kode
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
                  width: 80,
                }}
              >
                Qty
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
                  width: 80,
                }}
              >
                Satuan
              </th>
            </tr>
          </thead>
          <tbody>
            {v.doPrintDoc.lines.map((l, i) => (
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
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 13,
                    border: '1px solid #E2E8F0',
                    fontWeight: 500,
                  }}
                >
                  {l.name}
                </td>
                <td
                  style={{
                    padding: '8px 12px',
                    fontSize: 12,
                    border: '1px solid #E2E8F0',
                    fontFamily: "'JetBrains Mono',monospace",
                    color: '#64748B',
                  }}
                >
                  {l.code}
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
                  style={{ padding: '8px 12px', fontSize: 12, border: '1px solid #E2E8F0', color: '#64748B' }}
                >
                  {l.uom}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 16, fontSize: 12, color: '#64748B', fontStyle: 'italic' }}>
          Barang diterima dalam keadaan baik dan sesuai jumlah tercatat. Surat jalan ini bukan merupakan
          tagihan/invoice.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginTop: 56 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 64 }}>Hormat Kami,</div>
            <div style={{ borderTop: '1px solid #94A3B8', paddingTop: 8, fontSize: 12, color: '#64748B' }}>
              Bagian Gudang
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 64 }}>Pengirim / Driver</div>
            <div style={{ borderTop: '1px solid #94A3B8', paddingTop: 8, fontSize: 12, color: '#64748B' }}>
              {v.doPrintDoc.driver}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 64 }}>Penerima,</div>
            <div style={{ borderTop: '1px solid #94A3B8', paddingTop: 8, fontSize: 12, color: '#64748B' }}>
              Nama jelas &amp; cap
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 48,
            paddingTop: 12,
            borderTop: '1px solid #EEF2F6',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: '#94A3B8',
          }}
        >
          <span>Total {v.doPrintDoc.qtyTot} unit · dicetak dari Trading System PT. XYZ</span>
          <span>{v.doPrintDoc.code}</span>
        </div>
      </div>
    </div>
  );
}
