import {
  APPROVAL_LEVELS,
  formatInstant,
  formatLocalDate,
  formatApproxRupiah,
  formatMoney,
  formatRupiah,
  statusBadge,
  type ApprovalAction,
  type ApprovalDocType,
  type ApprovalStatus,
} from '../../../shared/domain';

/** One row of GET /:resource/:code/history. */
export interface ApprovalEvent {
  action: string;
  fromStatus: string | null;
  toStatus: string;
  actorName: string;
  actorRole: string;
  note: string | null;
  /** ISO instant. */
  at: string;
  /** Server label, e.g. "Disetujui". */
  label: string;
}

export type TimelineTone = 'created' | 'submit' | 'approve' | 'final' | 'reject' | 'resubmit';

export interface TimelineEntry {
  title: string;
  who: string;
  when: string;
  tone: TimelineTone;
}

const TONE: Record<string, TimelineTone> = { submit: 'submit', approve: 'approve', reject: 'reject', resubmit: 'resubmit' };

/**
 * Activity log for a document, newest first. The API records transitions only, so the creation
 * entry is synthesized from the document's own creator and date when given.
 */
/**
 * Approval history, newest first. The "created" entry uses the creation time (`at`) when the API
 * sends it, otherwise the document date.
 */
export function timeline(events: ApprovalEvent[], created?: { by: string | null; date: string; at?: string | null }): TimelineEntry[] {
  const out: TimelineEntry[] = [];
  if (created) out.push({ title: 'Dokumen dibuat (Draft)', who: created.by ?? '—', when: created.at ? formatInstant(created.at) : formatLocalDate(created.date), tone: 'created' });
  for (const e of events) {
    const final = e.action === 'approve' && e.toStatus === 'approved';
    const base = final ? `${e.label} — dokumen final` : e.label;
    out.push({
      title: e.note ? `${base}: “${e.note}”` : base,
      who: e.actorRole ? `${e.actorName} (${e.actorRole})` : e.actorName,
      when: formatInstant(e.at),
      tone: final ? 'final' : (TONE[e.action] ?? 'submit'),
    });
  }
  return out.reverse();
}

/** The latest rejection (shown in the red banner of a rejected document). */
export function lastRejection(events: ApprovalEvent[]): { note: string; by: string } | null {
  const e = [...events].reverse().find((x) => x.action === 'reject');
  return e ? { note: e.note ?? '', by: e.actorRole ? `${e.actorName} (${e.actorRole})` : e.actorName } : null;
}

export type StepState = 'done' | 'current' | 'todo' | 'rejected';

/** Progress bar of the approval flow: Draft → Menunggu SPV → (Menunggu Manager) → Disetujui. */
export function approvalSteps(type: ApprovalDocType, status: ApprovalStatus): { label: string; state: StepState }[] {
  const labels = ['Draft', 'Menunggu SPV', ...(APPROVAL_LEVELS[type] === 2 ? ['Menunggu Manager'] : []), 'Disetujui'];
  const order: Record<ApprovalStatus, number> = {
    draft: 0,
    waiting_spv: 1,
    waiting_manager: 2,
    approved: labels.length,
    rejected: -1,
  };
  const current = order[status];
  return labels.map((label, i) => ({
    label,
    state: current < 0 ? 'rejected' : i < current ? 'done' : i === current ? 'current' : 'todo',
  }));
}

export interface ApprovalPrompt {
  icon: string;
  tone: 'primary' | 'danger';
  title: string;
  intro: string;
  lines: string[];
  confirmLabel: string;
  note: { required: boolean; label: string; placeholder: string } | null;
}

