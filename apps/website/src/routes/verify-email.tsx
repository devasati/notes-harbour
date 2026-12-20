/**
 * Confirm email page (/verify-email#token=…), opened from the link in the sign-up email.
 * Never indexed by search engines.
 */
import { verifyEmail } from '../content/auth';
import { AuthLayout, VerifyEmail } from '../features/auth';
import { accountPageMeta } from '../lib/seo';
import type { Route } from './+types/verify-email';

export const meta: Route.MetaFunction = () => accountPageMeta(verifyEmail.seo, '/verify-email');

export default function VerifyEmailPage() {
  return (
    <AuthLayout>
      <VerifyEmail />
    </AuthLayout>
  );
}
