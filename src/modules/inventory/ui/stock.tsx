import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { InventoryList } from '../../../pages/inventory/InventoryList';
import { ItemDetail } from '../../../pages/inventory/ItemDetail';
import { StockCard } from '../../../pages/inventory/StockCard';
import { StockMovements } from '../../../pages/inventory/StockMovements';
import { formatDecimal, formatLocalDate, formatQty, formatRupiah, localDateOf, toDec } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { useDebounced } from '../../../shared/ui/hooks';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { Pagination } from '../../../shared/ui/Pagination';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { ITEM_CATEGORIES, marginAmount, marginPct, meetsMarginTarget, useActiveItems } from '../../master-data';
import {
  cardTotals,
  MANUAL_TYPES,
  movementColors,
  movementDelta,
  MOVEMENT_FILTERS,
  onHandIn,
  signColor,
  signedQty,
  stockBadge,
  type ManualType,
  type MovementForm,
  type StockCardRow,
  type StockRow,
  validateMovement,
} from '../domain/inventory';
import { movementReport } from '../domain/movement-report';
import {
  BRANCH_NAME,
  BTN_PRIMARY,
  CARD,
  INPUT,
  invalid,
  LABEL,
  PAGE_SIZE,
  statusPills,
  useInventory,
  usePostableWarehouses,
  useStockRefresh,
  useWarehouseParam,
  useWarehouses,
} from './common';
import { movementKeys, stockKeys } from './keys';

const CAT_ABBR: Record<string, string> = { 'AUTO FILM': 'AF', 'WINDOW FILM': 'WF', 'SPECIAL PACK': 'SP' };
const TITLE_CASE: Record<string, string> = { 'AUTO FILM': 'Auto Film', 'WINDOW FILM': 'Window Film', 'SPECIAL PACK': 'Special Pack' };

function typeStyle(type: string): string {
  const c = movementColors(type);
  return (
    'display:inline-flex; align-items:center; gap:4px; font-size:12px; font-weight:600; padding:4px 10px; border-radius:6px; background:' +
    c.bg +
    '; color:' +
    c.fg +
    ';'
  );
}
const qtyStyle = (qty: string, size = 12.5) => `font-family:'JetBrains Mono',monospace; font-size:${size}px; font-weight:600; color:${signColor(qty)};`;

/** Header block (avatar, badges) the item detail and stock card views share. */
function itemHeader(row: Pick<StockRow, 'code' | 'name' | 'category' | 'uom' | 'status' | 'statusLabel'>) {
  const b = stockBadge(row.status, row.statusLabel);
  return {
    code: row.code,
    name: row.name,
    cat: row.category,
    uom: row.uom,
    abbr: CAT_ABBR[row.category] ?? 'IT',
    statusLabel: b.label,
    avatarStyle:
      "width:54px; height:54px; border-radius:12px; flex-shrink:0; background:" +
      b.fg +
      "; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:600; font-size:16px; font-family:'JetBrains Mono',monospace;",
    catStyle: 'display:inline-block; font-size:12px; font-weight:600; padding:4px 10px; border-radius:20px; background:#EEF2FF; color:#3B5BF6;',
    statusStyle: sx.badge(b),
  };
}

/** Stock-card rows, newest first, in the shape the legacy views render. */
function cardRows(rows: StockCardRow[]) {
  return [...rows].reverse().map((r, i) => ({
    date: formatLocalDate(r.date),
    ref: r.reference,
    loc: r.location,
    by: r.by ?? '—',
    typeLabel: r.typeLabel,
    typeStyle: typeStyle(r.type),
    qty: signedQty(r.qty),
    qtyStyle: qtyStyle(r.qty),
    saldo: formatQty(r.balance),
    rowStyle: sx.row(i),
  }));
}

/** Position of one item in the user's scope (GET /stock filtered to that code). */
function useStockRow(code: string) {
  const inventory = useInventory();
  const { warehouse, ready } = useWarehouseParam();
  return useQuery({
    queryKey: stockKeys.list({ q: code, warehouse }),
    queryFn: async () => (await inventory.stock({ q: code, warehouse })).find((r) => r.code === code) ?? null,
    enabled: !!code && ready,
  });
}

