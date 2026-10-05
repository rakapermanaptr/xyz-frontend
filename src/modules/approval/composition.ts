import type { HttpPort } from '../../shared/application';
import { ApprovalService } from './application/approval.service';
import { HttpApprovalRepository } from './infrastructure/http-approval.repository';

/** Wires the approval module; called only from the app's composition root. */
export function createApprovalModule(http: HttpPort): ApprovalService {
  return new ApprovalService(new HttpApprovalRepository(http));
}
