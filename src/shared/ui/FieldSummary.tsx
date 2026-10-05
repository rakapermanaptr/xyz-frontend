import { ErrorBanner } from './ErrorBanner';

/** First few field errors as a banner, for legacy forms that only colour their inputs. */
export function FieldSummary({ errors }: { errors: Record<string, string> }) {
  const msgs = [...new Set(Object.values(errors))];
  if (msgs.length === 0) return null;
  return <ErrorBanner message={msgs.slice(0, 3).join(' · ')} />;
}
