import type { HttpPort } from '../../../shared/application';
import type { ApprovalAction, ApprovalDocType } from '../../../shared/domain';
import type { ApprovalRepository, TransitionResult } from '../application/ports';
import type { ApprovalEvent, Inbox } from '../domain/approval';

const enc = encodeURIComponent;

/** Generic approval endpoints; responses already match the domain types. */
export class HttpApprovalRepository implements ApprovalRepository {
  private readonly http: HttpPort;

  constructor(http: HttpPort) {
    this.http = http;
  }

  transition(resource: string, code: string, action: ApprovalAction, note?: string) {
    const body = action === 'submit' ? undefined : { note };
    return this.http.post<TransitionResult>(`/${resource}/${enc(code)}/${action}`, { body });
  }

  async history(resource: string, code: string) {
    return (await this.http.get<{ data: ApprovalEvent[] }>(`/${resource}/${enc(code)}/history`)).data;
  }

  inbox(type?: ApprovalDocType) {
    return this.http.get<Inbox>('/approvals/inbox', { query: { type } });
  }
}
