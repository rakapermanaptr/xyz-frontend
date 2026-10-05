import type { BranchFilter } from '../../../shared/domain';
import { canPickBranch } from '../../../shared/domain';
import type { SessionUser } from '../domain/session-user';

export type SessionStatus = 'restoring' | 'authenticated' | 'anonymous';

export interface SessionState {
  status: SessionStatus;
  user: SessionUser | null;
  /** Branch filter sent as `?branch=` (Manager/Admin pick it; others are pinned to their own). */
  branch: BranchFilter;
}

type Listener = () => void;

/**
 * In-memory session: access token + profile. The token never touches storage; the refresh token
 * lives in an httpOnly cookie the frontend cannot read.
 */
export class SessionStore {
  private token: string | null = null;
  private state: SessionState = { status: 'restoring', user: null, branch: 'ALL' };
  private listeners = new Set<Listener>();

  getState = (): SessionState => this.state;
  getAccessToken = (): string | null => this.token;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** New login or refresh. Keeps the chosen branch when the same user refreshes. */
  setSession(token: string, user: SessionUser): void {
    this.token = token;
    const sameUser = this.state.user?.id === user.id;
    const branch = canPickBranch(user.role) ? (sameUser ? this.state.branch : 'ALL') : user.branch;
    this.set({ status: 'authenticated', user, branch });
  }

  /** Profile/access re-read from GET /auth/me (access matrix may have changed). */
  updateUser(user: SessionUser): void {
    if (this.state.status !== 'authenticated') return;
    const branch = canPickBranch(user.role) ? this.state.branch : user.branch;
    this.set({ ...this.state, user, branch });
  }

  setBranch(branch: BranchFilter): void {
    const user = this.state.user;
    if (!user || !canPickBranch(user.role)) return;
    this.set({ ...this.state, branch });
  }

  clear(): void {
    this.token = null;
    this.set({ status: 'anonymous', user: null, branch: 'ALL' });
  }

  private set(next: SessionState): void {
    this.state = next;
    this.listeners.forEach((l) => l());
  }
}
