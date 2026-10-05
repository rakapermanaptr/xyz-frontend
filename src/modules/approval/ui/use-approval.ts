import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useSession } from '../../auth';
import {
  APPROVAL_RESOURCE,
  canSeeInbox,
  isNoteValid,
  MIN_NOTE_LENGTH,
  type ApprovalAction,
  type ApprovalDocType,
  type ApprovalStatus,
} from '../../../shared/domain';
import { useSubmit } from '../../../shared/ui/use-submit';
import { approvalDoneMessage, approvalPrompt } from '../domain/approval';
import { approvalKeys } from './keys';

export function useApprovalHistory(type: ApprovalDocType, code: string, enabled = true) {
  const { services } = useApp();
  return useQuery({
    queryKey: approvalKeys.history(type, code),
    queryFn: () => services.approval.history(type, code),
    enabled: enabled && !!code,
  });
}

/** "Perlu Tindakan Anda" for the active role; only fetched when the role may see the inbox. */
export function useInbox() {
  const { services } = useApp();
  const { status, user } = useSession(services.auth.session);
  return useQuery({
    queryKey: approvalKeys.inbox,
    queryFn: () => services.approval.inbox(),
    enabled: status === 'authenticated' && canSeeInbox(user),
    refetchInterval: 60_000,
  });
}

export interface ApprovalTarget {
  type: ApprovalDocType;
  code: string;
  status: ApprovalStatus;
}

/**
 * Opens the confirmation dialog for an approval action and runs it. After success the document,
 * its list, its history and the inbox (sidebar badge) are refetched — side effects such as stock
 * and journals happen on the server in the same transaction.
 */
export function useApprovalCommand(opts: { onDone?: (doc: ApprovalTarget) => void } = {}) {
  const { services, logic } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();

  const refresh = (type: ApprovalDocType) => {
    void qc.invalidateQueries({ queryKey: [APPROVAL_RESOURCE[type]] });
    void qc.invalidateQueries({ queryKey: approvalKeys.all });
  };

  const command = useSubmit(
    async (doc: ApprovalTarget, action: ApprovalAction, note: string) => {
      const result = await services.approval.act(doc.type, doc.code, action, note);
      return { doc, action, result };
    },
    {
      feedback,
      onSuccess: ({ doc, action, result }) => {
        refresh(doc.type);
        feedback.toast(approvalDoneMessage(doc.code, action, result.approvalStatus), action === 'reject' ? 'info' : 'success');
        opts.onDone?.(doc);
      },
      // 409 INVALID_TRANSITION (someone acted first): show the current state.
      refetch: () => void qc.invalidateQueries(),
    },
  );

  function open(doc: ApprovalTarget, action: ApprovalAction) {
    const p = approvalPrompt(action, doc);
    logic.setState({
      modalNote: '',
      modal: {
        icon: p.icon,
        tone: p.tone,
        title: p.title,
        intro: p.intro,
        lines: p.lines.map((text) => ({ text })),
        confirmLabel: p.confirmLabel,
        needsNote: !!p.note,
        noteRequired: p.note?.required,
        noteLabel: p.note?.label,
        notePlaceholder: p.note?.placeholder,
        onConfirm: () => {
          command.clearBanner();
          const note = logic.state.modalNote;
          if (!isNoteValid(action, note)) {
            feedback.toast(`Catatan minimal ${MIN_NOTE_LENGTH} karakter`, 'error');
            return;
          }
          logic.closeModal();
          void command.run(doc, action, note);
        },
      },
    });
  }

  // 422 business rules (e.g. CREDIT_LIMIT_EXCEEDED at submit) are shown by the page as a banner.
  return { open, busy: command.busy, banner: command.banner, clearBanner: command.clearBanner };
}
