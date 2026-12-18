/**
 * CreateAccountForm — the smoky-glass sign-up card shown in the lamp light.
 * Fields: full name, email, password (show/hide), and agreement to the Terms and Privacy Policy.
 *
 * DESIGN ONLY (Step 4): nothing is sent or stored; submit only stops the page from reloading.
 * Registration + email verification are built with the backend in Step 5. The Terms and Privacy links stay
 * inactive until the legal pages exist (they're written before the production launch).
 */
import type { FormEvent } from 'react';

import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import { PasswordField } from '../../../components/ui/PasswordField';
import { TextField } from '../../../components/ui/TextField';
import { createAccount } from '../../../content/auth';
import { SIGN_IN_PATH } from '../../../content/nav';
import { cx } from '../../../lib/cx';
import glass from '../glass.module.css';
import styles from './CreateAccountForm.module.css';

/** Placeholder until Step 5: prevents the page from reloading and does nothing else. */
function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}

export function CreateAccountForm() {
  const t = createAccount;
  return (
    <div className={cx(glass.glassDark, styles.card)}>
      <span className={glass.ribbon} aria-hidden="true">
        <img src="/logo-mark.svg" alt="" width={26} height={26} />
      </span>

      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.lead}>{t.lead}</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField label={t.name} name="name" autoComplete="name" placeholder={t.namePlaceholder} required />
        <TextField
          label={t.email}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t.emailPlaceholder}
          icon="mail"
          required
        />
        <div>
          <PasswordField
            label={t.password}
            name="password"
            autoComplete="new-password"
            placeholder={t.passwordPlaceholder}
            icon="lock"
            showLabel={t.showPassword}
            hideLabel={t.hidePassword}
            required
          />
          <p className={styles.hint}>{t.passwordHint}</p>
        </div>

        {/* Agreement: a real checkbox; the Terms/Privacy links are inactive until the legal pages exist. */}
        <label className={styles.agree}>
          <input type="checkbox" name="agree" required className={styles.agreeInput} />
          <span className={styles.agreeBox} aria-hidden="true">
            <Icon name="check" size={14} />
          </span>
          <span>
            {t.agreeStart}{' '}
            <span className={styles.link} role="link" aria-disabled="true">
              {t.terms}
            </span>{' '}
            {t.and}{' '}
            <span className={styles.link} role="link" aria-disabled="true">
              {t.privacy}
            </span>
          </span>
        </label>

        <Button type="submit" size="lg" fullWidth className={styles.submit}>
          {t.submit}
        </Button>
        <p className={styles.trial}>
          <Icon name="sparkle" size={14} />
          {t.trial}
        </p>
      </form>

      <p className={styles.switch}>
        {t.haveAccount}{' '}
        <a href={SIGN_IN_PATH} className={styles.link}>
          {t.signIn}
        </a>
      </p>
    </div>
  );
}
