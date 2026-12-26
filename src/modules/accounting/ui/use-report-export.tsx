import { useState, type ReactNode } from 'react';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { ReportPrint } from '../../../components/overlays/ReportPrint';
import { userMessage } from '../../../shared/application';
import { formatInstant, type ReportTable } from '../../../shared/domain';
import { useCompanyBrand } from '../../settings';

/** Export PDF / Export Excel for one report. Render `preview` next to the page. */
export function useReportExport(build: () => ReportTable): { onPdf: () => void; onExcel: () => void; preview: ReactNode } {
  const { services } = useApp();
  const feedback = useFeedback();
  const brand = useCompanyBrand();
  // The report is frozen when the preview opens, so a background refresh cannot change it mid-print.
  const [printing, setPrinting] = useState<{ report: ReportTable; at: string } | null>(null);
  return {
    onPdf: () => setPrinting({ report: build(), at: formatInstant(new Date().toISOString()) }),
    onExcel: () => void services.spreadsheet.downloadReport(build()).catch((e: unknown) => feedback.toast(userMessage(e), 'error')),
    preview: printing && <ReportPrint report={printing.report} companyName={brand.name} printedAt={printing.at} onClose={() => setPrinting(null)} />,
  };
}
