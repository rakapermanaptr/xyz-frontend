import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { LEDGER_EFFECTS } from './keys';

export { BRANCH_NAME, PAGE_SIZE, statusPills } from '../../../shared/ui/documents';
export { BackLink } from '../../../shared/ui/BackLink';
export { BTN, BTN_DANGER, BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL, MONO } from '../../../shared/ui/controls';

export function useAccounting() {
  return useApp().services.accounting;
}

/** Refetch journals and reports after anything that posts to the ledger. */
export function useLedgerRefresh() {
  const qc = useQueryClient();
  return () => {
    for (const key of LEDGER_EFFECTS) void qc.invalidateQueries({ queryKey: key });
  };
}
