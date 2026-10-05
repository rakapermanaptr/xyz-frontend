import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../shared/application';
import type { SessionUser } from '../domain/session-user';
import type { AuthGateway, AuthResult } from './ports';
import { SessionStore } from './session-store';
import { Login, Logout, RefreshSession, ReloadProfile } from './use-cases';

const user = (over: Partial<SessionUser> = {}): SessionUser => ({
  id: 'u-1',
  name: 'Dewi Kusuma',
  email: 'dewi.kusuma@ptxyz.co.id',
  role: 'manager',
  roleLabel: 'Manager',
  branch: 'BOD',
  branchName: 'Head Office',
  lastLoginAt: null,
  access: { dashboard: 'full' },
  ...over,
});

/** In-memory fake of the auth endpoints. */
class FakeGateway implements AuthGateway {
  accounts = new Map([['dewi.kusuma@ptxyz.co.id', { password: 'xyz2026', user: user() }]]);
  cookieValid = true;
  refreshError: AppError | null = null;
  calls: string[] = [];
  profile = user();

  async login(email: string, password: string): Promise<AuthResult> {
    this.calls.push(`login:${email}`);
    const acc = this.accounts.get(email);
    if (!acc || acc.password !== password) throw new AppError(401, 'UNAUTHENTICATED', 'Email atau kata sandi salah');
    return { accessToken: 'tok-login', user: acc.user };
  }
  async refresh(): Promise<AuthResult> {
    this.calls.push('refresh');
    if (this.refreshError) throw this.refreshError;
    if (!this.cookieValid) throw new AppError(401, 'UNAUTHENTICATED', 'Sesi berakhir');
    return { accessToken: 'tok-refresh', user: this.profile };
  }
  async logout(): Promise<void> {
    this.calls.push('logout');
  }
  async me(): Promise<SessionUser> {
    this.calls.push('me');
    return this.profile;
  }
}

describe('SessionStore', () => {
  it('starts restoring, notifies listeners and keeps the token in memory only', () => {
    const s = new SessionStore();
    const seen: string[] = [];
    const off = s.subscribe(() => seen.push(s.getState().status));
    expect(s.getState().status).toBe('restoring');
    s.setSession('t', user());
    expect(s.getAccessToken()).toBe('t');
    s.clear();
    expect(s.getAccessToken()).toBeNull();
    off();
    s.setSession('t2', user());
    expect(seen).toEqual(['authenticated', 'anonymous']);
  });

  it('pins Data Entry / SPV to their own branch and ignores setBranch for them', () => {
    const s = new SessionStore();
    s.setSession('t', user({ role: 'spv', branch: 'JKT' }));
    expect(s.getState().branch).toBe('JKT');
    s.setBranch('SBY');
    expect(s.getState().branch).toBe('JKT');
  });

  it('lets Manager/Admin pick a branch and keeps it across refreshes of the same user', () => {
    const s = new SessionStore();
    s.setSession('t', user());
    expect(s.getState().branch).toBe('ALL');
    s.setBranch('SBY');
    s.setSession('t2', user());
    expect(s.getState().branch).toBe('SBY');
    s.setSession('t3', user({ id: 'u-2' }));
    expect(s.getState().branch).toBe('ALL');
  });

  it('updates the profile only while authenticated', () => {
    const s = new SessionStore();
    s.updateUser(user());
    expect(s.getState().user).toBeNull();
    s.setSession('t', user());
    s.updateUser(user({ access: { dashboard: 'view' } }));
    expect(s.getState().user?.access.dashboard).toBe('view');
    s.setBranch('JKT');
    s.updateUser(user({ role: 'spv', branch: 'SBY' }));
    expect(s.getState().branch).toBe('SBY');
  });
});

describe('auth use cases', () => {
  it('Login stores token + profile; email is normalised', async () => {
    const gw = new FakeGateway();
    const s = new SessionStore();
    await new Login(gw, s).execute('  Dewi.Kusuma@ptxyz.co.id ', 'xyz2026');
    expect(gw.calls).toEqual(['login:dewi.kusuma@ptxyz.co.id']);
    expect(s.getAccessToken()).toBe('tok-login');
    expect(s.getState()).toMatchObject({ status: 'authenticated', user: { name: 'Dewi Kusuma' } });
  });

  it('Login validates locally and surfaces server rejections', async () => {
    const gw = new FakeGateway();
    const s = new SessionStore();
    await expect(new Login(gw, s).execute('', 'x')).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(new Login(gw, s).execute('dewi.kusuma@ptxyz.co.id', 'salah')).rejects.toMatchObject({ status: 401 });
    expect(gw.calls).toEqual(['login:dewi.kusuma@ptxyz.co.id']);
    expect(s.getState().status).toBe('restoring');
  });

  it('RefreshSession restores the session from the cookie', async () => {
    const s = new SessionStore();
    await expect(new RefreshSession(new FakeGateway(), s).execute()).resolves.toBe('tok-refresh');
    expect(s.getState().status).toBe('authenticated');
  });

  it('RefreshSession clears the session when the cookie is dead', async () => {
    const gw = new FakeGateway();
    gw.cookieValid = false;
    const s = new SessionStore();
    await expect(new RefreshSession(gw, s).execute()).resolves.toBeNull();
    expect(s.getState().status).toBe('anonymous');
  });

  it('RefreshSession rethrows network errors without logging out', async () => {
    const gw = new FakeGateway();
    gw.refreshError = AppError.network();
    const s = new SessionStore();
    s.setSession('t', user());
    await expect(new RefreshSession(gw, s).execute()).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    expect(s.getState().status).toBe('authenticated');
  });

  it('ReloadProfile re-reads access only when logged in', async () => {
    const gw = new FakeGateway();
    const s = new SessionStore();
    await new ReloadProfile(gw, s).execute();
    expect(gw.calls).toEqual([]);
    s.setSession('t', user());
    gw.profile = user({ access: { dashboard: 'none' } });
    await new ReloadProfile(gw, s).execute();
    expect(s.getState().user?.access.dashboard).toBe('none');
  });

  it('Logout clears the session and caches even when the server call fails', async () => {
    const gw = new FakeGateway();
    gw.logout = vi.fn(async () => {
      throw AppError.network();
    });
    const s = new SessionStore();
    s.setSession('t', user());
    const cleared = vi.fn();
    await new Logout(gw, s, cleared).execute();
    expect(s.getState().status).toBe('anonymous');
    expect(cleared).toHaveBeenCalledTimes(1);
    await new Logout(new FakeGateway(), s).execute();
  });
});
