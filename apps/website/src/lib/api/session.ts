/**
 * A small "signed in on this browser" hint, so the header can show "Account" instead of "Sign in"
 * without calling the API on every page view (most visitors never sign in).
 *
 * It's only a display hint, never a security check: the real sign-in lives in httpOnly cookies that the API
 * checks on every request. The Account page asks the API and corrects the hint if it's wrong.
 *
 * Two places show it:
 * - `<html data-session="in">`: set before the first paint by the start-up script in lib/theme.ts, so the
 *   header shows the right button straight away, with no "Sign in" flash (see components/layout/AccountLink).
 * - `useSignedIn()` for components that need it as a value.
 * Other open tabs follow along through the browser's `storage` event.
 */
export const SESSION_KEY = 'nh-signed-in';
const SIGNED_IN = '1';
const CHANGE_EVENT = 'nh-session-change'; // the `storage` event only fires in *other* tabs

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null; // storage blocked (private mode settings): behave as signed out
  }
}

/** Mirror the hint onto <html>, where the header's CSS reads it. */
function markPage(signedIn: boolean): void {
  if (signedIn) document.documentElement.dataset['session'] = 'in';
  else delete document.documentElement.dataset['session'];
}

function notify(): void {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export const sessionHint = {
  isSet(): boolean {
    return storage()?.getItem(SESSION_KEY) === SIGNED_IN;
  },
  set(): void {
    storage()?.setItem(SESSION_KEY, SIGNED_IN);
    markPage(true);
    notify();
  },
  clear(): void {
    storage()?.removeItem(SESSION_KEY);
    markPage(false);
    notify();
  },
  /** Re-read the hint and update <html> (after another tab signed in or out). */
  syncPage(): void {
    markPage(sessionHint.isSet());
  },
  /** Calls `onChange` whenever the hint changes in this tab or another one; returns the unsubscribe function. */
  subscribe(onChange: () => void): () => void {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SESSION_KEY) onChange();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(CHANGE_EVENT, onChange);
    };
  },
};
