import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { auth, type AuthStatus } from './auth';
import type { Page } from './types';

/** The sign-in state, live. `unknown` on the server and until `bootstrap` has answered. */
export function useAuthStatus(): AuthStatus {
  return useSyncExternalStore(
    auth.subscribe,
    () => auth.status,
    () => 'unknown',
  );
}

/**
 * Resolves the sign-in state once on mount. With no sign-in hint in this browser it
 * answers `anon` without a request, so anonymous browsing never calls the API for it.
 */
export function useBootstrappedAuth(): AuthStatus {
  const status = useAuthStatus();
  useEffect(() => {
    if (auth.status === 'unknown') void auth.bootstrap();
  }, []);
  return status;
}

/** Copies text and reports it for two seconds. `copy` resolves false when the clipboard refuses. */
export function useCopy(): { copied: boolean; copy: (text: string) => Promise<boolean> } {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return false;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
    return true;
  }, []);
  return { copied, copy };
}

export type Loaded<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; error: unknown };

/** One request, with loading and error states and a way to run it again. */
export function useLoad<T>(load: (signal: AbortSignal) => Promise<T>) {
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const ctl = new AbortController();
    setState({ status: 'loading' });
    loadRef.current(ctl.signal).then(
      (data) => setState({ status: 'ready', data }),
      (error: unknown) => {
        if (!aborted(error)) setState({ status: 'error', error });
      },
    );
    return () => ctl.abort();
  }, [attempt]);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const set = useCallback((data: T) => setState({ status: 'ready', data }), []);
  return { state, reload, set };
}

export interface PagedState<T> {
  items: T[];
  next: string | null;
  /** `loading` is the first page; later pages keep the list and set `loadingMore`. */
  status: 'loading' | 'ready' | 'error';
  loadingMore: boolean;
  error: unknown;
  /** A failed "load more" does not discard the list. */
  moreError: unknown;
}

const initial = <T>(): PagedState<T> => ({
  items: [],
  next: null,
  status: 'loading',
  loadingMore: false,
  error: null,
  moreError: null,
});

const aborted = (err: unknown) => err instanceof DOMException && err.name === 'AbortError';

/**
 * A cursor-paginated list.
 *
 * `key` names the query: when it changes the list restarts and any request still in
 * flight for the old query is aborted, so a slow answer to "dark" can never land
 * on top of the results for "dark mode". `fetchPage` is read through a ref so a
 * new closure each render does not refetch. `enabled` holds the first request back until
 * the inputs are known (a prerendered page learns its query string only after hydration).
 */
export function usePaged<T>(
  key: string,
  fetchPage: (cursor: string | null, signal: AbortSignal) => Promise<Page<T>>,
  enabled = true,
) {
  const fetchRef = useRef(fetchPage);
  useEffect(() => {
    fetchRef.current = fetchPage;
  });
  const [state, setState] = useState<PagedState<T>>(initial);
  // What a click handler should see even before the next render: a double click on
  // "Load more" must not fetch the same page twice.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  const [attempt, setAttempt] = useState(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const ctl = new AbortController();
    controller.current = ctl;
    setState(initial());
    fetchRef.current(null, ctl.signal).then(
      (page) => setState({ ...initial<T>(), items: page.items, next: page.nextCursor, status: 'ready' }),
      (error: unknown) => {
        if (!aborted(error)) setState({ ...initial<T>(), status: 'error', error });
      },
    );
    return () => ctl.abort();
  }, [key, attempt, enabled]);

  const loadMore = useCallback(() => {
    const ctl = controller.current;
    if (!ctl || ctl.signal.aborted) return;
    const { next, loadingMore } = latest.current;
    if (!next || loadingMore) return;
    latest.current = { ...latest.current, loadingMore: true };
    setState((s) => ({ ...s, loadingMore: true, moreError: null }));
    fetchRef.current(next, ctl.signal).then(
      (page) =>
        setState((cur) => ({
          ...cur,
          items: [...cur.items, ...page.items],
          next: page.nextCursor,
          loadingMore: false,
          moreError: null,
        })),
      (error: unknown) => {
        if (!aborted(error)) setState((cur) => ({ ...cur, loadingMore: false, moreError: error }));
      },
    );
  }, []);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const patch = useCallback((fn: (items: T[]) => T[]) => setState((s) => ({ ...s, items: fn(s.items) })), []);

  return { ...state, loadMore, retry, patch };
}
