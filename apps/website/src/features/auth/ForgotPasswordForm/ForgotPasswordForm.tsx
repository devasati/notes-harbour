/**
 * ForgotPasswordForm — asks for the account's email and sends a reset link (POST /auth/forgot-password).
 *
 * The answer never says whether the email has an account (privacy): it always shows "Check your inbox",
 * and only a real account receives the email. The link works once, for 1 hour.
 */
import { useState } from 'react';

import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { TextField } from '../../../components/ui/TextField';
import { forgotPassword } from '../../../content/auth';
import { SIGN_IN_PATH } from '../../../content/nav';
import { authApi } from '../../../lib/api/auth';
import { AuthCard, authLinkClass } from '../AuthCard/AuthCard';
import form from '../form.module.css';
import { useApiForm } from '../useApiForm';
import { emailProblem, onlyProblems, textValue } from '../validate';

export function ForgotPasswordForm() {
  const t = forgotPassword;
  const api = useApiForm();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = api.handleSubmit(async (data) => {
    const email = textValue(data, 'email');
    const problems = onlyProblems({ email: emailProblem(email) });
    if (problems) return problems;
    await authApi.forgotPassword(email);
    setSentTo(email);
    return undefined;
  });

  const backLink = (
    <a href={SIGN_IN_PATH} className={authLinkClass}>
      {t.back}
    </a>
  );

  if (sentTo) {
    return (
      <AuthCard title={t.sentTitle} status="info" footer={backLink}>
        <p className={form.message} role="status">
          {t.sentText(sentTo)}
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t.title} lead={t.lead} footer={backLink}>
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
          {api.busy ? t.submitting : t.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
