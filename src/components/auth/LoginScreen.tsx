import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';

export interface LoginScreenVals {
  loginOpen: boolean;
  loginChips: string[];
  loginEmail: string;
  onLoginEmail: (e: FieldEvent) => void;
  loginEmailStyle: string;
  loginPass: string;
  onLoginPass: (e: FieldEvent) => void;
  doLogin: () => Promise<void>;
  loginPassType: string;
  loginPassStyle: string;
  toggleLoginPass: () => void;
  loginPassToggle: string;
  loginErr: string;
  toggleLoginRemember: () => void;
  loginRememberBox: string;
  loginRememberMark: string;
  onForgot: () => void;
  loginBusy: boolean;
  loginAccounts: {
    name: string;
    role: string;
    init: string;
    avatar: string;
    style: string;
    onClick: () => void;
  }[];
}

export function LoginScreen({ v }: { v: LoginScreenVals }) {
  if (!v.loginOpen) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        background: '#fff',
        fontFamily: "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
        animation: 'xyzfade .2s ease',
      }}
    >
      {/* brand panel */}
      <div
        style={{
          width: '44%',
          minWidth: 380,
          background: '#0F1C2E',
          backgroundImage:
            'radial-gradient(circle at 22% 18%, rgba(59,91,246,.28), transparent 46%), radial-gradient(circle at 82% 88%, rgba(8,145,178,.20), transparent 50%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 46px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: '#3B5BF6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: 0.5,
            }}
          >
            XYZ
          </div>
          <div style={{ lineHeight: '1.2' }}>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>PT. XYZ</div>
            <div style={{ color: '#94A3B8', fontSize: 11.5, letterSpacing: 0.3 }}>Trading System</div>
          </div>
        </div>
        <div>
          <h1
            style={{
              margin: '0 0 14px',
              color: '#fff',
              fontSize: 34,
              lineHeight: '1.18',
              fontWeight: 700,
              letterSpacing: -0.8,
              textWrap: 'pretty',
            }}
          >
            Satu sistem untuk
            <br />
            pembelian, penjualan
            <br />
            dan akuntansi.
          </h1>
          <p
            style={{
              margin: '0 0 30px',
              color: '#94A3B8',
              fontSize: 14.5,
              lineHeight: '1.65',
              maxWidth: 400,
              textWrap: 'pretty',
            }}
          >
            Purchase Order sampai Jurnal Entry tercatat berurutan, dengan approval berjenjang per cabang.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: 420 }}>
            {v.loginChips.map((c, i) => (
              <span
                key={i}
                style={{
                  fontSize: 11.5,
                  fontWeight: 500,
                  color: '#CBD5E1',
                  background: 'rgba(255,255,255,.07)',
                  border: '1px solid rgba(255,255,255,.1)',
                  borderRadius: 20,
                  padding: '6px 13px',
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, color: '#64748B', fontSize: 11.5 }}>
          <span>© 2026 PT. XYZ</span>
          <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>v1.4.0</span>
        </div>
      </div>
      {/* form panel */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 32px',
          overflowY: 'auto',
          background: '#F8FAFC',
        }}
      >
        <div style={{ width: '100%', maxWidth: 392 }}>
          <h2
            style={{
              margin: '0 0 6px',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: -0.4,
              color: '#1E293B',
            }}
          >
            Masuk ke akun Anda
          </h2>
          <p style={{ margin: '0 0 26px', fontSize: 13.5, color: '#64748B' }}>
            Gunakan email kantor yang terdaftar di sistem.
          </p>
          <label
            style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
          >
            Email
          </label>
          <input
            value={v.loginEmail}
            onChange={v.onLoginEmail}
            placeholder="nama@ptxyz.co.id"
            style={css(v.loginEmailStyle)}
          />
          <label
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              color: '#475569',
              margin: '16px 0 6px',
            }}
          >
            Kata Sandi
          </label>
          <div style={{ position: 'relative' }}>
            <input
              value={v.loginPass}
              onChange={v.onLoginPass}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void v.doLogin();
              }}
              type={v.loginPassType}
              placeholder="••••••••"
              style={css(v.loginPassStyle)}
            />{' '}
            <button
              onClick={v.toggleLoginPass}
              style={{
                position: 'absolute',
                right: 6,
                top: 6,
                height: 30,
                padding: '0 10px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 11.5,
                fontWeight: 600,
                color: '#64748B',
              }}
            >
              {v.loginPassToggle}
            </button>
          </div>
          {v.loginErr ? (
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: '#FEE2E2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                fontSize: 12.5,
                fontWeight: 500,
                borderRadius: 8,
                padding: '9px 12px',
              }}
            >
              <span style={{ fontWeight: 700 }}>!</span>
              {v.loginErr}
            </div>
          ) : null}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              margin: '15px 0 20px',
            }}
          >
            <button
              onClick={v.toggleLoginRemember}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                border: 'none',
                background: 'none',
                padding: 0,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 12.5,
                color: '#475569',
              }}
            >
              <span style={css(v.loginRememberBox)}>{v.loginRememberMark}</span>
              Ingat saya
            </button>
            <button
              onClick={v.onForgot}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#3B5BF6',
              }}
            >
              Lupa kata sandi?
            </button>
          </div>
          <button
            onClick={() => void v.doLogin()}
            disabled={v.loginBusy}
            style={{
              opacity: v.loginBusy ? 0.7 : 1,
              width: '100%',
              padding: 12,
              border: 'none',
              borderRadius: 9,
              background: '#3B5BF6',
              color: '#fff',
              fontFamily: 'inherit',
              fontSize: 14,
              fontWeight: 600,
              cursor: v.loginBusy ? 'wait' : 'pointer',
              boxShadow: '0 6px 16px rgba(59,91,246,.28)',
            }}
          >
            {v.loginBusy ? 'Memproses…' : 'Masuk'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '26px 0 14px' }}>
            <span style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
            <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 1, color: '#94A3B8' }}>
              AKUN DEMO
            </span>
            <span style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {v.loginAccounts.map((a, i) => (
              <button key={i} onClick={a.onClick} style={css(a.style)}>
                <span style={css(a.avatar)}>{a.init}</span>{' '}
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#1E293B',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {a.name}
                  </span>
                  <span style={{ display: 'block', fontSize: 10.5, color: '#94A3B8' }}>{a.role}</span>
                </span>
              </button>
            ))}
          </div>
          <p
            style={{
              margin: '20px 0 0',
              fontSize: 11.5,
              color: '#94A3B8',
              lineHeight: '1.6',
              textAlign: 'center',
            }}
          >
            Pilih akun demo untuk mengisi kredensial, lalu tekan Masuk.
          </p>
        </div>
      </div>
    </div>
  );
}
