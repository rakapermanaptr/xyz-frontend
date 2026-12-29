import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { css } from '../../../lib/css';
import { formatDecimal } from '../../../shared/domain';
import { BTN_DANGER, BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import type { ItemCategory } from '../domain/master';
import { itemCategoryKeys, itemKeys } from './keys';
import { useItemCategories } from './queries';

const TH = { textAlign: 'left', padding: '12px 20px', fontSize: 11, fontWeight: 600, color: '#64748B' } as const;
const TD = { padding: '12px 20px', fontSize: 13 } as const;
const SMALL = { padding: '6px 12px', fontSize: 12 } as const;

/** Reloads everything that shows a category name. */
function useRefreshCategories() {
  const qc = useQueryClient();
  return () => {
    for (const queryKey of [itemCategoryKeys.all, itemKeys.all, ['stock']]) void qc.invalidateQueries({ queryKey });
  };
}

/** Admin adds, renames, switches off and deletes item categories. */
export function ItemCategoriesPage() {
  const { logic } = useApp();
  const categories = useItemCategories();
  if (categories.isLoading) return <PageMessage text="Memuat kategori…" />;
  if (!categories.data) return <PageMessage error={categories.error} onBack={() => logic.navigate('inventory')} />;
  const rows = categories.data;

  return (
    <div style={{ maxWidth: 820 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Kategori Item</h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
          Kategori nonaktif tidak muncul saat menambah item. Item yang sudah memakainya tidak berubah.
        </p>
      </div>
      <AddCategory />
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th style={TH}>Kategori</th>
              <th style={{ ...TH, width: 90 }}>Dipakai</th>
              <th style={{ ...TH, width: 90 }}>Status</th>
              <th style={{ ...TH, textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => (
              <CategoryRow key={`${c.id}-${c.version}`} category={c} index={i} />
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', fontSize: 13, color: '#64748B' }}>Belum ada kategori. Tambahkan satu agar item bisa didaftarkan.</div>
        )}
      </div>
    </div>
  );
}

function AddCategory() {
  const { services } = useApp();
  const feedback = useFeedback();
  const refresh = useRefreshCategories();
  const [name, setName] = useState('');
  const add = useSubmit(() => services.master.createItemCategory(name), {
    feedback,
    values: { name },
    duplicateField: 'name',
    onSuccess: (c) => {
      refresh();
      setName('');
      feedback.toast(`Kategori ${c.name} ditambahkan`, 'success');
    },
  });
  return (
    <form
      style={CARD}
      onSubmit={(e) => {
        e.preventDefault();
        void add.run();
      }}
    >
      <ErrorBanner error={add.banner} onClose={add.clearBanner} />
      <label htmlFor="kategori-baru" style={LABEL}>
        Kategori baru
      </label>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          id="kategori-baru"
          value={name}
          maxLength={40}
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
          style={{ ...invalid(INPUT, !!add.errors.name), flex: 1, minWidth: 0, textTransform: 'uppercase' }}
        />
        <button type="submit" disabled={add.busy} style={{ ...BTN_PRIMARY, opacity: add.busy ? 0.6 : 1 }}>
          Tambah
        </button>
      </div>
      <FieldError msg={add.errors.name} />
    </form>
  );
}

function CategoryRow({ category: c, index }: { category: ItemCategory; index: number }) {
  const { logic, services } = useApp();
  const feedback = useFeedback();
  const refresh = useRefreshCategories();
  const [mode, setMode] = useState<'view' | 'rename' | 'delete'>('view');
  const [name, setName] = useState(c.name);

  const done = (message: string) => {
    // The Inventory filter may still point at the old name.
    if (logic.state.invCat === c.name) logic.setState({ invCat: 'all' });
    refresh();
    setMode('view');
    feedback.toast(message, 'success');
  };
  const opts = { feedback, refetch: refresh };
  const rename = useSubmit(() => services.master.updateItemCategory(c, { name }), {
    ...opts,
    values: { name },
    duplicateField: 'name',
    onSuccess: (r) => done(`${c.name} diganti menjadi ${r.name}`),
  });
  const toggle = useSubmit(() => services.master.updateItemCategory(c, { isActive: !c.isActive }), {
    ...opts,
    onSuccess: (r) => done(`Kategori ${r.name} ${r.isActive ? 'diaktifkan' : 'dinonaktifkan'}`),
  });
  const remove = useSubmit(() => services.master.deleteItemCategory(c.id), { ...opts, onSuccess: () => done(`Kategori ${c.name} dihapus`) });
  const busy = rename.busy || toggle.busy || remove.busy;
  const banner = rename.banner ?? toggle.banner ?? remove.banner;
  const cancel = () => {
    setName(c.name);
    setMode('view');
  };

  return (
    <tr style={css(sx.row(index))}>
      <td data-label="Kategori" style={{ ...TD, fontWeight: 600 }}>
        {mode === 'rename' ? (
          <form
            id={`ganti-${c.id}`}
            onSubmit={(e) => {
              e.preventDefault();
              void rename.run();
            }}
          >
            <input
              aria-label={`Nama baru ${c.name}`}
              autoFocus
              value={name}
              maxLength={40}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && cancel()}
              style={{ ...invalid(INPUT, !!rename.errors.name), textTransform: 'uppercase' }}
            />
            <FieldError msg={rename.errors.name} />
          </form>
        ) : (
          c.name
        )}
        {banner ? <ErrorBanner error={banner} /> : null}
      </td>
      <td data-label="Dipakai" style={{ ...TD, color: '#64748B', whiteSpace: 'nowrap' }}>
        {formatDecimal(c.itemCount)} item
      </td>
      <td data-label="Status" style={TD}>
        <span style={css(sx.activeText(c.isActive))}>
          <span style={css(sx.activeDot(c.isActive))} />
          {c.isActive ? 'Aktif' : 'Nonaktif'}
        </span>
      </td>
      <td data-label="Aksi" style={{ ...TD, textAlign: 'right' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
          {mode === 'rename' && (
            <>
              <button type="button" disabled={busy} onClick={cancel} style={{ ...BTN_SECONDARY, ...SMALL }}>
                Batal
              </button>
              <button type="submit" form={`ganti-${c.id}`} disabled={busy} style={{ ...BTN_PRIMARY, ...SMALL }}>
                Simpan
              </button>
            </>
          )}
          {mode === 'delete' && (
            <>
              <span style={{ fontSize: 13 }}>Hapus kategori ini?</span>
              <button type="button" disabled={busy} onClick={cancel} style={{ ...BTN_SECONDARY, ...SMALL }}>
                Batal
              </button>
              <button type="button" disabled={busy} onClick={() => void remove.run()} style={{ ...BTN_DANGER, ...SMALL }}>
                Ya, Hapus
              </button>
            </>
          )}
          {mode === 'view' && (
            <>
              <button type="button" disabled={busy} onClick={() => setMode('rename')} style={{ ...BTN_SECONDARY, ...SMALL }}>
                Ganti Nama
              </button>
              <button type="button" disabled={busy} onClick={() => void toggle.run()} style={{ ...BTN_SECONDARY, ...SMALL }}>
                {c.isActive ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
              {c.itemCount === 0 && (
                <button type="button" disabled={busy} onClick={() => setMode('delete')} style={{ ...BTN_DANGER, ...SMALL }}>
                  Hapus
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
