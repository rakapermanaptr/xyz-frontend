import { useQuery } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { settingsKeys } from './keys';

/** Every account; the list is small (role pills and search work in memory). */
export function useAllUsers() {
  const { services } = useApp();
  return useQuery({
    queryKey: settingsKeys.users,
    queryFn: () => services.settings.allUsers(),
  });
}
