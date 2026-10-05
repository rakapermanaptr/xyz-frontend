import { createContext, useContext } from 'react';
import type { TradingLogic } from '../logic/TradingLogic';
import type { Services } from './container';

export interface AppContextValue {
  services: Services;
  logic: TradingLogic;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppContext.Provider>');
  return ctx;
}