export function InventoryListPage({ v }: ViewProps) {
  const { logic } = useApp();
  const can = useCan();
  const inventory = useInventory();
  const { warehouse, ready } = useWarehouseParam();
  const items = useActiveItems();
  const q = useDebounced(logic.state.invQuery.trim());
  const cat = logic.state.invCat;
  const filter = { q: q || undefined, category: cat === 'all' ? undefined : cat, warehouse };
  const stock = useQuery({
    queryKey: stockKeys.list(filter),
    queryFn: () => inventory.stock(filter),
    enabled: ready,
    placeholderData: keepPreviousData,
  });
  const target = new Map((items.data ?? []).map((i) => [i.code, i.targetMargin]));

  const rows = (stock.data ?? []).map((r, i) => {
    const pct = marginPct(r.avgCost, r.sellPrice);
    const tgt = target.get(r.code) ?? '25';
    const ok = meetsMarginTarget(pct, tgt);
    return {
      code: r.code,
      name: r.name,
      cat: r.category,
      uom: r.uom,
      qty: formatQty(r.onHand),
      cost: formatDecimal(r.avgCost),
      value: formatDecimal(r.value),
      reorder: formatQty(r.reorderPoint),
      status: stockBadge(r.status, r.statusLabel).label,
      marginPct: pct.replace('.', ',') + '%',
      marginTarget: formatDecimal(tgt, 2) + '%',
      marginStyle:
        "display:inline-block; font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; padding:2px 8px; border-radius:6px; background:" +
        (ok ? '#DCFCE7' : '#FEF3C7') +
        '; color:' +
        (ok ? '#15803D' : '#B45309') +
        ';',
      rowStyle: sx.row(i),
      badgeStyle: sx.badge(stockBadge(r.status)),
      onEdit: () => logic.navigate('item_edit', { detailItem: r.code, itemEditFrom: 'inventory' }),
      onDetail: () => logic.navigate('item_detail', { detailItem: r.code }),
      onMutasi: () => logic.navigate('item_mutasi', { mutaItem: r.code }),
    };
  });

  return (
    <>
      <ErrorBanner error={stock.error} />
      <InventoryList
        v={{
          ...v,
          canEditMaster: can('master_data', 'edit'),
          invQuery: logic.state.invQuery,
          onInvQuery: (e: FieldEvent) => logic.setState({ invQuery: e.target.value }),
          invCat: logic.state.invCat,
          onInvCat: (e: FieldEvent) => logic.setState({ invCat: e.target.value }),
          onAddItem: () => logic.navigate('item_new'),
          invRows: rows,
          invCount: rows.length,
          invEmpty: !stock.isLoading && rows.length === 0,
          catSelOptions: [{ value: 'all', label: 'Semua Kategori' }, ...ITEM_CATEGORIES.map((c) => ({ value: c, label: TITLE_CASE[c] ?? c }))],
        }}
      />
    </>
  );
}

export function ItemDetailPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const can = useCan();
  const inventory = useInventory();
  const { warehouse, ready } = useWarehouseParam();
  const code = logic.state.detailItem ?? '';
  const item = useQuery({ queryKey: ['items', 'detail', code], queryFn: () => services.master.getItem(code), enabled: !!code });
  const row = useStockRow(code);
  const card = useQuery({
    queryKey: stockKeys.card(code, { warehouse }),
    queryFn: () => inventory.stockCard(code, { warehouse }),
    enabled: !!code && ready,
  });
  const back = () => logic.navigate('inventory');

  if (item.isLoading || row.isLoading) return <PageMessage text="Memuat item…" />;
  if (item.error || !item.data) return <PageMessage error={item.error} onBack={back} />;
  const it = item.data;
  const r = row.data;
  const onHand = r?.onHand ?? '0';
  const status = r ?? { status: 'out' as const, statusLabel: '' };
  const pct = marginPct(it.avgCost, it.sellPrice);
  const moves = cardRows(card.data?.rows ?? []).slice(0, 6);

  return (
    <>
      <ErrorBanner error={row.error ?? card.error} />
      <ItemDetail
        v={{
          ...v,
          diHeader: itemHeader({ code: it.code, name: it.name, category: it.category, uom: it.uom, ...status }),
          diInfo: [
            { label: 'Kode Item', value: it.code },
            { label: 'Kategori', value: it.category },
            { label: 'Satuan (UOM)', value: it.uom },
            { label: 'Titik Reorder', value: formatQty(it.reorderPoint) + ' ' + it.uom },
            { label: 'Status Stok', value: stockBadge(status.status, status.statusLabel).label },
            { label: 'Status Item', value: it.isActive ? 'Aktif' : 'Nonaktif' },
          ],
          diPricing: [
            { label: 'Harga Beli (HPP rata-rata)', value: formatRupiah(it.avgCost) },
            { label: 'Harga Jual', value: formatRupiah(it.sellPrice) },
            { label: 'Margin / Unit', value: formatRupiah(marginAmount(it.avgCost, it.sellPrice)) },
            { label: 'Margin %', value: pct.replace('.', ',') + '% (target ' + formatDecimal(it.targetMargin) + '%)' },
          ],
          diStats: [
            { label: 'Stok Saat Ini', value: formatQty(onHand) + ' ' + it.uom, note: 'tersedia ' + formatQty(r?.available ?? '0') + ' · dipesan ' + formatQty(r?.reserved ?? '0') },
            { label: 'Nilai Persediaan', value: formatRupiah(r?.value ?? '0'), note: '@ ' + formatRupiah(it.avgCost) },
            { label: 'Potensi Penjualan', value: formatRupiah(toDec(onHand).times(toDec(it.sellPrice || '0')).toFixed(2)), note: '@ harga jual' },
            { label: 'Total Mutasi', value: formatDecimal(card.data?.rows.length ?? 0), note: 'transaksi tercatat' },
          ],
          diMoves: moves,
          diHasMoves: moves.length > 0,
          diNoMoves: !card.isLoading && moves.length === 0,
          canEditMaster: can('master_data', 'edit'),
          gotoInvFromDetail: back,
          diOpenMutasi: () => logic.navigate('item_mutasi', { mutaItem: code }),
          diEdit: () => logic.navigate('item_edit', { detailItem: code, itemEditFrom: 'item_detail' }),
        }}
      />
    </>
  );
}

