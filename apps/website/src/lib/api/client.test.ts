/**
 * The API client (client.ts): cookies, the CSRF header, quiet renewal of an expired sign-in, and friendly errors.
 * `fetch` is replaced by a fake that answers from a list, so no server is needed.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestErrors } from '../../content/auth';
import { ApiError, apiRequest, resetApiClient } from './client';

const API = 'http://api.test'; // set in vitest.config.ts

interface Call {
  readonly url: string;
  readonly init: RequestInit;
}

/** Replace fetch: each call takes the next answer (a Response, or an Error = network failure). */
function fakeFetch(answers: (Response | Error)[]): Call[] {
  const calls: Call[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init: RequestInit) => {
      calls.push({ url, init });
      const next = answers.shift();
      if (!next) throw new Error(`unexpected request: ${url}`);
      return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
    }),
  );
  return calls;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const csrf = () => json(200, { csrf_token: 'csrf-1' });
const error = (status: number, code: string, message = 'msg', fields?: Record<string, string>) =>
  json(status, { error: { code, message, ...(fields ? { fields } : {}) } });
const headersOf = (call: Call | undefined) => (call?.init.headers ?? {}) as Record<string, string>;

beforeEach(() => resetApiClient());
afterEach(() => vi.unstubAllGlobals());

describe('apiRequest', () => {
  it('sends cookies and returns the JSON body; GET needs no CSRF value', async () => {
    const calls = fakeFetch([json(200, { email: 'a@example.com' })]);
    await expect(apiRequest('/api/v1/users/me')).resolves.toEqual({ email: 'a@example.com' });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${API}/api/v1/users/me`);
    expect(calls[0]?.init.credentials).toBe('include');
    expect(headersOf(calls[0])['X-CSRF-Token']).toBeUndefined();
  });

  it('fetches the CSRF value once and sends it with every POST', async () => {
    const calls = fakeFetch([csrf(), new Response(null, { status: 202 }), new Response(null, { status: 204 })]);
    await expect(apiRequest('/api/v1/auth/register', { method: 'POST', body: { a: 1 } })).resolves.toBeUndefined();
    await apiRequest('/api/v1/auth/logout', { method: 'POST' });
    expect(calls.map((call) => call.url)).toEqual([
      `${API}/api/v1/auth/csrf`,
      `${API}/api/v1/auth/register`,
      `${API}/api/v1/auth/logout`,
    ]);
    expect(headersOf(calls[1])).toEqual({ 'X-CSRF-Token': 'csrf-1', 'Content-Type': 'application/json' });
    expect(calls[1]?.init.body).toBe('{"a":1}');
    expect(headersOf(calls[2])['X-CSRF-Token']).toBe('csrf-1');
  });

  it('renews an expired sign-in once and retries', async () => {
    const calls = fakeFetch([
      error(401, 'not_authenticated'),
      csrf(),
      new Response(null, { status: 204 }), // refresh
      json(200, { email: 'a@example.com' }),
    ]);
    await expect(apiRequest('/api/v1/users/me')).resolves.toEqual({ email: 'a@example.com' });
    expect(calls.map((call) => call.url.replace(API, ''))).toEqual([
      '/api/v1/users/me',
      '/api/v1/auth/csrf',
      '/api/v1/auth/refresh',
      '/api/v1/users/me',
    ]);
  });

  it('gives up after one retry when still signed out', async () => {
    fakeFetch([
      error(401, 'not_authenticated'),
      csrf(),
      error(401, 'session_expired'),
      error(401, 'not_authenticated'),
    ]);
    await expect(apiRequest('/api/v1/users/me')).rejects.toMatchObject({ status: 401, code: 'not_authenticated' });
  });

  it('does not try to renew when asked not to (e.g. sign-in itself)', async () => {
    const calls = fakeFetch([csrf(), error(401, 'invalid_credentials', 'The email or password is incorrect.')]);
    const call = apiRequest('/api/v1/auth/login', { method: 'POST', body: {}, renewSession: false });
    await expect(call).rejects.toMatchObject({ code: 'invalid_credentials' });
    expect(calls).toHaveLength(2);
  });

  it('gets a fresh CSRF value and retries when the old one is refused', async () => {
    const calls = fakeFetch([csrf(), error(403, 'csrf_failed'), json(200, { csrf_token: 'csrf-2' }), json(200, {})]);
    await apiRequest('/api/v1/auth/login', { method: 'POST', body: {}, renewSession: false });
    expect(headersOf(calls[3])['X-CSRF-Token']).toBe('csrf-2');
  });

  it('turns the API error shape into an ApiError with field messages', async () => {
    fakeFetch([csrf(), error(422, 'validation_error', 'Please check the highlighted fields.', { email: 'Bad.' })]);
    const failure = apiRequest('/api/v1/auth/register', { method: 'POST', body: {} });
    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({ status: 422, code: 'validation_error', fields: { email: 'Bad.' } });
  });

  it('uses a friendly message when the answer is not the API error shape', async () => {
    fakeFetch([new Response('<html>Bad gateway</html>', { status: 502 })]);
    await expect(apiRequest('/api/v1/users/me')).rejects.toMatchObject({
      code: 'unexpected',
      message: requestErrors.unexpected,
    });
  });

  it('reports a dead network as network_error', async () => {
    fakeFetch([new TypeError('Failed to fetch')]);
    await expect(apiRequest('/api/v1/users/me')).rejects.toMatchObject({
      status: 0,
      code: 'network_error',
      message: requestErrors.network,
    });
  });
});
