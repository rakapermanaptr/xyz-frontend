import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSessionKeepAlive } from './use-session';

describe('useSessionKeepAlive', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reloads the profile every 4 minutes and on focus while authenticated', () => {
    const reload = vi.fn().mockResolvedValue(undefined);
    const { rerender, unmount } = renderHook(({ status }) => useSessionKeepAlive(status, reload), {
      initialProps: { status: 'authenticated' as const } as { status: 'authenticated' | 'anonymous' },
    });
    vi.advanceTimersByTime(4 * 60_000 - 1);
    expect(reload).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(reload).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('focus'));
    expect(reload).toHaveBeenCalledTimes(2);

    // Logged out: no more polling.
    rerender({ status: 'anonymous' });
    vi.advanceTimersByTime(10 * 60_000);
    window.dispatchEvent(new Event('focus'));
    expect(reload).toHaveBeenCalledTimes(2);
    unmount();
  });

  it('swallows a failed reload (the next request handles an expired session)', async () => {
    const reload = vi.fn().mockRejectedValue(new Error('offline'));
    renderHook(() => useSessionKeepAlive('authenticated', reload));
    vi.advanceTimersByTime(4 * 60_000);
    await Promise.resolve();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
