import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useCan } from '../../../app/session';
import type { FieldEvent } from '../../../logic/types';
import { UserList } from '../../../pages/settings/UserList';
import { formatDecimal, formatInstant, ROLE_LABELS, ROLES } from '../../../shared/domain';
import { BackLink } from '../../../shared/ui/BackLink';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { useSession } from '../../auth';
import {
  BRANCH_OPTIONS,
  countByRole,
  filterUsers,
  initials,
  isSelf,
  newUserForm,
  PASSWORD_MIN,
  ROLE_COLOR,
  ROLE_OPTIONS,
  userStats,
  userToForm,
  type RoleFilter,
  type User,
  type UserForm,
} from '../domain/users';
import { settingsKeys } from './keys';
import { useAllUsers } from './queries';

/** After a change to the own account the header (name, role, access) must follow. */
function useAfterUserChange() {
  const { services } = useApp();
  const qc = useQueryClient();
  const me = useSession(services.auth.session).user;
  return (u: User) => {
    void qc.invalidateQueries({ queryKey: settingsKeys.users });
    if (me && me.id === u.id) void services.auth.reloadProfile.execute().catch(() => {});
  };
}

export function UserListPage() {
  const { logic, services } = useApp();
  const can = useCan();
  const feedback = useFeedback();
  const me = useSession(services.auth.session).user;
  const users = useAllUsers();
  const afterChange = useAfterUserChange();
  const manage = can('user_management', 'full');
  const role = (ROLES as readonly string[]).includes(logic.state.userRole) ? (logic.state.userRole as RoleFilter) : 'all';
  const all = users.data ?? [];
  const counts = countByRole(all);
  const shown = filterUsers(all, role, logic.state.userQuery);
  const stats = userStats(all);

  const toggle = useSubmit((u: User) => services.settings.setActive(u.id, !u.isActive), {
    feedback,
    onSuccess: (u) => {
      afterChange(u);
      feedback.toast(u.name + (u.isActive ? ' diaktifkan — dapat login kembali' : ' dinonaktifkan — sesi berikutnya ditolak'), 'success');
    },
    refetch: () => void users.refetch(),
  });

  const confirmToggle = (u: User) => {
    if (!u.isActive) {
      void toggle.run(u);
      return;
    }
    logic.setState({
      modal: {
        icon: '⏻',
        tone: 'danger',
        title: 'Nonaktifkan ' + u.name + '?',
        intro: 'Akun ini tidak bisa login lagi dan request berikutnya dari sesi yang sedang berjalan akan ditolak.',
        lines: [{ text: u.email }, { text: ROLE_LABELS[u.role] + ' · ' + u.branchName }],
        confirmLabel: 'Nonaktifkan',
        onConfirm: () => {
          logic.closeModal();
          void toggle.run(u);
        },
      },
    });
  };

  return (
    <>
      <ErrorBanner error={toggle.banner ?? users.error} onClose={toggle.clearBanner} />
      <UserList
        v={{
          canAdd: manage,
          onAddUser: () => logic.navigate('user_new', { userEditId: '' }),
          userStats: [
            {
              label: 'Total User',
              value: formatDecimal(stats.total),
              note: 'seluruh cabang',
            },
            {
              label: 'User Aktif',
              value: formatDecimal(stats.active),
              note: 'dapat login ke sistem',
            },
            {
              label: 'Nonaktif',
              value: formatDecimal(stats.inactive),
              note: 'akses dinonaktifkan',
            },
            {
              label: 'Jumlah Role',
              value: formatDecimal(stats.roles),
              note: 'profil hak akses',
            },
          ],
          userPills: (['all', ...ROLES] as RoleFilter[]).map((key) => ({
            label: key === 'all' ? 'Semua Role' : ROLE_LABELS[key],
            count: counts[key] ?? 0,
            style: sx.pill(role === key),
            countStyle: sx.pillCount(role === key),
            onClick: () => logic.setState({ userRole: key }),
          })),
          userQuery: logic.state.userQuery,
          onUserQuery: (e) => logic.setState({ userQuery: e.target.value }),
          userRows: shown.map((u, i) => {
            const self = isSelf(me?.id, u);
            return {
              name: u.name,
              email: u.email,
              role: ROLE_LABELS[u.role],
              branch: u.branchName,
              last: u.lastLoginAt ? formatInstant(u.lastLoginAt) : 'Belum pernah',
              initials: initials(u.name),
              isSelf: self,
              avatarStyle:
                'width:38px; height:38px; border-radius:50%; flex-shrink:0; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:600; font-size:13px; background:' +
                (u.isActive ? ROLE_COLOR[u.role] : '#CBD5E1') +
                ';',
              roleStyle: 'display:inline-block; font-size:12px; font-weight:600; padding:4px 10px; border-radius:6px; background:#EEF2FF; color:#4338CA;',
              statusLabel: u.isActive ? 'Aktif' : 'Nonaktif',
              statusStyle: 'display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:500; color:' + (u.isActive ? '#15803D' : '#94A3B8') + ';',
              dotStyle: 'width:7px; height:7px; border-radius:50%; background:' + (u.isActive ? '#16A34A' : '#CBD5E1') + ';',
              rowStyle: sx.row(i),
              onEdit: manage ? () => logic.navigate('user_new', { userEditId: u.id }) : null,
              toggleLabel: u.isActive ? 'Nonaktifkan' : 'Aktifkan',
              // The API refuses self-lockout; do not offer it.
              onToggle: manage && !self && !toggle.busy ? () => confirmToggle(u) : null,
            };
          }),
          userListEmpty: !users.isLoading && shown.length === 0,
          loading: users.isLoading,
        }}
      />
    </>
  );
}

