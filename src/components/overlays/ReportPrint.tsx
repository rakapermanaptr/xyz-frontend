import type { CSSProperties } from 'react';
import { reportCellText, reportColumnGroups, type ReportTable } from '../../shared/domain';
import { PrintSheet } from './PrintSheet';

/** A4 print preview of a report. */
export function ReportPrint({ report, companyName, printedAt, onClose }: { report: ReportTable; companyName: string; printedAt: string; onClose: () => void }) {
  const small = report.landscape;
  const cell: CSSProperties = { padding: small ? '3px 5px' : '5px 8px', borderBottom: '1px solid #E2E8F0', verticalAlign: 'top' };
  const isText = (i: number) => ['text', 'date'].includes(report.columns[i].kind);
  const grouped = report.columns.some((c) => c.group);
  const total = report.columns.reduce((n, c) => n + c.width, 0);

  return (
    <PrintSheet title={report.title} fileName={report.fileName} landscape={report.landscape} onClose={onClose}>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{companyName}</div>
      <h1 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 600 }}>{report.title}</h1>
      <div style={{ margin: '2px 0 14px', fontSize: 12, color: '#64748B' }}>{report.subtitle}</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: small ? 8.5 : 11.5 }}>
        <colgroup>
          {report.columns.map((c, i) => (
            <col key={i} style={{ width: `${(c.width / total) * 100}%` }} />
          ))}
        </colgroup>
        <thead style={{ background: '#F1F5F9' }}>
          {grouped && (
            <tr>
              {reportColumnGroups(report.columns).map((g, i) => (
                <th key={i} colSpan={g.span} style={{ ...cell, textAlign: 'center', fontWeight: 600 }}>
                  {g.label}
                </th>
              ))}
            </tr>
          )}
          <tr>
            {report.columns.map((c, i) => (
              <th key={i} style={{ ...cell, textAlign: isText(i) ? 'left' : 'right', fontWeight: 600 }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {report.rows.map((r, n) => (
            <tr key={n} style={r.style === 'normal' ? undefined : { fontWeight: 600, background: r.style === 'total' ? '#F8FAFC' : undefined }}>
              {report.columns.map((c, i) => (
                <td key={i} style={{ ...cell, textAlign: isText(i) ? 'left' : 'right', overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' }}>
                  {reportCellText(c.kind, r.cells[i] ?? null)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 12, fontSize: 10, color: '#64748B' }}>Dicetak {printedAt}</div>
    </PrintSheet>
  );
}
