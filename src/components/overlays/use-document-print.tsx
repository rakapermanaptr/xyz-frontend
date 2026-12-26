import { useState, type ReactNode } from 'react';
import { useFeedback } from '../../app/feedback';
import { userMessage } from '../../shared/application';
import { formatInstant, type PrintDocument } from '../../shared/domain';
import { DocumentPrint } from './DocumentPrint';

/** "Cetak" on a document page: loads the current print data, then opens the preview. Render `preview` next to the page. */
export function useDocumentPrint(load: () => Promise<PrintDocument>): { onPrint: () => void; preview: ReactNode } {
  const feedback = useFeedback();
  const [printing, setPrinting] = useState<{ doc: PrintDocument; at: string } | null>(null);
  return {
    onPrint: () =>
      void load()
        .then((doc) => setPrinting({ doc, at: formatInstant(new Date().toISOString()) }))
        .catch((e: unknown) => feedback.toast(userMessage(e), 'error')),
    preview: printing && <DocumentPrint doc={printing.doc} printedAt={printing.at} onClose={() => setPrinting(null)} />,
  };
}
