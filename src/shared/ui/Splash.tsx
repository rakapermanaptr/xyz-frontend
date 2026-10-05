/** Shown until the session is restored, so protected pages never render before auth is known. */
export function Splash({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        fontFamily: "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
        background: '#F1F5F9',
        color: '#1E293B',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 11,
          background: '#3B5BF6',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 15,
        }}
      >
        XYZ
      </div>
      {error ? (
        <>
          <div style={{ fontSize: 13.5, color: '#DC2626', maxWidth: 360, textAlign: 'center' }}>{error}</div>
          <button
            onClick={onRetry}
            style={{
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '9px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Coba lagi
          </button>
        </>
      ) : (
        <div style={{ fontSize: 13, color: '#64748B' }}>Memuat sesi…</div>
      )}
    </div>
  );
}
