/**
 * Create account page (/create-account) — design only for now.
 * A lamp scene (pull the cord to switch on the light) with the sign-up card appearing in the light.
 * Never indexed by search engines.
 */
import { createAccount } from '../content/auth';
import { CreateAccountForm, LampScene } from '../features/auth';
import { pageMeta } from '../lib/seo';
import type { Route } from './+types/create-account';

export const meta: Route.MetaFunction = () => [
  ...pageMeta(createAccount.seo, '/create-account').filter((tag) => tag['name'] !== 'robots'),
  { name: 'robots', content: 'noindex' },
];

export default function CreateAccount() {
  return (
    <LampScene>
      <CreateAccountForm />
    </LampScene>
  );
}
