import type { FieldEvent } from '../../logic/types';
import type { SelectOption } from '../../pages/view-types';
import { Icon } from '../../shared/ui/Icon';

export interface SettleApModalVals {
  settleAp: {
    code: string;
    sup: string;
    totalFmt: string;
    sisaFmt: string;
    amount: number;
    date: string;
    method: string;
    ref: string;
    methodOptions: string[];
    bankAccount: string;
    bankOptions: SelectOption[];
    onBank: (_e: FieldEvent) => void;
    error: string | null;
    busy: boolean;
    onAmount: (e: FieldEvent) => void;
    onDate: (e: FieldEvent) => void;
    onMethod: (e: FieldEvent) => void;
    onRef: (e: FieldEvent) => void;
    /** Header of the amount field, e.g. "Jumlah Dibayar (USD)". */
    amountLabel: string;
    /** Foreign-currency AP: payment-date rate and a rupiah / exchange-difference preview. */
    fx: {
      currency: string;
      rate: string;
      onRate: (e: FieldEvent) => void;
      preview: string[];
    } | null;
  } | null;
  closeSettleAp: () => void;
  confirmSettleAp: () => void;
}

export function SettleApModal({ v }: { v: SettleApModalVals }) {
  if (!v.settleAp) return null;
  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15,28,46,.45)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 110,
        animation: 'xyzfade .14s cubic-bezier(.22,1,.36,1)',
      }}
    >
      <div
        className="modal-panel"
        style={{
          background: '#fff',
          borderRadius: 14,
          width: 460,
          maxWidth: '92vw',
          boxShadow: '0 24px 60px rgba(15,28,46,.3)',
          overflow: 'hidden',
          animation: 'xyzpop .18s cubic-bezier(.22,1,.36,1)',
        }}
      >
        <div style={{ padding: '20px 24px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 15,
                fontWeight: 600,
                background: '#DCFCE7',
                color: '#15803D',
              }}
            >
              <Icon name="check" size={14} stroke={2} />
            </span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Catat Pembayaran Supplier</div>
              <div style={{ fontSize: 12, color: '#94A3B8', fontFamily: "'JetBrains Mono',monospace" }}>
                {v.settleAp.code} · {v.settleAp.sup}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <div
              style={{
                flex: 1,
                background: '#F8FAFC',
                border: '1px solid #EEF2F6',
                borderRadius: 8,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontSize: 11, color: '#94A3B8' }}>
                Total Hutang
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 14,
                  fontWeight: 600,
                  marginTop: 4,
                  color: '#1E293B',
                }}
              >
                {v.settleAp.totalFmt}
              </div>
            </div>
            <div
              style={{
                flex: 1,
                background: '#EEF2FF',
                border: '1px solid #DBE3FF',
                borderRadius: 8,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontSize: 11, color: '#6172C4' }}>
                Sisa Hutang
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 14,
                  fontWeight: 600,
                  marginTop: 4,
                  color: '#3B5BF6',
                }}
              >
                {v.settleAp.sisaFmt}
              </div>
            </div>
          </div>
          {v.settleAp.fx && (
            <div style={{ marginBottom: 12, padding: '10px 12px', background: '#F8FAFC', border: '1px solid #EEF2F6', borderRadius: 8 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                Kurs Hari Bayar <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}>1 {v.settleAp.fx.currency} = Rp</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={v.settleAp.fx.rate}
                  onChange={v.settleAp.fx.onRate}
                  placeholder="mis. 16250"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 13,
                    padding: '8px 12px',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8,
                    background: '#fff',
                    color: '#1E293B',
                  }}
                />
              </div>
              {v.settleAp.fx.preview.map((line, i) => (
                <div key={i} style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>
                  {line}
                </div>
              ))}
            </div>
          )}
          <div className="modal-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                {v.settleAp.amountLabel} <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="number"
                value={v.settleAp.amount}
                onChange={v.settleAp.onAmount}
                placeholder="0"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  background: '#fff',
                  color: '#1E293B',
                }}
              />
            </div>
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Tanggal Bayar
              </label>
              <input
                type="date"
                value={v.settleAp.date}
                onChange={v.settleAp.onDate}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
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
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Metode Pembayaran
              </label>
              <select
                value={v.settleAp.method}
                onChange={v.settleAp.onMethod}
                style={{
                  width: '100%',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  background: '#fff',
                  color: '#1E293B',
                  cursor: 'pointer',
                }}
              >
                {v.settleAp.methodOptions.map((m, i) => (
                  <option key={i} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                No. Referensi
              </label>
              <input
                value={v.settleAp.ref}
                onChange={v.settleAp.onRef}
                placeholder="No. transaksi / giro"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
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
            <div style={{ gridColumn: '1 / -1' }}>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Dibayar dari Akun Kas/Bank <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <select
                value={v.settleAp.bankAccount}
                onChange={v.settleAp.onBank}
                style={{
                  width: '100%',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  background: '#fff',
                  color: '#1E293B',
                  cursor: 'pointer',
                }}
              >
                {v.settleAp.bankOptions.map((o, i) => (
                  <option key={i} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {v.settleAp.error && (
            <div role="alert" style={{ marginTop: 12, fontSize: 13, color: '#B91C1C' }}>
              {v.settleAp.error}
            </div>
          )}
        </div>
        <div className="modal-actions" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', padding: '16px 24px 20px' }}>
          <button
            onClick={v.closeSettleAp}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              background: '#fff',
              color: '#475569',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Batal
          </button>
          <button
            onClick={v.confirmSettleAp}
            disabled={v.settleAp.busy}
            style={{
              opacity: v.settleAp.busy ? 0.6 : 1,
              padding: '8px 20px',
              borderRadius: 8,
              border: 'none',
              background: '#16A34A',
              color: '#fff',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Simpan Pembayaran
          </button>
        </div>
      </div>
    </div>
  );
}
