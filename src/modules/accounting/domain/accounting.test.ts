import { describe, expect, it } from 'vitest';
import type { Actor } from '../../../shared/domain';
import {
  balanceSheetGroups,
  canCreateJournal,
  canManagePeriods,
  emptyJournalLine,
  formFieldOf,
  journalPayload,
  isApprovable,
  journalPermissions,
  journalToForm,
  journalTotals,
  journalTypeLabel,
  lastDayOf,
  newJournalForm,
  periodLabel,
  periodRangeLabel,
  ratioPct,
  recentPeriods,
  validateJournal,
  worksheet,
  type BalanceSheet,
  type Journal,
  type JournalForm,
  type TrialBalance,
} from './accounting';

const sari: Actor = { id: 'u1', name: 'Sari Wulandari', role: 'data_entry' };
const budi: Actor = { id: 'u9', name: 'Budi Santoso', role: 'data_entry' };
const andi: Actor = { id: 'u2', name: 'Andi Rahman', role: 'spv' };
const dewi: Actor = { id: 'u3', name: 'Dewi Kusuma', role: 'manager' };
const maria: Actor = { id: 'u4', name: 'Maria Lim', role: 'admin' };

const form = (lines: [string, string, string][], extra: Partial<JournalForm> = {}): JournalForm => ({
  date: '2026-06-07',
  description: 'Biaya bank',
  reference: '',
  lines: lines.map(([accountCode, debit, credit]) => ({ accountCode, debit, credit, memo: '' })),
  ...extra,
});

const journal = (p: Partial<Journal> = {}): Journal => ({
  code: 'JV-2026-0031',
  branch: 'JKT',
  date: '2026-06-07',
  description: 'Koreksi biaya administrasi bank BCA',
  reference: '',
  kind: 'manual',
  status: 'draft',
  approvalStatus: 'draft',
  version: 1,
  source: null,
  reversalOf: null,
  reversedBy: null,
  createdBy: 'Sari Wulandari',
  postedAt: null,
  lines: [
    { accountCode: '50000010', accountName: 'Bank Charges', branch: 'JKT', debit: '350000.00', credit: '0.00', memo: '' },
    { accountCode: '2000011', accountName: 'Cash In Bank BCA - IDR', branch: 'JKT', debit: '0.00', credit: '350000.00', memo: 'adm' },
  ],
  totalDebit: '350000.00',
  totalCredit: '350000.00',
  balanced: true,
  ...p,
});

describe('journal form', () => {
  it('starts with two blank lines and ignores blank rows in totals and payload', () => {
    const f = newJournalForm('2026-10-02');
    expect(f.lines).toEqual([emptyJournalLine(), emptyJournalLine()]);
    const g = form([
      ['50000010', '350000', ''],
      ['', '', ''],
      ['2000011', '', '350000'],
    ]);
    expect(journalTotals(g)).toEqual({ debit: '350000.00', credit: '350000.00', diff: '0.00', balanced: true });
    expect(journalPayload(g, 4)).toEqual({
      date: '2026-06-07',
      description: 'Biaya bank',
      reference: undefined,
      lines: [
        { accountCode: '50000010', debit: '350000.00', credit: undefined, memo: undefined },
        { accountCode: '2000011', debit: undefined, credit: '350000.00', memo: undefined },
      ],
      version: 4,
    });
  });

  it('adds money exactly (no float drift)', () => {
    const g = form([
      ['A', '0.1', ''],
      ['B', '0.2', ''],
      ['C', '', '0.3'],
    ]);
    expect(journalTotals(g).balanced).toBe(true);
  });

  it('validates header, per-line sides and balance', () => {
    expect(validateJournal(form([['A', '1', '']], { description: ' ', date: '' }))).toEqual({
      date: 'Tanggal wajib diisi',
      description: 'Deskripsi wajib diisi',
      lines: 'Jurnal minimal memiliki 2 baris',
    });
    const e = validateJournal(
      form([
        ['', '5', ''],
        ['B', '5', '5'],
        ['C', '', ''],
        ['D', '-1', ''],
        ['E', 'abc', ''],
      ]),
    );
    expect(e).toEqual({
      'lines[0].accountCode': 'Pilih akun',
      'lines[1].credit': 'Isi debit atau kredit, bukan keduanya',
      'lines[2].debit': 'Isi nilai debit atau kredit',
      'lines[3].debit': 'Angka ≥ 0',
      'lines[4].debit': 'Angka ≥ 0',
    });
    expect(validateJournal(form([['A', '10', ''], ['B', '', '9']]))).toEqual({ lines: 'Total debit dan kredit harus sama' });
    expect(validateJournal(form([['A', '10', ''], ['B', '', '10']]))).toEqual({});
  });

  it('maps server line errors back to the form row (blank rows skipped)', () => {
    const g = form([
      ['', '', ''],
      ['A', '1', ''],
      ['B', '', '1'],
    ]);
    expect(formFieldOf(g, 'lines[1].accountCode')).toBe('lines[2].accountCode');
    expect(formFieldOf(g, 'lines[7].debit')).toBe('lines');
    expect(formFieldOf(g, 'description')).toBe('description');
  });

  it('round-trips a journal into an editable form', () => {
    expect(journalToForm(journal()).lines).toEqual([
      { accountCode: '50000010', debit: '350000', credit: '', memo: '' },
      { accountCode: '2000011', debit: '', credit: '350000', memo: 'adm' },
    ]);
  });
});

