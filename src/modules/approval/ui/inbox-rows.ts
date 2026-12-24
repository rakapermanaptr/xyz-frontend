import { useApp } from '../../../app/context';
import type { Vals } from '../../../app/types';
import { statusBadge, type ApprovalDocType } from '../../../shared/domain';
import { sx } from '../../../shared/ui/styles';
import { inboxAmount, type InboxEntry } from '../domain/approval';
import { useApprovalCommand, useInbox } from './use-approval';

const BRANCH_NAME: Record<string, string> = { JKT: 'Jakarta', SBY: 'Surabaya', BOD: 'Head Office' };

/** Where a document opens: its detail page once its module uses the API, otherwise its list. */
const ROUTE: Record<ApprovalDocType, { page: string; select?: string }> = {
  PO: { page: 'po_detail', select: 'poSelected' },
  AP: { page: 'ap_detail', select: 'apSelected' },
  QT: { page: 'qt_detail', select: 'qtSelected' },
  SO: { page: 'so_detail', select: 'soSelected' },
  INV: { page: 'ar_detail', select: 'arSelected' },
  JV: { page: 'jurnal_detail', select: 'jeSelected' },
  OPN: { page: 'opname_detail', select: 'opnSelected' },
  SCR: { page: 'scrap_detail', select: 'scrapSelected' },
};

function useOpenDocument() {
  const { logic } = useApp();
  return (e: Pick<InboxEntry, 'type' | 'code'>, patch: object = {}) => {
    const r = ROUTE[e.type];
    logic.navigate(r.page, { ...(r.select ? { [r.select]: e.code } : {}), ...patch });
  };
}

export function useInboxRows() {
  const inbox = useInbox();
  const approval = useApprovalCommand();
  const openDoc = useOpenDocument();
  const entries = inbox.data?.data ?? [];
  const rows = entries.map((e, i) => {
    const doc = { type: e.type, code: e.code, status: e.approvalStatus };
    return {
      code: e.code,
      typeLabel: e.typeLabel,
      party: e.party,
      branch: BRANCH_NAME[e.branch] ?? e.branch,
      total: inboxAmount(e),
      statusLabel: e.statusLabel,
      rowStyle: sx.row(i),
      badgeStyle: sx.badge(statusBadge({ status: e.approvalStatus })),
      isApprover: e.approvalStatus === 'waiting_spv' || e.approvalStatus === 'waiting_manager',
      isRej: e.approvalStatus === 'rejected',
      onOpen: () => openDoc(e),
      onApprove: () => approval.open(doc, 'approve'),
      onReject: () => approval.open(doc, 'reject'),
      onResubmit: () => approval.open(doc, 'resubmit'),
    };
  });
  return { inbox, entries, rows };
}

/**
 * Sidebar badge, header notifications and the dashboard's top-3 list, all from the same inbox
 * query, so they update together after any approval action.
 */
export function useApprovalShell(v: Vals): Partial<Vals> {
  const { inbox, entries, rows } = useInboxRows();
  const openDoc = useOpenDocument();
  if (!inbox.data) {
    return { navGroups: withBadge(v.navGroups, 0), notifItems: [], notifCount: 0, hasNotif: false, notifEmpty: true, perluTop: [], perluCount: 0 };
  }
  const count = inbox.data.meta.total;
  const notifItems = entries.slice(0, 10).map((e) => {
    const rej = e.approvalStatus === 'rejected';
    return {
      title: e.code + (rej ? ' ditolak — perlu revisi' : ' menunggu persetujuan Anda'),
      sub: e.typeLabel + ' · ' + e.party + ' · ' + inboxAmount(e),
      style:
        'display:flex; align-items:flex-start; gap:10px; width:100%; text-align:left; border:none; border-bottom:1px solid #F4F6F9; background:#fff; cursor:pointer; padding:12px 16px; font-family:inherit;',
      dotStyle:
        'width:8px; height:8px; border-radius:50%; flex-shrink:0; margin-top:4px; background:' +
        (rej ? '#DC2626' : statusBadge({ status: e.approvalStatus }).fg) +
        ';',
      onClick: () => openDoc(e, { notifOpen: false }),
    };
  });
  return {
    navGroups: withBadge(v.navGroups, count),
    notifItems,
    notifCount: count,
    hasNotif: count > 0,
    notifEmpty: count === 0,
    perluTop: rows.slice(0, 3),
    perluCount: count,
  };
}

function withBadge(groups: Vals['navGroups'], count: number): Vals['navGroups'] {
  return groups.map((g) => ({
    ...g,
    items: g.items.map((it) => (it.label === 'Perlu Tindakan' ? { ...it, badge: count, hasBadge: count > 0 } : it)),
  }));
}
