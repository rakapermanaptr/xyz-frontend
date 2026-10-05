import { useApp } from '../../../app/context';
import { isAppError } from '../../../shared/application';
import { salesRuleMessage } from '../domain/sales';

export { BRANCH_NAME, inp, PAGE_SIZE, statusPills } from '../../../shared/ui/documents';

export function useSales() {
  return useApp().services.sales;
}

/** `<ErrorBanner>` props: stock / credit-limit 422s get their numbers spelled out (FR-5.1). */
export function bannerOf(error: unknown, itemName?: (code: string) => string): { error: unknown; message?: string } {
  const message = isAppError(error) ? salesRuleMessage(error, itemName) : null;
  return message ? { error, message } : { error };
}
