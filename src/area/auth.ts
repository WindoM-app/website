import { API_URL } from '../lib/site.ts';
import { ApiError, errorFrom, send } from './errors.ts';

/**
 * Sign-in state for the community area.
 *
 * The access token (15 minutes) lives in a module variable and nowhere else: not
 * localStorage, not a cookie the page can read, so script that reaches the page
 * later cannot lift a long-lived credential. The HttpOnly `windom_refresh`
 * cookie (set by the API, path `/auth`) is what survives a reload; `refresh()`
 * trades it for a new access token.
 *
 * `refresh()` is single-flight. Refresh tokens rotate, and the backend treats a
 * token it has already rotated as theft and revokes every session - so two
 * components mounting together, or two requests failing with 401 at once, must
 * share one POST instead of racing each other into a forced sign-out.
 *
 * Anonymous visitors cost the API nothing: the one boolean in localStorage
 * (`HINT_KEY`, not a credential) records that this browser signed in, and with
 * no hint `bootstrap()` makes no request at all.
 *
 * The same hint carries a sign-out to the other tabs: removing it fires `storage` there.
 * `epoch` counts the deliberate changes (sign-in, sign-out), so a refresh that was
 * already on the wire cannot overrule one that happened while it waited.
 */

export type AuthStatus = 'unknown' | 'anon' | 'authed';

export const HINT_KEY = 'windom-area-session';

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface AuthOptions {
  baseUrl: string;
  fetch?: typeof fetch;
  /** Where the sign-in hint lives. Defaults to `localStorage`; null in tests that want none. */
  storage?: KeyValueStore | null;
  /** Where `storage` events from other tabs arrive. Defaults to `window` with the default storage. */
  events?: Pick<EventTarget, 'addEventListener'> | null;
}

interface TokenReply {
  accessToken: string;
  emailSent?: boolean;
}

