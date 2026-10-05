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
  me(): Promise<SessionUser>;
}
