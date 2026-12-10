import { API_URL } from '../lib/site.ts';
import { auth as sharedAuth, type Auth } from './auth.ts';
import { ApiError, errorFrom, send } from './errors.ts';
import type {
  ActivityEvent,
  CollectionDetail,
  CollectionInput,
  CreatorProfile,
  OwnCollection,
  ProfileUpdate,
  CollectionSummary,
  EditBody,
  MeProfile,
  OwnTemplate,
  Page,
  ReportReason,
  ListSort,
  SessionInfo,
  Sort,
  TagCount,
  TemplateData,
  TemplateDetail,
  TemplateSummary,
} from './types';

export interface ClientOptions {
  baseUrl: string;
  auth: Pick<Auth, 'token' | 'ensure' | 'refresh' | 'clear'>;
  fetch?: typeof fetch;
}

type Mode = 'public' | 'authed';

interface Req {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  mode?: Mode;
  signal?: AbortSignal;
  /** What to do with a success body. */
  parse?: 'json' | 'blob' | 'none';
}

/**
 * The typed API client.
 *
 * Public calls carry no credentials at all (`credentials: 'omit'`): the gallery
 * is open, and an anonymous request should not depend on, or reveal, a session.
 * Authenticated calls send the in-memory Bearer token; a 401 triggers exactly one
 * (shared) refresh and one retry, and a 401 after that signs the visitor out
 * rather than looping.
 */
