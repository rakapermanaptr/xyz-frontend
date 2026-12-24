import { useState } from 'react';
import { userMessage } from '../../../shared/application';
import { formatRupiah } from '../../../shared/domain';
import type { PrintBundlePanelVals } from '../../../components/overlays/PrintBundlePanel';
import { bundledLines, hideInto, layoutOf, sameLayout, toggleParent, type PrintLayout, type PrintLine, type PrintRow } from '../domain/print-bundle';

const NONE: PrintLayout = { parents: [], hidden: {} };

/**
 * Bundling state of a print preview: the saved layout until the user changes something. Printing
 * saves first, so a reprint always matches the PDF the customer got.
 */
export function usePrintBundling<T extends PrintLine & { absentPrintParent?: string | null }>(lines: T[], canEdit: boolean, save: (layout: PrintLayout) => Promise<void>) {
  const saved = layoutOf(lines);
  const [draft, setDraft] = useState<PrintLayout | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const layout = draft ?? saved;
  const dirty = !sameLayout(layout, saved);
  const change = (next: PrintLayout) => {
    setError(null);
    setDraft(next);
  };

  async function commit(): Promise<boolean> {
    if (busy) return false;
    if (!dirty) return true;
    setBusy(true);
    setError(null);
    try {
      await save(layout);
      setDraft(null);
      return true;
    } catch (e) {
      setError(userMessage(e));
      setOpen(true);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const panel: PrintBundlePanelVals | null =
    canEdit && open
      ? {
          items: lines.map((l) => ({
            code: l.itemCode,
            name: l.itemName,
            amount: formatRupiah(l.amount),
            isParent: layout.parents.includes(l.itemCode),
            hiddenInto: layout.hidden[l.itemCode] ?? null,
            warning: l.absentPrintParent ? `Di quotation digabung ke ${l.absentPrintParent}, yang tidak ada di invoice ini.` : '',
          })),
          parents: lines.filter((l) => layout.parents.includes(l.itemCode)).map((l) => ({ code: l.itemCode, name: l.itemName })),
          dirty,
          canReset: layout.parents.length > 0,
          busy,
          error,
          onParent: (code) => change(toggleParent(layout, code)),
          onHide: (code, parent) => change(hideInto(layout, code, parent)),
          onReset: () => change(NONE),
          onSave: () => void commit(),
          onClose: () => setOpen(false),
        }
      : null;

  return {
    rows: bundledLines(lines, layout) as PrintRow<T>[],
    panel,
    /** Undefined when the user may not change the bundling, or there is nothing to bundle. */
    openPanel: canEdit && !open && lines.length > 1 ? () => setOpen(true) : undefined,
    print: async () => {
      if (await commit()) window.print();
    },
  };
}

/** "2 item digabung di PDF: Baut, Kabel", or "" without bundling. */
export function bundlingNote(lines: PrintLine[]): string {
  const hidden = lines.filter((l) => l.printParent);
  return hidden.length ? `${hidden.length} item digabung ke item induk di PDF: ${hidden.map((l) => l.itemName).join(', ')}.` : '';
}
