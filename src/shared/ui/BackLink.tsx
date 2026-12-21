/** "← Kembali ke daftar" link above a detail or form page. */
export function BackLink({ onClick, label = 'Kembali ke daftar' }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#64748B', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, marginBottom: 16 }}
    >
      ← {label}
    </button>
  );
}
