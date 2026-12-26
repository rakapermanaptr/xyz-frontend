import { describe, expect, it, vi } from 'vitest';
import { AppError, IdempotentIntent } from '../../../shared/application';
import type { AccessMatrix } from '../domain/access-matrix';
import type { UserForm } from '../domain/users';
import { OpeningBalancesService } from './opening-balances.service';
import type { OpeningBalanceRepository, SettingsRepository } from './ports';
import { SettingsService } from './settings.service';

function repo(): { [K in keyof SettingsRepository]: ReturnType<typeof vi.fn> } {
  return {
    listUsers: vi.fn().mockResolvedValue({
      data: [{ id: 'u1' }],
      meta: { page: 1, pageSize: 200, total: 1 },
    }),
    createUser: vi.fn().mockResolvedValue({ id: 'new' }),
    updateUser: vi.fn().mockResolvedValue({ id: 'u1' }),
    setActive: vi.fn().mockResolvedValue({ id: 'u1' }),
    roles: vi.fn().mockResolvedValue([]),
    accessMatrix: vi.fn().mockResolvedValue({ roles: [], modules: [] }),
    saveAccessMatrix: vi.fn().mockResolvedValue({ roles: [], modules: [] }),
    companyBrand: vi.fn().mockResolvedValue({ name: 'PT', logoText: 'P' }),
    company: vi.fn().mockResolvedValue({ version: 1 }),
    saveCompany: vi.fn().mockResolvedValue({ version: 2 }),
    postingMap: vi.fn().mockResolvedValue({ complete: false, data: [] }),
    savePostingMap: vi.fn().mockResolvedValue({ complete: true, data: [] }),
    metrics: vi.fn().mockResolvedValue({ routes: [], postingsPerHour: {} }),
  };
}

const form: UserForm = {
  name: 'Budi',
  email: 'budi@ptxyz.co.id',
  role: 'spv',
  branch: 'JKT',
  password: 'rahasia123',
  isActive: true,
};

async function rejection(p: Promise<unknown>): Promise<AppError> {
  try {
    await p;
  } catch (e) {
    return e as AppError;
  }
  throw new Error('expected a rejection');
}

const company = { name: ' PT Contoh ', logoText: 'PTC', address: 'Jl. A', phone: '021', npwp: '01.234.567.8-901.000', bankAccounts: [{ bankName: 'BCA', accountNo: '123', accountName: 'PT Contoh' }] };

