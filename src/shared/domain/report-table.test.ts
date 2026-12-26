import { expect, it } from 'vitest';
import { reportCellText, reportColumnGroups, safeFileName, type ReportColumnKind } from './report-table';

it('formats cells for paper', () => {
  const t = (kind: ReportColumnKind, v: string | null) => reportCellText(kind, v);
  expect([t('rupiah', '1234567.50'), t('rupiah', '-1500.00'), t('rupiah', '-0.20'), t('rupiah', null), t('qty', '-2.50'), t('percent', '12.3'), t('text', 'a'), t('text', '')]).toEqual([
    '1.234.568',
    '(1.500)',
    '0',
    '',
    '-2,5',
    '12,3%',
    'a',
    '',
  ]);
  expect(t('date', '2026-06-07')).toContain('2026');
});

it('merges neighbouring columns of one group', () => {
  const c = (group?: string) => ({ label: 'x', kind: 'text' as const, width: 1, group });
  expect(reportColumnGroups([c(), c(), c('A'), c('A'), c('B')])).toEqual([
    { label: '', span: 1 },
    { label: '', span: 1 },
    { label: 'A', span: 2 },
    { label: 'B', span: 1 },
  ]);
});

it('safeFileName', () => expect(safeFileName(' a/b: "c"  d ')).toBe('a-b- -c- d'));
