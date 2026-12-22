import { css } from '../../lib/css';
import { Glyph } from '../../shared/ui/Icon';

export interface ToastVals {
  toast: { msg: string; icon: string; style: string; iconStyle: string } | null;
}

export function Toast({ v }: { v: ToastVals }) {
  if (!v.toast) return null;
  return (
    <div
      className="app-toast"
      style={{
        position: 'fixed',
        bottom: 26,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 120,
        animation: 'xyzpop .2s cubic-bezier(.22,1,.36,1)',
      }}
    >
      <div style={css(v.toast.style)}>
        <span style={css(v.toast.iconStyle)}><Glyph ch={v.toast.icon} /></span>{' '}
        <span style={{ fontSize: 14, fontWeight: 500 }}>{v.toast.msg}</span>
      </div>
    </div>
  );
}
