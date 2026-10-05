import type { HttpPort, RequestOptions } from '../shared/application';

/** Records every call and answers from a `METHOD /path` → response table (default `{}`). */
export function fakeHttp(responses: Record<string, unknown> = {}) {
  const calls: { method: string; path: string; opts?: RequestOptions }[] = [];
  const handle =
    (method: string) =>
    async <T,>(path: string, opts?: RequestOptions): Promise<T> => {
      calls.push({ method, path, opts });
      const r = responses[`${method} ${path}`];
      if (r instanceof Error) throw r;
      return (r ?? {}) as T;
    };
  const http: HttpPort = { get: handle('GET'), post: handle('POST'), put: handle('PUT'), delete: handle('DELETE') };
  return { http, calls, lines: () => calls.map((c) => `${c.method} ${c.path}`) };
}
