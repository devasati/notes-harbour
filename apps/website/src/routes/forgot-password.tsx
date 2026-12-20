/**
 * Forgot password page (/forgot-password): asks for the email and sends a reset link.
 * Never indexed by search engines.
 */
import { forgotPassword } from '../content/auth';
import { AuthLayout, ForgotPasswordForm } from '../features/auth';
import { accountPageMeta } from '../lib/seo';
import type { Route } from './+types/forgot-password';

export const meta: Route.MetaFunction = () => accountPageMeta(forgotPassword.seo, '/forgot-password');

export default function ForgotPassword() {
  return (
    <AuthLayout>
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
