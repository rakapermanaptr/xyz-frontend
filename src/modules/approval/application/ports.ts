import type { ApprovalAction, ApprovalDocType, ApprovalStatus } from '../../../shared/domain';
import type { ApprovalEvent, Inbox } from '../domain/approval';

export interface TransitionResult {
  code: string;
  docType: ApprovalDocType;
  action: ApprovalAction;
  fromStatus: ApprovalStatus;
  approvalStatus: ApprovalStatus;
  /** Operational status after the action (e.g. AP `open`). */
  status: string;
}

export interface ApprovalRepository {
  transition(resource: string, code: string, action: ApprovalAction, note?: string): Promise<TransitionResult>;
  history(resource: string, code: string): Promise<ApprovalEvent[]>;
  inbox(type?: ApprovalDocType): Promise<Inbox>;
}
