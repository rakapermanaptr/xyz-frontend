import { isAppError } from '../application';
import { ErrorBanner } from './ErrorBanner';
import { StatePage } from './StatePage';

/** Loading text, or the right page for a failed detail load (403 → Akses ditolak, 404 → Tidak ditemukan). */
export function PageMessage({ text, error, onBack }: { text?: string; error?: unknown; onBack?: () => void }) {
  if (error && isAppError(error) && (error.status === 403 || error.status === 404)) {
    return <StatePage kind={error.status === 403 ? 'forbidden' : 'not_found'} onBack={onBack} />;
  }
  if (error) return <ErrorBanner error={error} />;
  return <div style={{ padding: '60px 0', textAlign: 'center', fontSize: 13, color: '#94A3B8' }}>{text ?? 'Memuat…'}</div>;
}
