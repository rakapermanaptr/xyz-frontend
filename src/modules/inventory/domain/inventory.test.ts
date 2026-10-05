import { describe, expect, it } from 'vitest';
import type { Actor } from '../../../shared/domain';
import {
  approvable,
  canCreateInventoryDoc,
  cardTotals,
  countsPayload,
  movementColors,
  movementDelta,
  movementPayload,
  onHandIn,
  opnameBadge,
  opnamePermissions,
  opnamePreview,
  opnameSteps,
  postableWarehouses,
  scrapPayload,
  scrapPermissions,
  scrapToForm,
  scrapValue,
  signColor,
  signedQty,
  stockBadge,
  transferPayload,
  validateCounts,
  validateMovement,
  validateOpnameHeader,
  validateScrap,
  type MovementForm,
  type Opname,
  type Scrap,
  type ScrapForm,
} from './inventory';

const sari: Actor = { id: 'u1', name: 'Sari Wulandari', role: 'data_entry' };
const bayu: Actor = { id: 'u3', name: 'Bayu Pratama', role: 'data_entry' };
const andi: Actor = { id: 'u4', name: 'Andi Rahman', role: 'spv' };
const dewi: Actor = { id: 'u7', name: 'Dewi Kusuma', role: 'manager' };
const maria: Actor = { id: 'u8', name: 'Maria Lim', role: 'admin' };

const move = (patch: Partial<MovementForm> = {}): MovementForm => ({
  type: 'adjust',
  itemCode: 'A3M-BC20-R',
  warehouse: 'WH-JKT',
  toWarehouse: '',
  qty: '2',
  unitCost: '',
  date: '2026-10-01',
  note: '',
  ...patch,
});

describe('stock position', () => {
  it('badges every stock status and prefers the API label', () => {
    expect(stockBadge('normal').label).toBe('Normal');
    expect(stockBadge('low')).toMatchObject({ label: 'Stok Rendah', fg: '#B45309' });
    expect(stockBadge('out', 'Kosong')).toMatchObject({ label: 'Kosong', fg: '#DC2626' });
    expect(stockBadge('weird' as never).label).toBe('Normal');
  });

  it('reads available stock per warehouse (on hand − reserved)', () => {
    const row = { warehouses: [{ warehouse: 'WH-JKT', branch: 'JKT', onHand: '14', reserved: '3.5' }] };
    expect(onHandIn(row, 'WH-JKT')).toBe('10.5');
    expect(onHandIn(row, 'WH-SBY')).toBe('0');
    expect(onHandIn(undefined, 'WH-JKT')).toBe('0');
  });

  it('limits postable warehouses to the own branch except for Manager/Admin', () => {
    const all = [
      { code: 'WH-JKT', name: 'Gudang Jakarta', branch: 'JKT' },
      { code: 'WH-SBY', name: 'Gudang Surabaya', branch: 'SBY' },
    ];
    expect(postableWarehouses(all, { role: 'data_entry', branch: 'JKT' }).map((w) => w.code)).toEqual(['WH-JKT']);
    expect(postableWarehouses(all, { role: 'spv', branch: 'SBY' }).map((w) => w.code)).toEqual(['WH-SBY']);
    expect(postableWarehouses(all, { role: 'manager', branch: 'BOD' })).toHaveLength(2);
    expect(postableWarehouses(all, { role: 'admin', branch: 'BOD' })).toHaveLength(2);
  });

  it('formats signed quantities without floating point', () => {
    expect(signedQty('3')).toBe('+3');
    expect(signedQty('-1234.5')).toBe('−1.234,5');
    expect(signedQty('0')).toBe('0');
    expect(signColor('2')).toBe('#16A34A');
    expect(signColor('-2')).toBe('#DC2626');
    expect(signColor('0')).toBe('#64748B');
    expect(movementColors('transfer_in').fg).toBe('#1D4ED8');
    expect(movementColors('unknown')).toEqual(movementColors('scrap'));
  });

  it('totals a stock card in and out', () => {
    expect(cardTotals([{ qty: '8' }, { qty: '-3' }, { qty: '10' }, { qty: '-1' }, { qty: '0.25' }])).toEqual({ in: '18.25', out: '4' });
    expect(cardTotals([])).toEqual({ in: '0', out: '0' });
  });
});

