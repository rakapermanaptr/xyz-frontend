import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useBranchParam } from '../../../app/session';
import { useSession } from '../../auth';
import { postableWarehouses, type Warehouse } from '../domain/inventory';
import { STOCK_EFFECTS, stockKeys } from './keys';

export { BRANCH_NAME, inp, PAGE_SIZE, statusPills } from '../../../shared/ui/documents';

export function useInventory() {
  return useApp().services.inventory;
}

/** Warehouses rarely change: load once per session. */
export function useWarehouses() {
  const inventory = useInventory();
  return useQuery({ queryKey: stockKeys.warehouses, queryFn: () => inventory.warehouses(), staleTime: 30 * 60_000 });
}

/** Warehouses the user may post movements from (own branch; all for Manager/Admin). */
export function usePostableWarehouses(): Warehouse[] {
  const { services } = useApp();
  const user = useSession(services.auth.session).user;
  const all = useWarehouses().data ?? [];
  return user ? postableWarehouses(all, user) : [];
}

/**
 * `?warehouse=` for stock endpoints: the warehouse of the branch a Manager/Admin picked. Pinned
 * roles send nothing — the API scopes them to their own branch.
 */
export function useWarehouseParam(): { warehouse: string | undefined; ready: boolean } {
  const branch = useBranchParam();
  const whs = useWarehouses();
  if (!branch || branch === 'ALL') return { warehouse: undefined, ready: true };
  return { warehouse: whs.data?.find((w) => w.branch === branch)?.code, ready: !!whs.data };
}

/** Refetch everything a stock posting (movement, transfer, approved opname/scrap) changes. */
export function useStockRefresh() {
  const qc = useQueryClient();
  return () => {
    for (const key of STOCK_EFFECTS) void qc.invalidateQueries({ queryKey: key });
  };
}

export { BTN, BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL, MONO } from '../../../shared/ui/controls';
