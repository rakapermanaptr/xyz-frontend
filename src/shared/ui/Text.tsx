import type { CSSProperties } from 'react';
import { formatLocalDate, formatQty, formatRupiah } from '../domain';

const MONO: CSSProperties = { fontFamily: "'JetBrains Mono',monospace" };

/** Rupiah from the API's decimal string — never via parseFloat. */
export function MoneyText({ value, style }: { value: string | null | undefined; style?: CSSProperties }) {
  return <span style={{ ...MONO, ...style }}>{formatRupiah(value)}</span>;
}

export function QtyText({ value, uom, style }: { value: string | null | undefined; uom?: string; style?: CSSProperties }) {
  return (
    <span style={{ ...MONO, ...style }}>
      {formatQty(value)}
      {uom ? ` ${uom}` : ''}
    </span>
  );
}

/** `YYYY-MM-DD` shown as "01 Okt 2026" without touching the browser's time zone. */
export function DateText({ value, style }: { value: string | null | undefined; style?: CSSProperties }) {
  return <span style={style}>{formatLocalDate(value)}</span>;
}