describe('manual movement & transfer', () => {
  it('signs the delta by type', () => {
    expect(movementDelta('in', '5')).toBe('5');
    expect(movementDelta('out', '5')).toBe('-5');
    expect(movementDelta('transfer', '5')).toBe('-5');
    expect(movementDelta('adjust', '-2')).toBe('-2');
    expect(movementDelta('adjust', '3')).toBe('3');
    expect(movementDelta('in', 'abc')).toBe('0');
  });

  it('mirrors the API rules: >0 for in/out/transfer, ≠0 for adjust', () => {
    expect(validateMovement(move({ type: 'adjust', qty: '0' }), '10').qty).toBe('Qty penyesuaian tidak boleh 0');
    expect(validateMovement(move({ type: 'in', qty: '-1' }), '10').qty).toBe('Qty mutasi harus lebih dari 0');
    expect(validateMovement(move({ type: 'transfer', qty: '0', toWarehouse: 'WH-SBY' }), '10').qty).toBe('Qty transfer harus lebih dari 0');
    expect(validateMovement(move({ qty: 'x' }), '10').qty).toBe('Qty harus berupa angka');
    expect(validateMovement(move({ type: 'adjust', qty: '-2' }), '10')).toEqual({});
  });

  it('never lets stock go negative', () => {
    expect(validateMovement(move({ type: 'out', qty: '11' }), '10').qty).toContain('Melebihi stok tersedia (10)');
    expect(validateMovement(move({ type: 'adjust', qty: '-10.5' }), '10').qty).toContain('Melebihi');
    expect(validateMovement(move({ type: 'transfer', qty: '10', toWarehouse: 'WH-SBY' }), '10')).toEqual({});
    // Stock in is never limited.
    expect(validateMovement(move({ type: 'in', qty: '999' }), '0')).toEqual({});
  });

  it('requires item, warehouse, date and a different destination', () => {
    const e = validateMovement(move({ itemCode: '', warehouse: '', date: '2026-13-01' }), '0');
    expect(Object.keys(e).sort()).toEqual(['date', 'itemCode', 'warehouse']);
    expect(validateMovement(move({ type: 'transfer' }), '10').toWarehouse).toBe('Pilih gudang tujuan');
    expect(validateMovement(move({ type: 'transfer', toWarehouse: 'WH-JKT' }), '10').toWarehouse).toBe('Gudang asal dan tujuan tidak boleh sama');
    expect(validateMovement(move({ type: 'in', unitCost: '-5' }), '0').unitCost).toBe('Harga satuan tidak valid');
    expect(validateMovement(move({ note: 'x'.repeat(501) }), '10').note).toBeDefined();
  });

  it('builds the movement body: unit cost only for stock in, blanks left out', () => {
    expect(movementPayload(move({ type: 'in', qty: ' 3 ', unitCost: '6500000', note: '  ' }))).toEqual({
      type: 'in',
      itemCode: 'A3M-BC20-R',
      warehouse: 'WH-JKT',
      qty: '3',
      unitCost: '6500000',
      date: '2026-10-01',
      note: undefined,
    });
    expect(movementPayload(move({ type: 'out', unitCost: '1', note: ' rusak ' }))).toMatchObject({ unitCost: undefined, note: 'rusak' });
  });

  it('builds the transfer body', () => {
    expect(transferPayload(move({ type: 'transfer', toWarehouse: 'WH-SBY', qty: '4', note: 'Isi stok' }))).toEqual({
      itemCode: 'A3M-BC20-R',
      fromWarehouse: 'WH-JKT',
      toWarehouse: 'WH-SBY',
      qty: '4',
      date: '2026-10-01',
      note: 'Isi stok',
    });
  });
});

const lines = [
  { itemCode: 'A', itemName: 'Film A', uom: 'Roll', qtySystem: '34', qtyCounted: '33', unitCost: '6972210.00' },
  { itemCode: 'B', itemName: 'Film B', uom: 'Roll', qtySystem: '12', qtyCounted: null, unitCost: '6426001.00' },
  { itemCode: 'C', itemName: 'Film C', uom: 'Roll', qtySystem: '5', qtyCounted: '5', unitCost: '100.50' },
];

const opname = (patch: Partial<Opname> = {}): Opname => ({
  code: 'OPN-1',
  branch: 'JKT',
  warehouse: 'Gudang Jakarta',
  warehouseCode: 'WH-JKT',
  date: '2026-10-01',
  note: '',
  status: 'in_progress',
  approvalStatus: 'draft',
  version: 2,
  startedAt: null,
  createdBy: 'Sari Wulandari',
  lines: [],
  summary: { counted: 1, withVariance: 0, varianceValue: '0' },
  ...patch,
});