export function StockCardPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const inventory = useInventory();
  const can = useCan();
  const { warehouse, ready } = useWarehouseParam();
  const code = logic.state.mutaItem ?? '';
  const item = useQuery({ queryKey: ['items', 'detail', code], queryFn: () => services.master.getItem(code), enabled: !!code });
  const row = useStockRow(code);
  const card = useQuery({
    queryKey: stockKeys.card(code, { warehouse }),
    queryFn: () => inventory.stockCard(code, { warehouse }),
    enabled: !!code && ready,
  });
  const back = () => logic.navigate('inventory');

  if (card.isLoading || item.isLoading) return <PageMessage text="Memuat kartu stok…" />;
  if (card.error || !card.data || !item.data) return <PageMessage error={card.error ?? item.error} onBack={back} />;
  const it = item.data;
  const r = row.data;
  const totals = cardTotals(card.data.rows);
  const onHand = r?.onHand ?? '0';
  const moves = cardRows(card.data.rows);

  return (
    <>
      <ErrorBanner error={row.error} />
      <StockCard
        v={{
          ...v,
          miHeader: itemHeader({ code: it.code, name: it.name, category: it.category, uom: it.uom, ...(r ?? { status: 'out' as const, statusLabel: '' }) }),
          miStats: [
            { label: 'Stok Saat Ini', value: formatQty(onHand) + ' ' + it.uom, note: 'reorder pt ' + formatQty(it.reorderPoint) + ' ' + it.uom },
            { label: 'Total Masuk', value: '+' + formatQty(totals.in) + ' ' + it.uom, note: 'penerimaan, transfer masuk & penyesuaian +' },
            { label: 'Total Keluar', value: '−' + formatQty(totals.out) + ' ' + it.uom, note: 'pengiriman, scrap & penyesuaian −' },
            { label: 'Nilai Persediaan', value: formatRupiah(r?.value ?? '0'), note: '@ ' + formatRupiah(card.data.item.avgCost) + ' / ' + it.uom },
          ],
          miMoves: moves,
          miHasMoves: moves.length > 0,
          miNoMoves: moves.length === 0,
          miPanel: can('inventory', 'edit') ? <MovementPanel itemCode={it.code} uom={it.uom} avgCost={card.data.item.avgCost} stock={r ?? null} /> : null,
          gotoInvFromMutasi: back,
        }}
      />
    </>
  );
}

