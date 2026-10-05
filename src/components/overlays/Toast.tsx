import { css } from '../../lib/css';

export interface ToastVals {
  toast: { msg: string; icon: string; style: string; iconStyle: string } | null;
}

export function Toast({ v }: { v: ToastVals }) {
  if (!v.toast) return null;
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 26,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 120,
        animation: 'xyzpop .2s ease',
      }}
    >
      <div style={css(v.toast.style)}>
        <span style={css(v.toast.iconStyle)}>{v.toast.icon}</span>{' '}
        <span style={{ fontSize: 13.5, fontWeight: 500 }}>{v.toast.msg}</span>
      </div>
    </div>
  );
}
