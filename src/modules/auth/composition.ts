import type { HttpPort } from '../../shared/application';
import { SessionStore } from './application/session-store';
import { ChangePassword, Login, Logout, RefreshSession, ReloadProfile } from './application/use-cases';
import { HttpAuthGateway } from './infrastructure/http-auth-gateway';
import { singleFlightRefresh } from './infrastructure/single-flight-refresh';

/** Wires the auth module; called only from the app's composition root. */
export function createAuthModule(http: HttpPort, onLoggedOut: () => void) {
  const gateway = new HttpAuthGateway(http);
  const session = new SessionStore();
  const refreshSession = new RefreshSession(gateway, session);
  return {
    session,
    login: new Login(gateway, session),
    changePassword: new ChangePassword(gateway, session),
    logout: new Logout(gateway, session, onLoggedOut),
    reloadProfile: new ReloadProfile(gateway, session),
    /** Single-flight (per tab) + Web Lock (across tabs) refresh; also restores the session on load. */
    refresh: singleFlightRefresh(() => refreshSession.execute()),
  };
}

export type AuthModule = ReturnType<typeof createAuthModule>;
