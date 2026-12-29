import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import type { ViewProps } from '../../../app/types';
import { ItemEdit } from '../../../pages/inventory/ItemEdit';
import { ItemNew } from '../../../pages/master-data/ItemNew';
import { formatDecimal, formatRupiah } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { useForm } from '../../../shared/ui/hooks';
import { useSubmit } from '../../../shared/ui/use-submit';
import { categoryChoices, itemToForm, marginAmount, marginPct, meetsMarginTarget, withStored, ITEM_UOMS, itemEditWarning, type Item, type ItemForm } from '../domain/master';
import { itemCategoryKeys, itemKeys } from './keys';
import { useItemCategories } from './queries';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { mapFieldErrors } from '../../../shared/ui/field-errors';

const ITEM_FIELDS = { category: 'cat', reorderPoint: 'reorder', sellPrice: 'price', targetMargin: 'margin' };

function marginStyle(pct: string, target: string): string {
  return (
    "font-family:'JetBrains Mono',monospace; font-size:14px; font-weight:600; color:" +
    (meetsMarginTarget(pct, target) ? '#16A34A' : '#D97706') +
    ';'
  );
}

/**
 * Item names and units also show in the stock views. Those screens are closed while a form is
 * open, so marking them stale is enough: they load again when opened.
 */
function refreshItemViews(qc: QueryClient) {
  for (const queryKey of [itemKeys.all, itemCategoryKeys.all, ['stock'], ['stock-movements']]) void qc.invalidateQueries({ queryKey, refetchType: 'none' });
}

const EMPTY_ITEM: ItemForm & { cost: string; qty: string } = {
  code: '',
  name: '',
  cat: '',
  uom: 'Roll',
  reorder: '0',
  price: '',
  margin: '25',
  cost: '',
  qty: '0',
};

export function ItemNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const categories = useItemCategories();
  const { form, on } = useForm(EMPTY_ITEM);
  const save = useSubmit(() => services.master.createItem(form), {
    feedback,
    values: form,
    duplicateField: 'code',
    onSuccess: (it) => {
      refreshItemViews(qc);
      feedback.toast('Item "' + it.name + '" (' + it.code + ') berhasil ditambahkan', 'success');
      logic.navigate('inventory');
    },
  });
  const pct = marginPct(form.cost, form.price);

  return (
    <>
      <ErrorBanner error={save.banner ?? categories.error} onClose={save.clearBanner} />
      <ItemNew
        v={{
          ...v,
          itemForm: form as never,
          itemH: on as never,
          itemCats: categories.data ? categoryChoices(categories.data) : [{ value: '', label: 'Memuat…' }],
          itemUoms: [...ITEM_UOMS],
          itemMarginPct: formatDecimal(pct, 1, 1) + '%',
          itemMarginStyle: marginStyle(pct, form.margin),
          itemMarginRp: formatRupiah(marginAmount(form.cost, form.price)),
          itemErr: mapFieldErrors(save.errors, ITEM_FIELDS),
          saveItem: () => void save.run(),
          gotoInvList: () => logic.navigate('inventory'),
        }}
      />
    </>
  );
}

export function ItemEditPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const code = logic.state.detailItem ?? '';
  const detail = useQuery({ queryKey: itemKeys.detail(code), queryFn: () => services.master.getItem(code), enabled: !!code });
  const fromList = logic.state.itemEditFrom === 'inventory';
  const back = () => logic.navigate(fromList ? 'inventory' : 'item_detail', { detailItem: code });

  if (detail.isLoading) return <PageMessage text="Memuat item…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: a reload after VERSION_CONFLICT re-fills the form from the newest data.
  return <ItemEditForm key={detail.data.version} v={v} item={detail.data} fromList={fromList} onBack={back} onReload={() => void detail.refetch()} />;
}

function ItemEditForm({ v, item, fromList, onBack, onReload }: ViewProps & { item: Item; fromList: boolean; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const categories = useItemCategories();
  const { form, on } = useForm<ItemForm>(itemToForm(item));
  const save = useSubmit(() => services.master.updateItem(item.code, form, item.version), {
    feedback,
    values: form,
    duplicateField: 'code',
    onSuccess: (it) => {
      refreshItemViews(qc);
      qc.setQueryData(itemKeys.detail(it.code), it);
      feedback.toast('Perubahan ' + it.code + ' disimpan', 'success');
      logic.navigate(fromList ? 'inventory' : 'item_detail', { detailItem: it.code });
    },
    refetch: onReload,
  });

  const pct = marginPct(item.avgCost, form.price);
  return (
    <>
      <ErrorBanner error={save.banner ?? categories.error} onClose={save.clearBanner} />
      <ItemEdit
        v={{
          ...v,
          editForm: { ...form, cost: formatRupiah(item.avgCost) } as never,
          editH: on as never,
          editItemCode: item.code,
          editCodeLocked: item.isUsed !== false,
          // Until the list is here, show the item's own category without calling it switched off.
          editCats: categories.data ? categoryChoices(categories.data, item.category) : [{ value: item.category, label: item.category }],
          editUoms: withStored(ITEM_UOMS, item.uom),
          editWarning: itemEditWarning(item, form),
          editBackLabel: fromList ? '← Kembali ke daftar' : '← Kembali ke detail item',
          editMarginPct: formatDecimal(pct, 1, 1) + '%',
          editMarginStyle: marginStyle(pct, form.margin),
          editErr: mapFieldErrors(save.errors, ITEM_FIELDS),
          saveEdit: () => void save.run(),
          gotoDetailFromEdit: onBack,
        }}
      />
    </>
  );
}
