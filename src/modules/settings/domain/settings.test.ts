import { describe, expect, it } from 'vitest';
import { changedCells, lockedLevel, matrixErrors, setLevel, type AccessMatrix } from './access-matrix';
import { addBankAccount, companyToForm, MAX_BANK_ACCOUNTS, placeholderFields, removeBankAccount, sameCompany, setBankAccount, validateCompany } from './company';
import { formatMs, formatPct, metricsSummary, postingHours, routeHealth, sortRoutes, type MetricsSnapshot } from './metrics';
import {
  blankGlLine,
  blankStockLine,
  glTotals,
  openingGlPayload,
  openingStockPayload,
  stockTotal,
  validateOpeningGl,
  validateOpeningStock,
  type OpeningGlForm,
  type OpeningStockForm,
} from './opening-balances';
import {
  countByRole,
  createUserPayload,
  filterUsers,
  initials,
  isSelf,
  newUserForm,
  updateUserPayload,
  userStats,
  userToForm,
  validateUser,
  type User,
  type UserForm,
} from './users';

const user = (p: Partial<User>): User => ({
  id: 'u1',
  name: 'Sari Wulandari',
  email: 'sari.wulandari@ptxyz.co.id',
  role: 'data_entry',
  branch: 'JKT',
  branchName: 'Jakarta',
  isActive: true,
  lastLoginAt: null,
  version: 1,
  ...p,
});

describe('users', () => {
  const all = [
    user({}),
    user({
      id: 'u2',
      name: 'Andi Rahman',
      email: 'andi.rahman@ptxyz.co.id',
      role: 'spv',
    }),
    user({
      id: 'u3',
      name: 'Eko Widodo',
      email: 'eko@ptxyz.co.id',
      isActive: false,
    }),
  ];

  it('filters by role pill and name/email search', () => {
    expect(filterUsers(all, 'all', '').map((u) => u.id)).toEqual(['u1', 'u2', 'u3']);
    expect(filterUsers(all, 'data_entry', '').map((u) => u.id)).toEqual(['u1', 'u3']);
    expect(filterUsers(all, 'all', '  RAHMAN ').map((u) => u.id)).toEqual(['u2']);
    expect(filterUsers(all, 'data_entry', 'eko@').map((u) => u.id)).toEqual(['u3']);
  });

  it('counts per role and active/inactive', () => {
    expect(countByRole(all)).toEqual({
      all: 3,
      data_entry: 2,
      spv: 1,
      manager: 0,
      admin: 0,
    });
    expect(userStats(all)).toEqual({
      total: 3,
      active: 2,
      inactive: 1,
      roles: 4,
    });
  });

  it('derives initials and recognises the own account', () => {
    expect(initials('Sari Wulandari')).toBe('SW');
    expect(initials('  andi ')).toBe('A');
    expect(initials('Maria Lim Tan')).toBe('ML');
    expect(isSelf('u1', { id: 'u1' })).toBe(true);
    expect(isSelf('u1', { id: 'u2' })).toBe(false);
    expect(isSelf(undefined, { id: 'u2' })).toBe(false);
  });

  it('validates like UserRules + PasswordPolicy', () => {
    const ok: UserForm = {
      name: 'Budi',
      email: 'budi@ptxyz.co.id',
      role: 'spv',
      branch: 'JKT',
      password: 'rahasia123',
      isActive: true,
    };
    expect(validateUser(ok, 'create')).toEqual({});
    expect(validateUser(newUserForm(), 'create')).toEqual({
      name: 'Nama minimal 2 karakter',
      email: 'Format email tidak valid',
      role: 'Pilih peran',
      branch: 'Pilih cabang',
      password: 'Kata sandi minimal 8 karakter',
    });
    expect(validateUser({ ...ok, password: '' }, 'edit')).toEqual({});
    expect(validateUser({ ...ok, password: 'short' }, 'edit')).toEqual({
      password: 'Kata sandi minimal 8 karakter',
    });
    expect(validateUser({ ...ok, password: 'x'.repeat(73) }, 'create')).toEqual({ password: 'Kata sandi maksimal 72 karakter' });
    expect(validateUser({ ...ok, email: 'a b@c.d' }, 'create').email).toBeDefined();
  });

  it('builds create/update bodies; update always carries version, password only when typed', () => {
    const f: UserForm = {
      name: ' Budi ',
      email: ' Budi@PTXYZ.co.id ',
      role: 'spv',
      branch: 'SBY',
      password: 'rahasia123',
      isActive: false,
    };
    expect(createUserPayload(f)).toEqual({
      name: 'Budi',
      email: 'budi@ptxyz.co.id',
      role: 'spv',
      branch: 'SBY',
      password: 'rahasia123',
      isActive: false,
    });
    expect(updateUserPayload({ ...f, password: '' }, 4)).toEqual({
      name: 'Budi',
      email: 'budi@ptxyz.co.id',
      role: 'spv',
      branch: 'SBY',
      version: 4,
    });
    expect(updateUserPayload(f, 4).password).toBe('rahasia123');
    expect(userToForm(user({ role: 'manager', branch: 'BOD' }))).toEqual({
      name: 'Sari Wulandari',
      email: 'sari.wulandari@ptxyz.co.id',
      role: 'manager',
      branch: 'BOD',
      password: '',
      isActive: true,
    });
  });
});

