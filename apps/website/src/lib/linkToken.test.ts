/** Reading the token from an emailed link (linkToken.ts), with a stand-in for the browser's window. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { forgetLinkToken, takeLinkToken } from './linkToken';

function fakeWindow(pathname: string, hash: string) {
  const replaceState = vi.fn();
  vi.stubGlobal('window', { location: { pathname, search: '', hash }, history: { state: null, replaceState } });
  return replaceState;
}

beforeEach(() => forgetLinkToken());
afterEach(() => vi.unstubAllGlobals());

describe('takeLinkToken', () => {
  it('reads the token and removes it from the address bar', () => {
    const replaceState = fakeWindow('/reset-password', '#token=abc_DEF-123');
    expect(takeLinkToken()).toBe('abc_DEF-123');
    expect(replaceState).toHaveBeenCalledWith(null, '', '/reset-password');
  });

  it('gives the same token again on the same page (React may run start-up code twice)', () => {
    fakeWindow('/verify-email', '#token=first');
    expect(takeLinkToken()).toBe('first');
    fakeWindow('/verify-email', ''); // the hash is gone by now
    expect(takeLinkToken()).toBe('first');
  });

  it('returns null when there is no token or it has unexpected characters', () => {
    fakeWindow('/verify-email', '');
    expect(takeLinkToken()).toBeNull();
    forgetLinkToken();
    fakeWindow('/verify-email', '#token=<script>');
    expect(takeLinkToken()).toBeNull();
  });
});
