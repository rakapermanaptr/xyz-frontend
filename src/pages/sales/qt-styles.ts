import type { CSSProperties } from 'react';

/** Shared look of the quotation pages, same tokens as the Sales Order pages. */
const btn: CSSProperties = { borderRadius: 8, padding: '10px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };

export const S = {
  mono: { fontFamily: "'JetBrains Mono',monospace" } as CSSProperties,
  back: { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#64748B', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, marginBottom: 16 } as CSSProperties,
  head: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 20 } as CSSProperties,
  h1: { margin: 0, fontSize: 24, fontWeight: 600 } as CSSProperties,
  sub: { margin: '4px 0 0', fontSize: 14, color: '#64748B' } as CSSProperties,
  card: { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12 } as CSSProperties,
  cardHead: { padding: '16px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 } as CSSProperties,
  th: (align: 'left' | 'right' = 'left', pad = '12px 12px'): CSSProperties => ({ textAlign: align, padding: pad, fontSize: 11, fontWeight: 600, color: '#64748B' }),
  label: { display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 } as CSSProperties,
  field: { width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', fontSize: 13, padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: 8, background: '#fff', color: '#1E293B' } as CSSProperties,
  readonly: { fontFamily: 'inherit', fontSize: 13, padding: '8px 12px', border: '1px solid #EEF2F6', borderRadius: 8, background: '#F8FAFC', color: '#64748B' } as CSSProperties,
  primary: { ...btn, background: '#3B5BF6', color: '#fff', border: 'none', padding: '10px 20px' } as CSSProperties,
  secondary: { ...btn, background: '#fff', color: '#3B5BF6', border: '1px solid #C7D2FE' } as CSSProperties,
  neutral: { ...btn, background: '#fff', color: '#475569', border: '1px solid #E2E8F0' } as CSSProperties,
  danger: { ...btn, background: '#fff', color: '#DC2626', border: '1px solid #FCA5A5' } as CSSProperties,
  link: { background: 'none', border: 'none', color: '#3B5BF6', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: '4px 6px' } as CSSProperties,
  req: { color: '#DC2626' } as CSSProperties,
};

/** Notice strip: warning (amber), danger (red) or info (blue). */
export function notice(tone: 'warn' | 'danger' | 'info'): CSSProperties {
  const c = { warn: ['#FFFBEB', '#FCD34D', '#92400E'], danger: ['#FEF2F2', '#FCA5A5', '#B91C1C'], info: ['#EFF6FF', '#BFDBFE', '#1E40AF'] }[tone];
  return { background: c[0], border: `1px solid ${c[1]}`, color: c[2], borderRadius: 8, padding: '12px 16px', marginBottom: 16, fontSize: 13, lineHeight: 1.5 };
}
