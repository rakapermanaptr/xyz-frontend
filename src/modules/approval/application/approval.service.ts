import { AppError } from '../../../shared/application';
import { APPROVAL_RESOURCE, MIN_NOTE_LENGTH, isNoteValid, type ApprovalAction, type ApprovalDocType } from '../../../shared/domain';
import type { ApprovalRepository } from './ports';

/** Use cases of the generic approval engine (submit/approve/reject/resubmit, history, inbox). */
export class ApprovalService {
  private readonly repo: ApprovalRepository;

  constructor(repo: ApprovalRepository) {
    this.repo = repo;
  }

  /**
   * Reject and resubmit need a note of at least 10 characters; checked here first so the user
   * gets the same field error without a round trip. A blank optional note is not sent.
   */
  async act(type: ApprovalDocType, code: string, action: ApprovalAction, note?: string | null) {
    if (!isNoteValid(action, note)) {
      throw new AppError(400, 'VALIDATION_ERROR', `Catatan minimal ${MIN_NOTE_LENGTH} karakter`, [
        { field: 'note', message: `Catatan minimal ${MIN_NOTE_LENGTH} karakter` },
      ]);
    }
    const trimmed = note?.trim() || undefined;
    return this.repo.transition(APPROVAL_RESOURCE[type], code, action, trimmed);
  }

  history(type: ApprovalDocType, code: string) {
    return this.repo.history(APPROVAL_RESOURCE[type], code);
  }

  inbox(type?: ApprovalDocType) {
    return this.repo.inbox(type);
  }
}