describe('stock opname', () => {
  it('labels opname statuses', () => {
    expect(opnameBadge('in_progress').label).toBe('Berlangsung');
    expect(opnameBadge('completed').label).toBe('Selesai');
    expect(opnameBadge('waiting_spv').label).toBe('Menunggu SPV');
  });

  it('previews variance per line and in total, valued at the unit cost', () => {
    const p = opnamePreview(lines);
    expect(p.rows.map((r) => [r.itemCode, r.count, r.counted, r.variance, r.varianceValue])).toEqual([
      ['A', '33', true, '-1', '-6972210.00'],
      ['B', '', false, '0', '0.00'],
      ['C', '5', true, '0', '0.00'],
    ]);
    expect(p.summary).toEqual({ counted: 2, withVariance: 1, varianceValue: '-6972210.00' });
  });

  it('matches the server for the seed opname (variance value is exact to the rupiah)', () => {
    // OPN-2026-0001: BB-50 34 → 33 at 6.972.210,00 = −6.972.210,00.
    expect(opnamePreview([lines[0]]).summary.varianceValue).toBe('-6972210.00');
  });

  it('applies edits over saved counts and rounds value half-up per line', () => {
    const p = opnamePreview(lines, { B: '13', C: '4.5', A: '' });
    expect(p.rows[0]).toMatchObject({ count: '', counted: false });
    expect(p.rows[1]).toMatchObject({ variance: '1', varianceValue: '6426001.00' });
    // 100.50 × −0.5 = −50.25
    expect(p.rows[2]).toMatchObject({ variance: '-0.5', varianceValue: '-50.25' });
    expect(p.summary).toEqual({ counted: 2, withVariance: 2, varianceValue: '6425950.75' });
  });

  it('flags invalid counts instead of counting them', () => {
    const p = opnamePreview(lines, { B: '-1', C: 'abc' });
    expect(p.rows[1]).toMatchObject({ invalid: true, counted: false });
    expect(p.rows[2]).toMatchObject({ invalid: true, counted: false });
    expect(validateCounts({ B: '-1', C: 'abc', A: '', D: '2' })).toEqual({ 'counts.B': 'Qty hitung harus angka ≥ 0', 'counts.C': 'Qty hitung harus angka ≥ 0' });
  });

  it('sends only changed counts; blank clears a count', () => {
    expect(countsPayload(lines, { A: '33.0', B: '12', C: '' })).toEqual({
      counts: [
        { itemCode: 'B', qtyCounted: '12' },
        { itemCode: 'C', qtyCounted: null },
      ],
    });
    expect(countsPayload(lines, { B: ' ' })).toEqual({ counts: [] });
    expect(countsPayload(lines, { Z: '1' })).toEqual({ counts: [] });
  });

  it('validates the header', () => {
    expect(validateOpnameHeader({ date: '2026-10-01', note: '' })).toEqual({});
    expect(validateOpnameHeader({ date: 'x', note: 'n'.repeat(501) })).toEqual({ date: 'Tanggal tidak valid', note: 'Maksimal 500 karakter' });
  });

  it('lets only the creating Data Entry start, edit and count', () => {
    expect(opnamePermissions(opname({ status: 'draft' }), sari)).toEqual({ start: true, editHeader: true, count: false, actions: [] });
    expect(opnamePermissions(opname({ status: 'draft' }), bayu)).toEqual({ start: false, editHeader: false, count: false, actions: [] });
    expect(opnamePermissions(opname(), sari)).toEqual({ start: false, editHeader: true, count: true, actions: ['submit'] });
    expect(opnamePermissions(opname(), andi)).toEqual({ start: false, editHeader: false, count: false, actions: [] });
  });

  it('offers submit only once something is counted', () => {
    expect(opnamePermissions(opname({ summary: { counted: 0, withVariance: 0, varianceValue: '0' } }), sari).actions).toEqual([]);
  });

  it('approval: SPV only on waiting_spv (1 level), Manager and Admin never', () => {
    const waiting = opname({ status: 'waiting_spv', approvalStatus: 'waiting_spv' });
    expect(opnamePermissions(waiting, andi).actions).toEqual(['approve', 'reject']);
    expect(opnamePermissions(waiting, dewi).actions).toEqual([]);
    expect(opnamePermissions(waiting, maria).actions).toEqual([]);
    expect(opnamePermissions(waiting, sari)).toMatchObject({ count: false, editHeader: false, actions: [] });
  });

  it('rejected: creator recounts and resubmits', () => {
    expect(opnamePermissions(opname({ status: 'rejected', approvalStatus: 'rejected' }), sari)).toEqual({ start: false, editHeader: true, count: true, actions: ['resubmit'] });
    expect(opnamePermissions(opname({ status: 'completed', approvalStatus: 'approved' }), sari)).toEqual({ start: false, editHeader: false, count: false, actions: [] });
  });

  it('steps through draft → counting → SPV → done', () => {
    const state = (s: Parameters<typeof opnameSteps>[0]) => opnameSteps(s).map((x) => x.state);
    expect(state('draft')).toEqual(['current', 'todo', 'todo', 'todo']);
    expect(state('in_progress')).toEqual(['done', 'current', 'todo', 'todo']);
    expect(state('waiting_spv')).toEqual(['done', 'done', 'current', 'todo']);
    expect(state('rejected')).toEqual(['done', 'current', 'rejected', 'todo']);
    expect(state('completed')).toEqual(['done', 'done', 'done', 'done']);
  });

  it('maps documents onto the shared approval policy', () => {
    expect(approvable('OPN', { approvalStatus: 'draft', createdBy: 'Sari' })).toEqual({ type: 'OPN', status: 'draft', createdByName: 'Sari' });
  });
});

