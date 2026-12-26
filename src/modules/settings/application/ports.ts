import type { Page } from '../../../shared/application';
import type { AccessCell, AccessMatrix } from '../domain/access-matrix';
import type { CompanyBrand } from '../../../shared/domain';
import type { CompanyForm, CompanyProfile } from '../domain/company';
import type { MetricsSnapshot } from '../domain/metrics';
import type { PostingMap, PostingMapForm } from '../domain/posting-map';
import type { OpeningStockResult, openingGlPayload, openingStockPayload } from '../domain/opening-balances';
import type { CreateUserBody, RoleProfile, UpdateUserBody, User } from '../domain/users';

export interface UserQuery {
  q?: string;
  role?: string;
  page?: number;
  pageSize?: number;
}

export interface SettingsRepository {
  listUsers(q: UserQuery): Promise<Page<User>>;
  createUser(body: CreateUserBody): Promise<User>;
  updateUser(id: string, body: UpdateUserBody): Promise<User>;
  setActive(id: string, active: boolean): Promise<User>;
  roles(): Promise<RoleProfile[]>;
  accessMatrix(): Promise<AccessMatrix>;
  saveAccessMatrix(cells: AccessCell[]): Promise<AccessMatrix>;
  companyBrand(): Promise<CompanyBrand>;
  company(): Promise<CompanyProfile>;
  saveCompany(body: CompanyForm & { version: number }): Promise<CompanyProfile>;
  postingMap(): Promise<PostingMap>;
  savePostingMap(accounts: PostingMapForm): Promise<PostingMap>;
  metrics(): Promise<MetricsSnapshot>;
}

export type OpeningStockBody = ReturnType<typeof openingStockPayload>;
export type OpeningGlBody = ReturnType<typeof openingGlPayload>;

/** The posted opening journal, as GET /journals/:code returns it (only the fields shown). */
export interface PostedJournal {
  code: string;
  date: string;
  branch: string;
  totalDebit: string;
}

export interface OpeningBalanceRepository {
  importStock(body: OpeningStockBody, idempotencyKey: string): Promise<OpeningStockResult>;
  importGl(body: OpeningGlBody, idempotencyKey: string): Promise<PostedJournal>;
}
