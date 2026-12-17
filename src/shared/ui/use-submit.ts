import { useState } from 'react';
import { fieldErrors, isAppError, presentError, userMessage } from '../application';
import { liveFieldErrors } from './field-errors';

export interface Feedback {
  toast(msg: string, tone: 'success' | 'info' | 'error'): void;
  /** VERSION_CONFLICT: "Dokumen sudah diubah orang lain" dialog with a reload action. */
  conflict(onReload: () => void): void;
}

/**
 * Runs a command and routes its failure per the API error contract: 400 → field errors (form kept),
 * 422 → banner (form kept), 409 VERSION_CONFLICT → reload dialog, 409 other → toast + refetch,
 * everything else → toast. Double clicks while busy are ignored.
 */
export function useSubmit<A extends unknown[], R>(
  command: (...args: A) => Promise<R>,
  opts: {
    feedback: Feedback;
    onSuccess?: (result: R) => void;
    refetch?: () => void;
    /** Form field a 409 DUPLICATE belongs to (e.g. `code`); the API sends no details for it. */
    duplicateField?: string;
    /** The form being submitted: a field's error disappears as soon as the user changes that field. */
    values?: unknown;
  },
) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<unknown>(undefined);
  const [banner, setBanner] = useState<unknown>(null);

  async function run(...args: A): Promise<R | undefined> {
    if (busy) return undefined;
    setBusy(true);
    setErrors({});
    setSubmitted(opts.values);
    setBanner(null);
    try {
      const result = await command(...args);
      opts.onSuccess?.(result);
      return result;
    } catch (e) {
      const kind = isAppError(e) ? presentError(e) : 'internal';
      if (kind === 'field') {
        const fe = fieldErrors(e);
        setErrors(fe);
        if (Object.keys(fe).length === 0) setBanner(e);
        else opts.feedback.toast(userMessage(e), 'error');
      } else if (kind === 'banner') {
        setBanner(e);
      } else if (kind === 'toast_refetch' && opts.duplicateField && isAppError(e) && e.code === 'DUPLICATE') {
        setErrors({ [opts.duplicateField]: e.message });
      } else if (kind === 'conflict') {
        opts.feedback.conflict(() => opts.refetch?.());
      } else if (kind === 'toast_refetch') {
        opts.feedback.toast(userMessage(e), 'error');
        opts.refetch?.();
      } else if (kind !== 'session') {
        opts.feedback.toast(userMessage(e), 'error');
      }
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  return {
    run,
    busy,
    errors: liveFieldErrors(errors, submitted, opts.values),
    banner,
    clearBanner: () => setBanner(null),
  };
}
