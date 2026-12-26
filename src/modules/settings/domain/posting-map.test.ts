import { describe, expect, it } from 'vitest';
import { accountsFor, filledCount, groupFunctions, mapToForm, sameMap, validateMap, type AccountOption, type PostingFunction } from './posting-map';

const fn = (key: string, over: Partial<PostingFunction> = {}): PostingFunction => ({ key, label: key, usage: '', types: ['Aset Lancar'], normalSide: 'D', accountCode: null, locked: false, ...over });
const acc = (code: string, over: Partial<AccountOption> = {}): AccountOption => ({ code, name: code, type: 'Aset Lancar', normalSide: 'D', isActive: true, ...over });

describe('posting map', () => {
  it('groups functions in a fixed order and keeps unknown ones visible', () => {
    const groups = groupFunctions([fn('baru'), fn('sales'), fn('ap'), fn('inventory')]);
    expect(groups.map((g) => [g.title, g.items.map((i) => i.key)])).toEqual([
      ['Persediaan dan pembelian', ['inventory', 'ap']],
      ['Penjualan', ['sales']],
      ['Lainnya', ['baru']],
    ]);
  });

  it('offers only accounts the API accepts', () => {
    const accounts = [acc('1'), acc('2', { normalSide: 'K' }), acc('3', { type: 'Kewajiban' }), acc('4', { isActive: false })];
    expect(accountsFor(fn('inventory'), accounts).map((a) => a.code)).toEqual(['1']);
    expect(accountsFor(fn('interbranch', { normalSide: null, types: ['Aset Lancar', 'Kewajiban'] }), accounts).map((a) => a.code)).toEqual(['1', '2', '3']);
  });

  it('tracks progress, changes and missing accounts', () => {
    const saved = mapToForm([fn('inventory', { accountCode: '1140' }), fn('ap')]);
    expect(saved).toEqual({ inventory: '1140', ap: '' });
    expect(filledCount(saved)).toBe(1);
    expect(validateMap(saved)).toEqual({ ap: 'Pilih akun' });
    expect(sameMap({ ...saved }, saved)).toBe(true);
    expect(sameMap({ ...saved, ap: '2110' }, saved)).toBe(false);
    expect(validateMap({ ...saved, ap: '2110' })).toEqual({});
  });
});
