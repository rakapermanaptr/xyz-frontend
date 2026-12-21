import { sx } from './styles';

/** Rows per page of the document lists. */
export const PAGE_SIZE = 20;
export const BRANCH_NAME: Record<string, string> = { JKT: 'Jakarta', SBY: 'Surabaya', BOD: 'Head Office' };

/** Numeric input style of the legacy forms (red when invalid). */
export function inp(bad: boolean, align: 'right' | 'left' = 'right'): string {
  return (
    "width:100%; box-sizing:border-box; font-family:'JetBrains Mono',monospace; font-size:13px; text-align:" +
    align +
    '; padding:8px 8px; border:1px solid ' +
    (bad ? '#DC2626' : '#E2E8F0') +
    '; border-radius:6px; background:' +
    (bad ? '#FEF2F2' : '#fff') +
    '; color:#1E293B;'
  );
}

/** Status filter pills: "Semua" plus every status that has documents (or is the active one). */
export function statusPills(
  defs: { key: string; label: string }[],
  counts: Record<string, number> | undefined,
  active: string,
  onPick: (key: string) => void,
) {
  return [{ key: 'all', label: 'Semua' }, ...defs.filter((d) => (counts?.[d.key] ?? 0) > 0 || d.key === active)].map((p) => {
    const on = active === p.key;
    return {
      label: p.label,
      count: counts?.[p.key] ?? 0,
      style: sx.pill(on),
      countStyle: sx.pillCount(on),
      onClick: () => onPick(p.key),
    };
  });
}
