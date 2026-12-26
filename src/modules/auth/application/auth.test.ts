import { describe, expect, it, vi } from 'vitest';
import { AppError, fieldErrors } from '../../../shared/application';
import type { SessionUser } from '../domain/session-user';
import type { AuthGateway, AuthResult } from './ports';
import { SessionStore } from './session-store';
import { ChangePassword, Login, Logout, RefreshSession, ReloadProfile } from './use-cases';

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
  async changePassword(current: string): Promise<AuthResult> {
    this.calls.push('changePassword');
    if (current !== 'xyz2026') throw new AppError(400, 'VALIDATION_ERROR', 'Kata sandi saat ini salah', [{ field: 'currentPassword', message: '' }]);
    return { accessToken: 'tok-new', user: this.profile };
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
    s.setSession('t', user({ role: 'spv', branch: 'BOD' }));
    expect(s.getState().branch).toBe('BOD');
    s.setBranch('ALL');
    expect(s.getState().branch).toBe('BOD');
  });

  it('lets Manager/Admin pick a branch and keeps it across refreshes of the same user', () => {
    const s = new SessionStore();
    s.setSession('t', user());
    expect(s.getState().branch).toBe('ALL');
    s.setBranch('BOD');
    s.setSession('t2', user());
    expect(s.getState().branch).toBe('BOD');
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
    s.setBranch('ALL');
    s.updateUser(user({ role: 'spv', branch: 'BOD' }));
    expect(s.getState().branch).toBe('BOD');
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

  it('ChangePassword checks the form first, then replaces the session', async () => {
    const gw = new FakeGateway();
    const s = new SessionStore();
    s.setSession('t', user());
    const change = (currentPassword: string, newPassword: string, repeatPassword = newPassword) =>
      new ChangePassword(gw, s).execute({ currentPassword, newPassword, repeatPassword });
    const fields = (p: Promise<void>) => p.then(() => ({}), fieldErrors);
    expect(await fields(change('', 'pendek'))).toEqual({ currentPassword: 'Isi kata sandi saat ini', newPassword: 'Kata sandi minimal 8 karakter' });
    expect(await fields(change('a', 'x'.repeat(73)))).toEqual({ newPassword: 'Kata sandi maksimal 72 karakter' });
    expect(await fields(change('sandi-lama', 'sandi-lama'))).toEqual({ newPassword: 'Kata sandi baru harus berbeda dari yang lama' });
    expect(await fields(change('xyz2026', 'sandi-baru-1', 'beda'))).toEqual({ repeatPassword: 'Tidak sama dengan kata sandi baru' });
    expect(gw.calls).toEqual([]);
    expect(await fields(change('salah', 'sandi-baru-1'))).toEqual({ currentPassword: 'Kata sandi saat ini salah' });
    expect(s.getAccessToken()).toBe('t');
    await change('xyz2026', 'sandi-baru-1');
    expect(s.getAccessToken()).toBe('tok-new');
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
