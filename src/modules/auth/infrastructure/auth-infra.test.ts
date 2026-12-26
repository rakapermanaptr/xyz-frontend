import { describe, expect, it, vi } from 'vitest';
import type { HttpPort } from '../../../shared/application';
import { initials, avatarColor } from '../domain/session-user';
import { HttpAuthGateway } from './http-auth-gateway';
import { singleFlightRefresh } from './single-flight-refresh';

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('singleFlightRefresh', () => {
  it('shares one in-flight refresh between concurrent callers in a tab', async () => {
    const d = deferred<string>();
    const refresh = vi.fn(() => d.promise);
    const run = singleFlightRefresh(refresh, undefined);
    const a = run();
    const b = run();
    expect(refresh).toHaveBeenCalledTimes(1);
    d.resolve('tok');
    await expect(Promise.all([a, b])).resolves.toEqual(['tok', 'tok']);
  });

  it('starts a new refresh once the previous one settled (also after failure)', async () => {
    const refresh = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce('tok-2');
    const run = singleFlightRefresh(refresh, undefined);
    await expect(run()).rejects.toThrow('down');
    await expect(run()).resolves.toBe('tok-2');
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('serialises refreshes across tabs with a Web Lock', async () => {
    const order: string[] = [];
    let chain = Promise.resolve();
    // Minimal LockManager: callbacks under the same name run strictly one after another.
    const locks = {
      request: vi.fn((_name: string, cb: () => Promise<unknown>) => {
        const next = chain.then(cb);
        chain = next.then(
          () => undefined,
          () => undefined,
        );
        return next;
      }),
    } as unknown as Pick<LockManager, 'request'>;
    const tabA = singleFlightRefresh(async () => {
      order.push('A:start');
      await Promise.resolve();
      order.push('A:end');
      return 'a';
    }, locks);
    const tabB = singleFlightRefresh(async () => {
      order.push('B:start');
      order.push('B:end');
      return 'b';
    }, locks);
    await Promise.all([tabA(), tabB()]);
    expect(order).toEqual(['A:start', 'A:end', 'B:start', 'B:end']);
    expect(locks.request).toHaveBeenCalledWith('xyz-refresh', expect.any(Function));
  });
});

describe('HttpAuthGateway', () => {
  it('maps the auth endpoints', async () => {
    const user = { id: 'u', name: 'A B' };
    const http: HttpPort = {
      get: vi.fn(async () => user) as HttpPort['get'],
      post: vi.fn(async (path: string) =>
        path === '/auth/logout' ? undefined : { accessToken: 't', tokenType: 'Bearer', expiresIn: 900, user },
      ) as HttpPort['post'],
      put: vi.fn() as HttpPort['put'],
      delete: vi.fn() as HttpPort['delete'],
    };
    const gw = new HttpAuthGateway(http);
    await expect(gw.login('a@b', 'p')).resolves.toEqual({ accessToken: 't', user });
    expect(http.post).toHaveBeenCalledWith('/auth/login', { body: { email: 'a@b', password: 'p' } });
    await expect(gw.refresh()).resolves.toEqual({ accessToken: 't', user });
    await expect(gw.changePassword('a', 'b')).resolves.toEqual({ accessToken: 't', user });
    expect(http.post).toHaveBeenCalledWith('/auth/change-password', { body: { currentPassword: 'a', newPassword: 'b' } });
    await expect(gw.logout()).resolves.toBeUndefined();
    await expect(gw.me()).resolves.toBe(user);
    expect(http.get).toHaveBeenCalledWith('/auth/me');
  });
});

describe('session user helpers', () => {
  it('derives initials and avatar colors', () => {
    expect(initials('Dewi Kusuma')).toBe('DK');
    expect(initials('Maria')).toBe('M');
    expect(initials('  ')).toBe('?');
    expect(avatarColor('spv')).toBe('#D97706');
  });
});
