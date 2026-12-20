/**
 * SignInForm — the sign-in card: email, password (with show/hide), remember me, Sign in.
 *
 * Look: the shared account card (AuthCard): solid surface, soft shadow, olive bookmark ribbon.
 *
 * How it works:
 * 1. Quick checks in the browser (email filled in and shaped like an email, password filled in).
 * 2. POST /auth/login. "Remember me" keeps the sign-in for 30 days; otherwise it ends with the browser.
 * 3. On success the API sets the httpOnly cookies; we note "signed in" for the header and open /account.
 *    A wrong email or password shows one message for both (the API never says which one was wrong).
 */
import { useNavigate } from 'react-router';

import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import { PasswordField } from '../../../components/ui/PasswordField';
import { TextField } from '../../../components/ui/TextField';
import { formErrors, signIn } from '../../../content/auth';
import { ACCOUNT_PATH, CREATE_ACCOUNT_PATH, FORGOT_PASSWORD_PATH } from '../../../content/nav';
import { authApi } from '../../../lib/api/auth';
import { sessionHint } from '../../../lib/api/session';
import { AuthCard, authLinkClass } from '../AuthCard/AuthCard';
import { useApiForm } from '../useApiForm';
import { emailProblem, onlyProblems, passwordValue, textValue } from '../validate';
import styles from './SignInForm.module.css';

export function SignInForm() {
  const navigate = useNavigate();
  const form = useApiForm();

  const onSubmit = form.handleSubmit(async (data) => {
    const email = textValue(data, 'email');
    const password = passwordValue(data, 'password');
    const problems = onlyProblems({
      email: emailProblem(email),
      // Only "filled in" here, not the new-password rules: an older, shorter password must still work.
      password: password ? undefined : formErrors.passwordRequired,
    });
    if (problems) return problems;

    await authApi.login({ email, password, remember_me: data.get('remember') === 'on' });
    sessionHint.set();
    await navigate(ACCOUNT_PATH);
    return undefined;
  });

  return (
    <AuthCard
      title={signIn.title}
      lead={signIn.lead}
      footer={
        <>
          {signIn.noAccount}{' '}
          <a href={CREATE_ACCOUNT_PATH} className={authLinkClass}>
            {signIn.createAccount}
          </a>
        </>
      }
    >
      {/* noValidate: the browser's own error bubbles are off; our messages appear under each field instead. */}
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {form.formError && <Alert tone="error">{form.formError}</Alert>}
        <TextField
          label={signIn.email}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={signIn.emailPlaceholder}
          icon="mail"
          required
          error={form.fieldErrors['email']}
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
          error={form.fieldErrors['password']}
        />
        {/* "Remember me" on the left, "Forgot password?" on the right, on one line. */}
        <div className={styles.optionsRow}>
          <Checkbox label={signIn.remember} name="remember" />
          <a href={FORGOT_PASSWORD_PATH} className={authLinkClass}>
            {signIn.forgot}
          </a>
        </div>
        <Button type="submit" fullWidth className={styles.submit} loading={form.busy}>
          {form.busy ? signIn.submitting : signIn.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
