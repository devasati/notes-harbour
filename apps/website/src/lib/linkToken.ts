/**
 * Reads the token from an emailed link, e.g. /verify-email#token=abc123.
 *
 * Tokens sit after `#` on purpose: browsers never send that part to any server, so it can't leak into logs.
 * Once read, it's removed from the address bar (and the browser history), so it isn't left on screen,
 * in bookmarks or in a shared screenshot. The value is remembered for the rest of the page's life, because
 * React may run start-up code twice in development.
 */
const TOKEN_IN_HASH = /(?:^#|&)token=([A-Za-z0-9_-]{1,200})/;

let taken: { readonly path: string; readonly token: string | null } | null = null;

export function takeLinkToken(): string | null {
  const { pathname, search, hash } = window.location;
  if (taken?.path === pathname) return taken.token;

  const token = TOKEN_IN_HASH.exec(hash)?.[1] ?? null;
  if (hash) window.history.replaceState(window.history.state, '', `${pathname}${search}`);
  taken = { path: pathname, token };
  return token;
}

/** Tests only. */
export function forgetLinkToken(): void {
  taken = null;
}
