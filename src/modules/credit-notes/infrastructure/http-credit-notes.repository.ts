import type { HttpPort, ListQuery, Page } from '../../../shared/application';
import type { CreditNoteBody, CreditNoteRepository } from '../application/ports';
import type { CreditNote, CreditNoteRow, CreditNoteType, CreditTarget, PostResult, ReturnableLine } from '../domain/credit-notes';

const enc = encodeURIComponent;

interface DocDto {
  code: string;
  branch: string;
  total: string;
  remaining: string;
  approvalStatus: string;
  customer?: { name: string };
  supplier?: { name: string };
}

const toTarget = (d: DocDto): CreditTarget => ({
  code: d.code,
  party: d.customer?.name ?? d.supplier?.name ?? '—',
  branch: d.branch,
  total: d.total,
  remaining: d.remaining,
  approvalStatus: d.approvalStatus,
});

const DOCS: Record<CreditNoteType, string> = { AR: '/invoices', AP: '/payables' };

/** Credit notes over REST; credit targets are read from the invoice and payable endpoints. */
export class HttpCreditNoteRepository implements CreditNoteRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  list(q: ListQuery) {
    return this.http.get<Page<CreditNoteRow>>('/credit-notes', { query: q });
  }
  get(code: string) {
    return this.http.get<CreditNote>(`/credit-notes/${enc(code)}`);
  }
  create(body: CreditNoteBody) {
    return this.http.post<CreditNote>('/credit-notes', { body });
  }
  update(code: string, body: CreditNoteBody, version: number) {
    return this.http.put<CreditNote>(`/credit-notes/${enc(code)}`, { body, ifMatch: version });
  }
  post(code: string, idempotencyKey: string) {
    return this.http.post<PostResult>(`/credit-notes/${enc(code)}/post`, { idempotencyKey });
  }
  async targets(type: CreditNoteType, branch?: string) {
    // 200 is the API's page cap — far above the open documents of a branch.
    const page = await this.http.get<Page<DocDto>>(DOCS[type], { query: { branch, pageSize: 200 } });
    return page.data.map(toTarget);
  }
  async target(type: CreditNoteType, code: string) {
    return toTarget(await this.http.get<DocDto>(`${DOCS[type]}/${enc(code)}`));
  }
  async invoiceLines(code: string) {
    return (await this.http.get<{ lines: ReturnableLine[] }>(`/invoices/${enc(code)}`)).lines.map((l) => ({ itemCode: l.itemCode, itemName: l.itemName, uom: l.uom, qty: l.qty }));
  }
}
