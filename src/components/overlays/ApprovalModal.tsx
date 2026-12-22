import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';
import { Glyph } from '../../shared/ui/Icon';

export interface ApprovalModalVals {
  modal: {
    iconStyle: string;
    confirmStyle: string;
    lines: { text: string; dotStyle: string }[];
    icon: string;
    tone: 'primary' | 'danger';
    title: string;
    intro: string;
    confirmLabel: string;
    onConfirm: () => void;
    needsNote?: boolean;
    noteRequired?: boolean;
    noteLabel?: string;
    notePlaceholder?: string;
  } | null;
  modalNote: string;
  onModalNote: (e: FieldEvent) => void;
  closeModal: () => void;
}

export function ApprovalModal({ v }: { v: ApprovalModalVals }) {
  if (!v.modal) return null;
  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15,28,46,.45)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        animation: 'xyzfade .14s cubic-bezier(.22,1,.36,1)',
      }}
    >
      <div
        className="modal-panel"
        style={{
          background: '#fff',
          borderRadius: 14,
          width: 420,
          maxWidth: '92vw',
          boxShadow: '0 24px 60px rgba(15,28,46,.3)',
          overflow: 'hidden',
          animation: 'xyzpop .18s cubic-bezier(.22,1,.36,1)',
        }}
      >
        <div style={{ padding: '20px 24px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={css(v.modal.iconStyle)}><Glyph ch={v.modal.icon} /></span>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{v.modal.title}</div>
          </div>
          <div style={{ fontSize: 14, color: '#475569', marginBottom: 10 }}>{v.modal.intro}</div>
          <div
            style={{
              background: '#F8FAFC',
              border: '1px solid #EEF2F6',
              borderRadius: 8,
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {v.modal.lines.map((l, i) => (
              <div
                key={i}
                style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#334155' }}
              >
                <span style={css(l.dotStyle)} />
                {l.text}
              </div>
            ))}
          </div>
          {v.modal.needsNote ? (
            <div style={{ marginTop: 12 }}>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                {v.modal.noteLabel}
              </label>
              <textarea
                value={v.modalNote}
                onChange={v.onModalNote}
                placeholder={v.modal.notePlaceholder}
                rows={3}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  background: '#fff',
                  color: '#1E293B',
                }}
              />
            </div>
          ) : null}
        </div>
        <div className="modal-actions" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', padding: '16px 24px 20px' }}>
          <button
            onClick={v.closeModal}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              background: '#fff',
              color: '#475569',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Batal
          </button>
          <button onClick={v.modal.onConfirm} style={css(v.modal.confirmStyle)}>
            {v.modal.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
