/**
 * Sign in page (/sign-in): the split screen with the sign-in card (features/auth/SignInForm).
 * Never indexed by search engines.
 */
import { signIn } from '../content/auth';
import { AuthLayout, SignInForm } from '../features/auth';
import { accountPageMeta } from '../lib/seo';
import type { Route } from './+types/sign-in';

export const meta: Route.MetaFunction = () => accountPageMeta(signIn.seo, '/sign-in');

export default function SignIn() {
  return (
    <AuthLayout>
      <SignInForm />
    </AuthLayout>
  );
}
