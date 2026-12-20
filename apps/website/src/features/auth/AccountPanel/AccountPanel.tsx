/**
 * AccountPanel — the Account page (/account): who is signed in, whether the email is confirmed, Sign out.
 * Deliberately small for now; plan, licence and downloads are added here in later steps, when they really work.
 *
 * How it works:
 * - Asks the API who is signed in (GET /users/me; the API client quietly renews an expired access token).
 * - Signed out → clears the "signed in" hint and goes to Sign in.
 * - While loading: skeleton lines in the shape of the details, so nothing jumps when they arrive.
 * - Sign out → POST /auth/logout, clear the hint, back to the home page.
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { Alert } from '../../../components/ui/Alert';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Skeleton } from '../../../components/ui/Skeleton';
import { account } from '../../../content/account';
import { SIGN_IN_PATH } from '../../../content/nav';
import { type User, authApi } from '../../../lib/api/auth';
import { ApiError } from '../../../lib/api/client';
import { sessionHint } from '../../../lib/api/session';
import { AuthCard } from '../AuthCard/AuthCard';
import styles from './AccountPanel.module.css';

const MEMBER_SINCE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export function AccountPanel() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // "Try again" increases it, which loads again
  const loadedAttempt = useRef(-1); // React may run start-up code twice in development: load once per attempt

  useEffect(() => {
    if (loadedAttempt.current === attempt) return;
    loadedAttempt.current = attempt;
    authApi.me().then(
      (me) => {
        setUser(me);
        sessionHint.set();
      },
      async (error: unknown) => {
        if (error instanceof ApiError && error.status === 401) {
          sessionHint.clear();
          await navigate(SIGN_IN_PATH, { replace: true });
          return;
        }
        setLoadError(error instanceof ApiError ? error.message : null);
      },
    );
  }, [attempt, navigate]);

  function retry() {
    setLoadError(null);
    setAttempt((value) => value + 1);
  }

  if (!user) {
    return (
      <AuthCard title={account.loading} wide>
        {loadError ? (
          <>
            <Alert tone="error">{loadError}</Alert>
            <Button onClick={retry} fullWidth className={styles.retry}>
              {account.retry}
            </Button>
          </>
        ) : (
          <div className={styles.details} aria-busy="true">
            <Skeleton width="40%" height="0.8rem" />
            <Skeleton width="75%" height="1.1rem" />
            <Skeleton width="40%" height="0.8rem" />
            <Skeleton width="85%" height="1.1rem" />
          </div>
        )}
      </AuthCard>
    );
  }

  return <AccountDetails user={user} />;
}

function AccountDetails({ user }: { readonly user: User }) {
  const navigate = useNavigate();
  const [resend, setResend] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [signingOut, setSigningOut] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const firstName = user.full_name.split(' ')[0] ?? user.full_name;

  async function resendLink() {
    setResend('sending');
    setProblem(null);
    try {
      await authApi.resendVerification(user.email);
      setResend('sent');
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : null);
      setResend('idle');
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await authApi.logout();
    } catch {
      // Even if the API can't be reached, forget the sign-in in this browser; the session expires on its own.
    }
    sessionHint.clear();
    await navigate('/');
  }

  return (
    <AuthCard title={account.greeting(firstName)} lead={account.lead} wide>
      {problem && <Alert tone="error">{problem}</Alert>}
      <dl className={styles.details}>
        <div className={styles.row}>
          <dt>{account.name}</dt>
          <dd>{user.full_name}</dd>
        </div>
        <div className={styles.row}>
          <dt>{account.email}</dt>
          <dd className={styles.email}>
            <span className={styles.emailText}>{user.email}</span>
            <Badge tone={user.email_verified ? 'accent' : 'neutral'}>
              {user.email_verified ? account.verified : account.notVerified}
            </Badge>
          </dd>
        </div>
        <div className={styles.row}>
          <dt>{account.memberSince}</dt>
          <dd>{MEMBER_SINCE.format(new Date(user.created_at))}</dd>
        </div>
      </dl>

      {!user.email_verified && (
        <div className={styles.verify}>
          {resend === 'sent' ? (
            <Alert tone="success">{account.resent}</Alert>
          ) : (
            <>
              <p className={styles.verifyNote}>{account.verifyNote}</p>
              <Button variant="secondary" size="sm" onClick={() => void resendLink()} loading={resend === 'sending'}>
                {resend === 'sending' ? account.resending : account.resend}
              </Button>
            </>
          )}
        </div>
      )}

      <Button
        variant="secondary"
        fullWidth
        onClick={() => void signOut()}
        loading={signingOut}
        className={styles.signOut}
      >
        {signingOut ? account.signingOut : account.signOut}
      </Button>
    </AuthCard>
  );
}
