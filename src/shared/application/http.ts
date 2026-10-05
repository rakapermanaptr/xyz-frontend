/**
 * Port every HTTP repository is written against. The concrete client (src/api/client.ts) handles
 * base URL, Bearer token, refresh-and-retry, error mapping and the special headers.
 */
export interface RequestOptions {
  query?: object;
  body?: unknown;
  /** Optimistic lock: `version` from the last GET (sent as If-Match). */
  ifMatch?: number | string;
  /** Same key for every retry of one user intent. */
  idempotencyKey?: string;
  signal?: AbortSignal;
}

export interface HttpPort {
  get<T>(path: string, opts?: RequestOptions): Promise<T>;
  post<T>(path: string, opts?: RequestOptions): Promise<T>;
  put<T>(path: string, opts?: RequestOptions): Promise<T>;
  delete<T>(path: string, opts?: RequestOptions): Promise<T>;
}
