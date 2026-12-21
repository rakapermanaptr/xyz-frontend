import type { CSSProperties } from 'react';

export const BTN: CSSProperties = { border: 'none', borderRadius: 8, padding: '10px 20px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
export const BTN_PRIMARY: CSSProperties = { ...BTN, background: '#3B5BF6', color: '#fff' };
export const BTN_SECONDARY: CSSProperties = { ...BTN, background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '10px 16px' };
export const BTN_DANGER: CSSProperties = { ...BTN_SECONDARY, color: '#DC2626', borderColor: '#FECACA' };
export const INPUT: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  fontSize: 13,
  padding: '8px 12px',
  border: '1px solid #E2E8F0',
  borderRadius: 8,
  background: '#fff',
  color: '#1E293B',
};
export const LABEL: CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 };
export const CARD: CSSProperties = { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '20px 24px', marginBottom: 16 };
export const MONO = "'JetBrains Mono',monospace";

export function invalid(style: CSSProperties, bad: boolean): CSSProperties {
  return bad ? { ...style, borderColor: '#DC2626', background: '#FEF2F2' } : style;
}
