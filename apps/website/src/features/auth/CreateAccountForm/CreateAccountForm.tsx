/**
 * CreateAccountForm — the smoky-glass sign-up card shown in the lamp light.
 * Fields: full name, email, password (show/hide), and agreement to the Terms and Privacy Policy.
 *
 * How it works:
 * 1. Quick checks in the browser (name, email shape, 8+ character password, terms ticked).
 * 2. POST /auth/register. The API answers the same whether or not the email already has an account
 *    (so nobody can find out who has one); it emails either a confirmation link or an "account exists" note.
 * 3. The card then shows "Check your inbox", with "Send the email again" and "Continue to sign in".
 *    The user isn't signed in yet: they sign in next (and can do so before confirming the email).
 * The Terms and Privacy links stay inactive until the legal pages exist (written before launch).
 */
import { useEffect, useRef, useState } from 'react';

import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import { PasswordField } from '../../../components/ui/PasswordField';
import { TextField } from '../../../components/ui/TextField';
import { checkInbox, createAccount, formErrors } from '../../../content/auth';
import { SIGN_IN_PATH } from '../../../content/nav';
import { authApi } from '../../../lib/api/auth';
import { ApiError } from '../../../lib/api/client';
import { cx } from '../../../lib/cx';
import glass from '../glass.module.css';
import { useApiForm } from '../useApiForm';
import { emailProblem, newPasswordProblem, onlyProblems, passwordValue, textValue } from '../validate';
import styles from './CreateAccountForm.module.css';

export function CreateAccountForm() {
  const t = createAccount;
  const form = useApiForm();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = form.handleSubmit(async (data) => {
    const fullName = textValue(data, 'name');
    const email = textValue(data, 'email');
    const password = passwordValue(data, 'password');
    const problems = onlyProblems({
      full_name: fullName ? undefined : formErrors.nameRequired,
      email: emailProblem(email),
      password: newPasswordProblem(password),
      accept_terms: data.get('agree') === 'on' ? undefined : formErrors.termsRequired,
    });
    if (problems) return problems;

    await authApi.register({ full_name: fullName, email, password, accept_terms: true });
    setSentTo(email);
    return undefined;
  });

  return (
    <div className={cx(glass.glassDark, styles.card)}>
      <span className={glass.ribbon} aria-hidden="true">
        <img src="/logo-mark.svg" alt="" width={26} height={26} />
      </span>

      {sentTo ? (
        <CheckInbox email={sentTo} />
      ) : (
        <>
          <h1 className={styles.title}>{t.title}</h1>
          <p className={styles.lead}>{t.lead}</p>

          <form className={styles.form} onSubmit={onSubmit} noValidate>
            {form.formError && <Alert tone="error">{form.formError}</Alert>}
            <TextField
              label={t.name}
              name="name"
              autoComplete="name"
              placeholder={t.namePlaceholder}
              required
              error={form.fieldErrors['full_name']}
            />
            <TextField
              label={t.email}
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t.emailPlaceholder}
              icon="mail"
              required
              error={form.fieldErrors['email']}
            />
            <PasswordField
              label={t.password}
              name="password"
              autoComplete="new-password"
              placeholder={t.passwordPlaceholder}
              icon="lock"
              showLabel={t.showPassword}
              hideLabel={t.hidePassword}
              required
              hint={t.passwordHint}
              error={form.fieldErrors['password']}
            />

            {/* Agreement: a real checkbox; the Terms/Privacy links are inactive until the legal pages exist. */}
            <div>
              <label className={styles.agree}>
                <input
                  type="checkbox"
                  name="agree"
                  required
                  className={styles.agreeInput}
                  aria-invalid={form.fieldErrors['accept_terms'] ? true : undefined}
                  aria-describedby={form.fieldErrors['accept_terms'] ? 'agree-error' : undefined}
                />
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
              {form.fieldErrors['accept_terms'] && (
                <p id="agree-error" className={styles.agreeError}>
                  <Icon name="alert" size={14} />
                  {form.fieldErrors['accept_terms']}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" fullWidth className={styles.submit} loading={form.busy}>
              {form.busy ? t.submitting : t.submit}
            </Button>
            <p className={styles.trial}>
              <Icon name="sparkle" size={14} />
              {t.trial}
            </p>
          </form>
        </>
      )}

      <p className={styles.switch}>
        {t.haveAccount}{' '}
        <a href={SIGN_IN_PATH} className={styles.link}>
          {t.signIn}
        </a>
      </p>
    </div>
  );
}

/** The "Check your inbox" view after creating the account, with a way to send the email again. */
function CheckInbox({ email }: { readonly email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to the new heading once, so screen readers announce that the card changed.
  useEffect(() => heading.current?.focus(), []);

  async function resend() {
    setState('sending');
    setError(null);
    try {
      await authApi.resendVerification(email);
      setState('sent');
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : null);
      setState('idle');
    }
  }

  return (
    <div className={styles.inbox}>
      <span className={styles.inboxIcon} aria-hidden="true">
        <Icon name="mail" size={26} />
      </span>
      <h1 className={styles.title} tabIndex={-1} ref={heading}>
        {checkInbox.title}
      </h1>
      <p className={styles.lead}>{checkInbox.text(email)}</p>
      <p className={styles.hint}>{checkInbox.note}</p>
      {state === 'sent' && <Alert tone="success">{checkInbox.resent}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <div className={styles.inboxActions}>
        <Button href={SIGN_IN_PATH} size="lg" fullWidth className={styles.submit}>
          {checkInbox.continue}
        </Button>
        <Button
          variant="secondary"
          fullWidth
          onClick={() => void resend()}
          loading={state === 'sending'}
          className={styles.secondary}
        >
          {state === 'sending' ? checkInbox.resending : checkInbox.resend}
        </Button>
      </div>
    </div>
  );
}
