/**
 * React Router build settings. The site is static: no server runs in production (ADR-0003).
 * At build time each path below is rendered to a real HTML file, so the page text is there before any JavaScript.
 */
import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'src',
  ssr: false,
  // Account pages are pre-rendered too (fast first paint); their live parts load from the API in the browser.
  prerender: [
    '/',
    '/sign-in',
    '/create-account',
    '/verify-email',
    '/forgot-password',
    '/reset-password',
    '/account',
    '/404',
  ],
} satisfies Config;
