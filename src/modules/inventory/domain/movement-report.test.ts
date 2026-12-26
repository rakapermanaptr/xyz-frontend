import { expect, it } from 'vitest';
import { movementReport } from './movement-report';

it('one row per movement, one cell per column', () => {
  const r = movementReport(
    [{ date: '2026-06-07', reference: 'GRN-1', type: 'in', typeLabel: 'Masuk', item: 'A', itemName: 'Film', location: 'WH', branch: 'BOD', qty: '-2.5', unitCost: '100.00', balance: '3', note: '', by: null }],
    'Semua',
    'Mutasi',
  );
  expect(r.rows[0].cells).toEqual(['2026-06-07', 'GRN-1', 'Masuk', 'A', 'Film', 'WH', '-2.5', '100.00', '3', '', null]);
  expect(r.columns).toHaveLength(r.rows[0].cells.length);
});
