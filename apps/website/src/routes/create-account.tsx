/**
 * Create account page (/create-account): a lamp scene (pull the cord to switch on the light) with the
 * sign-up card appearing in the light. Never indexed by search engines.
 */
import { createAccount } from '../content/auth';
import { CreateAccountForm, LampScene } from '../features/auth';
import { accountPageMeta } from '../lib/seo';
import type { Route } from './+types/create-account';

export const meta: Route.MetaFunction = () => accountPageMeta(createAccount.seo, '/create-account');

export default function CreateAccount() {
  return (
    <LampScene>
      <CreateAccountForm />
    </LampScene>
  );
}
