/**
 * Route list. The public site is a single scrolling page ("/"), plus the account pages (/sign-in for now);
 * everything else shows the 404 page. (Legal pages and more portal pages will be added here later.)
 */
import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  // Account pages (portal). Sign in is design-only until Step 5.
  route('sign-in', 'routes/sign-in.tsx'),
  route('create-account', 'routes/create-account.tsx'),
  // Any unknown address — and the pre-rendered /404 page that becomes 404.html.
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