export function createAuth(options: AuthOptions) {
  const base = options.baseUrl.replace(/\/+$/, '');
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => fetch(input, init));
  const storage = options.storage === undefined ? safeLocalStorage() : options.storage;

  let token: string | null = null;
  let status: AuthStatus = 'unknown';
  let inflight: Promise<string | null> | null = null;
  const listeners = new Set<() => void>();
  let epoch = 0;
  const events =
    options.events !== undefined
      ? options.events
      : options.storage === undefined && typeof window !== 'undefined'
        ? window
        : null;

  const set = (nextToken: string | null, nextStatus: AuthStatus) => {
    token = nextToken;
    const changed = status !== nextStatus;
    status = nextStatus;
    if (nextStatus === 'authed') storage?.setItem(HINT_KEY, '1');
    if (nextStatus === 'anon') storage?.removeItem(HINT_KEY);
    if (changed) for (const l of listeners) l();
  };

  /** A sign-in or sign-out the visitor (here or in another tab) chose. */
  const decide = (nextToken: string | null, nextStatus: AuthStatus) => {
    epoch += 1;
    set(nextToken, nextStatus);
  };

  const hasHint = (): boolean => storage?.getItem(HINT_KEY) === '1';

  events?.addEventListener('storage', (event) => {
    const { key, newValue } = event as StorageEvent;
    // `key` is null when the other tab cleared the whole storage.
    if (key === null || (key === HINT_KEY && newValue === null)) decide(null, 'anon');
  });

  async function post<T>(path: string, body: unknown, credentials: RequestCredentials = 'include'): Promise<T> {
    const res = await send(doFetch, `${base}${path}`, {
      method: 'POST',
      credentials,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw await errorFrom(res);
    return (await res.json()) as T;
  }

  /**
   * Trades the refresh cookie for a new access token. Resolves to the token, or to
   * null when there is no valid session (the visitor is then `anon`). A network
   * failure rejects and leaves the state as it was: being offline is not being
   * signed out. The body is `{}` because Fastify refuses an empty JSON body.
   */
  function refresh(): Promise<string | null> {
    if (inflight) return inflight;
    const started = epoch;
    inflight = (async () => {
      try {
        const reply = await post<TokenReply>('/auth/refresh', {});
        if (epoch !== started) return token;
        set(reply.accessToken, 'authed');
        return reply.accessToken;
      } catch (err) {
        if (epoch !== started) return token;
        if (err instanceof ApiError && err.status > 0 && err.status < 500) {
          set(null, 'anon');
          return null;
        }
        throw err;
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  }

  return {
    get token() {
      return token;
    },
    get status() {
      return status;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Whether this browser has signed in before, so a silent refresh is worth a request. */
    hasHint,
    refresh,
    /** The current token, refreshing first when there is none. */
    async ensure(): Promise<string | null> {
      return token ?? refresh();
    },
    /** First-visit resolution: refresh only if the browser has signed in before. */
    async bootstrap(): Promise<AuthStatus> {
      if (status !== 'unknown') return status;
      if (!hasHint()) {
        set(null, 'anon');
        return status;
      }
      try {
        await refresh();
      } catch {
        // Offline with a hint: stay unknown-as-anon for this view, keep the hint.
        if (status !== 'unknown') return status;
        token = null;
        status = 'anon';
        for (const l of listeners) l();
      }
      return status;
    },
    async login(email: string, password: string): Promise<void> {
      const reply = await post<TokenReply>('/auth/login', { email, password });
      decide(reply.accessToken, 'authed');
    },
    /** Creates the account and signs in. `emailSent` is whether the verification mail went out. */
    async register(email: string, password: string, name: string): Promise<{ emailSent: boolean }> {
      const reply = await post<TokenReply>('/auth/register', { email, password, name });
      decide(reply.accessToken, 'authed');
      return { emailSent: reply.emailSent === true };
    },
    /** Always succeeds from the visitor's side: the API never says whether the address exists. */
    async forgotPassword(email: string): Promise<void> {
      await post('/auth/forgot-password', { email }, 'omit');
    },
    async completeGoogle(args: {
      code: string;
      state: string;
      redirectUri: string;
      codeVerifier: string;
    }): Promise<void> {
      const reply = await post<TokenReply>('/auth/google/exchange', args);
      decide(reply.accessToken, 'authed');
    },
    /** Asks the API for Google's consent URL. The caller navigates to it. */
    async googleStart(redirectUri: string, codeChallenge: string): Promise<string> {
      const qs = new URLSearchParams({ redirectUri, codeChallenge, codeChallengeMethod: 'S256' });
      const res = await send(doFetch, `${base}/auth/google/start?${qs}`, {
        credentials: 'omit',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw await errorFrom(res);
      const { authUrl } = (await res.json()) as { authUrl?: string };
      // Never navigate to an address the API merely says is Google's.
      if (!authUrl || new URL(authUrl).origin !== 'https://accounts.google.com') {
        throw new ApiError(502, 'Unexpected sign-in address', 'BAD_AUTH_URL');
      }
      return authUrl;
    },
    /** Ends the session on the server (best effort) and forgets it here either way. */
    async logout(): Promise<void> {
      try {
        await post('/auth/logout', {});
      } catch {
        /* the cookie may already be gone, or the network down: signing out locally still stands */
      }
      decide(null, 'anon');
    },
    /** For a 401 the refresh could not repair. */
    clear(): void {
      decide(null, 'anon');
    },
  };
}

export type Auth = ReturnType<typeof createAuth>;

function safeLocalStorage(): KeyValueStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** The one instance the pages share. */
export const auth: Auth = createAuth({ baseUrl: API_URL });

// ── PKCE for the Google redirect flow ──────────────────────────────────────

function base64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function newPkce(): Promise<{ verifier: string; challenge: string }> {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return { verifier, challenge: base64url(new Uint8Array(digest)) };
}
