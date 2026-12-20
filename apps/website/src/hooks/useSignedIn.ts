/**
 * useSignedIn — true when this browser has signed in (see lib/api/session.ts), kept in sync across tabs.
 * Always false while the page is pre-rendered, so the static HTML shows "Sign in" and hydration matches.
 */
import { useSyncExternalStore } from 'react';

import { sessionHint } from '../lib/api/session';

export function useSignedIn(): boolean {
  return useSyncExternalStore(sessionHint.subscribe, sessionHint.isSet, () => false);
}
