import { useBelow } from '../../shared/ui/breakpoints';

export const PANEL_WIDTH = 340;
/** Horizontal room the docked panel takes from the A4 preview. */
export const PANEL_SPACE = PANEL_WIDTH + 32;

/** Docked beside the A4 page on wide screens, above it otherwise. */
export function useBundlePanelDocked(open: boolean): boolean {
  return !useBelow('xl') && open;
}
