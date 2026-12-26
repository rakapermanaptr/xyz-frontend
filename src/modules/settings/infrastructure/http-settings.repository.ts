import type { HttpPort, Page } from '../../../shared/application';
import type { OpeningBalanceRepository, OpeningGlBody, OpeningStockBody, PostedJournal, SettingsRepository, UserQuery } from '../application/ports';
import type { AccessCell, AccessMatrix } from '../domain/access-matrix';
import type { CompanyBrand } from '../../../shared/domain';
import type { CompanyForm, CompanyProfile } from '../domain/company';
import type { MetricsSnapshot } from '../domain/metrics';
import type { PostingMap, PostingMapForm } from '../domain/posting-map';
import type { OpeningStockResult } from '../domain/opening-balances';
import type { CreateUserBody, RoleProfile, UpdateUserBody, User } from '../domain/users';

const enc = encodeURIComponent;

/** Users, roles, access matrix and metrics over REST; responses match the domain types. */
export class HttpSettingsRepository implements SettingsRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  listUsers(q: UserQuery) {
    return this.http.get<Page<User>>('/users', { query: q });
  }
  createUser(body: CreateUserBody) {
    return this.http.post<User>('/users', { body });
  }
  updateUser(id: string, body: UpdateUserBody) {
    return this.http.put<User>(`/users/${enc(id)}`, { body });
  }
  setActive(id: string, active: boolean) {
    return this.http.post<User>(`/users/${enc(id)}/${active ? 'activate' : 'deactivate'}`);
  }
  async roles() {
    return (await this.http.get<{ data: RoleProfile[] }>('/roles')).data;
  }
  accessMatrix() {
    return this.http.get<AccessMatrix>('/access-matrix');
  }
  saveAccessMatrix(cells: AccessCell[]) {
    return this.http.put<AccessMatrix>('/access-matrix', { body: { cells } });
  }
  companyBrand() {
    return this.http.get<CompanyBrand>('/company/brand');
  }
  company() {
    return this.http.get<CompanyProfile>('/company');
  }
  saveCompany(body: CompanyForm & { version: number }) {
    return this.http.put<CompanyProfile>('/company', { body });
  }
  postingMap() {
    return this.http.get<PostingMap>('/posting-accounts');
  }
  savePostingMap(accounts: PostingMapForm) {
    return this.http.put<PostingMap>('/posting-accounts', { body: { accounts } });
  }
  metrics() {
    return this.http.get<MetricsSnapshot>('/metrics');
  }
}

/** Go-live imports. The GL endpoint answers with the posted journal's detail. */
export class HttpOpeningBalanceRepository implements OpeningBalanceRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  importStock(body: OpeningStockBody, idempotencyKey: string) {
    return this.http.post<OpeningStockResult>('/opening-balances/stock', {
      body,
      idempotencyKey,
    });
  }
  importGl(body: OpeningGlBody, idempotencyKey: string) {
    return this.http.post<PostedJournal>('/opening-balances/gl', {
      body,
      idempotencyKey,
    });
  }
}
