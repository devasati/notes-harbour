/**
 * AccountLink — the header's "Sign in" button, or "Account" once this browser has signed in.
 *
 * Why both links are in the page: every page is pre-rendered to static HTML, which can't know who's signed in.
 * If React picked the label, the HTML would always say "Sign in" until JavaScript loaded, a visible flash.
 * Instead both links are rendered and CSS shows one, based on <html data-session="in">, which a tiny script sets
 * before the first paint (lib/theme.ts). The hidden one uses display:none, so screen readers and the Tab key skip it.
 */
import { useEffect } from 'react';

import { ACCOUNT_PATH, SIGN_IN_PATH, frame } from '../../../content/nav';
import { sessionHint } from '../../../lib/api/session';
import { cx } from '../../../lib/cx';
import { Button } from '../../ui/Button';
import styles from './AccountLink.module.css';

interface AccountLinkProps {
  readonly size?: 'sm' | 'md';
  readonly fullWidth?: boolean;
  readonly className?: string | undefined;
}

export function AccountLink({ size = 'md', fullWidth = false, className }: AccountLinkProps) {
  // Another tab signed in or out: update <html> here too (this tab's own changes already do it).
  useEffect(() => sessionHint.subscribe(sessionHint.syncPage), []);

  return (
    <>
      <Button
        variant="secondary"
        size={size}
        fullWidth={fullWidth}
        href={SIGN_IN_PATH}
        className={cx(styles.whenSignedOut, className)}
      >
        {frame.signIn}
      </Button>
      <Button
        variant="secondary"
        size={size}
        fullWidth={fullWidth}
        href={ACCOUNT_PATH}
        className={cx(styles.whenSignedIn, className)}
      >
        {frame.account}
      </Button>
    </>
  );
}
