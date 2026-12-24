/** Label + badge colors for a document status. */
export interface StatusBadge {
  label: string;
  bg: string;
  fg: string;
}

const NEUTRAL: StatusBadge = { label: '', bg: '#F1F5F9', fg: '#64748B' };

/** Single label table for every status the API returns (approval and operational). */
const BADGES: Record<string, Omit<StatusBadge, 'label'> & { label: string }> = {
  draft: { label: 'Draft', bg: '#F1F5F9', fg: '#64748B' },
  waiting_spv: { label: 'Menunggu SPV', bg: '#FEF3C7', fg: '#B45309' },
  waiting_manager: { label: 'Menunggu Manager', bg: '#FFEDD5', fg: '#C2410C' },
  approved: { label: 'Disetujui', bg: '#DCFCE7', fg: '#15803D' },
  rejected: { label: 'Ditolak', bg: '#FEE2E2', fg: '#DC2626' },
  in_progress: { label: 'Berjalan', bg: '#DBEAFE', fg: '#1D4ED8' },
  overdue: { label: 'Jatuh tempo', bg: '#FEE2E2', fg: '#DC2626' },
  open: { label: 'Open', bg: '#DBEAFE', fg: '#1D4ED8' },
  issued: { label: 'Terbit', bg: '#DBEAFE', fg: '#1D4ED8' },
  partial: { label: 'Sebagian', bg: '#FEF3C7', fg: '#B45309' },
  paid: { label: 'Lunas', bg: '#DCFCE7', fg: '#15803D' },
  posted: { label: 'Posted', bg: '#DCFCE7', fg: '#15803D' },
  confirmed: { label: 'Dikonfirmasi', bg: '#DCFCE7', fg: '#15803D' },
  dispatched: { label: 'Dikirim', bg: '#DBEAFE', fg: '#1D4ED8' },
  transit: { label: 'Dalam Pengiriman', bg: '#DBEAFE', fg: '#1D4ED8' },
  completed: { label: 'Selesai', bg: '#DCFCE7', fg: '#15803D' },
  delivered: { label: 'Diterima', bg: '#DCFCE7', fg: '#15803D' },
  received: { label: 'Diterima', bg: '#DCFCE7', fg: '#15803D' },
  partially_received: { label: 'Diterima Sebagian', bg: '#FEF3C7', fg: '#B45309' },
  closed: { label: 'Ditutup', bg: '#E2E8F0', fg: '#475569' },
  cancelled: { label: 'Dibatalkan', bg: '#F1F5F9', fg: '#94A3B8' },
  void: { label: 'Dibatalkan', bg: '#F1F5F9', fg: '#94A3B8' },
  // quotation
  sent: { label: 'Terkirim', bg: '#DBEAFE', fg: '#1D4ED8' },
  accepted: { label: 'Diterima', bg: '#DCFCE7', fg: '#15803D' },
  converted: { label: 'Jadi SO', bg: '#E0E7FF', fg: '#4338CA' },
  lost: { label: 'Kalah', bg: '#FEE2E2', fg: '#B91C1C' },
  expired: { label: 'Kedaluwarsa', bg: '#FFEDD5', fg: '#C2410C' },
  superseded: { label: 'Direvisi', bg: '#F1F5F9', fg: '#64748B' },
  active: { label: 'Aktif', bg: '#DCFCE7', fg: '#15803D' },
  inactive: { label: 'Nonaktif', bg: '#F1F5F9', fg: '#94A3B8' },
};

/** Badge for a document: `displayStatus` (e.g. computed `overdue`) wins over the stored status. */
export function statusBadge(doc: { displayStatus?: string | null; status?: string | null }): StatusBadge {
  const key = doc.displayStatus || doc.status || '';
  const hit = BADGES[key];
  return hit ? { ...hit } : { ...NEUTRAL, label: humanize(key) };
}

function humanize(key: string): string {
  if (!key) return '—';
  const s = key.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
