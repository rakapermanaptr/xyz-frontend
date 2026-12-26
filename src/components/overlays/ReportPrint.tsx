import { useEffect, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { reportCellText, reportColumnGroups, safeFileName, type ReportTable } from '../../shared/domain';
import { useFitScale } from '../../shared/ui/breakpoints';

const TOOLBAR_BTN: CSSProperties = { color: '#fff', borderRadius: 8, padding: '8px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };

/** A4 print preview of a report; "Simpan sebagai PDF" in the browser's print dialog makes the file. */
export function ReportPrint({ report, companyName, printedAt, onClose }: { report: ReportTable; companyName: string; printedAt: string; onClose: () => void }) {
  const paperWidth = report.landscape ? 1123 : 794;
  const scale = useFitScale(paperWidth, 24);
  // The browser proposes the page title as the PDF's file name.
  useEffect(() => {
    const before = document.title;
    document.title = safeFileName(report.fileName);
    return () => {
      document.title = before;
    };
  }, [report.fileName]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const small = report.landscape;
  const cell: CSSProperties = { padding: small ? '3px 5px' : '5px 8px', borderBottom: '1px solid #E2E8F0', verticalAlign: 'top' };
  const isText = (i: number) => ['text', 'date'].includes(report.columns[i].kind);
  const grouped = report.columns.some((c) => c.group);
  const total = report.columns.reduce((n, c) => n + c.width, 0);

  // Outside the app shell: the shell is one screen high and would cut a long report to a single page.
  return createPortal(
    <div
      id="do-print-overlay"
      role="dialog"
      aria-label={`Pratinjau cetak ${report.title}`}
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,28,46,.55)', zIndex: 130, overflow: 'auto', padding: '32px 0', fontFamily: 'Inter,-apple-system,BlinkMacSystemFont,sans-serif', color: '#1E293B' }}
    >
      <style>{`@page { size: A4 ${report.landscape ? 'landscape' : 'portrait'}; margin: 12mm; } @media print { #root { display: none !important; } #do-print-doc { padding: 0 !important; } #do-print-doc tr { break-inside: avoid; } }`}</style>
      <div
        id="do-print-toolbar"
        className="print-toolbar"
        style={{ position: 'sticky', top: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, maxWidth: paperWidth, margin: '0 auto 16px', padding: '0 4px' }}
      >
        <span style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 500 }}>Pratinjau {report.title} · A4</span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ ...TOOLBAR_BTN, background: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.22)' }}>
            Tutup
          </button>
          <button onClick={() => window.print()} style={{ ...TOOLBAR_BTN, background: '#3B5BF6', border: 'none' }}>
            Cetak / Simpan PDF
          </button>
        </div>
      </div>
      <div id="do-print-doc" style={{ width: paperWidth, boxSizing: 'border-box', margin: '0 auto', background: '#fff', padding: 40, zoom: scale }}>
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
      </div>
    </div>,
    document.body,
  );
}
