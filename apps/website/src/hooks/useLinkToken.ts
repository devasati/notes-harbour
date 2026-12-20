/**
 * useLinkToken — the token from an emailed link (/reset-password#token=…), see lib/linkToken.ts.
 *
 * Returns `undefined` while the page is pre-rendered or hydrating (the address isn't known there), then the token,
 * or `null` if the link has none. Reading it this way (an "external store") avoids an extra render pass.
 */
import { useSyncExternalStore } from 'react';

import { takeLinkToken } from '../lib/linkToken';

// The token never changes while the page is open, so there's nothing to subscribe to.
const noSubscription = () => () => {};

export function useLinkToken(): string | null | undefined {
  return useSyncExternalStore(noSubscription, takeLinkToken, () => undefined);
}