/** "Catat Mutasi": manual in / out / adjustment, or a transfer to another warehouse (FR-6.3). */
function MovementPanel({ itemCode, uom, avgCost, stock }: { itemCode: string; uom: string; avgCost: string; stock: StockRow | null }) {
  const { logic } = useApp();
  const inventory = useInventory();
  const feedback = useFeedback();
  const refresh = useStockRefresh();
  const sources = usePostableWarehouses();
  const all = useWarehouses().data ?? [];
  const blank = (wh: string): MovementForm => ({
    type: 'adjust',
    itemCode,
    warehouse: wh,
    toWarehouse: '',
    qty: '',
    unitCost: '',
    date: localDateOf(new Date()),
    note: '',
  });
  const [form, setForm] = useState<MovementForm | null>(null);
  const f = form ?? blank(sources[0]?.code ?? '');
  const set = (patch: Partial<MovementForm>) => setForm({ ...f, ...patch });
  const available = onHandIn(stock ?? undefined, f.warehouse);
  const delta = movementDelta(f.type, f.qty);
  const whName = (c: string) => all.find((w) => w.code === c)?.name ?? c;

  const post = useSubmit(() => inventory.postMovement(f, available), {
    feedback,
    values: f,
    onSuccess: (r) => {
      refresh();
      const journal = r.journal ? ' · jurnal ' + r.journal.code : '';
      feedback.toast(
        r.kind === 'transfer'
          ? `${r.code} — ${formatQty(r.qty)} ${uom} dipindah ${r.from} → ${r.to}${journal}`
          : `${r.code} dicatat — saldo ${r.warehouse} ${formatQty(r.balance)} ${uom}${journal}`,
        'success',
      );
      setForm(blank(f.warehouse));
    },
  });

  const confirm = () => {
    // Invalid input: run anyway — the use case rejects it locally and the fields turn red.
    if (Object.keys(validateMovement(f, available)).length > 0) return void post.run();
    const label = MANUAL_TYPES.find((t) => t.value === f.type)?.label ?? f.type;
    logic.setState({
      modal: {
        icon: '⇄',
        tone: 'primary',
        title: 'Catat Mutasi — ' + itemCode,
        intro: 'Mutasi stok dicatat ke kartu stok dan buku besar. Tindakan ini:',
        lines: [
          { text: label + ' ' + formatQty(toDec(delta).abs().toString()) + ' ' + uom + ' di ' + whName(f.warehouse) + (f.type === 'transfer' ? ' → ' + whName(f.toWarehouse) : '') },
          { text: 'Saldo ' + whName(f.warehouse) + ' menjadi ' + formatQty(toDec(stock?.warehouses.find((w) => w.warehouse === f.warehouse)?.onHand ?? '0').plus(toDec(delta)).toString()) + ' ' + uom },
          { text: f.type === 'transfer' ? 'Dipindah pada HPP rata-rata; jurnal antar cabang bila beda cabang' : 'Jurnal penyesuaian Persediaan dibuat otomatis' },
        ],
        confirmLabel: 'Ya, Catat Mutasi',
        onConfirm: () => {
          logic.closeModal();
          void post.run();
        },
      },
    });
  };

  const e = post.errors;
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, alignItems: 'start' } as const;
  return (
    <div style={CARD}>
      <ErrorBanner error={post.banner} onClose={post.clearBanner} />
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Catat Mutasi Manual</div>
      <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 16 }}>
        Stok tidak boleh minus. Tersedia di gudang ini: {formatQty(available)} {uom} · HPP rata-rata {formatRupiah(avgCost)}
      </div>
      <div style={grid}>
        <div>
          <label style={LABEL}>Tipe</label>
          <select value={f.type} onChange={(ev) => set({ type: ev.target.value as ManualType })} style={INPUT}>
            {MANUAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={LABEL}>{f.type === 'transfer' ? 'Gudang Asal' : 'Gudang'}</label>
          <select value={f.warehouse} onChange={(ev) => set({ warehouse: ev.target.value })} style={invalid(INPUT, !!e.warehouse || !!e.fromWarehouse)}>
            {sources.map((w) => (
              <option key={w.code} value={w.code}>
                {w.name}
              </option>
            ))}
          </select>
          <FieldError msg={e.warehouse ?? e.fromWarehouse} />
        </div>
        {f.type === 'transfer' && (
          <div>
            <label style={LABEL}>Gudang Tujuan</label>
            <select value={f.toWarehouse} onChange={(ev) => set({ toWarehouse: ev.target.value })} style={invalid(INPUT, !!e.toWarehouse)}>
              <option value="">Pilih gudang…</option>
              {all
                .filter((w) => w.code !== f.warehouse)
                .map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.name}
                  </option>
                ))}
            </select>
            <FieldError msg={e.toWarehouse} />
          </div>
        )}
        <div>
          <label style={LABEL}>Qty {f.type === 'adjust' ? '(+ / −)' : ''}</label>
          <input
            value={f.qty}
            onChange={(ev) => set({ qty: ev.target.value })}
            placeholder={f.type === 'adjust' ? 'cth. -2 atau 3' : '0'}
            inputMode="decimal"
            style={invalid({ ...INPUT, textAlign: 'right', fontFamily: "'JetBrains Mono',monospace" }, !!e.qty)}
          />
          <FieldError msg={e.qty} />
        </div>
        {f.type === 'in' && (
          <div>
            <label style={LABEL}>Harga Satuan</label>
            <input
              value={f.unitCost}
              onChange={(ev) => set({ unitCost: ev.target.value })}
              placeholder={formatDecimal(avgCost)}
              inputMode="decimal"
              style={invalid({ ...INPUT, textAlign: 'right', fontFamily: "'JetBrains Mono',monospace" }, !!e.unitCost)}
            />
            <FieldError msg={e.unitCost} />
          </div>
        )}
        <div>
          <label style={LABEL}>Tanggal</label>
          <input type="date" value={f.date} onChange={(ev) => set({ date: ev.target.value })} style={invalid(INPUT, !!e.date)} />
          <FieldError msg={e.date} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={LABEL}>Catatan</label>
          <input value={f.note} onChange={(ev) => set({ note: ev.target.value })} placeholder="cth. Koreksi hasil cek gudang" style={invalid(INPUT, !!e.note)} />
          <FieldError msg={e.note} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button disabled={post.busy || sources.length === 0} onClick={confirm} style={{ ...BTN_PRIMARY, opacity: post.busy ? 0.6 : 1 }}>
          Catat Mutasi
        </button>
      </div>
    </div>
  );
}

