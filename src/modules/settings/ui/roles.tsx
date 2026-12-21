import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useCan } from '../../../app/session';
import { RoleAccess } from '../../../pages/settings/RoleAccess';
import { ACCESS_LEVELS, formatDecimal, type AccessLevel } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { changedCells, LEVEL_OPTIONS, LEVEL_STYLE, lockedLevel, setLevel, type AccessMatrix } from '../domain/access-matrix';
import { countByRole, ROLE_COLOR } from '../domain/users';
import { settingsKeys } from './keys';
import { useAllUsers } from './queries';

const cellStyle = (level: AccessLevel) =>
  'display:inline-block; min-width:46px; text-align:center; font-size:11px; font-weight:600; padding:4px 8px; border-radius:6px; background:' +
  LEVEL_STYLE[level].bg +
  '; color:' +
  LEVEL_STYLE[level].fg +
  ';';

export function RoleAccessPage() {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const can = useCan();
  const feedback = useFeedback();
  const roles = useQuery({
    queryKey: settingsKeys.roles,
    queryFn: () => services.settings.roles(),
    staleTime: 30 * 60_000,
  });
  const matrix = useQuery({
    queryKey: settingsKeys.matrix,
    queryFn: () => services.settings.accessMatrix(),
  });
  const users = useAllUsers();
  const [draft, setDraft] = useState<AccessMatrix | null>(null);
  const canEdit = can('user_management', 'full');

  const save = useSubmit(() => services.settings.saveAccessMatrix(matrix.data!, draft!), {
    feedback,
    onSuccess: (m) => {
      qc.setQueryData(settingsKeys.matrix, m);
      setDraft(null);
      // The own menu follows at once; other users within 5 minutes (server cache 60 s + profile poll).
      void services.auth.reloadProfile.execute().catch(() => {});
      feedback.toast('Matriks hak akses disimpan — berlaku untuk user lain dalam ≤ 5 menit', 'success');
    },
    refetch: () => void matrix.refetch(),
  });

  if (matrix.isLoading) return <PageMessage text="Memuat matriks hak akses…" />;
  if (matrix.error || !matrix.data) return <PageMessage error={matrix.error} onBack={() => logic.navigate('dashboard')} />;
  const shown = draft ?? matrix.data;
  const counts = countByRole(users.data ?? []);
  const changes = draft ? changedCells(matrix.data, draft).length : 0;

  return (
    <>
      <ErrorBanner error={save.banner ?? roles.error} onClose={save.clearBanner} />
      <RoleAccess
        v={{
          roleCards: (roles.data ?? []).map((r) => ({
            name: r.name,
            position: r.position,
            desc: r.description,
            count: formatDecimal(counts[r.key] ?? 0) + ' user',
            initial: r.name[0],
            badgeStyle:
              'width:40px; height:40px; border-radius:10px; flex-shrink:0; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:600; font-size:15px; background:' +
              ROLE_COLOR[r.key] +
              ';',
            onManage: () => logic.navigate('users', { userRole: r.key, userQuery: '' }),
          })),
          accessRoleCols: shown.roles.map((r) => r.name),
          accessRows: shown.modules.map((row, i) => {
            const before = matrix.data!.modules.find((m) => m.key === row.key);
            return {
              mod: row.label,
              rowStyle: sx.row(i),
              cells: shown.roles.map(({ key: role }) => {
                const level = row.levels[role];
                const locked = lockedLevel(row.key, role);
                return {
                  label: LEVEL_STYLE[level].label,
                  style: cellStyle(level),
                  title: locked ? 'Dikunci oleh aturan sistem' : undefined,
                  select:
                    draft && !locked
                      ? {
                          value: level,
                          options: LEVEL_OPTIONS,
                          changed: before?.levels[role] !== level,
                          onChange: (e: { target: { value: string } }) => {
                            const next = e.target.value as AccessLevel;
                            if ((ACCESS_LEVELS as readonly string[]).includes(next)) setDraft(setLevel(draft, row.key, role, next));
                          },
                        }
                      : null,
                };
              }),
            };
          }),
          canEdit,
          editing: !!draft,
          changes,
          busy: save.busy,
          onEdit: () => setDraft(matrix.data!),
          onCancel: () => {
            setDraft(null);
            save.clearBanner();
          },
          onSave: () => void save.run(),
          note: draft
            ? 'Admin tetap Penuh di Manajemen User dan tanpa akses Approval (dikunci). Perubahan berlaku ≤ 5 menit di sesi user lain.'
            : 'Penuh = termasuk aksi admin · Ubah = buat, ubah, submit · Lihat = hanya baca · — = menu disembunyikan',
        }}
      />
    </>
  );
}
