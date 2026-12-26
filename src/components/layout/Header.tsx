import { Fragment } from 'react';
import { css } from '../../lib/css';
import { Icon } from '../../shared/ui/Icon';

export interface HeaderVals {
  crumbRoot: string;
  crumbLeaf: string;
  toggleBranch: () => void;
  canPickBranch: boolean;
  branchLabel: string;
  branchOpen: boolean;
  branchOptions: { name: string; active: boolean; style: string; onClick: () => void }[];
  toggleNotif: () => void;
  hasNotif: boolean;
  notifCount: number;
  notifOpen: boolean;
  notifSub: string;
  notifItems: { title: string; sub: string; style: string; dotStyle: string; onClick: () => void }[];
  notifEmpty: boolean;
  gotoPerlu: () => void;
  toggleRoleMenu: () => void;
  currUserName: string;
  currUserSub: string;
  currUserAvatar: string;
  currUserInit: string;
  roleMenuOpen: boolean;
  currUserEmail: string;
  gotoPassword: () => void;
  doLogout: () => void;
}

export function Header({ v, navOpen, onToggleNav }: { v: HeaderVals; navOpen: boolean; onToggleNav: () => void }) {
  return (
    <header
      className="app-header"
      style={{
        flexShrink: 0,
        height: 60,
        background: '#fff',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <button
          className="app-nav-toggle"
          onClick={onToggleNav}
          aria-label="Buka menu"
          aria-expanded={navOpen}
          aria-controls="app-sidebar"
          style={{
            width: 38,
            height: 38,
            flexShrink: 0,
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#F8FAFC',
            color: '#475569',
            cursor: 'pointer',
            marginRight: 4,
          }}
        >
          <Icon name="menu" size={18} />
        </button>
        <div
          className="hide-below-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94A3B8', minWidth: 0 }}
        >
          <span style={{ whiteSpace: 'nowrap' }}>{v.crumbRoot}</span>
          <span style={{ color: '#CBD5E1' }}>/</span>
          <span
            style={{
              color: '#1E293B',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {v.crumbLeaf}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <button
            onClick={v.toggleBranch}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#F1F5F9',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '8px 12px',
              cursor: v.canPickBranch ? 'pointer' : 'default',
              fontFamily: 'inherit',
              fontSize: 13,
              color: '#1E293B',
              fontWeight: 500,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#16A34A' }} />
            <span className="hide-below-md" style={{ color: '#94A3B8', fontWeight: 400 }}>
              Branch:
            </span>
            {v.branchLabel}
            {v.canPickBranch && <Icon name="chevronDown" size={14} style={{ color: '#94A3B8' }} />}
          </button>
          {v.branchOpen && (
            <div
              className="app-popover"
              style={{
                position: 'absolute',
                right: 0,
                top: 44,
                background: '#fff',
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                boxShadow: '0 12px 32px rgba(15,28,46,.14)',
                padding: 6,
                minWidth: 200,
                zIndex: 40,
                animation: 'xyzpop .14s cubic-bezier(.22,1,.36,1)',
              }}
            >
              {v.branchOptions.map((b, i) => (
                <Fragment key={i}>
                  <button onClick={b.onClick} style={css(b.style)}>
                    <span>{b.name}</span>{' '}
                    {b.active ? <Icon name="check" size={16} stroke={2} style={{ color: '#3B5BF6' }} /> : null}
                  </button>{' '}
                </Fragment>
              ))}
            </div>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <button
            onClick={v.toggleNotif}
            style={{
              position: 'relative',
              width: 38,
              height: 38,
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}
          >
            <Icon name="bell" size={18} style={{ color: '#475569' }} />
            {v.hasNotif && (
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  minWidth: 18,
                  height: 18,
                  padding: '0 4px',
                  boxSizing: 'border-box',
                  borderRadius: 8,
                  background: '#DC2626',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: "'JetBrains Mono',monospace",
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #fff',
                }}
              >
                {v.notifCount}
              </span>
            )}
          </button>
          {v.notifOpen && (
            <div
              className="app-popover"
              style={{
                position: 'absolute',
                right: 0,
                top: 46,
                width: 344,
                background: '#fff',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                boxShadow: '0 16px 40px rgba(15,28,46,.16)',
                zIndex: 50,
                overflow: 'hidden',
                animation: 'xyzpop .14s cubic-bezier(.22,1,.36,1)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderBottom: '1px solid #EEF2F6',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 600 }}>Notifikasi</span>
                <span style={{ fontSize: 12, color: '#94A3B8' }}>{v.notifSub}</span>
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {v.notifItems.map((n, i) => (
                  <Fragment key={i}>
                    <button onClick={n.onClick} style={css(n.style)}>
                      <span style={css(n.dotStyle)} />{' '}
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
                          {n.title}
                        </span>
                        <span style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
                          {n.sub}
                        </span>
                      </span>
                    </button>{' '}
                  </Fragment>
                ))}
                {v.notifEmpty && (
                  <div
                    style={{ padding: '32px 16px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}
                  >
                    Tidak ada dokumen yang menunggu tindakan Anda.
                  </div>
                )}
              </div>
              <button
                onClick={v.gotoPerlu}
                style={{
                  width: '100%',
                  border: 'none',
                  borderTop: '1px solid #EEF2F6',
                  background: '#F8FAFC',
                  color: '#3B5BF6',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: 12,
                  cursor: 'pointer',
                }}
              >
                Lihat semua · Perlu Tindakan
              </button>
            </div>
          )}
        </div>
        <div className="hide-below-md" style={{ width: 1, height: 26, background: '#E2E8F0' }} />
        <div style={{ position: 'relative' }}>
          <button
            onClick={v.toggleRoleMenu}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              padding: 2,
            }}
          >
            <div className="hide-below-md" style={{ textAlign: 'right', lineHeight: '1.25' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{v.currUserName}</div>
              <div style={{ fontSize: 11, color: '#94A3B8' }}>{v.currUserSub}</div>
            </div>
            <div style={css(v.currUserAvatar)}>{v.currUserInit}</div>
            <Icon name="chevronDown" size={14} style={{ color: '#94A3B8' }} />
          </button>
          {v.roleMenuOpen && (
            <div
              className="app-popover"
              style={{
                position: 'absolute',
                right: 0,
                top: 48,
                width: 272,
                background: '#fff',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                boxShadow: '0 16px 40px rgba(15,28,46,.16)',
                zIndex: 50,
                padding: 8,
                animation: 'xyzpop .14s cubic-bezier(.22,1,.36,1)',
              }}
            >
              <div style={{ padding: '8px 8px 12px' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{v.currUserName}</div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{v.currUserEmail}</div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>{v.currUserSub}</div>
              </div>
              <button
                onClick={v.gotoPassword}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  border: 'none',
                  borderTop: '1px solid #F1F5F9',
                  background: 'none',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#334155',
                  padding: '10px 8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Icon name="lock" size={16} />
                Ganti Kata Sandi
              </button>
              <button
                onClick={v.doLogout}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  border: 'none',
                  borderTop: '1px solid #F1F5F9',
                  background: 'none',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#DC2626',
                  padding: '10px 8px 4px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Icon name="logOut" size={16} />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
