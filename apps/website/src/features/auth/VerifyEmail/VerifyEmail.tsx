/**
 * VerifyEmail — opened from the emailed link (/verify-email#token=…). Confirms the address straight away.
 *
 * Stages: "Confirming your email…" (skeleton) → "Email confirmed" (button to the account or to sign in)
 * or "This link has expired" (links work once, for 24 hours) with a small form to send a new link.
 * Connection problems show an error with "Try again".
 */
import { useEffect, useRef, useState } from 'react';

import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Skeleton } from '../../../components/ui/Skeleton';
import { TextField } from '../../../components/ui/TextField';
import { requestErrors, verifyEmail } from '../../../content/auth';
import { ACCOUNT_PATH, SIGN_IN_PATH } from '../../../content/nav';
import { useSignedIn } from '../../../hooks/useSignedIn';
import { authApi } from '../../../lib/api/auth';
import { ApiError } from '../../../lib/api/client';
import { takeLinkToken } from '../../../lib/linkToken';
import { AuthCard, authActionsClass } from '../AuthCard/AuthCard';
import form from '../form.module.css';
import { useApiForm } from '../useApiForm';
import { emailProblem, onlyProblems, textValue } from '../validate';

type Stage = 'checking' | 'done' | 'expired' | 'offline';

export function VerifyEmail() {
  const t = verifyEmail;
  const signedIn = useSignedIn();
  const [stage, setStage] = useState<Stage>('checking');
  const [problem, setProblem] = useState<string | null>(null);
  const started = useRef(false); // React may run start-up code twice in development: confirm only once

  async function confirm(token: string | null) {
    if (!token) {
      setStage('expired');
      return;
    }
    setStage('checking');
    try {
      await authApi.verifyEmail(token);
      setStage('done');
    } catch (error) {
      const linkProblem = error instanceof ApiError && error.code === 'link_invalid';
      setProblem(error instanceof ApiError ? error.message : requestErrors.unexpected);
      setStage(linkProblem ? 'expired' : 'offline');
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void confirm(takeLinkToken());
  }, []);

  if (stage === 'checking') {
    return (
      <AuthCard title={t.checking}>
        <div className={form.checking} aria-busy="true">
          <Skeleton width="85%" />
          <Skeleton width="60%" />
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
          <Button href={signedIn ? ACCOUNT_PATH : SIGN_IN_PATH} fullWidth>
            {signedIn ? t.toAccount : t.toSignIn}
          </Button>
        </div>
      </AuthCard>
    );
  }

  if (stage === 'offline') {
    return (
      <AuthCard title={t.offlineTitle} status="error">
        <Alert tone="error">{problem ?? requestErrors.network}</Alert>
        <div className={authActionsClass}>
          <Button onClick={() => void confirm(takeLinkToken())} fullWidth>
            {t.retry}
          </Button>
        </div>
      </AuthCard>
    );
  }

  return <ExpiredLink />;
}

/** "This link has expired" + a small form to send a fresh confirmation link. */
function ExpiredLink() {
  const t = verifyEmail;
  const api = useApiForm();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = api.handleSubmit(async (data) => {
    const email = textValue(data, 'email');
    const problems = onlyProblems({ email: emailProblem(email) });
    if (problems) return problems;
    await authApi.resendVerification(email);
    setSentTo(email);
    return undefined;
  });

  return (
    <AuthCard title={t.failedTitle} status="error">
      <p className={form.message}>{t.failedText}</p>
      {sentTo ? (
        <Alert tone="success">{t.resent(sentTo)}</Alert>
      ) : (
        <form className={form.form} onSubmit={onSubmit} noValidate>
          {api.formError && <Alert tone="error">{api.formError}</Alert>}
          <TextField
            label={t.email}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            icon="mail"
            required
            error={api.fieldErrors['email']}
          />
          <Button type="submit" fullWidth className={form.submit} loading={api.busy}>
            {api.busy ? t.resending : t.resend}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
