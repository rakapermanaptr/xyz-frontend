import type { SessionUser } from '../domain/session-user';

export interface AuthResult {
  accessToken: string;
  user: SessionUser;
}

/** Auth endpoints. Throws AppError (401 for bad credentials / dead refresh cookie, 429 rate limit). */
export interface AuthGateway {
  login(email: string, password: string): Promise<AuthResult>;
  refresh(): Promise<AuthResult>;
  logout(): Promise<void>;
  /** The server ends the user's other sessions and returns a new one for this browser. */
  changePassword(currentPassword: string, newPassword: string): Promise<AuthResult>;
  me(): Promise<SessionUser>;
}
