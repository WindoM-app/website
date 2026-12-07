import { describe, expect, it, vi } from 'vitest';
import { createClient } from './api';
import { ApiError } from './errors';
import { messageFor, parseTags, safeNext } from './format';

const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function setup(responses: Response[], token: string | null = 'T0') {
  const queue = [...responses];
  const fetchMock = vi.fn(async () => queue.shift() ?? ok({}, 500));
  const state = { token };
  const auth = {
    get token() {
      return state.token;
    },
    ensure: vi.fn(async () => state.token),
    refresh: vi.fn(async () => {
      state.token = 'T1';
      return 'T1';
    }),
    clear: vi.fn(() => {
      state.token = null;
    }),
  };
  const client = createClient({ baseUrl: 'https://api.test', auth, fetch: fetchMock as never });
  return { client, fetchMock, auth };
}

const headersOf = (fetchMock: ReturnType<typeof vi.fn>, n = 0) =>
  (fetchMock.mock.calls[n] as unknown as [string, RequestInit])[1].headers as Record<string, string>;

describe('public calls', () => {
  it('builds the list query, drops empty parts, and sends no credentials or token', async () => {
    const { client, fetchMock } = setup([ok({ items: [], nextCursor: null })]);
    await client.listTemplates({ q: '  dark mode ', tag: '', sort: 'top', cursor: 'abc', limit: 24 });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.test/templates?q=dark+mode&sort=top&cursor=abc&limit=24');
    expect(init.credentials).toBe('omit');
    expect(headersOf(fetchMock).Authorization).toBeUndefined();
  });

  it('encodes ids in the path', async () => {
    const { client, fetchMock } = setup([ok({})]);
    await client.getTemplate('a/b c');
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe('https://api.test/templates/a%2Fb%20c');
  });

  it('turns an error body into ApiError with status and code', async () => {
    const { client } = setup([ok({ statusCode: 404, error: 'Not Found', message: 'nope' }, 404)]);
    await expect(client.getTemplate('x')).rejects.toMatchObject({ status: 404, message: 'nope' });
  });

  it('reports a network failure as status 0', async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    const client = createClient({
      baseUrl: 'https://api.test',
      auth: { token: null, ensure: async () => null, refresh: async () => null, clear: () => undefined },
      fetch: fetchMock as never,
    });
    await expect(client.getTemplate('x')).rejects.toMatchObject({ status: 0, code: 'NETWORK' });
  });
});

describe('authenticated calls', () => {
  it('sends the Bearer token', async () => {
    const { client, fetchMock } = setup([ok({ liked: true, likes: 5 })]);
    expect(await client.setLike('id1', true)).toEqual({ liked: true, likes: 5 });
    expect(headersOf(fetchMock).Authorization).toBe('Bearer T0');
    expect((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].method).toBe('PUT');
  });

  it('un-liking is DELETE', async () => {
    const { client, fetchMock } = setup([ok({ liked: false, likes: 4 })]);
    await client.setLike('id1', false);
    expect((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].method).toBe('DELETE');
  });

  it('on 401 refreshes once, retries with the new token, and succeeds', async () => {
    const { client, fetchMock, auth } = setup([ok({ message: 'expired' }, 401), ok({ id: 'u1', name: 'D' })]);
    expect(await client.me()).toEqual({ id: 'u1', name: 'D' });
    expect(auth.refresh).toHaveBeenCalledTimes(1);
    expect(headersOf(fetchMock, 1).Authorization).toBe('Bearer T1');
  });

  it('a 401 after the retry signs out instead of looping', async () => {
    const { client, fetchMock, auth } = setup([ok({}, 401), ok({}, 401)]);
    await expect(client.me()).rejects.toMatchObject({ status: 401, code: 'SIGNED_OUT' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(auth.clear).toHaveBeenCalledTimes(1);
  });

  it('with no token and no session it fails before any request', async () => {
    const { client, fetchMock } = setup([], null);
    await expect(client.me()).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('revoking a session expects 204 with no body', async () => {
    const { client } = setup([new Response(null, { status: 204 })]);
    await expect(client.revokeSession('s1')).resolves.toBeUndefined();
  });

  it('export returns the file as a Blob', async () => {
    const { client } = setup([new Response('{"a":1}', { status: 200 })]);
    const blob = await client.exportData();
    expect(await blob.text()).toBe('{"a":1}');
  });

  it('deleting the account sends the password in the body', async () => {
    const { client, fetchMock } = setup([new Response(null, { status: 204 })]);
    await client.deleteAccount('hunter22');
    expect((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body).toBe('{"password":"hunter22"}');
  });
});

describe('helpers', () => {
  it('safeNext only follows paths on this site', () => {
    expect(safeNext('/templates/abc', '/x')).toBe('/templates/abc');
    expect(safeNext('https://evil.example', '/x')).toBe('/x');
    expect(safeNext('//evil.example', '/x')).toBe('/x');
    expect(safeNext('/\\evil.example', '/x')).toBe('/x');
    expect(safeNext(null, '/x')).toBe('/x');
  });

  it('parseTags makes slugs the API accepts', () => {
    expect(parseTags('Dark Mode, focus,, focus, a, x-y-z, ÜBER')).toEqual(['dark', 'mode', 'focus', 'x-y-z', 'ber']);
    expect(parseTags('aa bb cc dd ee ff')).toHaveLength(5);
  });

  it('messageFor never echoes the server text', () => {
    expect(messageFor(new ApiError(0, 'x', 'NETWORK'), 'en')).toMatch(/connection/);
    expect(messageFor(new ApiError(403, 'secret detail', 'EMAIL_NOT_VERIFIED'), 'he')).toMatch(/אימייל/);
    expect(messageFor(new ApiError(500, 'stack trace'), 'en')).not.toMatch(/stack/);
  });
});
