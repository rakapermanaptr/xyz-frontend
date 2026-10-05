import { useApp } from './context';
import { useSession } from '../modules/auth';
import { can, canPickBranch, type AccessLevel, type AccessModule, type Actor } from '../shared/domain';

/** The logged-in user as the approval rules see them (id, name, role). */
export function useActor(): Actor | null {
  const { services } = useApp();
  const user = useSession(services.auth.session).user;
  return user ? { id: user.id, name: user.name, role: user.role } : null;
}

/** `?branch=` for list endpoints: the picked branch for Manager/Admin, nothing for pinned roles. */
export function useBranchParam(): string | undefined {
  const { services } = useApp();
  const { user, branch } = useSession(services.auth.session);
  return user && canPickBranch(user.role) ? branch : undefined;
}

/** Access-matrix check for buttons (the server re-checks every request). */
export function useCan(): (module: AccessModule, level?: AccessLevel) => boolean {
  const { services } = useApp();
  const user = useSession(services.auth.session).user;
  return (module, level = 'view') => can(user?.access, module, level);
}
