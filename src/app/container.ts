import { QueryClient } from '@tanstack/react-query';
import { ApiClient } from '../api/client';
import { isAppError, type SpreadsheetPort } from '../shared/application';
import { XlsxSpreadsheet } from '../shared/infrastructure/xlsx-spreadsheet';
import { createAuthModule } from '../modules/auth/composition';
import { createMasterDataModule } from '../modules/master-data/composition';
import { createApprovalModule } from '../modules/approval/composition';
import { createPurchasingModule } from '../modules/purchasing/composition';
import { createSalesModule } from '../modules/sales/composition';
import { createInventoryModule } from '../modules/inventory/composition';
import { createAccountingModule } from '../modules/accounting/composition';
import { createAssetsModule } from '../modules/assets/composition';
import { createCreditNotesModule } from '../modules/credit-notes/composition';
import { createDashboardModule } from '../modules/dashboard/composition';
import { createSettingsModule } from '../modules/settings/composition';

/**
 * Composition root: the only file that wires infrastructure (HTTP) to application ports.
 * Everything else receives its dependencies from here.
 */
export function createServices(baseUrl: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // 4xx are answers, not glitches: never retry them.
        retry: (count, error) => !(isAppError(error) && error.status >= 400 && error.status < 500) && count < 2,
      },
      mutations: { retry: false },
    },
  });

  let lastRequestId: string | null = null;
  // `auth` is created right below; the client only calls these lazily, after construction.
  let auth: ReturnType<typeof createAuthModule>;
  const http = new ApiClient({
    baseUrl,
    getAccessToken: () => auth.session.getAccessToken(),
    refresh: () => auth.refresh(),
    onUnauthenticated: () => {
      auth.session.clear();
      queryClient.clear();
    },
    onRequestId: (id) => {
      lastRequestId = id;
    },
  });
  auth = createAuthModule(http, () => queryClient.clear());

  return {
    queryClient,
    auth,
    master: createMasterDataModule(http),
    approval: createApprovalModule(http),
    purchasing: createPurchasingModule(http),
    sales: createSalesModule(http),
    inventory: createInventoryModule(http),
    accounting: createAccountingModule(http),
    assets: createAssetsModule(http),
    creditNotes: createCreditNotesModule(http),
    dashboard: createDashboardModule(http),
    ...createSettingsModule(http),
    spreadsheet: new XlsxSpreadsheet() as SpreadsheetPort,
    lastRequestId: () => lastRequestId,
  };
}

export type Services = ReturnType<typeof createServices>;