export function createClient(options: ClientOptions) {
  const base = options.baseUrl.replace(/\/+$/, '');
  const { auth } = options;
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => fetch(input, init));

  async function once(path: string, req: Req, token: string | null): Promise<Response> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (req.body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    return send(doFetch, `${base}${path}`, {
      method: req.method ?? 'GET',
      headers,
      credentials: 'omit',
      signal: req.signal,
      body: req.body === undefined ? undefined : JSON.stringify(req.body),
    });
  }

  async function request<T>(path: string, req: Req = {}): Promise<T> {
    let res: Response;
    if ((req.mode ?? 'public') === 'public') {
      res = await once(path, req, null);
    } else {
      const token = (await auth.ensure()) ?? null;
      if (!token) throw new ApiError(401, 'Sign in to continue', 'SIGNED_OUT');
      res = await once(path, req, token);
      if (res.status === 401) {
        const fresh = await auth.refresh();
        if (!fresh) throw new ApiError(401, 'Sign in to continue', 'SIGNED_OUT');
        res = await once(path, req, fresh);
        if (res.status === 401) {
          auth.clear();
          throw new ApiError(401, 'Sign in to continue', 'SIGNED_OUT');
        }
      }
    }
    if (!res.ok) throw await errorFrom(res);
    if (req.parse === 'none' || res.status === 204) return undefined as T;
    if (req.parse === 'blob') return (await res.blob()) as T;
    return (await res.json()) as T;
  }

  const qs = (params: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
    const s = q.toString();
    return s ? `?${s}` : '';
  };
  const id = encodeURIComponent;

  return {
    listTemplates(
      p: { q?: string; tag?: string; sort?: ListSort; cursor?: string | null; limit?: number },
      signal?: AbortSignal,
    ) {
      return request<Page<TemplateSummary>>(
        `/templates${qs({ q: p.q?.trim(), tag: p.tag, sort: p.sort, cursor: p.cursor ?? undefined, limit: p.limit })}`,
        { signal },
      );
    },
    listTags: (signal?: AbortSignal) => request<{ tags: TagCount[] }>('/tags', { signal }),
    listCollections: (p: { sort?: Sort; cursor?: string | null; limit?: number }, signal?: AbortSignal) =>
      request<Page<CollectionSummary>>(
        `/collections${qs({ sort: p.sort, cursor: p.cursor ?? undefined, limit: p.limit })}`,
        { signal },
      ),
    getCollection: (cid: string, signal?: AbortSignal) =>
      request<CollectionDetail>(`/collections/${id(cid)}`, { signal }),
    getCreator: (handle: string, cursor?: string | null, signal?: AbortSignal) =>
      request<CreatorProfile>(`/creators/${id(handle)}${qs({ cursor: cursor ?? undefined })}`, { signal }),
    reportCollection: (cid: string, reason: ReportReason) =>
      request<{ alreadyReported?: boolean }>(`/collections/${id(cid)}/report`, {
        method: 'POST',
        mode: 'authed',
        body: { reason },
      }),
    myCollections: (cursor?: string | null) =>
      request<Page<OwnCollection>>(`/me/collections${qs({ cursor: cursor ?? undefined, limit: 50 })}`, {
        mode: 'authed',
      }),
    myCollection: (cid: string) => request<CollectionDetail>(`/me/collections/${id(cid)}`, { mode: 'authed' }),
    createCollection: (body: CollectionInput) =>
      request<{ id: string }>('/collections', { method: 'POST', mode: 'authed', body }),
    updateCollection: (cid: string, body: CollectionInput) =>
      request<{ id: string }>(`/collections/${id(cid)}`, { method: 'PATCH', mode: 'authed', body }),
    deleteCollection: (cid: string) =>
      request<{ success: boolean }>(`/collections/${id(cid)}`, { method: 'DELETE', mode: 'authed' }),
    setCollectionItem: (cid: string, tid: string, included: boolean) =>
      request<{ inCollection: boolean; itemsCount: number }>(`/collections/${id(cid)}/items/${id(tid)}`, {
        method: included ? 'PUT' : 'DELETE',
        mode: 'authed',
      }),
    getTemplate: (tid: string, signal?: AbortSignal) => request<TemplateDetail>(`/templates/${id(tid)}`, { signal }),
    getTemplateData: (tid: string, signal?: AbortSignal) =>
      request<TemplateData>(`/templates/${id(tid)}/data`, { signal }),
    setLike: (tid: string, liked: boolean) =>
      request<{ liked: boolean; likes: number }>(`/templates/${id(tid)}/like`, {
        method: liked ? 'PUT' : 'DELETE',
        mode: 'authed',
      }),
    report: (tid: string, reason: ReportReason) =>
      request<{ alreadyReported?: boolean }>(`/templates/${id(tid)}/report`, {
        method: 'POST',
        mode: 'authed',
        body: { reason },
      }),
    myTemplates: (cursor?: string | null) =>
      request<Page<OwnTemplate>>(`/me/templates${qs({ cursor: cursor ?? undefined })}`, { mode: 'authed' }),
    myLikes: (cursor?: string | null, limit?: number) =>
      request<Page<TemplateSummary>>(`/me/likes${qs({ cursor: cursor ?? undefined, limit })}`, { mode: 'authed' }),
    updateTemplate: (tid: string, body: EditBody) =>
      request<{ id: string }>(`/templates/${id(tid)}`, { method: 'PUT', mode: 'authed', body }),
    deleteTemplate: (tid: string) =>
      request<{ success: boolean }>(`/templates/${id(tid)}`, { method: 'DELETE', mode: 'authed' }),

    me: () => request<MeProfile>('/me', { mode: 'authed' }),
    rename: (name: string) => request<MeProfile>('/me', { method: 'PATCH', mode: 'authed', body: { name } }),
    updateProfile: (body: ProfileUpdate) => request<MeProfile>('/me', { method: 'PATCH', mode: 'authed', body }),
    changeEmail: (newEmail: string, currentPassword: string) =>
      request<{ ok: boolean }>('/me/email', { method: 'POST', mode: 'authed', body: { newEmail, currentPassword } }),
    sessions: async () => (await request<{ sessions: SessionInfo[] }>('/me/sessions', { mode: 'authed' })).sessions,
    revokeSession: (sid: string) =>
      request<void>(`/me/sessions/${id(sid)}`, { method: 'DELETE', mode: 'authed', parse: 'none' }),
    revokeOtherSessions: () =>
      request<{ revoked: number }>('/me/sessions?others=true', { method: 'DELETE', mode: 'authed' }),
    activity: async (limit = 30) =>
      (await request<{ events: ActivityEvent[] }>(`/me/activity${qs({ limit })}`, { mode: 'authed' })).events,
    exportData: () => request<Blob>('/me/export', { mode: 'authed', parse: 'blob' }),
    deleteAccount: (password?: string) =>
      request<void>('/me', { method: 'DELETE', mode: 'authed', body: { password }, parse: 'none' }),
    resendVerification: () =>
      request<unknown>('/auth/resend-verification', { method: 'POST', mode: 'authed', body: {} }),
  };
}

export type Client = ReturnType<typeof createClient>;

export const api: Client = createClient({ baseUrl: API_URL, auth: sharedAuth });