const MOVE_PILLS = MOVEMENT_FILTERS.map((f) => ({ key: f.key as string, label: f.label as string }));

export function StockMovementsPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const feedback = useFeedback();
  const inventory = useInventory();
  const { warehouse, ready } = useWarehouseParam();
  const [page, setPage] = useState(1);
  const q = useDebounced(logic.state.mutQuery.trim());
  const type = logic.state.mutType;
  const base = { q: q || undefined, warehouse };
  const filter = { ...base, type: type === 'all' ? undefined : type };

  const list = useQuery({
    queryKey: movementKeys.list({ ...filter, page }),
    queryFn: () => inventory.listMovements({ ...filter, page, pageSize: PAGE_SIZE }),
    enabled: ready,
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: movementKeys.counts(base),
    queryFn: async () => {
      const [all, ...each] = await Promise.all([inventory.countMovements(base), ...MOVE_PILLS.map((p) => inventory.countMovements({ ...base, type: p.key }))]);
      return { all, ...Object.fromEntries(MOVE_PILLS.map((p, i) => [p.key, each[i]])) } as Record<string, number>;
    },
    enabled: ready,
  });
  const exportExcel = useSubmit(
    async () => {
      const typeLabel = MOVE_PILLS.find((p) => p.key === type)?.label ?? 'Semua jenis';
      const filterLabel = [v.branchLabel, typeLabel, ...(q ? [`pencarian "${q}"`] : [])].join(' · ');
      const all = await inventory.allMovements(filter);
      await services.spreadsheet.downloadReport(movementReport(all, filterLabel, `Mutasi Stok ${localDateOf(new Date())}`));
    },
    { feedback },
  );
  const c = counts.data;
  const rows = (list.data?.data ?? []).map((m, i) => ({
    date: formatLocalDate(m.date),
    ref: m.reference,
    code: m.item,
    name: m.itemName,
    loc: m.location + (m.branch ? ' · ' + (BRANCH_NAME[m.branch] ?? m.branch) : ''),
    by: m.by ?? '—',
    typeLabel: m.typeLabel,
    typeStyle: typeStyle(m.type),
    qty: signedQty(m.qty),
    qtyStyle: qtyStyle(m.qty, 13),
    saldo: formatQty(m.balance),
    saldoMuted: false,
    rowStyle: sx.row(i),
  }));

  return (
    <>
      <ErrorBanner error={list.error} />
      <StockMovements
        v={{
          ...v,
          mutQuery: logic.state.mutQuery,
          mutStats: [
            { label: 'Total Mutasi', value: formatDecimal(c?.all ?? 0), note: 'sesuai pencarian & cabang' },
            { label: 'Barang Masuk', value: formatDecimal(c?.in ?? 0), note: 'transaksi penerimaan' },
            { label: 'Barang Keluar', value: formatDecimal((c?.out ?? 0) + (c?.scrap ?? 0)), note: 'pengiriman & scrap' },
            { label: 'Transfer Antar Gudang', value: formatDecimal(c?.transfer ?? 0), note: 'baris masuk & keluar' },
          ],
          mutPills: statusPills(MOVE_PILLS, c, type, (key) => {
            setPage(1);
            logic.setState({ mutType: key });
          }),
          mutRows: rows,
          mutListEmpty: !list.isLoading && rows.length === 0,
          onMutQuery: (e: FieldEvent) => {
            setPage(1);
            logic.setState({ mutQuery: e.target.value });
          },
          onMutExport: () => void exportExcel.run(),
          mutExportBusy: exportExcel.busy,
        }}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}
