/** A failed API call. `status` is 0 when the request never got an answer (offline, CORS, DNS). */
export class ApiError extends Error {
  readonly status: number;
  /** The server's machine code (`EMAIL_NOT_VERIFIED`, `PUBLISH_LIMIT`, ...) when it sent one. */
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Reads the two error shapes the backend uses: `{ statusCode, error, message, code? }`
 * and the OAuth routes' `{ error: 'EMAIL_NOT_VERIFIED', message }`. A body that is
 * not JSON (a proxy's HTML page) is not echoed - it is not text to show a visitor.
 */
export async function errorFrom(res: Response): Promise<ApiError> {
  let message = res.statusText || `HTTP ${res.status}`;
  let code: string | undefined;
  try {
    const body: unknown = await res.json();
    if (body && typeof body === 'object') {
      const b = body as { message?: unknown; code?: unknown; error?: unknown };
      if (typeof b.message === 'string') message = b.message;
      if (typeof b.code === 'string') code = b.code;
      else if (typeof b.error === 'string' && /^[A-Z_]+$/.test(b.error)) code = b.error;
    }
  } catch {
    /* keep the status text */
  }
  return new ApiError(res.status, message, code);
}

/** `fetch` that turns a network failure into an `ApiError(0)` so callers have one error type. */
export async function send(fetchImpl: typeof fetch, url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetchImpl(url, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Network error', 'NETWORK');
  }
}
