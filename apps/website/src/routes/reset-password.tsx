/**
 * Reset password page (/reset-password#token=…), opened from the link in the reset email.
 * Never indexed by search engines.
 */
import { resetPassword } from '../content/auth';
import { AuthLayout, ResetPasswordForm } from '../features/auth';
import { accountPageMeta } from '../lib/seo';
import type { Route } from './+types/reset-password';

export const meta: Route.MetaFunction = () => accountPageMeta(resetPassword.seo, '/reset-password');

export default function ResetPassword() {
  return (
    <AuthLayout>
      <ResetPasswordForm />
    </AuthLayout>
  );
}