describe('company identity', () => {
  it('adds, edits and removes bank accounts, keeping 1 to 5; errors point at the row', () => {
    const two = addBankAccount(c);
    expect(two.bankAccounts[1]).toEqual({ bankName: '', accountNo: '', accountName: 'PT Contoh' });
    expect(sameCompany(c, two)).toBe(false);
    expect(Object.keys(validateCompany(two))).toEqual(['bankAccounts[1].bankName', 'bankAccounts[1].accountNo']);
    const filled = setBankAccount(two, 1, { bankName: 'Mandiri', accountNo: '456' });
    expect(validateCompany(filled)).toEqual({});
    expect(filled.bankAccounts[0]).toEqual(c.bankAccounts[0]);
    expect(removeBankAccount(filled, 0).bankAccounts.map((b) => b.bankName)).toEqual(['Mandiri']);
    expect(removeBankAccount(c, 0)).toBe(c);
    let full = c;
    for (let i = 0; i < 9; i++) full = addBankAccount(full);
    expect(full.bankAccounts).toHaveLength(MAX_BANK_ACCOUNTS);
  });
  const c = { name: 'PT Contoh', logoText: 'PTC', address: 'Jl. A', phone: '021', npwp: '01.234.567.8-901.000', bankAccounts: [{ bankName: 'BCA', accountNo: '123', accountName: 'PT Contoh' }] };
  it('requires every field, limits its length and checks the NPWP format', () => {
    expect(validateCompany(c)).toEqual({});
    expect(validateCompany({ ...c, npwp: '0123456789012345' })).toEqual({});
    expect(validateCompany({ ...c, name: ' ', logoText: 'ABCDE', npwp: '1' })).toEqual({
      name: 'Nama perusahaan wajib diisi',
      logoText: 'Inisial logo maksimal 4 karakter',
      npwp: 'Format NPWP tidak valid (00.000.000.0-000.000)',
    });
  });
  it('ignores outer spaces when comparing and flags all-zero placeholders', () => {
    expect(companyToForm({ ...c, version: 2 } as typeof c)).toEqual(c);
    expect(sameCompany(c, { ...c, name: ' PT Contoh ' })).toBe(true);
    expect(sameCompany(c, { ...c, name: 'PT Lain' })).toBe(false);
    expect(placeholderFields(c)).toEqual([]);
    expect(placeholderFields({ ...c, npwp: '00.000.000.0-000.000', bankAccounts: [...c.bankAccounts, { bankName: 'X', accountNo: '000-000', accountName: 'Y' }] })).toEqual(['NPWP', 'Nomor rekening']);
  });
});

