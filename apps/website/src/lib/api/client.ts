/**
 * The one way the website talks to the backend API (contract: docs/api/auth-api.md).
 *
 * What it does for every call, so pages don't have to:
 * - **Cookies:** sends them (`credentials: 'include'`). The sign-in cookies are httpOnly: this code never sees them.
 * - **CSRF:** fetches the CSRF value once (GET /auth/csrf), keeps it in memory and adds it as `X-CSRF-Token` to
 *   every POST. If the API says the value is stale, it fetches a new one and retries once.
 * - **Quiet renewal:** if a call fails because the 15-minute access token ran out, it renews the sign-in once
 *   (POST /auth/refresh) and retries. Parallel calls share one renewal.
 * - **Errors:** every failure becomes an `ApiError` with a code, a message that's safe to show, and per-field
 *   messages for forms. A dead network or server becomes `network_error`.
 */
import { requestErrors } from '../../content/auth';
import { API_URL } from './config';

const CSRF_HEADER = 'X-CSRF-Token';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Readonly<Record<string, string>> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ErrorBody {
  readonly error?: { readonly code?: string; readonly message?: string; readonly fields?: Record<string, string> };
}

type Method = 'GET' | 'POST';

export interface RequestOptions {
  readonly method?: Method;
  readonly body?: unknown;
  /** Renew the sign-in and retry once on an expired access token (off for sign-in itself). */
  readonly renewSession?: boolean;
}

// Shared between calls: the CSRF value, and a renewal that's already running.
let csrfToken: Promise<string> | null = null;
let renewal: Promise<void> | null = null;

/** fetch, with network failures turned into a friendly ApiError. */
async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, { credentials: 'include', ...init });
  } catch {
    throw new ApiError(0, 'network_error', requestErrors.network);
  }
}

async function toError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ErrorBody;
    if (body.error?.code && body.error.message) {
      return new ApiError(response.status, body.error.code, body.error.message, body.error.fields ?? {});
    }
  } catch {
    // Not our JSON error shape (e.g. a proxy's HTML page): fall through to the generic message.
  }
  return new ApiError(response.status, 'unexpected', requestErrors.unexpected);
}

function getCsrfToken(): Promise<string> {
  csrfToken ??= (async () => {
    const response = await send('/api/v1/auth/csrf', { method: 'GET' });
    if (!response.ok) throw await toError(response);
    const body = (await response.json()) as { csrf_token: string };
    return body.csrf_token;
  })().catch((error: unknown) => {
    csrfToken = null; // try again next time
    throw error;
  });
  return csrfToken;
}

async function rawRequest(path: string, method: Method, body: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  if (method !== 'GET') headers[CSRF_HEADER] = await getCsrfToken();
  const init: RequestInit = { method, headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  return send(path, init);
}

/** Renew the sign-in once, however many calls ask at the same moment. Failure is fine: the retry will tell. */
function renewSession(): Promise<void> {
  renewal ??= rawRequest('/api/v1/auth/refresh', 'POST', undefined)
    .then(
      () => undefined,
      () => undefined,
    )
    .finally(() => {
      renewal = null;
    });
  return renewal;
}

async function parse<T>(response: Response): Promise<T> {
  const text = response.status === 204 || response.status === 202 ? '' : await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Call the API. Resolves with the JSON body (or undefined for "no content"); rejects with ApiError. */
export async function apiRequest<T = void>(
  path: string,
  { method = 'GET', body, renewSession: renew = true }: RequestOptions = {},
): Promise<T> {
  let response = await rawRequest(path, method, body);
  if (response.ok) return parse<T>(response);

  let error = await toError(response);
  if (error.code === 'csrf_failed') {
    csrfToken = null; // the stored value is stale: get a fresh one and try once more
    response = await rawRequest(path, method, body);
  } else if (renew && error.code === 'not_authenticated') {
    // Retry even if the renewal itself failed: another tab may have renewed the cookies a moment ago.
    await renewSession();
    response = await rawRequest(path, method, body);
  } else {
    throw error;
  }
  if (response.ok) return parse<T>(response);
  error = await toError(response);
  throw error;
}

/** Tests only: forget the stored CSRF value and any running renewal. */
export function resetApiClient(): void {
  csrfToken = null;
  renewal = null;
}
