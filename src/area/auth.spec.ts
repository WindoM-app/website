import { describe, expect, it, vi } from 'vitest';
import { createAuth, HINT_KEY } from './auth';
import { ApiError } from './errors';

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe('auth.refresh', () => {
  it('is single-flight: concurrent callers share one POST', async () => {
    let release!: (r: Response) => void;
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => (release = resolve)));
    const auth = createAuth({ baseUrl: 'https://api.test', fetch: fetchMock as never, storage: memory() });

    const calls = [auth.refresh(), auth.refresh(), auth.ensure()];
    expect(fetchMock).toHaveBeenCalledTimes(1);
    release(ok({ accessToken: 'T1' }));
    expect(await Promise.all(calls)).toEqual(['T1', 'T1', 'T1']);
    expect(auth.token).toBe('T1');
    expect(auth.status).toBe('authed');

    // After it settles, the next refresh is a new request.
    fetchMock.mockResolvedValueOnce(ok({ accessToken: 'T2' }));
    expect(await auth.refresh()).toBe('T2');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('posts a JSON body with the cookie, to /auth/refresh', async () => {
    const fetchMock = vi.fn(async () => ok({ accessToken: 'T' }));
    const auth = createAuth({ baseUrl: 'https://api.test/', fetch: fetchMock as never, storage: memory() });
    await auth.refresh();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.test/auth/refresh');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(init.body).toBe('{}');
  });

  it('a 401 means signed out: token null, hint cleared, no throw', async () => {
    const storage = memory({ [HINT_KEY]: '1' });
    const fetchMock = vi.fn(async () => ok({ statusCode: 401, message: 'No refresh token' }, 401));
    const auth = createAuth({ baseUrl: 'https://api.test', fetch: fetchMock as never, storage });
    expect(await auth.refresh()).toBeNull();
    expect(auth.status).toBe('anon');
    expect(storage.getItem(HINT_KEY)).toBeNull();
  });

  it('offline is not signed out: it rejects and keeps the state', async () => {
    const fetchMock = vi.fn<() => Promise<Response>>(async () => {
      throw new TypeError('Failed to fetch');
    });
    const auth = createAuth({ baseUrl: 'https://api.test', fetch: fetchMock as never, storage: memory() });
    await expect(auth.refresh()).rejects.toMatchObject({ status: 0 });
    expect(auth.status).toBe('unknown');
    // And the failed flight is cleared, so a retry is a fresh request.
    fetchMock.mockResolvedValueOnce(ok({ accessToken: 'T' }));
    expect(await auth.refresh()).toBe('T');
  });
});

