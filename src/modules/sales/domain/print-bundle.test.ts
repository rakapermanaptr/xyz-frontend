import { describe, expect, it } from 'vitest';
import { bundledLines, hideInto, layoutOf, layoutPayload, sameLayout, toggleParent, type PrintLine } from './print-bundle';

const line = (itemCode: string, qty: string, price: string, amount: string, disc = '0', printParent: string | null = null): PrintLine => ({ itemCode, itemName: itemCode, qty, price, disc, amount, printParent });
/** The quotation the feature was asked for. */
const LINES = [line('BB', '1', '9450000.00', '9450000.00'), line('FX', '1', '5650000.00', '5650000.00'), line('BAUT', '50', '500.00', '25000.00'), line('KABEL', '10', '1000.00', '10000.00')];
const into = (parent: string, ...codes: string[]) => ({ parents: [parent], hidden: Object.fromEntries(codes.map((c) => [c, parent])) });
const row = (r: { itemCode: string; price: string | null; disc: string | null; amount: string }) => [r.itemCode, r.price, r.disc, r.amount];

describe('bundledLines', () => {
  it('adds hidden items to the parent and keeps the sum', () => {
    const rows = bundledLines(LINES, into('BB', 'BAUT', 'KABEL'));
    expect(rows.map(row)).toEqual([
      ['BB', '9485000.00', '0', '9485000.00'],
      ['FX', '5650000.00', '0', '5650000.00'],
    ]);
  });

  it('leaves lines alone without a layout', () => {
    expect(bundledLines(LINES, { parents: ['BB'], hidden: {} })).toEqual(LINES);
  });

  it('prints no unit price when it does not divide evenly', () => {
    const rows = bundledLines([line('A', '3', '100.00', '300.00'), line('B', '1', '10.00', '10.00')], into('A', 'B'));
    expect(rows.map(row)).toEqual([['A', null, '0', '310.00']]);
  });

  it('keeps an equal discount, and prints a net price for mixed ones', () => {
    const same = bundledLines([line('A', '2', '100.00', '190.00', '5'), line('B', '1', '20.00', '19.00', '5.00')], into('A', 'B'));
    expect(same.map(row)).toEqual([['A', '110.00', '5', '209.00']]);
    const mixed = bundledLines([line('A', '2', '100.00', '180.00', '10'), line('B', '1', '20.00', '20.00')], into('A', 'B'));
    expect(mixed.map(row)).toEqual([['A', '100.00', null, '200.00']]);
  });
});

describe('layout', () => {
  it('reads the saved layout and writes the payload', () => {
    const layout = layoutOf([LINES[0], { ...LINES[2], printParent: 'BB' }]);
    expect(layout).toEqual({ parents: ['BB'], hidden: { BAUT: 'BB' } });
    expect(layoutPayload(layout)).toEqual({ bundles: [{ itemCode: 'BAUT', parentCode: 'BB' }] });
  });

  it('unmarking a parent shows its items; a hidden item marked as parent is shown', () => {
    const l = hideInto(toggleParent({ parents: [], hidden: {} }, 'BB'), 'BAUT', 'BB');
    expect(toggleParent(l, 'BB')).toEqual({ parents: [], hidden: {} });
    expect(toggleParent(l, 'BAUT')).toEqual({ parents: ['BB', 'BAUT'], hidden: {} });
    expect(hideInto(l, 'BAUT', null).hidden).toEqual({});
  });

  it('compares what is printed, not empty parents', () => {
    expect(sameLayout({ parents: ['A'], hidden: {} }, { parents: [], hidden: {} })).toBe(true);
    expect(sameLayout(into('A', 'B', 'C'), into('A', 'C', 'B'))).toBe(true);
    expect(sameLayout(into('A', 'B'), into('C', 'B'))).toBe(false);
  });
});
