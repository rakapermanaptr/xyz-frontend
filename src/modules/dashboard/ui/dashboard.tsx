import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useBranchParam, useCan } from '../../../app/session';
import type { ViewProps } from '../../../app/types';
import { Dashboard } from '../../../pages/dashboard/Dashboard';
import { canSeeInbox, formatQty, localDateOf } from '../../../shared/domain';
import { BRANCH_NAME } from '../../../shared/ui/documents';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { useSession } from '../../auth';
import { chartGeometry, kpiCards, periodLabel, recentPeriods, reorderBadge, type KpiCard } from '../domain/dashboard';
import { dashboardKeys } from './keys';

const TONE_COLOR: Record<KpiCard['tone'], string> = {
  up: '#16A34A',
  down: '#DC2626',
  warn: '#D97706',
  muted: '#64748B',
};
const EMPTY_CHART = {
  revPoly: '',
  cogsPoly: '',
  revArea: '',
  revDots: [],
  xLabels: [],
  yTicks: [],
};

export function DashboardPage({ v }: ViewProps) {
  const { logic, services } = useApp();
  const can = useCan();
  const branch = useBranchParam();
  const user = useSession(services.auth.session).user;
  const thisMonth = localDateOf(new Date()).slice(0, 7);
  const [period, setPeriod] = useState(thisMonth);
  const summary = useQuery({
    queryKey: dashboardKeys.summary(period, branch),
    queryFn: () => services.dashboard.summary({ branch, period }),
    placeholderData: keepPreviousData,
    // Every posting elsewhere moves these numbers: refetch on each visit.
    staleTime: 0,
  });
  const s = summary.data;
  const branchText = s ? (s.branch === 'ALL' ? 'Semua cabang' : (BRANCH_NAME[s.branch] ?? s.branch)) : '';

  return (
    <>
      <ErrorBanner error={summary.error} />
      <Dashboard
        v={{
          subtitle: 'Ringkasan operasional · ' + periodLabel(period) + (branchText ? ' · ' + branchText : ''),
          period,
          periodOptions: recentPeriods(thisMonth, 12).map((p) => ({
            value: p,
            label: periodLabel(p),
          })),
          onPeriod: (e) => setPeriod(e.target.value),
          branchPills: v.branchPills,
          cards: (s ? kpiCards(s) : []).map((c) => ({
            label: c.label,
            value: c.value,
            delta: c.delta,
            deltaNote: c.deltaNote,
            dotStyle: 'width:8px; height:8px; border-radius:50%; background:' + c.color + ';',
            deltaStyle: "font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:600; color:" + TONE_COLOR[c.tone] + ';',
          })),
          showPerlu: canSeeInbox(user),
          perluCount: v.perluCount,
          perluRoleLabel: v.perluRoleLabel,
          gotoPerlu: v.gotoPerlu,
          perluEmpty: v.perluCount === 0,
          perluHasRows: v.perluCount > 0,
          perluTop: v.perluTop,
          chart: s ? chartGeometry(s.revenueVsCogs) : EMPTY_CHART,
          reorderCount: s?.reorderAlerts.length ?? 0,
          reorderAlerts: (s?.reorderAlerts ?? []).map((r) => {
            const b = reorderBadge(r.status);
            return {
              name: r.code + ' · ' + r.name,
              qty: formatQty(r.qty),
              min: formatQty(r.reorderPoint),
              status: b.label,
              iconStyle: 'width:9px; height:9px; border-radius:50%; flex-shrink:0; background:' + b.dot + ';',
              badgeStyle: 'flex-shrink:0; font-size:11px; font-weight:600; padding:3px 9px; border-radius:5px; background:' + b.bg + '; color:' + b.fg + ';',
            };
          }),
          reorderEmpty: !!s && s.reorderAlerts.length === 0,
          gotoInventory: can('inventory') ? () => logic.navigate('inventory') : null,
          topItems: (s?.topMovers ?? []).map((t, i) => ({
            code: t.code,
            name: t.name,
            qty: formatQty(t.qtyOut),
            rowStyle: 'border-top:1px solid #F1F5F9; background:' + (i % 2 ? '#FCFDFE' : '#fff') + ';',
          })),
          topEmpty: !!s && s.topMovers.length === 0,
        }}
      />
    </>
  );
}
