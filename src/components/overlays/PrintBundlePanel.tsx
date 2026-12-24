import type { CSSProperties } from 'react';
import { PANEL_WIDTH } from './bundle-panel-layout';

export interface PrintBundlePanelVals {
  items: { code: string; name: string; amount: string; isParent: boolean; hiddenInto: string | null; warning: string }[];
  parents: { code: string; name: string }[];
  dirty: boolean;
  canReset: boolean;
  busy: boolean;
  error: string | null;
  onParent: (code: string) => void;
  /** null shows the item again. */
  onHide: (code: string, parent: string | null) => void;
  onReset: () => void;
  onSave: () => void;
  onClose: () => void;
}

const btn: CSSProperties = { flex: 1, borderRadius: 8, padding: '10px 12px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const off: CSSProperties = { opacity: 0.5, cursor: 'not-allowed' };

/** Chooses which items the PDF shows and which are added to a parent item. Never printed. */
export function PrintBundlePanel({ v, docked }: { v: PrintBundlePanelVals; docked: boolean }) {
  const place: CSSProperties = docked ? { position: 'fixed', top: 32, right: 16, width: PANEL_WIDTH, maxHeight: 'calc(100vh - 64px)' } : { width: 'calc(100% - 24px)', maxWidth: 794, margin: '0 auto 16px' };
  const noParent = v.parents.length === 0;
  return (
    <section aria-label="Atur bundling" className="print-panel" style={{ ...place, boxSizing: 'border-box', background: '#fff', borderRadius: 12, boxShadow: '0 12px 32px rgba(15,28,46,.28)', display: 'flex', flexDirection: 'column', color: '#1E293B' }}>
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #EEF2F6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Atur Bundling</h2>
          <button onClick={v.onClose} style={{ background: 'none', border: 'none', color: '#64748B', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 4 }}>
            Sembunyikan
          </button>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: 12, lineHeight: 1.5, color: '#64748B' }}>
          {noParent ? 'Centang item induk dulu, lalu matikan item yang ingin digabung ke dalamnya.' : 'Item yang dimatikan tidak dicetak; harganya masuk ke item induk.'} Hanya memengaruhi PDF.
        </p>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: '0 16px', overflowY: 'auto', flex: 1 }}>
        {v.items.map((i) => {
          const hidden = i.hiddenInto !== null;
          const locked = i.isParent || (noParent && !hidden);
          return (
            <li key={i.code} style={{ padding: '12px 0', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: hidden ? '#64748B' : '#1E293B' }}>{i.name}</div>
              <div style={{ fontSize: 12, color: '#64748B', fontFamily: "'JetBrains Mono',monospace" }}>{i.amount}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" aria-label={`Jadikan ${i.name} induk`} checked={i.isParent} onChange={() => v.onParent(i.code)} style={{ width: 16, height: 16, margin: 0, accentColor: '#3B5BF6' }} />
                  Item induk
                </label>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!hidden}
                  aria-label={`Tampilkan ${i.name} di PDF`}
                  disabled={locked}
                  onClick={() => v.onHide(i.code, hidden ? null : v.parents[0].code)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: 0, fontFamily: 'inherit', fontSize: 13, color: '#475569', cursor: 'pointer', ...(locked ? off : {}) }}
                >
                  {hidden ? 'Digabung' : 'Tampil'}
                  <span style={{ width: 34, height: 20, borderRadius: 10, background: hidden ? '#94A3B8' : '#3B5BF6', position: 'relative', flexShrink: 0 }}>
                    <span style={{ position: 'absolute', top: 2, left: hidden ? 2 : 16, width: 16, height: 16, borderRadius: 8, background: '#fff', transition: 'left .12s ease-out' }} />
                  </span>
                </button>
              </div>
              {hidden && v.parents.length > 1 && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 12, color: '#475569' }}>
                  <span style={{ whiteSpace: 'nowrap' }}>Gabung ke</span>
                  <select aria-label={`Gabung ${i.name} ke`} value={i.hiddenInto!} onChange={(e) => v.onHide(i.code, e.target.value)} style={{ flex: 1, minWidth: 0, fontFamily: 'inherit', fontSize: 13, padding: '6px 8px', border: '1px solid #E2E8F0', borderRadius: 8, background: '#fff', color: '#1E293B' }}>
                    {v.parents.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {i.warning && !hidden && <div style={{ marginTop: 8, fontSize: 12, lineHeight: 1.5, color: '#92400E' }}>{i.warning}</div>}
            </li>
          );
        })}
      </ul>
      <div style={{ padding: 16, borderTop: '1px solid #EEF2F6' }}>
        {v.error && (
          <div role="alert" style={{ marginBottom: 12, fontSize: 12, lineHeight: 1.5, color: '#B91C1C' }}>
            {v.error}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={v.onReset} disabled={!v.canReset || v.busy} style={{ ...btn, background: '#fff', color: '#475569', border: '1px solid #E2E8F0', ...(!v.canReset || v.busy ? off : {}) }}>
            Reset
          </button>
          <button onClick={v.onSave} disabled={!v.dirty || v.busy} style={{ ...btn, background: '#3B5BF6', color: '#fff', border: 'none', ...(!v.dirty || v.busy ? off : {}) }}>
            {v.busy ? 'Menyimpan…' : v.dirty ? 'Simpan' : 'Tersimpan'}
          </button>
        </div>
      </div>
    </section>
  );
}
