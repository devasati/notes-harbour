/**
 * Account page (/account): the signed-in user's details and Sign out (features/auth/AccountPanel).
 * The pre-rendered page holds only the loading skeleton; the details are fetched from the API in the browser.
 * Never indexed by search engines.
 */
import { account } from '../content/account';
import { AccountPanel, AuthLayout } from '../features/auth';
import { accountPageMeta } from '../lib/seo';
import type { Route } from './+types/account';

export const meta: Route.MetaFunction = () => accountPageMeta(account.seo, '/account');

export default function Account() {
  return (
    <AuthLayout>
      <AccountPanel />
    </AuthLayout>
  );
}
