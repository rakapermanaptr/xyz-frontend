import { useState } from 'react';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { useSubmit } from '../../../shared/ui/use-submit';
import { useSession, type PasswordForm } from '../../auth';

const FIELDS: { key: keyof PasswordForm; label: string; autoComplete: string; hint?: string }[] = [
  { key: 'currentPassword', label: 'Kata sandi saat ini', autoComplete: 'current-password' },
  { key: 'newPassword', label: 'Kata sandi baru', autoComplete: 'new-password', hint: '8–72 karakter' },
  { key: 'repeatPassword', label: 'Ulangi kata sandi baru', autoComplete: 'new-password' },
];

/** Every role changes its own password here; Admin can still reset someone else's from Users. */
export function ChangePasswordPage() {
  const { logic, services } = useApp();
  const feedback = useFeedback();
  const email = useSession(services.auth.session).user?.email ?? '';
  const [form, setForm] = useState<PasswordForm>({ currentPassword: '', newPassword: '', repeatPassword: '' });
  const [visible, setVisible] = useState(false);
  const save = useSubmit(() => services.auth.changePassword.execute(form), {
    feedback,
    values: form,
    onSuccess: () => {
      feedback.toast('Kata sandi diganti. Perangkat lain harus masuk ulang.', 'success');
      logic.navigate('dashboard');
    },
  });

  return (
    <form
      noValidate
      style={{ maxWidth: 480 }}
      onSubmit={(e) => {
        e.preventDefault();
        void save.run();
      }}
    >
      <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Ganti Kata Sandi</h1>
      <p style={{ margin: '4px 0 20px', fontSize: 14, color: '#64748B' }}>Setelah diganti, akun ini keluar dari semua perangkat lain.</p>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <div style={{ ...CARD, display: 'grid', gap: 16 }}>
        {/* Tells password managers which account this is. */}
        <input type="text" autoComplete="username" value={email} readOnly hidden />
        {FIELDS.map((f) => (
          <label key={f.key}>
            <span style={LABEL}>{f.label}</span>
            <input
              type={visible ? 'text' : 'password'}
              autoComplete={f.autoComplete}
              maxLength={72}
              value={form[f.key]}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              style={invalid(INPUT, !!save.errors[f.key])}
            />
            {f.hint && <div style={{ marginTop: 4, fontSize: 12, color: '#64748B' }}>{f.hint}</div>}
            <FieldError msg={save.errors[f.key]} />
          </label>
        ))}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#475569' }}>
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
          Tampilkan kata sandi
        </label>
      </div>
      <div className="form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" onClick={() => logic.navigate('dashboard')} style={BTN_SECONDARY}>
          Batal
        </button>
        <button type="submit" disabled={save.busy} style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }}>
          Ganti Kata Sandi
        </button>
      </div>
    </form>
  );
}
