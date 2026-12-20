/**
 * Quality checks across all pages: accessibility (axe), console/CSP errors, security headers, and no sideways
 * scrolling at common screen widths.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { isPhone, lightTheLamp, revealWholePage, waitForHydration, watchErrors } from './helpers';

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'sign in', path: '/sign-in' },
  { name: 'create account', path: '/create-account' },
  { name: 'confirm email', path: '/verify-email' },
  { name: 'forgot password', path: '/forgot-password' },
  { name: 'reset password', path: '/reset-password' },
  { name: '404', path: '/no-such-page' },
] as const;

const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920];

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme });

    for (const { name, path } of PAGES) {
      test(`${name}: no accessibility problems and no errors`, async ({ page }) => {
        // Scrolling the whole page + a full axe scan is heavy; allow extra time on a busy machine.
        test.setTimeout(150_000);
        const errors = watchErrors(page);
        await page.goto(path);
        await waitForHydration(page);
        if (path === '/') await revealWholePage(page);
        if (path === '/create-account') await lightTheLamp(page);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
        // The 404 page is loaded with a 404 status on purpose; the browser logs that as an error — ignore only that.
        expect(errors.filter((e) => !(path === '/no-such-page' && e.includes('404')))).toEqual([]);
      });
    }
  });
}

test('security headers are served', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  const csp = headers['content-security-policy'] ?? '';
  expect(csp).toContain("default-src 'self'");
  expect(csp).toMatch(/script-src 'self'( 'sha256-[^']+')+/);
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("connect-src 'self' http://127.0.0.1:8001"); // the pages may call the (test) API only
  expect(headers['strict-transport-security']).toContain('max-age=');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
});

test('no sideways scrolling at any common screen width', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'runs once (desktop project resizes through all widths)');
  test.setTimeout(360_000); // 7 pages × 7 widths = 49 checks in one test
  for (const { path } of PAGES) {
    await page.goto(path);
    await waitForHydration(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width}px is ${overflow}px too wide`).toBeLessThanOrEqual(1);
    }
  }
});