/** Confirmation dialog text for an approval action. */
export function approvalPrompt(action: ApprovalAction, doc: { type: ApprovalDocType; code: string; status: ApprovalStatus }): ApprovalPrompt {
  const label = (s: ApprovalStatus) => statusBadge({ status: s }).label;
  switch (action) {
    case 'submit':
      return {
        icon: '↑',
        tone: 'primary',
        title: 'Submit untuk Persetujuan',
        intro: `${doc.code} akan dikirim ke SPV untuk persetujuan. Setelah disubmit, dokumen tidak dapat diedit hingga disetujui atau ditolak.`,
        lines: ['Status berubah: Draft → Menunggu SPV'],
        confirmLabel: 'Submit Dokumen',
        note: null,
      };
    case 'approve': {
      const level = doc.status === 'waiting_manager' ? 'Manager' : 'SPV';
      const twoLevel = APPROVAL_LEVELS[doc.type] === 2 && doc.status === 'waiting_spv';
      return {
        icon: '✓',
        tone: 'primary',
        title: `Setujui sebagai ${level}`,
        intro: `Anda menyetujui ${doc.code} sebagai ${level}. Catatan bersifat opsional dan tercatat di riwayat aktivitas.`,
        lines: [`Status berubah: ${label(doc.status)} → ${twoLevel ? 'Menunggu Manager' : 'Disetujui (final)'}`],
        confirmLabel: 'Setujui',
        note: { required: false, label: 'Catatan (opsional)', placeholder: 'cth: Harga sesuai, lanjut.' },
      };
    }
    case 'reject':
      return {
        icon: '✕',
        tone: 'danger',
        title: `Tolak Dokumen (${doc.status === 'waiting_manager' ? 'Manager' : 'SPV'})`,
        intro: `${doc.code} akan dikembalikan ke pembuat dengan status Ditolak. Catatan alasan wajib diisi (minimal 10 karakter).`,
        lines: [`Status berubah: ${label(doc.status)} → Ditolak`],
        confirmLabel: 'Tolak Dokumen',
        note: { required: true, label: 'Alasan penolakan *', placeholder: 'Jelaskan alasan penolakan (min. 10 karakter)...' },
      };
    case 'resubmit':
      return {
        icon: '↑',
        tone: 'primary',
        title: 'Revisi & Resubmit',
        intro: `${doc.code} akan disubmit ulang ke SPV. Catatan revisi wajib diisi agar approver memahami perubahan.`,
        lines: ['Status berubah: Ditolak → Menunggu SPV'],
        confirmLabel: 'Resubmit',
        note: { required: true, label: 'Catatan revisi *', placeholder: 'cth: Harga sudah dikoreksi sesuai catatan SPV.' },
      };
  }
}

/** Toast after a successful action, from the status the server reports. */
export function approvalDoneMessage(code: string, action: ApprovalAction, result: ApprovalStatus): string {
  switch (action) {
    case 'submit':
      return `${code} disubmit — menunggu persetujuan SPV`;
    case 'resubmit':
      return `${code} disubmit ulang — menunggu SPV`;
    case 'reject':
      return `${code} ditolak — dikembalikan ke pembuat`;
    case 'approve':
      return result === 'approved' ? `${code} disetujui — dokumen final` : `${code} disetujui — diteruskan ke Manager`;
  }
}

/** One row of GET /approvals/inbox. */
export interface InboxEntry {
  type: ApprovalDocType;
  typeLabel: string;
  resource: string;
  code: string;
  party: string;
  branch: string;
  /** Rupiah; for a foreign-currency document its rupiah equivalent (then `currency`/`totalFx` are set). */
  total: string;
  currency?: string;
  totalFx?: string;
  date: string;
  status: string;
  approvalStatus: ApprovalStatus;
  statusLabel: string;
  awaiting: string;
}

/** "Rp 47.400.000" or, for a foreign-currency document, "USD 3.000,00 (≈ Rp 47.400.000)". */
export function inboxAmount(e: Pick<InboxEntry, 'total' | 'currency' | 'totalFx'>): string {
  return e.currency && e.totalFx ? `${formatMoney(e.totalFx, e.currency)} (${formatApproxRupiah(e.total)})` : formatRupiah(e.total);
}

export interface Inbox {
  data: InboxEntry[];
  meta: { total: number; byType: Record<string, number> };
}

const SUMMARY_ORDER: ApprovalDocType[] = ['PO', 'QT', 'SO', 'AP', 'JV', 'OPN', 'SCR', 'INV'];

/** Count chips per document type, in menu order, empty types left out. */
export function inboxSummary(inbox: Inbox): { type: ApprovalDocType; count: number }[] {
  return SUMMARY_ORDER.map((type) => ({ type, count: inbox.meta.byType[type] ?? 0 })).filter((x) => x.count > 0);
}
