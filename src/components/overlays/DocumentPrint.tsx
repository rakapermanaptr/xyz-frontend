import type { CSSProperties } from 'react';
import type { PrintDocument } from '../../shared/domain';
import { PrintLetterhead } from './PrintLetterhead';
import { PrintSheet } from './PrintSheet';

const MONO = "'JetBrains Mono',monospace";
const CELL: CSSProperties = { padding: '7px 9px', border: '1px solid #E2E8F0', verticalAlign: 'top', overflowWrap: 'anywhere' };
const LABEL: CSSProperties = { color: '#64748B', flexShrink: 0 };

/** Sales Order, Purchase Order, GRN and Account Payable on paper. */
export function DocumentPrint({ doc, printedAt, onClose }: { doc: PrintDocument; printedAt: string; onClose: () => void }) {
  const width = doc.columns.reduce((n, c) => n + c.width, 0);
  return (
    <PrintSheet title={doc.code} fileName={`${doc.code} ${doc.party.name}`} onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, borderBottom: '2px solid #0F1C2E', paddingBottom: 18 }}>
        <PrintLetterhead company={doc.company} />
        <div style={{ textAlign: 'right' }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#0F1C2E' }}>{doc.title}</h1>
          <div style={{ fontSize: 11, color: '#64748B' }}>{doc.subtitle}</div>
          <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, color: '#3B5BF6', marginTop: 6 }}>{doc.code}</div>
          {doc.stamp && (
            <div style={{ display: 'inline-block', marginTop: 8, padding: '3px 10px', border: '2px solid', borderRadius: 4, fontSize: 12, fontWeight: 600, color: doc.stamp === 'LUNAS' ? '#15803D' : '#B91C1C' }}>{doc.stamp}</div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 20, fontSize: 12, lineHeight: 1.5 }}>
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <div style={LABEL}>{doc.party.label}</div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{doc.party.name}</div>
          {doc.party.lines.map((l, i) => (
            <div key={i} style={{ color: '#475569' }}>
              {l}
            </div>
          ))}
        </div>
        <div>
          {doc.fields.map((f) => (
            <div key={f.label} style={{ display: 'flex', gap: 8 }}>
              <span style={{ ...LABEL, width: 130 }}>{f.label}</span>
              <span style={{ fontWeight: 500, minWidth: 0, overflowWrap: 'anywhere' }}>{f.value}</span>
            </div>
          ))}
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', marginTop: 20, fontSize: 12 }}>
        <colgroup>
          {doc.columns.map((c) => (
            <col key={c.label} style={{ width: `${(c.width / width) * 100}%` }} />
          ))}
        </colgroup>
        <thead style={{ background: '#F1F5F9' }}>
          <tr>
            {doc.columns.map((c) => (
              <th key={c.label} style={{ ...CELL, textAlign: c.align ?? 'left', fontSize: 11, fontWeight: 600, color: '#475569' }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {doc.rows.map((r, n) => (
            <tr key={n}>
              {doc.columns.map((c, i) => {
                const [main, sub] = r[i].split('\n');
                return (
                  <td key={c.label} style={{ ...CELL, textAlign: c.align ?? 'left', fontVariantNumeric: 'tabular-nums', ...(i === 0 ? { whiteSpace: 'nowrap', paddingRight: 0 } : {}) }}>
                    {main}
                    {sub && <div style={{ fontFamily: MONO, fontSize: 10, color: '#64748B' }}>{sub}</div>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals and signatures stay together: a page with signatures alone could belong to any document. */}
      <div className="print-keep">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 32, marginTop: 16, fontSize: 12 }}>
          <div style={{ flex: 1, minWidth: 0, lineHeight: 1.5, overflowWrap: 'anywhere' }}>
            {doc.notes.map((n) => (
              <div key={n.label}>
                <div style={LABEL}>{n.label}</div>
                {n.lines.map((l, i) => (
                  <div key={i} style={{ whiteSpace: 'pre-line' }}>
                    {l}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ width: 290 }}>
            {doc.totals.map((t) => (
              <div key={t.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '4px 0', ...(t.strong ? { fontSize: 13, fontWeight: 600, borderTop: '1px solid #CBD5E1' } : { color: '#475569' }) }}>
                <span>{t.label}</span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>{t.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${doc.signatures.length},1fr)`, gap: 24, marginTop: 40, fontSize: 12, textAlign: 'center' }}>
          {doc.signatures.map((s) => (
            <div key={s.label}>
              <div style={{ color: '#475569', marginBottom: 60 }}>{s.label}</div>
              <div style={{ borderTop: '1px solid #94A3B8', paddingTop: 6, minHeight: 18 }}>{s.name}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 20, fontSize: 10, color: '#64748B' }}>
        {doc.code} · Dicetak {printedAt}
      </div>
    </PrintSheet>
  );
}
