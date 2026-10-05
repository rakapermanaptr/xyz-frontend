import type { CSSProperties } from 'react';
import type { ApprovalAction } from '../../../shared/domain';
import type { TimelineEntry } from '../domain/approval';
import { logRows } from './view';
import { css } from '../../../lib/css';

const BTN: CSSProperties = { border: 'none', borderRadius: 7, padding: '10px 18px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const STYLE: Record<ApprovalAction, CSSProperties> = {
  submit: { ...BTN, background: '#3B5BF6', color: '#fff' },
  resubmit: { ...BTN, background: '#D97706', color: '#fff' },
  reject: { ...BTN, background: '#fff', color: '#DC2626', border: '1px solid #FCA5A5' },
  approve: { ...BTN, background: '#16A34A', color: '#fff' },
};
const ORDER: ApprovalAction[] = ['submit', 'resubmit', 'reject', 'approve'];

/** Approval buttons for whatever the policy allows the active user (see `allowedActions`). */
export function ApprovalActions({
  actions,
  onAction,
  approveLabel = 'Setujui',
  disabled,
}: {
  actions: ApprovalAction[];
  onAction: (a: ApprovalAction) => void;
  approveLabel?: string;
  disabled?: boolean;
}) {
  const label: Record<ApprovalAction, string> = { submit: 'Submit untuk Approval', resubmit: 'Revisi & Resubmit', reject: 'Tolak', approve: approveLabel };
  return (
    <>
      {ORDER.filter((a) => actions.includes(a)).map((a) => (
        <button key={a} disabled={disabled} onClick={() => onAction(a)} style={{ ...STYLE[a], opacity: disabled ? 0.6 : 1 }}>
          {label[a]}
        </button>
      ))}
    </>
  );
}

/** Red notice on a rejected document with the approver's note. */
export function RejectionNotice({ rejection }: { rejection: { note: string; by: string } | null }) {
  if (!rejection) return null;
  return (
    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: 13 }}>
      <div style={{ fontWeight: 700, color: '#B91C1C' }}>Ditolak oleh {rejection.by}</div>
      <div style={{ color: '#7F1D1D', marginTop: 4 }}>{rejection.note || 'Tidak ada catatan tercatat.'}</div>
    </div>
  );
}

/** Activity log card (newest first). */
export function ApprovalHistory({ entries, loading }: { entries: TimelineEntry[]; loading?: boolean }) {
  const rows = logRows(entries);
  return (
    <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', marginTop: 16 }}>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Riwayat Aktivitas</div>
      {loading && <div style={{ fontSize: 12.5, color: '#94A3B8' }}>Memuat…</div>}
      {!loading && rows.length === 0 && <div style={{ fontSize: 12.5, color: '#94A3B8' }}>Belum ada aktivitas.</div>}
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={css(r.dotStyle)} />
            <span style={css(r.lineStyle)} />
          </div>
          <div style={{ paddingBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{r.title}</div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
              {r.who} · {r.when}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
