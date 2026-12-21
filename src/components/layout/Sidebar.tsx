import { Fragment } from 'react';
import { css } from '../../lib/css';

export interface SidebarVals {
  navGroups: {
    label: string | undefined;
    items: {
      label: string;
      hasBadge: boolean;
      badge: number | undefined;
      badgeStyle: string;
      style: string;
      onClick: () => void;
    }[];
  }[];
}

export function Sidebar({ v }: { v: SidebarVals }) {
  return (
    <aside
      style={{
        width: 240,
        flexShrink: 0,
        height: '100vh',
        overflowY: 'auto',
        background: '#0F1C2E',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '20px 24px 16px',
          position: 'sticky',
          top: 0,
          background: '#0F1C2E',
          zIndex: 2,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: '#3B5BF6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 600,
            fontSize: 13,
            flexShrink: 0,
          }}
        >
          XYZ
        </div>
        <div style={{ lineHeight: '1.2' }}>
          <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>PT. XYZ</div>
          <div style={{ color: '#94A3B8', fontSize: 11 }}>Trading System</div>
        </div>
      </div>
      <nav style={{ padding: '4px 12px 24px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {v.navGroups.map((group, i) => (
          <Fragment key={i}>
            {group.label ? (
              <div
                style={{
                  color: '#64748B',
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '20px 12px 8px',
                }}
              >
                {group.label}
              </div>
            ) : null}
            {group.items.map((item, j) => (
              <button key={j} onClick={item.onClick} style={css(item.style)}>
                <span>{item.label}</span>
                {item.hasBadge && <span style={css(item.badgeStyle)}>{item.badge}</span>}
              </button>
            ))}
          </Fragment>
        ))}
      </nav>
    </aside>
  );
}
