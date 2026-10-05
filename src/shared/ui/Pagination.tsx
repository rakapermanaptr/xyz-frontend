import { totalPages, type Page } from '../application';

/** Footer for paginated tables: "1–20 dari 57" + prev/next. */
export function Pagination({ meta, onPage }: { meta: Page<unknown>['meta'] | undefined; onPage: (page: number) => void }) {
  if (!meta || meta.total <= meta.pageSize) return null;
  const pages = totalPages(meta);
  const from = (meta.page - 1) * meta.pageSize + 1;
  const to = Math.min(meta.total, meta.page * meta.pageSize);
  const btn = (disabled: boolean) => ({
    border: '1px solid #E2E8F0',
    background: '#fff',
    borderRadius: 7,
    padding: '6px 11px',
    fontFamily: 'inherit',
    fontSize: 12.5,
    cursor: disabled ? 'default' : 'pointer',
    color: disabled ? '#CBD5E1' : '#1E293B',
  });
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '11px 20px',
        borderTop: '1px solid #F1F5F9',
        fontSize: 12.5,
        color: '#64748B',
      }}
    >
      <span>
        {from}–{to} dari {meta.total}
      </span>
      <span style={{ display: 'flex', gap: 6 }}>
        <button style={btn(meta.page <= 1)} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
          ‹ Sebelumnya
        </button>
        <button style={btn(meta.page >= pages)} disabled={meta.page >= pages} onClick={() => onPage(meta.page + 1)}>
          Berikutnya ›
        </button>
      </span>
    </div>
  );
}
