import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { TradingLogic } from '../logic/TradingLogic';
import { useSession, useSessionKeepAlive } from '../modules/auth';
import { userMessage } from '../shared/application';
import { Splash } from '../shared/ui/Splash';
import { AppView } from './AppView';
import { createServices } from './container';
import { AppContext } from './context';

export function App() {
  const [services] = useState(() => createServices());
  const [logic] = useState(() => new TradingLogic(services.auth));
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const session = useSession(services.auth.session);

  // On load/reload the refresh cookie decides whether the user is still logged in.
  const restore = useCallback(() => {
    services.auth.refresh().catch((e) => setRestoreError(userMessage(e)));
  }, [services]);
  useEffect(restore, [restore]);
  const retry = () => {
    setRestoreError(null);
    restore();
  };

  const reloadProfile = useCallback(() => services.auth.reloadProfile.execute(), [services]);
  useSessionKeepAlive(session.status, reloadProfile);

  // Re-render whenever the logic store changes; the view model is derived from its state.
  useSyncExternalStore(logic.subscribe, logic.getVersion);

  if (session.status === 'restoring') return <Splash error={restoreError} onRetry={retry} />;
  return (
    <QueryClientProvider client={services.queryClient}>
      <AppContext.Provider value={{ services, logic }}>
        <AppView v={logic.renderVals()} />
      </AppContext.Provider>
    </QueryClientProvider>
  );
}
