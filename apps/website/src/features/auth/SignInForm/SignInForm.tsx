/**
 * SignInForm — the frosted-glass sign-in card: email, password (with show/hide), remember me, Sign in.
 *
 * Look: a solid cream card (dark in dark mode) with a soft deep shadow, an olive bookmark ribbon hanging
 * from the top edge and a short olive accent under the heading.
 *
 * DESIGN ONLY (Step 4): nothing is sent or stored. The submit handler only stops the browser's default
 * form submission. Real sign-in is wired to the backend API in Step 5 (auth: JWT + refresh tokens).
 * "Forgot password?" stays inactive until that page exists.
 */
import type { FormEvent } from 'react';

import { Button } from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import { PasswordField } from '../../../components/ui/PasswordField';
import { TextField } from '../../../components/ui/TextField';
import { signIn } from '../../../content/auth';
import { CREATE_ACCOUNT_PATH } from '../../../content/nav';
// Only the bookmark ribbon is shared from the auth styles; this card is a solid surface (no glass).
import glass from '../glass.module.css';
import styles from './SignInForm.module.css';

/** Placeholder until Step 5: prevents the page from reloading and does nothing else. */
function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}

/** A link-styled label for a page that doesn't exist yet; announced as unavailable. */
function InactiveLink({ children }: { readonly children: string }) {
  return (
    <span className={styles.link} role="link" aria-disabled="true">
      {children}
    </span>
  );
}

export function SignInForm() {
  return (
    <div className={styles.card}>
      {/* Bookmark ribbon (decorative) */}
      <span className={glass.ribbon} aria-hidden="true">
        <img src="/logo-mark.svg" alt="" width={26} height={26} />
      </span>

      <h1 className={styles.title}>{signIn.title}</h1>
      <p className={styles.lead}>{signIn.lead}</p>

      {/* noValidate: the browser's own error bubbles are off; our own validation arrives with Step 5. */}
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label={signIn.email}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={signIn.emailPlaceholder}
          icon="mail"
          required
        />
        <PasswordField
          label={signIn.password}
          name="password"
          autoComplete="current-password"
          placeholder={signIn.passwordPlaceholder}
          icon="lock"
          showLabel={signIn.showPassword}
          hideLabel={signIn.hidePassword}
          required
        />
        {/* "Remember me" on the left, "Forgot password?" on the right, on one line. */}
        <div className={styles.optionsRow}>
          <Checkbox label={signIn.remember} name="remember" />
          <InactiveLink>{signIn.forgot}</InactiveLink>
        </div>
        <Button type="submit" fullWidth className={styles.submit}>
          {signIn.submit}
        </Button>
      </form>

      <p className={styles.switch}>
        {signIn.noAccount}{' '}
        <a href={CREATE_ACCOUNT_PATH} className={styles.link}>
          {signIn.createAccount}
        </a>
      </p>
    </div>
  );
}
