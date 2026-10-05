import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppError } from '../shared/application';
import { ApiClient, toAppError } from './client';

const BASE = 'http://api.test/api/v1';
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function makeClient(overrides: Partial<ConstructorParameters<typeof ApiClient>[0]> = {}) {
  let token: string | null = 'tok-1';
  const config = {
    baseUrl: BASE + '/',
    getAccessToken: () => token,
    refresh: vi.fn(async () => {
      token = 'tok-2';
      return token;
    }),
    onUnauthenticated: vi.fn(),
    onRequestId: vi.fn(),
    ...overrides,
  };
  return { client: new ApiClient(config), config, setToken: (t: string | null) => (token = t) };
}

describe('ApiClient', () => {
  it('sends Bearer, JSON body, query string and include credentials', async () => {
    let seen: Request | undefined;
    server.use(
      http.post(`${BASE}/customers`, async ({ request }) => {
        seen = request.clone();
        return HttpResponse.json({ code: 'C-00006' }, { status: 201, headers: { 'X-Request-Id': 'req-9' } });
      }),
    );
    const { client, config } = makeClient();
    const res = await client.post<{ code: string }>('/customers', {
      body: { name: 'Baru' },
      query: { q: 'a b', page: 2, empty: '', none: undefined },
    });
    expect(res).toEqual({ code: 'C-00006' });
    expect(seen!.headers.get('authorization')).toBe('Bearer tok-1');
    expect(seen!.headers.get('content-type')).toBe('application/json');
    expect(new URL(seen!.url).search).toBe('?q=a+b&page=2');
    expect(await seen!.json()).toEqual({ name: 'Baru' });
    expect(seen!.credentials).toBe('include');
    expect(config.onRequestId).toHaveBeenCalledWith('req-9');
  });

  it('sends If-Match and Idempotency-Key when given', async () => {
    let headers: Headers | undefined;
    server.use(
      http.put(`${BASE}/purchase-orders/PO-1`, ({ request }) => {
        headers = request.headers;
        return HttpResponse.json({});
      }),
    );
    await makeClient().client.put('/purchase-orders/PO-1', { body: {}, ifMatch: 3, idempotencyKey: 'k-1' });
    expect(headers!.get('if-match')).toBe('3');
    expect(headers!.get('idempotency-key')).toBe('k-1');
  });

  it('returns undefined for 204', async () => {
    server.use(http.delete(`${BASE}/accounts/1-1000`, () => new HttpResponse(null, { status: 204 })));
    await expect(makeClient().client.delete('/accounts/1-1000')).resolves.toBeUndefined();
  });

  it('on 401 refreshes once, then retries the original request with the new token', async () => {
    const auths: (string | null)[] = [];
    server.use(
      http.get(`${BASE}/items`, ({ request }) => {
        const a = request.headers.get('authorization');
        auths.push(a);
        return a === 'Bearer tok-2'
          ? HttpResponse.json({ data: [] })
          : HttpResponse.json({ error: { code: 'UNAUTHENTICATED', message: 'Sesi habis' } }, { status: 401 });
      }),
    );
    const { client, config } = makeClient();
    await expect(client.get('/items')).resolves.toEqual({ data: [] });
    expect(auths).toEqual(['Bearer tok-1', 'Bearer tok-2']);
    expect(config.refresh).toHaveBeenCalledTimes(1);
    expect(config.onUnauthenticated).not.toHaveBeenCalled();
  });

  it('ends the session when refresh fails', async () => {
    server.use(http.get(`${BASE}/items`, () => HttpResponse.json({ error: { code: 'UNAUTHENTICATED', message: 'x' } }, { status: 401 })));
    const { client, config } = makeClient({ refresh: vi.fn(async () => null) });
    await expect(client.get('/items')).rejects.toMatchObject({ status: 401 });
    expect(config.onUnauthenticated).toHaveBeenCalledTimes(1);
  });

  it('ends the session when the retried request is still 401 (deactivated account)', async () => {
    server.use(http.get(`${BASE}/items`, () => HttpResponse.json({ error: { code: 'UNAUTHENTICATED', message: 'x' } }, { status: 401 })));
    const { client, config } = makeClient();
    await expect(client.get('/items')).rejects.toMatchObject({ status: 401 });
    expect(config.refresh).toHaveBeenCalledTimes(1);
    expect(config.onUnauthenticated).toHaveBeenCalledTimes(1);
  });

  it('never attaches a token nor retries on auth endpoints', async () => {
    let auth: string | null = 'unset';
    server.use(
      http.post(`${BASE}/auth/login`, ({ request }) => {
        auth = request.headers.get('authorization');
        return HttpResponse.json({ error: { code: 'UNAUTHENTICATED', message: 'Email atau kata sandi salah' } }, { status: 401 });
      }),
    );
    const { client, config } = makeClient();
    await expect(client.post('/auth/login', { body: {} })).rejects.toMatchObject({ message: 'Email atau kata sandi salah' });
    expect(auth).toBeNull();
    expect(config.refresh).not.toHaveBeenCalled();
  });

  it('does not refresh for non-401 errors', async () => {
    server.use(http.get(`${BASE}/x`, () => HttpResponse.json({ error: { code: 'FORBIDDEN', message: 'Akses ditolak' } }, { status: 403 })));
    const { client, config } = makeClient();
    await expect(client.get('/x')).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' });
    expect(config.refresh).not.toHaveBeenCalled();
  });

  it('maps the error envelope including field details', async () => {
    server.use(
      http.post(`${BASE}/customers`, () =>
        HttpResponse.json(
          { error: { code: 'VALIDATION_ERROR', message: 'Data tidak valid', details: [{ field: 'lines[0].qty', message: 'wajib' }, 'junk'] } },
          { status: 400 },
        ),
      ),
    );
    const err = await makeClient().client.post('/customers', { body: {} }).catch((e) => e);
    expect(err).toBeInstanceOf(AppError);
    expect(err).toMatchObject({ status: 400, code: 'VALIDATION_ERROR', details: [{ field: 'lines[0].qty', message: 'wajib' }] });
  });

  it('maps non-JSON server errors and keeps the request id as trace', async () => {
    server.use(http.get(`${BASE}/boom`, () => new HttpResponse('oops', { status: 502, headers: { 'X-Request-Id': 'r-1' } })));
    await expect(makeClient().client.get('/boom')).rejects.toMatchObject({ status: 502, code: 'INTERNAL_ERROR', traceId: 'r-1' });
  });

  it('turns network failures into NETWORK_ERROR', async () => {
    server.use(http.get(`${BASE}/down`, () => HttpResponse.error()));
    await expect(makeClient().client.get('/down')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });

  it('lets aborts through untouched', async () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    const client = new ApiClient({
      baseUrl: BASE,
      getAccessToken: () => null,
      refresh: async () => null,
      onUnauthenticated: () => {},
      fetch: async () => {
        throw abort;
      },
    });
    await expect(client.get('/x')).rejects.toBe(abort);
  });
});

describe('toAppError', () => {
  it('falls back to generic codes and messages', () => {
    expect(toAppError(418, undefined)).toMatchObject({ code: 'HTTP_418', message: 'Permintaan gagal (418).' });
    expect(toAppError(500, { error: { code: 'INTERNAL_ERROR', message: 'x', traceId: 't-1' } }, 'r-2').traceId).toBe('t-1');
  });
});