describe('journal permissions', () => {
  it('lets only the creating Data Entry edit and submit a draft', () => {
    expect(journalPermissions(journal(), sari)).toEqual({ edit: true, actions: ['submit'], reverse: false });
    expect(journalPermissions(journal(), budi)).toEqual({ edit: false, actions: [], reverse: false });
    expect(journalPermissions(journal({ approvalStatus: 'rejected', status: 'rejected' }), sari)).toEqual({ edit: true, actions: ['resubmit'], reverse: false });
  });

  it('SPV then Manager approve (2 levels); Admin never', () => {
    const spv = journal({ approvalStatus: 'waiting_spv', status: 'waiting_spv' });
    const mgr = journal({ approvalStatus: 'waiting_manager', status: 'waiting_manager' });
    expect(journalPermissions(spv, andi).actions).toEqual(['approve', 'reject']);
    expect(journalPermissions(spv, dewi).actions).toEqual([]);
    expect(journalPermissions(mgr, dewi).actions).toEqual(['approve', 'reject']);
    expect(journalPermissions(mgr, andi).actions).toEqual([]);
    expect(journalPermissions(mgr, maria).actions).toEqual([]);
  });

  it('Manager reverses a posted manual journal once; auto journals and reversals are read-only', () => {
    const posted = journal({ approvalStatus: 'approved', status: 'posted' });
    expect(journalPermissions(posted, dewi)).toEqual({ edit: false, actions: [], reverse: true });
    expect(journalPermissions({ ...posted, reversedBy: 'JV-2026-0050' }, dewi).reverse).toBe(false);
    expect(journalPermissions({ ...posted, reversalOf: 'JV-2026-0001' }, dewi)).toEqual({ edit: false, actions: [], reverse: false });
    expect(journalPermissions({ ...posted, kind: 'auto', createdBy: 'System' }, dewi)).toEqual({ edit: false, actions: [], reverse: false });
    expect(journalPermissions(posted, andi).reverse).toBe(false);
  });

  it('opening-balance journals skip approval (no stepper) but a Manager can still reverse them', () => {
    const opening = journal({ approvalStatus: 'approved', status: 'posted', source: { type: 'opening_balance', code: 'SALDO-AWAL' } });
    expect(isApprovable(opening)).toBe(false);
    expect(isApprovable(journal())).toBe(true);
    expect(journalPermissions(opening, dewi)).toEqual({ edit: false, actions: [], reverse: true });
    expect(journalPermissions(opening, sari)).toEqual({ edit: false, actions: [], reverse: false });
  });

  it('only Data Entry with edit access creates journals; only Manager/Admin manage periods', () => {
    expect(canCreateJournal(sari, true)).toBe(true);
    expect(canCreateJournal(sari, false)).toBe(false);
    expect(canCreateJournal(dewi, true)).toBe(false);
    expect(canManagePeriods(dewi, true)).toBe(true);
    expect(canManagePeriods(maria, true)).toBe(true);
    expect(canManagePeriods(andi, true)).toBe(false);
    expect(canManagePeriods(dewi, false)).toBe(false);
  });

  it('labels journal types', () => {
    expect(journalTypeLabel({ kind: 'manual', sourceType: null })).toBe('Manual');
    expect(journalTypeLabel({ kind: 'manual', sourceType: 'opening_balance' })).toBe('Saldo Awal');
    expect(journalTypeLabel({ kind: 'auto', sourceType: 'scrap' })).toBe('Auto · Scrap');
    expect(journalTypeLabel({ kind: 'auto', sourceType: 'unknown' })).toBe('Auto');
  });
});

