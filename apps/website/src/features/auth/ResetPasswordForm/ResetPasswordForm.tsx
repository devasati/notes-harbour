/**
 * ResetPasswordForm — opened from the emailed link (/reset-password#token=…). Sets a new password.
 *
 * Steps: read the token from the link (and remove it from the address bar), ask for a new password,
 * POST /auth/reset-password. Success signs the user out everywhere, so "signed in" is cleared here too.
 * A missing, used or expired link (more than 1 hour old) shows "This link has expired" with a way to get a new one.
 */
import { useState } from 'react';

import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { PasswordField } from '../../../components/ui/PasswordField';
import { Skeleton } from '../../../components/ui/Skeleton';
import { resetPassword } from '../../../content/auth';
import { FORGOT_PASSWORD_PATH, SIGN_IN_PATH } from '../../../content/nav';
import { authApi } from '../../../lib/api/auth';
import { ApiError } from '../../../lib/api/client';
import { sessionHint } from '../../../lib/api/session';
import { useLinkToken } from '../../../hooks/useLinkToken';
import { AuthCard, authActionsClass } from '../AuthCard/AuthCard';
import form from '../form.module.css';
import { useApiForm } from '../useApiForm';
import { newPasswordProblem, onlyProblems, passwordValue } from '../validate';

/** What the card shows after the form was used ('form' = still showing the form). */
type Outcome = 'form' | 'invalid' | 'done';

export function ResetPasswordForm() {
  const t = resetPassword;
  const api = useApiForm();
  // The token is in the address after "#": undefined until the browser has read it, null if there is none.
  const token = useLinkToken();
  const [outcome, setOutcome] = useState<Outcome>('form');
  const stage = token === undefined ? 'reading' : token === null ? 'invalid' : outcome;

  const onSubmit = api.handleSubmit(async (data) => {
    const password = passwordValue(data, 'password');
    const problems = onlyProblems({ password: newPasswordProblem(password) });
    if (problems || !token) return problems;
    try {
      await authApi.resetPassword(token, password);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'link_invalid') {
        setOutcome('invalid');
        return undefined;
      }
      throw error; // shown by useApiForm (field message or alert)
    }
    sessionHint.clear(); // the API signed this user out everywhere
    setOutcome('done');
    return undefined;
  });

  if (stage === 'reading') {
    return (
      <AuthCard title={t.title}>
        <div className={form.checking}>
          <Skeleton height="2.75rem" />
          <Skeleton height="2.75rem" radius="var(--radius-full)" />
        </div>
      </AuthCard>
    );
  }

  if (stage === 'invalid') {
    return (
      <AuthCard title={t.invalidTitle} status="error">
        <p className={form.message}>{t.invalidText}</p>
        <div className={authActionsClass}>
          <Button href={FORGOT_PASSWORD_PATH} fullWidth>
            {t.newLink}
          </Button>
        </div>
      </AuthCard>
    );
  }

  if (stage === 'done') {
    return (
      <AuthCard title={t.doneTitle} status="success">
        <p className={form.message} role="status">
          {t.doneText}
        </p>
        <div className={authActionsClass}>
          <Button href={SIGN_IN_PATH} fullWidth>
            {t.toSignIn}
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t.title} lead={t.lead}>
      <form className={form.form} onSubmit={onSubmit} noValidate>
        {api.formError && <Alert tone="error">{api.formError}</Alert>}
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
          error={api.fieldErrors['password']}
        />
        <Button type="submit" fullWidth className={form.submit} loading={api.busy}>
          {api.busy ? t.submitting : t.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
