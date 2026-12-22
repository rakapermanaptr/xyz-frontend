import { useCallback, useSyncExternalStore } from 'react';

/**
 * Breakpoints (min-width, px). Keep in step with the media queries in src/responsive.css.
 * Target: desktop/laptop first, tablet fully usable, mobile best-effort.
 */
export const BP = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;
export type Breakpoint = keyof typeof BP;


/** True while the media query matches. Server/test fallback: false. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => (typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false),
    () => false,
  );
}

/** True when the viewport is narrower than the given breakpoint (e.g. `useBelow('lg')` → tablet/mobile). */
export function useBelow(bp: Breakpoint): boolean {
  return useMediaQuery(`(max-width: ${BP[bp] - 0.02}px)`);
}

function subscribeResize(cb: () => void) {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
}

/**
 * Scale factor (≤ 1) that fits a fixed-width element (e.g. an A4 preview, 794px) into the viewport
 * with `gutter` px to spare. Used as CSS `zoom`; print CSS resets it so the printout is unchanged.
 */
export function useFitScale(width: number, gutter = 24): number {
  return useSyncExternalStore(
    subscribeResize,
    () => Math.min(1, Math.max(0.3, (window.innerWidth - gutter) / width)),
    () => 1,
  );
}
