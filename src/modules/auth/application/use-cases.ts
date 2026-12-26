import { AppError, isAppError } from '../../../shared/application';
import { validatePasswordChange, type PasswordForm } from '../domain/password';
import type { AuthGateway } from './ports';
import type { SessionStore } from './session-store';

export class Login {
  private readonly gateway: AuthGateway;
  private readonly session: SessionStore;

  constructor(gateway: AuthGateway, session: SessionStore) {
    this.gateway = gateway;
    this.session = session;
  }

  async execute(email: string, password: string): Promise<void> {
    const e = email.trim().toLowerCase();
    if (!e || !password) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Email dan kata sandi wajib diisi.');
    }
    const result = await this.gateway.login(e, password);
    this.session.setSession(result.accessToken, result.user);
  }
}

/**
 * Called on app start/reload: the refresh cookie decides whether the user is still logged in.
 * Also the single entry point for "refresh the access token" used by the API client.
 */
export class RefreshSession {
  private readonly gateway: AuthGateway;
  private readonly session: SessionStore;

  constructor(gateway: AuthGateway, session: SessionStore) {
    this.gateway = gateway;
    this.session = session;
  }

  /** New access token, or null (and session cleared) when the refresh cookie is no longer valid. */
  async execute(): Promise<string | null> {
    try {
      const result = await this.gateway.refresh();
      this.session.setSession(result.accessToken, result.user);
      return result.accessToken;
    } catch (e) {
      if (isAppError(e) && (e.status === 401 || e.status === 403)) {
        this.session.clear();
        return null;
      }
      throw e;
    }
  }
}

/** Re-reads profile + access matrix (Admin may change it; server caches 60 s). */
export class ReloadProfile {
  private readonly gateway: AuthGateway;
  private readonly session: SessionStore;

  constructor(gateway: AuthGateway, session: SessionStore) {
    this.gateway = gateway;
    this.session = session;
  }

  async execute(): Promise<void> {
    if (this.session.getState().status !== 'authenticated') return;
    this.session.updateUser(await this.gateway.me());
  }
}

export class ChangePassword {
  private readonly gateway: AuthGateway;
  private readonly session: SessionStore;

  constructor(gateway: AuthGateway, session: SessionStore) {
    this.gateway = gateway;
    this.session = session;
  }

  async execute(form: PasswordForm): Promise<void> {
    const errors = validatePasswordChange(form);
    if (Object.keys(errors).length > 0) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'Periksa kembali isian yang ditandai.',
        Object.entries(errors).map(([field, message]) => ({ field, message })),
      );
    }
    const result = await this.gateway.changePassword(form.currentPassword, form.newPassword);
    this.session.setSession(result.accessToken, result.user);
  }
}

export class Logout {
  private readonly gateway: AuthGateway;
  private readonly session: SessionStore;
  private readonly onLoggedOut: () => void;

  constructor(gateway: AuthGateway, session: SessionStore, onLoggedOut: () => void = () => {}) {
    this.gateway = gateway;
    this.session = session;
    this.onLoggedOut = onLoggedOut;
  }

  async execute(): Promise<void> {
    try {
      await this.gateway.logout();
    } catch {
      // The local session ends regardless; the cookie expires on its own.
    } finally {
      this.session.clear();
      this.onLoggedOut();
    }
  }
}
