import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import type { ViewProps } from '../../../app/types';
import { ItemEdit } from '../../../pages/inventory/ItemEdit';
import { ItemNew } from '../../../pages/master-data/ItemNew';
import { formatDecimal, formatRupiah } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { useForm } from '../../../shared/ui/hooks';
import { useSubmit } from '../../../shared/ui/use-submit';
import { itemToForm, marginAmount, marginPct, meetsMarginTarget, suggestItemCode, type Item, type ItemForm } from '../domain/master';
import { itemKeys } from './keys';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { mapFieldErrors } from '../../../shared/ui/field-errors';

const ITEM_FIELDS = { category: 'cat', reorderPoint: 'reorder', sellPrice: 'price', targetMargin: 'margin' };

function marginStyle(pct: string, target: string): string {
  return (
    "font-family:'JetBrains Mono',monospace; font-size:13.5px; font-weight:700; color:" +
    (meetsMarginTarget(pct, target) ? '#16A34A' : '#D97706') +
    ';'
  );
}

const EMPTY_ITEM: ItemForm & { cost: string; qty: string } = {
  name: '',
  cat: 'AUTO FILM',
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
  const { form, on } = useForm(EMPTY_ITEM);
  // The API needs a client-chosen code: suggest the next free A3M-NEW-### from existing codes.
  const codes = useQuery({
    queryKey: itemKeys.codes,
    queryFn: async () => (await services.master.listItems({ q: 'A3M-NEW-', pageSize: 200 })).data.map((i) => i.code),
  });
  const code = suggestItemCode(codes.data ?? []);
  const save = useSubmit(() => services.master.createItem(code, form), {
    feedback,
    values: { ...form, code },
    duplicateField: 'code',
    onSuccess: (it) => {
      qc.invalidateQueries({ queryKey: itemKeys.all });
      feedback.toast('Item "' + it.name + '" (' + it.code + ') berhasil ditambahkan', 'success');
      logic.navigate('inventory');
    },
    refetch: () => codes.refetch(),
  });
  const pct = marginPct(form.cost, form.price);

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      {save.errors.code && <ErrorBanner message={save.errors.code} />}
      <ItemNew
        v={{
          ...v,
          itemForm: form as never,
          itemH: on as never,
          itemNewCode: codes.isLoading ? '…' : code,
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
  const back = () => logic.navigate('item_detail', { detailItem: code });

  if (detail.isLoading) return <PageMessage text="Memuat item…" />;
  if (detail.error || !detail.data) return <PageMessage error={detail.error} onBack={back} />;
  // Keyed by version: a reload after VERSION_CONFLICT re-fills the form from the newest data.
  return <ItemEditForm key={detail.data.version} v={v} item={detail.data} onBack={back} onReload={() => void detail.refetch()} />;
}

function ItemEditForm({ v, item, onBack, onReload }: ViewProps & { item: Item; onBack: () => void; onReload: () => void }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const { form, on } = useForm<ItemForm>(itemToForm(item));
  const save = useSubmit(() => services.master.updateItem(item.code, form, item.version), {
    feedback,
    values: form,
    onSuccess: (it) => {
      qc.invalidateQueries({ queryKey: itemKeys.all });
      qc.setQueryData(itemKeys.detail(it.code), it);
      feedback.toast('Perubahan ' + it.code + ' disimpan', 'success');
      logic.navigate('item_detail', { detailItem: it.code });
    },
    refetch: onReload,
  });

  const pct = marginPct(item.avgCost, form.price);
  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <ItemEdit
        v={{
          ...v,
          editForm: { ...form, cost: formatRupiah(item.avgCost) } as never,
          editH: on as never,
          editItemCode: item.code,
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
