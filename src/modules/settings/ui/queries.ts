import { useQuery } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import type { CompanyBrand } from '../../../shared/domain';
import { settingsKeys } from './keys';

/** Every account; the list is small (role pills and search work in memory). */
export function useAllUsers() {
  const { services } = useApp();
  return useQuery({
    queryKey: settingsKeys.users,
    queryFn: () => services.settings.allUsers(),
  });
}

/** Shown until the API answers, or when it cannot be reached. */
const DEFAULT_BRAND: CompanyBrand = { name: 'Trading System', logoText: 'TS' };

/** Company name and logo initials for the login screen and sidebar. */
export function useCompanyBrand(): CompanyBrand {
  const { services } = useApp();
  const brand = useQuery({
    queryKey: settingsKeys.brand,
    queryFn: () => services.settings.companyBrand(),
    staleTime: 30 * 60_000,
  });
  return brand.data ?? DEFAULT_BRAND;
}