/** Create a user, or edit one (`userEditId` set by the list). */
export function UserFormPage() {
  const { logic } = useApp();
  const users = useAllUsers();
  const id = logic.state.userEditId;
  const back = () => logic.navigate('users', { userEditId: '' });
  if (id && users.isLoading) return <PageMessage text="Memuat user…" />;
  const user = id ? users.data?.find((u) => u.id === id) : undefined;
  if (id && !user) return <PageMessage error={users.error ?? new Error('User tidak ditemukan')} onBack={back} />;
  return <UserFormView key={user ? user.id + ':' + user.version : 'new'} user={user ?? null} onBack={back} onReload={() => void users.refetch()} />;
}

function UserFormView({ user, onBack, onReload }: { user: User | null; onBack: () => void; onReload: () => void }) {
  const { services } = useApp();
  const feedback = useFeedback();
  const afterChange = useAfterUserChange();
  const me = useSession(services.auth.session).user;
  const self = !!user && isSelf(me?.id, user);
  const [form, setForm] = useState<UserForm>(() => (user ? userToForm(user) : newUserForm()));
  const save = useSubmit(() => (user ? services.settings.updateUser(user, form) : services.settings.createUser(form)), {
    feedback,
    values: form,
    duplicateField: 'email',
    onSuccess: (u) => {
      afterChange(u);
      feedback.toast(user ? 'Perubahan ' + u.name + ' disimpan' : 'User ' + u.name + ' dibuat', 'success');
      onBack();
    },
    refetch: onReload,
  });
  const err = save.errors;
  const set = (k: keyof UserForm) => (e: FieldEvent) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <BackLink onClick={onBack} label="Kembali ke daftar user" />
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              fontWeight: 600,
            }}
          >
            {user ? 'Edit User' : 'Tambah User'}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            {user
              ? user.email + ' · login terakhir ' + (user.lastLoginAt ? formatInstant(user.lastLoginAt) : 'belum pernah')
              : 'Akun baru langsung bisa login dengan kata sandi awal'}
          </p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 8 }}>
          <button onClick={onBack} style={BTN_SECONDARY}>
            Batal
          </button>
          <button disabled={save.busy} onClick={() => void save.run()} style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }}>
            {user ? 'Simpan Perubahan' : 'Simpan User'}
          </button>
        </div>
      </div>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <div
        style={{
          ...CARD,
          display: 'grid',
          gridTemplateColumns: 'var(--stack-sm, 1fr 1fr)',
          gap: '16px 20px',
          maxWidth: 820,
        }}
      >
        <label>
          <span style={LABEL}>Nama Lengkap</span>
          <input value={form.name} onChange={set('name')} style={invalid(INPUT, !!err.name)} />
          <FieldError msg={err.name} />
        </label>
        <label>
          <span style={LABEL}>Email</span>
          <input type="email" value={form.email} onChange={set('email')} style={invalid(INPUT, !!err.email)} autoComplete="off" />
          <FieldError msg={err.email} />
        </label>
        <label>
          <span style={LABEL}>Peran</span>
          <select value={form.role} onChange={set('role')} disabled={self} style={invalid(INPUT, !!err.role)}>
            <option value="">Pilih peran…</option>
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <FieldError msg={err.role ?? (self ? 'Peran akun sendiri tidak dapat diubah' : undefined)} />
        </label>
        <label>
          <span style={LABEL}>Cabang</span>
          <select value={form.branch} onChange={set('branch')} style={invalid(INPUT, !!err.branch)}>
            <option value="">Pilih cabang…</option>
            {BRANCH_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <FieldError msg={err.branch} />
        </label>
        <label>
          <span style={LABEL}>{user ? 'Kata Sandi Baru' : 'Kata Sandi Awal'}</span>
          <input type="password" value={form.password} onChange={set('password')} style={invalid(INPUT, !!err.password)} autoComplete="new-password" />
          <div style={{ marginTop: 4, fontSize: 12, color: '#94A3B8' }}>
            {user ? 'Kosongkan bila tidak diganti. ' : ''}Minimal {PASSWORD_MIN} karakter.
          </div>
          <FieldError msg={err.password} />
        </label>
        {!user && (
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              alignSelf: 'center',
              fontSize: 13,
              color: '#475569',
            }}
          >
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Aktif — boleh login segera
          </label>
        )}
      </div>
      {user && (
        <div style={{ fontSize: 12, color: '#94A3B8' }}>
          Status aktif diubah dari daftar user (Aktifkan / Nonaktifkan). Perubahan peran berlaku saat sesi user itu memuat ulang profil (≤ 5 menit).
        </div>
      )}
    </div>
  );
}
