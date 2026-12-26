import { AppError } from '../../../shared/application';
import { changedCells, matrixErrors, type AccessMatrix } from '../domain/access-matrix';
import { companyToForm, validateCompany, type CompanyForm } from '../domain/company';
import { validateMap, type PostingMapForm } from '../domain/posting-map';
import { createUserPayload, updateUserPayload, validateUser, type FieldErrors, type User, type UserForm } from '../domain/users';
import type { SettingsRepository, UserQuery } from './ports';

/** Local validation failure, shaped like the API's 400 so the UI handles both the same way. */
export function assertValid(errors: FieldErrors): void {
  if (Object.keys(errors).length === 0) return;
  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Periksa kembali isian yang ditandai.',
    Object.entries(errors).map(([field, message]) => ({ field, message })),
  );
}

/** Use cases of Pengaturan: user accounts, roles, the access matrix and API metrics (Admin). */
export class SettingsService {
  private readonly repo: SettingsRepository;

  constructor(repo: SettingsRepository) {
    this.repo = repo;
  }

  listUsers(q: UserQuery = {}) {
    return this.repo.listUsers(q);
  }

  /** Every account (the list is small; role pills and search are counted in memory). */
  async allUsers(): Promise<User[]> {
    return (await this.repo.listUsers({ pageSize: 200 })).data;
  }

  async createUser(form: UserForm) {
    assertValid(validateUser(form, 'create'));
    return this.repo.createUser(createUserPayload(form));
  }

  /** `version` always goes in the body: without it the API would overwrite silently. */
  async updateUser(user: Pick<User, 'id' | 'version'>, form: UserForm) {
    assertValid(validateUser(form, 'edit'));
    return this.repo.updateUser(user.id, updateUserPayload(form, user.version));
  }

  setActive(id: string, active: boolean) {
    return this.repo.setActive(id, active);
  }

  roles() {
    return this.repo.roles();
  }

  accessMatrix() {
    return this.repo.accessMatrix();
  }

  /** Sends only the changed cells; refuses locally what AccessMatrixRules would refuse (422). */
  async saveAccessMatrix(original: AccessMatrix, edited: AccessMatrix): Promise<AccessMatrix> {
    const errors = matrixErrors(edited);
    if (errors.length) throw new AppError(422, 'BUSINESS_RULE_VIOLATION', errors[0]);
    const cells = changedCells(original, edited);
    if (cells.length === 0) return original;
    return this.repo.saveAccessMatrix(cells);
  }

  companyBrand() {
    return this.repo.companyBrand();
  }

  company() {
    return this.repo.company();
  }

  async saveCompany(form: CompanyForm, version: number) {
    assertValid(validateCompany(form));
    return this.repo.saveCompany({ ...companyToForm(form), version });
  }

  postingMap() {
    return this.repo.postingMap();
  }

  /** Saved whole: the API refuses a map with gaps. */
  async savePostingMap(form: PostingMapForm) {
    assertValid(validateMap(form));
    return this.repo.savePostingMap(form);
  }

  metrics() {
    return this.repo.metrics();
  }
}