describe('SettingsService', () => {
  it('saves the company identity trimmed and with its version; invalid input never leaves the browser', async () => {
    const r = repo();
    const svc = new SettingsService(r as unknown as SettingsRepository);
    await svc.companyBrand();
    await svc.company();
    await svc.saveCompany(company, 3);
    expect(r.saveCompany).toHaveBeenCalledWith({ ...company, name: 'PT Contoh', version: 3 });
    const e = await rejection(svc.saveCompany({ ...company, npwp: 'x', phone: ' ' }, 3));
    expect(e.details?.map((d) => d.field)).toEqual(['phone', 'npwp']);
    expect(r.saveCompany).toHaveBeenCalledTimes(1);
  });

  it('saves the posting map only when every function has an account', async () => {
    const r = repo();
    const svc = new SettingsService(r as unknown as SettingsRepository);
    expect((await svc.postingMap()).complete).toBe(false);
    const e = await rejection(svc.savePostingMap({ inventory: '1140', ap: '' }));
    expect(e.details).toEqual([{ field: 'ap', message: 'Pilih akun' }]);
    expect(r.savePostingMap).not.toHaveBeenCalled();
    await svc.savePostingMap({ inventory: '1140', ap: '2110' });
    expect(r.savePostingMap).toHaveBeenCalledWith({ inventory: '1140', ap: '2110' });
  });

  it('reads users, roles, matrix and metrics', async () => {
    const r = repo();
    const svc = new SettingsService(r as unknown as SettingsRepository);
    expect(await svc.allUsers()).toEqual([{ id: 'u1' }]);
    expect(r.listUsers).toHaveBeenCalledWith({ pageSize: 200 });
    await svc.listUsers({ q: 'x' });
    await svc.listUsers();
    expect(r.listUsers).toHaveBeenLastCalledWith({});
    await svc.roles();
    await svc.accessMatrix();
    await svc.metrics();
    await svc.setActive('u1', false);
    expect(r.setActive).toHaveBeenCalledWith('u1', false);
    expect(r.roles).toHaveBeenCalled();
    expect(r.accessMatrix).toHaveBeenCalled();
    expect(r.metrics).toHaveBeenCalled();
  });

  it('validates before create/update and sends version on update', async () => {
    const r = repo();
    const svc = new SettingsService(r as unknown as SettingsRepository);
    const err = await rejection(svc.createUser({ ...form, email: 'x' }));
    expect(err).toMatchObject({
      status: 400,
      details: [{ field: 'email', message: 'Format email tidak valid' }],
    });
    expect(r.createUser).not.toHaveBeenCalled();
    await svc.createUser(form);
    expect(r.createUser).toHaveBeenCalledWith({
      name: 'Budi',
      email: 'budi@ptxyz.co.id',
      role: 'spv',
      branch: 'JKT',
      password: 'rahasia123',
      isActive: true,
    });
    await svc.updateUser({ id: 'u1', version: 3 }, { ...form, password: '' });
    expect(r.updateUser).toHaveBeenCalledWith('u1', {
      name: 'Budi',
      email: 'budi@ptxyz.co.id',
      role: 'spv',
      branch: 'JKT',
      version: 3,
    });
    await expect(svc.updateUser({ id: 'u1', version: 3 }, { ...form, password: 'x' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('saves only changed cells and refuses locked admin cells locally', async () => {
    const r = repo();
    const svc = new SettingsService(r as unknown as SettingsRepository);
    const m: AccessMatrix = {
      roles: [
        { key: 'spv', name: 'SPV' },
        { key: 'admin', name: 'Admin' },
      ],
      modules: [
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
    expect(await svc.saveAccessMatrix(m, m)).toBe(m);
    expect(r.saveAccessMatrix).not.toHaveBeenCalled();
    const edited = {
      ...m,
      modules: [
        {
          ...m.modules[0],
          levels: { ...m.modules[0].levels, spv: 'view' as const },
        },
      ],
    };
    await svc.saveAccessMatrix(m, edited);
    expect(r.saveAccessMatrix).toHaveBeenCalledWith([{ role: 'spv', module: 'user_management', level: 'view' }]);
    const locked = {
      ...m,
      modules: [
        {
          ...m.modules[0],
          levels: { ...m.modules[0].levels, admin: 'view' as const },
        },
      ],
    };
    expect(await rejection(svc.saveAccessMatrix(m, locked))).toMatchObject({
      status: 422,
      message: 'Akses Manajemen User untuk Admin harus tetap Penuh',
    });
  });
});

describe('OpeningBalancesService', () => {
  const stock = {
    date: '2026-01-01',
    lines: [{ itemCode: 'X', warehouse: 'WH-JKT', qty: '2', unitCost: '100' }],
  };
  const gl = {
    date: '2026-01-01',
    branch: 'JKT',
    description: '',
    lines: [
      { accountCode: '1', debit: '10', credit: '', memo: '' },
      { accountCode: '3', debit: '', credit: '10', memo: '' },
    ],
  };

  it('reuses the key for a retry of the same body, new key after success', async () => {
    let n = 0;
    const r = {
      importStock: vi
        .fn()
        .mockRejectedValueOnce(AppError.network())
        .mockResolvedValue({ documents: ['ADJ-1'], journals: ['JV-1'] }),
      importGl: vi.fn().mockResolvedValue({ code: 'JV-2' }),
    };
    const svc = new OpeningBalancesService(r as unknown as OpeningBalanceRepository, () => new IdempotentIntent(() => 'k' + ++n));
    await expect(svc.importStock(stock)).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
    expect(await svc.importStock(stock)).toEqual({
      documents: ['ADJ-1'],
      journals: ['JV-1'],
    });
    expect(r.importStock.mock.calls.map((c) => c[1])).toEqual(['k1', 'k1']);
    expect(r.importStock.mock.calls[0][0]).toEqual({
      date: '2026-01-01',
      lines: [{ itemCode: 'X', warehouse: 'WH-JKT', qty: '2', unitCost: '100' }],
    });
    await svc.importStock(stock);
    expect(r.importStock.mock.calls[2][1]).toBe('k2');
    expect(await svc.importGl(gl)).toEqual({ code: 'JV-2' });
    expect(r.importGl).toHaveBeenCalledWith(
      {
        date: '2026-01-01',
        branch: 'JKT',
        lines: [
          { accountCode: '1', debit: '10' },
          { accountCode: '3', credit: '10' },
        ],
      },
      'k3',
    );
  });

  it('validates locally first', async () => {
    const r = { importStock: vi.fn(), importGl: vi.fn() };
    const svc = new OpeningBalancesService(r as unknown as OpeningBalanceRepository);
    await expect(svc.importStock({ date: '', lines: [] })).rejects.toMatchObject({ status: 400 });
    await expect(svc.importGl({ ...gl, lines: [gl.lines[0]] })).rejects.toMatchObject({ status: 400 });
    expect(r.importStock).not.toHaveBeenCalled();
    expect(r.importGl).not.toHaveBeenCalled();
  });
});
