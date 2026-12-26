import type { HttpPort } from '../../../shared/application';
import type { AuthGateway, AuthResult } from '../application/ports';
import type { SessionUser } from '../domain/session-user';

interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: SessionUser;
}

export class HttpAuthGateway implements AuthGateway {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  async login(email: string, password: string): Promise<AuthResult> {
    return toResult(await this.http.post<AuthResponse>('/auth/login', { body: { email, password } }));
  }

  async refresh(): Promise<AuthResult> {
    return toResult(await this.http.post<AuthResponse>('/auth/refresh'));
  }

  async logout(): Promise<void> {
    await this.http.post<void>('/auth/logout');
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<AuthResult> {
    return toResult(await this.http.post<AuthResponse>('/auth/change-password', { body: { currentPassword, newPassword } }));
  }

  me(): Promise<SessionUser> {
    return this.http.get<SessionUser>('/auth/me');
  }
}

function toResult(r: AuthResponse): AuthResult {
  return { accessToken: r.accessToken, user: r.user };
}
