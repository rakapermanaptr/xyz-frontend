import { useEffect, useSyncExternalStore } from 'react';
import type { SessionState, SessionStore } from '../application/session-store';

export function useSession(store: SessionStore): SessionState {
  return useSyncExternalStore(store.subscribe, store.getState);
}

/** 4 min + the server's 60 s access-matrix cache keeps Admin changes visible within 5 minutes. */
const PROFILE_INTERVAL_MS = 4 * 60_000;

/**
 * Keeps profile + access matrix fresh while logged in: on window focus and every 4 minutes, so
 * changes an Admin makes reach other roles' menus within 5 minutes.
 */
export function useSessionKeepAlive(status: SessionState['status'], reloadProfile: () => Promise<unknown>): void {
  useEffect(() => {
    if (status !== 'authenticated') return;
    const reload = () => {
      reloadProfile().catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') reload();
    };
    window.addEventListener('focus', reload);
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(reload, PROFILE_INTERVAL_MS);
    return () => {
      window.removeEventListener('focus', reload);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [status, reloadProfile]);
}
