/** Full-page message for 403 ("Akses ditolak") and 404 ("Tidak ditemukan"). Never logs the user out. */
export function StatePage({ kind, onBack }: { kind: 'forbidden' | 'not_found'; onBack?: () => void }) {
  const title = kind === 'forbidden' ? 'Akses ditolak' : 'Tidak ditemukan';
  const body =
    kind === 'forbidden'
      ? 'Peran atau cabang Anda tidak memiliki akses ke halaman atau dokumen ini.'
      : 'Dokumen yang Anda cari tidak ada atau sudah dihapus.';
  return (
    <div style={{ maxWidth: 440, margin: '80px auto', textAlign: 'center' }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: '#CBD5E1' }}>{kind === 'forbidden' ? '403' : '404'}</div>
      <h1 style={{ margin: '8px 0 6px', fontSize: 20, fontWeight: 700 }}>{title}</h1>
      <p style={{ margin: 0, fontSize: 13.5, color: '#64748B' }}>{body}</p>
      {onBack && (
        <button
          onClick={onBack}
          style={{
            marginTop: 18,
            background: '#fff',
            color: '#1E293B',
            border: '1px solid #E2E8F0',
            borderRadius: 7,
            padding: '9px 16px',
            fontFamily: 'inherit',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Kembali
        </button>
      )}
    </div>
  );
}
