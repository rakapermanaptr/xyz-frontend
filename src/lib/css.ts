import type { CSSProperties } from 'react';

const cache = new Map<string, CSSProperties>();
const MAX_ENTRIES = 5000;

const toCamel = (prop: string) =>
  prop.startsWith('--') ? prop : prop.replace(/^-(webkit|moz|ms)-/, (_, p: string) => p[0].toUpperCase() + p.slice(1) + '-').replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Converts an inline CSS declaration string (as produced by the view model) into a React style object. */
export function css(text: string | null | undefined): CSSProperties {
  if (!text) return {};
  const hit = cache.get(text);
  if (hit) return hit;
  const style: Record<string, string> = {};
  for (const decl of text.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    if (prop) style[toCamel(prop)] = decl.slice(i + 1).trim();
  }
  if (cache.size >= MAX_ENTRIES) cache.clear();
  cache.set(text, style);
  return style;
}
