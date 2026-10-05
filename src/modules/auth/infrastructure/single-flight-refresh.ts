/**
 * Refresh tokens rotate with no grace period: two refreshes with the same cookie are treated as
 * token theft and revoke every session. So within a tab all callers share one in-flight Promise,
 * and across tabs the call runs under a Web Lock so refreshes are strictly sequential (each later
 * one already sends the newest cookie).
 */
export function singleFlightRefresh<T>(
  refresh: () => Promise<T>,
  locks: Pick<LockManager, 'request'> | undefined = globalThis.navigator?.locks,
  lockName = 'xyz-refresh',
): () => Promise<T> {
  let inFlight: Promise<T> | null = null;

  return () => {
    if (!inFlight) {
      const run = locks ? () => locks.request(lockName, () => refresh()) as Promise<T> : refresh;
      inFlight = run().finally(() => {
        inFlight = null;
      });
    }
    return inFlight;
  };
}
