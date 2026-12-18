/**
 * Screenshots of every page (light + dark, desktop + phone) for docs/design/website-screenshots/.
 * Run on demand: `pnpm screenshots` (after `pnpm build`). Not part of the normal test run.
 */
import { test } from '@playwright/test';

import { lightTheLamp, revealWholePage, waitForHydration } from './helpers';

const OUT_DIR = '../../docs/design/website-screenshots';
const PAGES = [
  { name: 'home', path: '/', fullPage: true },
  { name: 'sign-in', path: '/sign-in', fullPage: false },
  { name: 'create-account', path: '/create-account', fullPage: false },
  { name: '404', path: '/no-such-page', fullPage: false },
] as const;
const DEVICES = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 } },
] as const;

for (const scheme of ['light', 'dark'] as const) {
  for (const device of DEVICES) {
    test(`screenshots: ${device.name} ${scheme}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({ viewport: device.viewport, colorScheme: scheme });
      const page = await context.newPage();
      for (const { name, path, fullPage } of PAGES) {
        await page.goto(path);
        await waitForHydration(page);
        if (path === '/') await revealWholePage(page);
        if (path === '/create-account') await lightTheLamp(page);
        await page.screenshot({ path: `${OUT_DIR}/${name}-${device.name}-${scheme}.png`, fullPage });
      }
      await context.close();
    });
  }
}
