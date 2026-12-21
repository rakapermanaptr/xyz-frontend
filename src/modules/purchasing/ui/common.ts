import { useApp } from '../../../app/context';

export { BRANCH_NAME, inp, PAGE_SIZE, statusPills } from '../../../shared/ui/documents';

export function usePurchasing() {
  return useApp().services.purchasing;
}

/** "Kurang / Lebih / Sesuai" cell styles of receipt rows. */
export const VARIANCE = {
  short: { text: 'Kurang', sign: '−', color: '#D97706', bg: '#FEF3C7', fg: '#B45309' },
  over: { text: 'Lebih', sign: '+', color: '#DC2626', bg: '#FEE2E2', fg: '#DC2626' },
  exact: { text: 'Sesuai', sign: '', color: '#16A34A', bg: '#DCFCE7', fg: '#15803D' },
};

export function varianceCells(kind: keyof typeof VARIANCE, diff: string, fmt: (s: string) => string) {
  const v = VARIANCE[kind];
  return {
    selisih: v.sign + fmt(diff),
    selStyle: "font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; color:" + v.color + ';',
    statusText: v.text,
    statusStyle: 'font-size:11px; font-weight:600; padding:2px 8px; border-radius:6px; background:' + v.bg + '; color:' + v.fg + ';',
  };
}

/** GRN badge: waiting for confirmation is amber, not the grey of an approval draft. */
export function grnBadge(status: string) {
  return status === 'confirmed' ? { bg: '#DCFCE7', fg: '#15803D' } : { bg: '#FEF3C7', fg: '#B45309' };
}
