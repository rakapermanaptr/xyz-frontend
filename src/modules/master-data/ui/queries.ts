import { useQuery } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { isCashOrBankAccount } from '../../../shared/domain';
import { accountKeys, customerKeys, itemCategoryKeys, itemKeys, supplierKeys } from './keys';

/** The chart of accounts is small and unpaginated: load once, filter in memory. */
export function useAccounts() {
  const { services } = useApp();
  return useQuery({ queryKey: accountKeys.all, queryFn: () => services.master.listAccounts(), staleTime: 5 * 60_000 });
}

/** Cash/bank accounts for payment forms. */
export function useCashBankAccounts() {
  const accounts = useAccounts();
  return { ...accounts, data: accounts.data?.filter(isCashOrBankAccount) };
}

/** Active customers for document dropdowns (max 200, the API page limit). */
export function useActiveCustomers() {
  const { services } = useApp();
  return useQuery({
    queryKey: customerKeys.options,
    queryFn: async () => (await services.master.listCustomers({ active: 'true', pageSize: 200 })).data,
    staleTime: 5 * 60_000,
  });
}

/** Active suppliers for document dropdowns (max 200, the API page limit). */
export function useActiveSuppliers() {
  const { services } = useApp();
  return useQuery({
    queryKey: supplierKeys.options,
    queryFn: async () => (await services.master.listSuppliers({ active: 'true', pageSize: 200 })).data,
    staleTime: 5 * 60_000,
  });
}

/** All item categories, switched-off ones included. */
export function useItemCategories() {
  const { services } = useApp();
  return useQuery({ queryKey: itemCategoryKeys.all, queryFn: () => services.master.listItemCategories() });
}

/** Active items for document lines, with their moving-average cost (default purchase price). */
export function useActiveItems() {
  const { services } = useApp();
  return useQuery({
    queryKey: itemKeys.options,
    queryFn: async () => (await services.master.listItems({ pageSize: 200 })).data.filter((i) => i.isActive),
    staleTime: 60_000,
  });
}
