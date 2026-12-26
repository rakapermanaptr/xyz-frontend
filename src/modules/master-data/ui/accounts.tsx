import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useCan } from '../../../app/session';
import { useFeedback } from '../../../app/feedback';
import type { ViewProps } from '../../../app/types';
import type { FieldEvent } from '../../../logic/types';
import { CoaList } from '../../../pages/master-data/CoaList';
import { CoaNew } from '../../../pages/master-data/CoaNew';
import { formatDecimal } from '../../../shared/domain';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { useForm } from '../../../shared/ui/hooks';
import { sx } from '../../../shared/ui/styles';
import { useSubmit } from '../../../shared/ui/use-submit';
import { ACCOUNT_TYPES, type Account, type AccountForm } from '../domain/master';
import { accountKeys } from './keys';
import { useAccounts } from './queries';
import { mapFieldErrors } from '../../../shared/ui/field-errors';

const TYPE_COLOR: Record<string, string> = {
  'Aset Lancar': '#16A34A',
  'Aset Tetap': '#0369A1',
  Kewajiban: '#DC2626',
  Ekuitas: '#0F766E',
  Pendapatan: '#3B5BF6',
  HPP: '#B45309',
  'Beban Operasional': '#9333EA',
  'Pendapatan Lain': '#2563EB',
  'Beban Lain': '#64748B',
};

function matches(a: Account, type: string, q: string): boolean {
  return (type === 'all' || a.type === type) && (!q || [a.code, a.name, a.type].some((s) => s.toLowerCase().includes(q)));
}

export function CoaListPage({ v }: ViewProps) {
  const can = useCan();
  const { logic } = useApp();
  const accounts = useAccounts();
  const all = accounts.data ?? [];
  const type = logic.state.coaType;
  const q = logic.state.coaQuery.trim().toLowerCase();
  const count = (t: string) => all.filter((a) => a.type === t).length;
  const filtered = all.filter((a) => matches(a, type, q));

  const pills = [{ key: 'all', label: 'Semua' }, ...ACCOUNT_TYPES.filter((t) => count(t) > 0).map((t) => ({ key: t, label: t }))].map((p) => {
    const active = type === p.key;
    return {
      label: p.label,
      count: p.key === 'all' ? all.length : count(p.key),
      style: sx.pill(active),
      countStyle: sx.pillCount(active),
      onClick: () => logic.setState({ coaType: p.key }),
    };
  });
  const rows = filtered.map((a, i) => ({
    code: a.code,
    name: a.name + (a.isSystem ? ' · sistem' : '') + (a.isActive ? '' : ' · nonaktif'),
    type: a.type,
    normal: a.normalSide === 'D' ? 'Debit' : 'Kredit',
    rowStyle: sx.row(i),
    typeStyle: 'display:inline-flex; align-items:center; gap:8px; font-size:13px; font-weight:500; color:#475569;',
    dotStyle: 'width:8px; height:8px; border-radius:2px; background:' + (TYPE_COLOR[a.type] ?? '#64748B') + ';',
    normalStyle:
      "display:inline-block; font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; padding:2px 8px; border-radius:6px; background:" +
      (a.normalSide === 'D' ? '#EEF2FF' : '#FEF3C7') +
      '; color:' +
      (a.normalSide === 'D' ? '#3B5BF6' : '#B45309') +
      ';',
  }));
  const pl = ['Pendapatan', 'HPP', 'Beban Operasional', 'Pendapatan Lain', 'Beban Lain'].reduce((s, t) => s + count(t), 0);
  const stats = [
    { label: 'Total Akun', value: formatDecimal(all.length), note: 'chart of account' },
    { label: 'Aset', value: formatDecimal(count('Aset Lancar') + count('Aset Tetap')), note: 'lancar & tetap' },
    { label: 'Kewajiban & Ekuitas', value: formatDecimal(count('Kewajiban') + count('Ekuitas')), note: 'hutang, pajak & modal' },
    { label: 'Pendapatan & Beban', value: formatDecimal(pl), note: 'akun laba rugi' },
  ];

  return (
    <>
      <ErrorBanner error={accounts.error} />
      <CoaList
        v={{
          ...v,
          coaQuery: logic.state.coaQuery,
          canEditMaster: can('master_data', 'edit'),
          coaStats: stats,
          coaPills: pills,
          coaRows: rows,
          coaListEmpty: !accounts.isLoading && !accounts.error && rows.length === 0,
          coaNone: all.length === 0,
          onCoaQuery: (e: FieldEvent) => logic.setState({ coaQuery: e.target.value }),
          onAddCoa: () => logic.navigate('coa_new'),
        }}
      />
    </>
  );
}

export function CoaNewPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const { form, on } = useForm<AccountForm>({ code: '', name: '', type: 'Aset Lancar', normal: 'D' });
  const save = useSubmit(() => services.master.createAccount(form), {
    feedback,
    values: form,
    duplicateField: 'code',
    onSuccess: (a) => {
      qc.invalidateQueries({ queryKey: accountKeys.all });
      feedback.toast('Akun ' + a.code + ' · ' + a.name + ' berhasil ditambahkan', 'success');
      logic.navigate('coa');
    },
  });

  return (
    <>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      <CoaNew
        v={{
          ...v,
          coaForm: form as never,
          coaH: on as never,
          coaErr: mapFieldErrors(save.errors, { normalSide: 'normal' }),
          saveCoa: () => void save.run(),
          gotoCoaList: () => logic.navigate('coa'),
        }}
      />
    </>
  );
}
