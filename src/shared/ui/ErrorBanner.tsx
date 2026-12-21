import { presentError, isAppError, userMessage } from '../application';

/**
 * Banner above a form for business-rule errors (422) and anything not tied to a field.
 * 400 field errors are rendered next to their inputs instead, so the banner stays quiet for them
 * unless the server sent no field details.
 */
export function ErrorBanner({ error, message, onClose }: { error?: unknown; message?: string; onClose?: () => void }) {
  if (!error && !message) return null;
  if (isAppError(error) && presentError(error) === 'field' && error.details.length > 0) return null;
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        background: '#FEF2F2',
        border: '1px solid #FECACA',
        color: '#B91C1C',
        borderRadius: 8,
        padding: '12px 16px',
        fontSize: 13,
        marginBottom: 16,
      }}
    >
      <span style={{ fontWeight: 600 }}>!</span>
      <span style={{ flex: 1 }}>{message ?? userMessage(error)}</span>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Tutup"
          style={{ border: 'none', background: 'none', color: '#B91C1C', cursor: 'pointer', fontSize: 14 }}
        >
          ×
        </button>
      )}
    </div>
  );
}