const scrap = (patch: Partial<Scrap> = {}): Scrap => ({
  code: 'SCR-1',
  date: '2026-10-01',
  itemCode: 'A3M-BC40-R',
  itemName: 'BC-40',
  qty: '2',
  reason: 'Salah potong',
  location: 'Gudang Jakarta',
  warehouse: 'WH-JKT',
  branch: 'JKT',
  status: 'draft',
  approvalStatus: 'draft',
  unitCost: '6394816.00',
  value: '12789632.00',
  version: 1,
  by: 'Sari Wulandari',
  ...patch,
});
const scrapForm = (patch: Partial<ScrapForm> = {}): ScrapForm => ({ ...scrapToForm(scrap()), ...patch });

describe('scrap', () => {
  it('requires item, qty > 0 and a reason', () => {
    expect(validateScrap(scrapForm(), '5')).toEqual({});
    expect(validateScrap(scrapForm({ itemCode: '', qty: '0', reason: '  ', date: '' }), null)).toEqual({
      itemCode: 'Pilih item',
      qty: 'Qty scrap harus lebih dari 0',
      reason: 'Alasan scrap wajib diisi',
      date: 'Tanggal tidak valid',
    });
    expect(validateScrap(scrapForm({ reason: 'x'.repeat(301) }), null).reason).toBe('Maksimal 300 karakter');
  });

  it('warns when scrapping more than is available (unknown availability is not checked)', () => {
    expect(validateScrap(scrapForm({ qty: '6' }), '5').qty).toBe('Melebihi stok tersedia (5)');
    expect(validateScrap(scrapForm({ qty: '6' }), null)).toEqual({});
  });

  it('builds the body; version only on update', () => {
    expect(scrapPayload(scrapForm({ qty: ' 2 ', reason: ' Rusak ' }))).toEqual({ itemCode: 'A3M-BC40-R', warehouse: 'WH-JKT', qty: '2', reason: 'Rusak', date: '2026-10-01' });
    expect(scrapPayload(scrapForm({ warehouse: '' }), 3)).toMatchObject({ warehouse: undefined, version: 3 });
  });

  it('values a scrap at the unit cost', () => {
    expect(scrapValue('2', '6394816.00')).toBe('12789632.00');
    expect(scrapValue('1.5', '100.25')).toBe('150.38');
    expect(scrapValue('x', '100')).toBe('0.00');
  });

  it('edit only for the creating Data Entry on draft or rejected; SPV approves', () => {
    expect(scrapPermissions(scrap(), sari)).toEqual({ edit: true, actions: ['submit'] });
    expect(scrapPermissions(scrap(), bayu)).toEqual({ edit: false, actions: [] });
    expect(scrapPermissions(scrap({ approvalStatus: 'rejected' }), sari)).toEqual({ edit: true, actions: ['resubmit'] });
    expect(scrapPermissions(scrap({ approvalStatus: 'waiting_spv' }), sari)).toEqual({ edit: false, actions: [] });
    expect(scrapPermissions(scrap({ approvalStatus: 'waiting_spv' }), andi)).toEqual({ edit: false, actions: ['approve', 'reject'] });
    expect(scrapPermissions(scrap({ approvalStatus: 'waiting_spv' }), dewi).actions).toEqual([]);
    expect(scrapPermissions(scrap({ approvalStatus: 'approved' }), sari)).toEqual({ edit: false, actions: [] });
  });

  it('only Data Entry with edit access creates opname/scrap', () => {
    expect(canCreateInventoryDoc(sari, true)).toBe(true);
    expect(canCreateInventoryDoc(sari, false)).toBe(false);
    expect(canCreateInventoryDoc(andi, true)).toBe(false);
    expect(canCreateInventoryDoc(null, true)).toBe(false);
  });
});