describe('access matrix', () => {
  const m: AccessMatrix = {
    roles: [
      { key: 'data_entry', name: 'Data Entry' },
      { key: 'admin', name: 'Admin' },
    ],
    modules: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        levels: {
          data_entry: 'view',
          spv: 'full',
          manager: 'full',
          admin: 'full',
        },
      },
      {
        key: 'approval',
        label: 'Approval',
        levels: {
          data_entry: 'none',
          spv: 'edit',
          manager: 'edit',
          admin: 'none',
        },
      },
      {
        key: 'user_management',
        label: 'User',
        levels: {
          data_entry: 'none',
          spv: 'none',
          manager: 'none',
          admin: 'full',
        },
      },
    ],
  };

  it('changes one cell immutably and diffs only what changed', () => {
    const e = setLevel(m, 'dashboard', 'data_entry', 'none');
    expect(m.modules[0].levels.data_entry).toBe('view');
    expect(changedCells(m, e)).toEqual([{ role: 'data_entry', module: 'dashboard', level: 'none' }]);
    expect(changedCells(m, setLevel(e, 'dashboard', 'data_entry', 'view'))).toEqual([]);
  });

  it('locks the cells AccessMatrixRules refuses', () => {
    expect(lockedLevel('user_management', 'admin')).toBe('full');
    expect(lockedLevel('approval', 'admin')).toBe('none');
    expect(lockedLevel('approval', 'spv')).toBeNull();
    expect(lockedLevel('dashboard', 'admin')).toBeNull();
    expect(matrixErrors(m)).toEqual([]);
    expect(matrixErrors(setLevel(m, 'user_management', 'admin', 'view'))).toEqual(['Akses Manajemen User untuk Admin harus tetap Penuh']);
    expect(matrixErrors(setLevel(m, 'approval', 'admin', 'view'))).toEqual(['Admin Sistem tidak boleh diberi akses approval']);
  });
});

describe('metrics', () => {
  const snap: MetricsSnapshot = {
    routes: [
      {
        route: 'GET /a',
        count: 100,
        errorRate: 0.02,
        avgMs: 10,
        p95Ms: 40,
        maxMs: 90,
      },
      {
        route: 'GET /b',
        count: 10,
        errorRate: 0,
        avgMs: 300,
        p95Ms: 650,
        maxMs: 1200,
      },
      {
        route: 'POST /c',
        count: 5,
        errorRate: 0.2,
        avgMs: 20,
        p95Ms: 30,
        maxMs: 30,
      },
    ],
    postingsPerHour: { '2026-10-05T03': 2, '2026-10-05T01': 5 },
  };

  it('sorts by volume, latency or error count', () => {
    expect(sortRoutes(snap.routes, 'count').map((r) => r.route)).toEqual(['GET /a', 'GET /b', 'POST /c']);
    expect(sortRoutes(snap.routes, 'p95').map((r) => r.route)).toEqual(['GET /b', 'GET /a', 'POST /c']);
    expect(sortRoutes(snap.routes, 'errors').map((r) => r.route)).toEqual(['GET /a', 'POST /c', 'GET /b']);
  });

  it('summarises with a request-weighted error rate', () => {
    const s = metricsSummary(snap);
    expect(s).toMatchObject({ requests: 115, errors: 3, postings: 7 });
    expect(s.errorRate).toBeCloseTo(3 / 115);
    expect(s.slowest?.route).toBe('GET /b');
    expect(metricsSummary({ routes: [], postingsPerHour: {} })).toEqual({
      requests: 0,
      errors: 0,
      errorRate: 0,
      slowest: null,
      postings: 0,
    });
    expect(postingHours(snap)).toEqual([
      { hour: '2026-10-05T01', count: 5 },
      { hour: '2026-10-05T03', count: 2 },
    ]);
  });

  it('flags slow and failing routes and formats numbers', () => {
    expect(snap.routes.map(routeHealth)).toEqual(['failing', 'slow', 'ok']);
    expect(formatMs(23.4)).toBe('23 ms');
    expect(formatMs(1234)).toBe('1,23 s');
    expect(formatPct(0.0545)).toBe('5,5%');
  });
});

