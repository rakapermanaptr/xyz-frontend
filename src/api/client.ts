import { AppError, type FieldIssue, type HttpPort, type RequestOptions } from '../shared/application';

export interface ApiClientConfig {
  /** e.g. `http://localhost:3000/api/v1` (VITE_API_URL). */
  baseUrl: string;
  /** Access token held in memory by the session store. */
  getAccessToken: () => string | null;
  /**
   * Single-flight refresh. Resolves the new access token, or `null` when the refresh cookie is
   * gone/invalid (the user must log in again).
   */
  refresh: () => Promise<string | null>;
  /** Called once a request is definitively unauthenticated (refresh also failed). */
  onUnauthenticated: () => void;
  /** Last `X-Request-Id` seen, for error logging. */
  onRequestId?: (id: string) => void;
  fetch?: typeof fetch;
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

/** Paths that must never carry a Bearer token nor trigger refresh-and-retry. */
const AUTH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

/**
 * The only place the frontend talks HTTP. Applies every API convention once:
 * credentials: 'include', Bearer, 401 → refresh once → retry, error envelope → AppError,
 * If-Match and Idempotency-Key headers.
 */
export class ApiClient implements HttpPort {
  private readonly doFetch: typeof fetch;

  private readonly config: ApiClientConfig;

  constructor(config: ApiClientConfig) {
    this.config = config;
    this.doFetch = config.fetch ?? ((...args) => globalThis.fetch(...args));
  }

  get<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('GET', path, opts);
  }
  post<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('POST', path, opts);
  }
  put<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('PUT', path, opts);
  }
  delete<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', path, opts);
  }

  async request<T>(method: Method, path: string, opts: RequestOptions = {}): Promise<T> {
    const isAuthPath = AUTH_PATHS.includes(path);
    const token = isAuthPath ? null : this.config.getAccessToken();
    try {
      return await this.send<T>(method, path, opts, token);
    } catch (e) {
      if (isAuthPath || !(e instanceof AppError) || e.status !== 401) throw e;
      const fresh = await this.config.refresh();
      if (!fresh) {
        this.config.onUnauthenticated();
        throw e;
      }
      try {
        return await this.send<T>(method, path, opts, fresh);
      } catch (retryError) {
        // Token valid but still 401 (e.g. account just deactivated): treat as session end.
        if (retryError instanceof AppError && retryError.status === 401) this.config.onUnauthenticated();
        throw retryError;
      }
    }
  }

  private async send<T>(method: Method, path: string, opts: RequestOptions, token: string | null): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (opts.ifMatch !== undefined) headers['If-Match'] = String(opts.ifMatch);
    if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;

    let res: Response;
    try {
      res = await this.doFetch(this.url(path, opts.query), {
        method,
        headers,
        body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
        credentials: 'include',
        signal: opts.signal,
      });
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') throw e;
      throw AppError.network();
    }

    const requestId = res.headers.get('X-Request-Id');
    if (requestId) this.config.onRequestId?.(requestId);

    if (res.status === 204) return undefined as T;
    const text = await res.text();
    const payload = text ? safeJson(text) : undefined;
    if (!res.ok) throw toAppError(res.status, payload, requestId);
    return payload as T;
  }

  private url(path: string, query?: object): string {
    const base = this.config.baseUrl.replace(/\/+$/, '');
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v === undefined || v === null || v === '') continue;
      qs.append(k, String(v));
    }
    const s = qs.toString();
    return base + path + (s ? `?${s}` : '');
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

interface ErrorEnvelope {
  error?: { code?: string; message?: string; details?: unknown; traceId?: string };
}

function toFieldIssue(d: Record<string, unknown>): FieldIssue {
  const { field, message, ...rest } = d;
  const meta = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => typeof v === 'string' || typeof v === 'number').map(([k, v]) => [k, String(v)]),
  );
  return {
    field: field == null ? '' : String(field),
    message: String(message ?? ''),
    ...(Object.keys(meta).length ? { meta } : {}),
  };
}

/** `{ error: { code, message, details, traceId } }` → AppError. */
export function toAppError(status: number, payload: unknown, requestId?: string | null): AppError {
  const err = (payload as ErrorEnvelope | undefined)?.error;
  const details: FieldIssue[] = Array.isArray(err?.details)
    ? err.details.filter((d): d is Record<string, unknown> => typeof d === 'object' && d !== null).map(toFieldIssue)
    : [];
  return new AppError(
    status,
    err?.code ?? (status >= 500 ? 'INTERNAL_ERROR' : `HTTP_${status}`),
    err?.message ?? (status >= 500 ? 'Terjadi kesalahan pada server.' : `Permintaan gagal (${status}).`),
    details,
    err?.traceId ?? requestId ?? undefined,
  );
}