describe('auth.bootstrap', () => {
  it('makes no request for a visitor who never signed in here', async () => {
    const fetchMock = vi.fn();
    const auth = createAuth({ baseUrl: 'https://api.test', fetch: fetchMock as never, storage: memory() });
    expect(await auth.bootstrap()).toBe('anon');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refreshes silently when this browser has signed in before', async () => {
    const fetchMock = vi.fn(async () => ok({ accessToken: 'T' }));
    const auth = createAuth({
      baseUrl: 'https://api.test',
      fetch: fetchMock as never,
      storage: memory({ [HINT_KEY]: '1' }),
    });
    expect(await auth.bootstrap()).toBe('authed');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('auth sign-in and out', () => {
  it('login keeps the token in memory and writes only a boolean hint', async () => {
    const storage = memory();
    const setItem = vi.spyOn(storage, 'setItem');
    const auth = createAuth({
      baseUrl: 'https://api.test',
      fetch: (async () => ok({ accessToken: 'SECRET' })) as never,
      storage,
    });
    await auth.login('a@b.co', 'pw');
    expect(auth.token).toBe('SECRET');
    expect(setItem).toHaveBeenCalledWith(HINT_KEY, '1');
    expect(JSON.stringify(setItem.mock.calls)).not.toContain('SECRET');
  });

  it('register reports whether the verification mail went out', async () => {
    const auth = createAuth({
      baseUrl: 'https://api.test',
      fetch: (async () => ok({ accessToken: 'T', emailSent: true })) as never,
      storage: memory(),
    });
    expect(await auth.register('a@b.co', 'password1', 'Dana')).toEqual({ emailSent: true });
  });

  it('a wrong password surfaces the 401 as ApiError', async () => {
    const auth = createAuth({
      baseUrl: 'https://api.test',
      fetch: (async () => ok({ statusCode: 401, message: 'Invalid email or password' }, 401)) as never,
      storage: memory(),
    });
    await expect(auth.login('a@b.co', 'x')).rejects.toBeInstanceOf(ApiError);
    expect(auth.status).toBe('unknown');
  });

  it('logout forgets the session even when the server cannot be reached', async () => {
    const auth = createAuth({
      baseUrl: 'https://api.test',
      fetch: vi
        .fn()
        .mockResolvedValueOnce(ok({ accessToken: 'T' }))
        .mockRejectedValueOnce(new TypeError('offline')) as never,
      storage: memory(),
    });
    await auth.login('a@b.co', 'pw');
    await auth.logout();
    expect(auth.token).toBeNull();
    expect(auth.status).toBe('anon');
  });

  it('googleStart refuses an address that is not Google', async () => {
    const auth = createAuth({
      baseUrl: 'https://api.test',
      fetch: (async () => ok({ authUrl: 'https://evil.example/phish' })) as never,
      storage: memory(),
    });
    await expect(auth.googleStart('https://windom.app/signin', 'c')).rejects.toMatchObject({ code: 'BAD_AUTH_URL' });
  });

  it("googleStart sends the PKCE challenge and returns Google's URL", async () => {
    const fetchMock = vi.fn(async () => ok({ authUrl: 'https://accounts.google.com/o/oauth2/v2/auth?x=1' }));
    const auth = createAuth({ baseUrl: 'https://api.test', fetch: fetchMock as never, storage: memory() });
    const url = await auth.googleStart('https://windom.app/signin', 'CHAL');
    expect(url).toContain('accounts.google.com');
    const called = (fetchMock.mock.calls[0] as unknown as [string])[0];
    expect(called).toContain('codeChallenge=CHAL');
    expect(called).toContain('codeChallengeMethod=S256');
  });
});

describe('sign-out in another tab', () => {
  const setup = () => {
    const storage = memory();
    const events = new EventTarget();
    const fetchMock = vi.fn(async () => ok({ accessToken: 'T' }));
    const auth = createAuth({ baseUrl: 'https://api.test', fetch: fetchMock as never, storage, events });
    const fire = (key: string | null, newValue: string | null) =>
      events.dispatchEvent(Object.assign(new Event('storage'), { key, newValue }));
    return { auth, fire, fetchMock, storage };
  };

  it('signs this tab out and tells the listeners when the hint is removed', async () => {
    const { auth, fire, fetchMock } = setup();
    await auth.login('a@b.co', 'password1');
    const listener = vi.fn();
    auth.subscribe(listener);
    fire(HINT_KEY, null);
    expect(auth.status).toBe('anon');
    expect(auth.token).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('also on localStorage.clear(), and ignores other keys and a sign-in', async () => {
    const { auth, fire } = setup();
    await auth.login('a@b.co', 'password1');
    fire('windom-locale', null);
    fire(HINT_KEY, '1');
    expect(auth.status).toBe('authed');
    fire(null, null);
    expect(auth.status).toBe('anon');
  });

  it('a refresh answered after the sign-out does not bring the session back', async () => {
    let release!: (r: Response) => void;
    const { auth, fire, fetchMock, storage } = setup();
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => (release = resolve)));
    const pending = auth.refresh();
    fire(HINT_KEY, null);
    release(ok({ accessToken: 'LATE' }));
    expect(await pending).toBeNull();
    expect(auth.status).toBe('anon');
    expect(auth.token).toBeNull();
    expect(storage.getItem(HINT_KEY)).toBeNull();
  });

  it('a failing refresh that started before a sign-in does not undo it', async () => {
    let release!: (r: Response) => void;
    const { auth, fetchMock } = setup();
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => (release = resolve)));
    const pending = auth.refresh();
    await auth.login('a@b.co', 'password1');
    release(ok({ message: 'No refresh token' }, 401));
    expect(await pending).toBe('T');
    expect(auth.status).toBe('authed');
  });
});
