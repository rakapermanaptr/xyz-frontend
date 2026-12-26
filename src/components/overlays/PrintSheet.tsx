import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { safeFileName } from '../../shared/domain';
import { useFitScale } from '../../shared/ui/breakpoints';

const TOOLBAR_BTN: CSSProperties = { color: '#fff', borderRadius: 8, padding: '8px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' };

interface Props {
  title: string;
  fileName: string;
  landscape?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A4 preview; "Simpan sebagai PDF" in the browser's print dialog makes the file. Long content runs over several pages. */
export function PrintSheet({ title, fileName, landscape = false, onClose, children }: Props) {
  const paperWidth = landscape ? 1123 : 794;
  const scale = useFitScale(paperWidth, 24);
  // The browser proposes the page title as the PDF's file name.
  useEffect(() => {
    const before = document.title;
    document.title = safeFileName(fileName);
    return () => {
      document.title = before;
    };
  }, [fileName]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Outside the app shell: the shell is one screen high and would cut a long document to a single page.
  return createPortal(
    <div
      id="do-print-overlay"
      role="dialog"
      aria-label={`Pratinjau cetak ${title}`}
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,28,46,.55)', zIndex: 130, overflow: 'auto', padding: '32px 0', fontFamily: 'Inter,-apple-system,BlinkMacSystemFont,sans-serif', color: '#1E293B' }}
    >
      <style>{`@page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 12mm; } @media print { #root { display: none !important; } #do-print-doc { padding: 0 !important; } #do-print-doc tr, #do-print-doc .print-keep { break-inside: avoid; } }`}</style>
      <div
        id="do-print-toolbar"
        className="print-toolbar"
        style={{ position: 'sticky', top: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, maxWidth: paperWidth, margin: '0 auto 16px', padding: '0 4px' }}
      >
        <span style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 500 }}>Pratinjau {title} · A4</span>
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
        {children}
      </div>
    </div>,
    document.body,
  );
}
