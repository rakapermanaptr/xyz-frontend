import type { StatusBadge } from '../domain';

/** Style strings in the same format the legacy views consume through `css()`. */
export const sx = {
  row: (i: number) => 'border-top:1px solid #F1F5F9; background:' + (i % 2 ? '#FCFDFE' : '#fff') + ';',
  pill: (active: boolean) =>
    'display:flex; align-items:center; gap:6px; border:none; font-family:inherit; font-size:12.5px; font-weight:600; padding:6px 12px; border-radius:7px; cursor:pointer; white-space:nowrap; background:' +
    (active ? '#3B5BF6' : 'transparent') +
    '; color:' +
    (active ? '#fff' : '#64748B') +
    ';',
  pillCount: (active: boolean) =>
    "font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:600; padding:1px 6px; border-radius:20px; background:" +
    (active ? 'rgba(255,255,255,.22)' : '#F1F5F9') +
    '; color:' +
    (active ? '#fff' : '#94A3B8') +
    ';',
  badge: (b: Pick<StatusBadge, 'bg' | 'fg'>, size: 'sm' | 'md' = 'sm') =>
    (size === 'sm'
      ? 'display:inline-block; font-size:11.5px; font-weight:600; padding:3px 10px; border-radius:5px;'
      : 'display:inline-block; font-size:12px; font-weight:600; padding:4px 12px; border-radius:6px;') +
    ' background:' +
    b.bg +
    '; color:' +
    b.fg +
    ';',
  activeText: (active: boolean) =>
    'display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:500; color:' + (active ? '#16A34A' : '#94A3B8') + ';',
  activeDot: (active: boolean) => 'width:6px; height:6px; border-radius:50%; background:' + (active ? '#16A34A' : '#CBD5E1') + ';',
};
