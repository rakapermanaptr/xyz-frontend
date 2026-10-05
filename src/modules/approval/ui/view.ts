import type { StepState, TimelineEntry, TimelineTone } from '../domain/approval';

const DOT: Record<TimelineTone, string> = {
  created: '#64748B',
  submit: '#1D4ED8',
  approve: '#16A34A',
  final: '#3B5BF6',
  reject: '#DC2626',
  resubmit: '#D97706',
};

/** Stepper rows in the shape the legacy detail views render (`steps`). */
export function stepRows(steps: { label: string; state: StepState }[]) {
  return steps.map((s, i) => {
    const isLast = i === steps.length - 1;
    const rejected = s.state === 'rejected';
    const done = s.state === 'done';
    const cur = s.state === 'current';
    const [bg, fg, bd] = rejected
      ? ['#FEE2E2', '#DC2626', '#FCA5A5']
      : done
        ? ['#3B5BF6', '#fff', '#3B5BF6']
        : cur
          ? ['#EEF2FF', '#3B5BF6', '#3B5BF6']
          : ['#fff', '#94A3B8', '#E2E8F0'];
    return {
      label: s.label,
      icon: done ? '✓' : rejected ? '✕' : String(i + 1),
      hasConnector: !isLast,
      wrapStyle: isLast ? 'flex:0 0 auto;' : 'flex:1;',
      circleStyle:
        "width:28px; height:28px; border-radius:50%; flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; font-family:'JetBrains Mono',monospace; background:" +
        bg + '; color:' + fg + '; border:2px solid ' + bd + ';',
      labelStyle:
        'font-size:12.5px; font-weight:' + (done || cur ? '600' : '500') + '; white-space:nowrap; color:' + (!rejected && (done || cur) ? '#1E293B' : '#94A3B8') + ';',
      connectorStyle:
        'flex:1; height:2px; border-radius:2px; margin:0 12px; min-width:18px; background:' + (done ? '#3B5BF6' : '#E2E8F0') + ';',
    };
  });
}

/** Activity-log rows (`log`) of the legacy detail views. */
export function logRows(entries: TimelineEntry[]) {
  return entries.map((e, i) => ({
    title: e.title,
    who: e.who,
    when: e.when,
    dotStyle:
      'width:10px; height:10px; border-radius:50%; flex-shrink:0; margin-top:3px; background:' + DOT[e.tone] + '; box-shadow:0 0 0 3px ' + DOT[e.tone] + '22;',
    lineStyle: 'width:2px; flex:1; background:' + (i < entries.length - 1 ? '#E2E8F0' : 'transparent') + '; margin-top:2px;',
  }));
}
