import { Fragment } from 'react';
import { css } from '../../lib/css';
import type { CompanyBrand } from '../../shared/domain';
import { Icon } from '../../shared/ui/Icon';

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

export function Sidebar({ v, brand, open, onClose }: { v: SidebarVals; brand: CompanyBrand; open: boolean; onClose: () => void }) {
  return (
    <aside
      id="app-sidebar"
      className={'app-sidebar' + (open ? ' is-open' : '')}
      style={{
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
          {brand.logoText}
        </div>
        <div style={{ lineHeight: '1.2' }}>
          <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{brand.name}</div>
          <div style={{ color: '#94A3B8', fontSize: 11 }}>Trading System</div>
        </div>
        <button
          className="app-sidebar-close"
          onClick={onClose}
          aria-label="Tutup menu"
          style={{
            marginLeft: 'auto',
            width: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            borderRadius: 8,
            background: 'rgba(255,255,255,.06)',
            color: '#CBD5E1',
            cursor: 'pointer',
          }}
        >
          <Icon name="x" size={18} />
        </button>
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
              <button
                key={j}
                onClick={() => {
                  item.onClick();
                  onClose();
                }}
                style={css(item.style)}
              >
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