describe('periods', () => {
  it('formats and walks periods', () => {
    expect(periodLabel('2026-06')).toBe('Juni 2026');
    expect(periodRangeLabel('2026-02')).toBe('01 – 28 Februari 2026');
    expect(lastDayOf('2028-02')).toBe('2028-02-29');
    expect(recentPeriods('2026-02', 3)).toEqual(['2026-02', '2026-01', '2025-12']);
  });
});

describe('reports', () => {
  const tb: TrialBalance = {
    period: '2026-06',
    branch: 'ALL',
    balanced: true,
    rows: [
      { code: '2000011', name: 'Bank', type: 'Aset Lancar', normalSide: 'D', openingDebit: '100.00', openingCredit: '0.00', debit: '50.00', credit: '0.00', closingDebit: '150.00', closingCredit: '0.00' },
      { code: '3100001', name: 'Modal', type: 'Ekuitas', normalSide: 'K', openingDebit: '0.00', openingCredit: '100.00', debit: '0.00', credit: '0.00', closingDebit: '0.00', closingCredit: '100.00' },
      { code: '30000001', name: 'Sales', type: 'Pendapatan', normalSide: 'K', openingDebit: '0.00', openingCredit: '0.00', debit: '0.00', credit: '80.00', closingDebit: '0.00', closingCredit: '80.00' },
      { code: '40000001', name: 'Gaji', type: 'Beban Operasional', normalSide: 'D', openingDebit: '0.00', openingCredit: '0.00', debit: '30.00', credit: '0.00', closingDebit: '30.00', closingCredit: '0.00' },
    ],
    totals: { openingDebit: '100.00', openingCredit: '100.00', debit: '80.00', credit: '80.00', closingDebit: '180.00', closingCredit: '180.00' },
  };

  it('splits the trial balance into balance-sheet and P&L columns closed by profit', () => {
    const ws = worksheet(tb);
    expect(ws.rows.map((r) => [r.bsDebit, r.bsCredit, r.plDebit, r.plCredit])).toEqual([
      ['150.00', '0.00', '0.00', '0.00'],
      ['0.00', '100.00', '0.00', '0.00'],
      ['0.00', '0.00', '0.00', '80.00'],
      ['0.00', '0.00', '30.00', '0.00'],
    ]);
    expect(ws.profit).toBe('50.00');
    expect(ws.balanced).toBe(true);
    expect(worksheet({ ...tb, balanced: false }).balanced).toBe(false);
  });

  it('computes ratios without dividing by zero', () => {
    expect(ratioPct('25', '200')).toBe('12.5');
    expect(ratioPct('1', '0')).toBeNull();
  });

  it('groups the balance sheet; equity includes retained and current-year profit', () => {
    const bs: BalanceSheet = {
      asOf: '2026-06-30',
      branch: 'ALL',
      balanced: true,
      assets: {
        lines: [
          { code: '1000001', name: 'Vehicles', type: 'Aset Tetap', amount: '500.00' },
          { code: '2000011', name: 'Bank', type: 'Aset Lancar', amount: '150.00' },
        ],
        total: '650.00',
      },
      liabilities: { lines: [{ code: '3000020', name: 'AP', type: 'Kewajiban', amount: '100.00' }], total: '100.00' },
      equity: { lines: [{ code: '3100001', name: 'Modal', type: 'Ekuitas', amount: '500.00' }], retainedEarnings: '0.00', currentYearProfit: '50.00', total: '550.00' },
      totalLiabilitiesAndEquity: '650.00',
    };
    const g = balanceSheetGroups(bs);
    expect(g.assets.map((x) => [x.group, x.subtotal])).toEqual([
      ['Aset Lancar', '150.00'],
      ['Aset Tetap', '500.00'],
    ]);
    expect(g.liabEq[1].rows.map((r) => r.label)).toEqual(['3100001 · Modal', 'Laba Ditahan', 'Laba Tahun Berjalan']);
  });
});
