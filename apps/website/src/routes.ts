/**
 * Route list. The public site is a single scrolling page ("/"), plus the account pages; everything else shows
 * the 404 page. (Legal pages and more portal pages will be added here later.)
 */
import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  // Account pages (portal), backed by the API (Step 5).
  route('sign-in', 'routes/sign-in.tsx'),
  route('create-account', 'routes/create-account.tsx'),
  route('verify-email', 'routes/verify-email.tsx'),
  route('forgot-password', 'routes/forgot-password.tsx'),
  route('reset-password', 'routes/reset-password.tsx'),
  route('account', 'routes/account.tsx'),
  // Any unknown address — and the pre-rendered /404 page that becomes 404.html.
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