describe('opening stock', () => {
  const ok: OpeningStockForm = {
    date: '2026-01-01',
    lines: [
      {
        itemCode: 'A3M-BC20-R',
        warehouse: 'WH-JKT',
        qty: '10',
        unitCost: '1250000.50',
      },
      blankStockLine('WH-JKT'),
    ],
  };

  it('ignores blank rows and totals qty × cost exactly', () => {
    expect(validateOpeningStock(ok)).toEqual({});
    expect(stockTotal(ok).toString()).toBe('12500005.00');
    expect(openingStockPayload(ok)).toEqual({
      date: '2026-01-01',
      lines: [
        {
          itemCode: 'A3M-BC20-R',
          warehouse: 'WH-JKT',
          qty: '10',
          unitCost: '1250000.50',
        },
      ],
    });
  });

  it('reports errors at the API field paths', () => {
    expect(validateOpeningStock({ date: '', lines: [blankStockLine()] })).toEqual({
      date: 'Tanggal saldo awal wajib diisi',
      lines: 'Isi minimal satu baris item',
    });
    expect(
      validateOpeningStock({
        date: '2026-01-01',
        lines: [
          { itemCode: '', warehouse: '', qty: '0', unitCost: '-1' },
          { itemCode: 'X', warehouse: 'W', qty: '1', unitCost: '0' },
          { itemCode: 'X', warehouse: 'W', qty: 'abc', unitCost: '1' },
          { itemCode: 'Y', warehouse: 'W', qty: '1', unitCost: ' ' },
        ],
      }),
    ).toEqual({
      'lines[3].unitCost': 'HPP per unit wajib diisi',
      'lines[0].itemCode': 'Pilih item',
      'lines[0].warehouse': 'Pilih gudang',
      'lines[0].qty': 'Qty harus lebih dari 0',
      'lines[0].unitCost': 'HPP per unit tidak boleh negatif',
      'lines[2].itemCode': 'Item ini sudah ada untuk gudang yang sama',
      'lines[2].qty': 'Qty harus lebih dari 0',
    });
    expect(
      stockTotal({
        date: '',
        lines: [{ itemCode: 'X', warehouse: 'W', qty: 'abc', unitCost: '1' }],
      }).toString(),
    ).toBe('0.00');
  });
});

describe('opening GL', () => {
  const ok: OpeningGlForm = {
    date: '2026-01-01',
    branch: 'JKT',
    description: '  ',
    lines: [{ accountCode: '1-1100', debit: '1000000.10', credit: '', memo: ' Kas ' }, { accountCode: '3-1000', debit: '', credit: '1000000.10', memo: '' }, blankGlLine()],
  };

  it('balances and builds the body without blanks', () => {
    expect(validateOpeningGl(ok)).toEqual({});
    expect(glTotals(ok)).toMatchObject({ balanced: true });
    expect(glTotals(ok).debit.toString()).toBe('1000000.10');
    expect(openingGlPayload(ok)).toEqual({
      date: '2026-01-01',
      branch: 'JKT',
      lines: [
        { accountCode: '1-1100', debit: '1000000.10', memo: 'Kas' },
        { accountCode: '3-1000', credit: '1000000.10' },
      ],
    });
    expect(openingGlPayload({ ...ok, description: ' Saldo awal ' }).description).toBe('Saldo awal');
  });

  it('mirrors JournalRules', () => {
    expect(
      validateOpeningGl({
        date: '',
        branch: '',
        description: '',
        lines: [blankGlLine()],
      }),
    ).toEqual({
      date: 'Tanggal saldo awal wajib diisi',
      branch: 'Pilih cabang',
      lines: 'Jurnal saldo awal minimal 2 baris',
    });
    const bad = validateOpeningGl({
      ...ok,
      lines: [
        { accountCode: '', debit: '5', credit: '5', memo: '' },
        { accountCode: '1-1100', debit: '', credit: '', memo: 'x' },
        { accountCode: '1-1100', debit: '-3', credit: 'abc', memo: '' },
      ],
    });
    expect(bad).toEqual({
      'lines[0].accountCode': 'Pilih akun',
      'lines[0].credit': 'Isi debit atau kredit saja, tidak keduanya',
      'lines[1].debit': 'Isi debit atau kredit',
      'lines[2].debit': 'Debit tidak valid',
      'lines[2].credit': 'Kredit tidak valid',
    });
    const unbalanced = validateOpeningGl({
      ...ok,
      lines: [ok.lines[0], { ...ok.lines[1], credit: '1' }],
    });
    expect(unbalanced).toEqual({ lines: 'Total debit dan kredit harus sama' });
    expect(
      glTotals({
        ...ok,
        lines: [ok.lines[0], { ...ok.lines[1], credit: '1' }],
      }).diff.toString(),
    ).toBe('999999.10');
  });
});
