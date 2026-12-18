/**
 * Sign in page (/sign-in) — design only for now; see features/auth/SignInForm.
 * Never indexed by search engines: account pages have no value in search results.
 */
import { signIn } from '../content/auth';
import { AuthLayout, SignInForm } from '../features/auth';
import { pageMeta } from '../lib/seo';
import type { Route } from './+types/sign-in';

export const meta: Route.MetaFunction = () => [
  ...pageMeta(signIn.seo, '/sign-in').filter((tag) => tag['name'] !== 'robots'),
  { name: 'robots', content: 'noindex' },
];

export default function SignIn() {
  return (
    <AuthLayout>
      <SignInForm />
    </AuthLayout>
  );
}
