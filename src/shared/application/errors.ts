export interface FieldIssue {
  /** Path in the request body, e.g. `lines[0].qty`; empty when the detail is not about a field. */
  field: string;
  message: string;
  /** Any other values the server attached (e.g. `available`, `exceededBy`), as strings. */
  meta?: Record<string, string>;
}

/** Error raised by any gateway/repository. UI code only ever sees this type, never raw HTTP. */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: FieldIssue[];
  readonly traceId?: string;

  constructor(status: number, code: string, message: string, details: FieldIssue[] = [], traceId?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.traceId = traceId;
    this.name = 'AppError';
  }

  static network(): AppError {
    return new AppError(0, 'NETWORK_ERROR', 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.');
  }
}

export function isAppError(e: unknown): e is AppError {
  return e instanceof AppError;
}

/** How the UI reacts to an error (contract table "Error" in the integration plan). */
export type ErrorPresentation =
  | 'field' // 400: attach details[] to form fields
  | 'session' // 401: refresh already failed → login
  | 'forbidden' // 403: "Akses ditolak" page, never logout
  | 'not_found' // 404: "Tidak ditemukan" page
  | 'conflict' // 409 VERSION_CONFLICT: reload dialog
  | 'toast_refetch' // 409 INVALID_TRANSITION / DUPLICATE: toast + refetch
  | 'banner' // 422 business rules: banner above the form, keep form data
  | 'rate_limited' // 429
  | 'internal'; // 5xx / network: generic toast with traceId

export function presentError(e: Pick<AppError, 'status' | 'code'>): ErrorPresentation {
  switch (e.status) {
    case 400:
      return 'field';
    case 401:
      return 'session';
    case 403:
      return 'forbidden';
    case 404:
      return 'not_found';
    case 409:
      return e.code === 'VERSION_CONFLICT' ? 'conflict' : 'toast_refetch';
    case 422:
      return 'banner';
    case 429:
      return 'rate_limited';
    default:
      return 'internal';
  }
}

/** Message safe to show the user (server messages are already Indonesian). */
export function userMessage(e: unknown): string {
  if (!isAppError(e)) return 'Terjadi kesalahan tak terduga.';
  if (e.status === 429) return 'Terlalu banyak percobaan, coba lagi 1 menit lagi.';
  if (e.status >= 500 || e.status === 0) {
    return e.traceId ? `${e.message} (kode lacak: ${e.traceId})` : e.message;
  }
  if (e.code === 'VERSION_CONFLICT') return 'Dokumen sudah diubah orang lain. Muat ulang untuk melihat versi terbaru.';
  return e.message;
}

/** `details[]` keyed by field path, first message per field. */
export function fieldErrors(e: unknown): Record<string, string> {
  if (!isAppError(e) || e.status !== 400) return {};
  const out: Record<string, string> = {};
  for (const d of e.details) if (d.field && !(d.field in out)) out[d.field] = d.message || e.message;
  return out;
}
