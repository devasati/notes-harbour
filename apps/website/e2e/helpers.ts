/**
 * Shared helpers for the browser tests.
 * The tests run against the production build (build/client), served by e2e/serve.mjs like Cloudflare Pages would.
 */
import { type Page, type TestInfo, expect } from '@playwright/test';

/** Collects console errors and uncaught page errors (CSP violations show up here too). */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

/** React has taken over the page once the theme switch knows the current theme (its label is set in the browser). */
export async function waitForHydration(page: Page): Promise<void> {
  await expect(page.getByTestId('theme-switch')).toHaveAttribute('aria-label', /Switch to (light|dark) theme/);
}

export const isPhone = (testInfo: TestInfo) => testInfo.project.name === 'mobile';

/**
 * Records every network request the page makes from now on that could send data
 * (page loads, fetch/XHR calls, or any non-GET request). Used to prove the design-only forms send nothing.
 */
export function trackDataRequests(page: Page): string[] {
  const sent: string[] = [];
  page.on('request', (req) => {
    const type = req.resourceType();
    if (req.method() !== 'GET' || type === 'fetch' || type === 'xhr' || type === 'document') {
      sent.push(`${req.method()} ${req.url()}`);
    }
  });
  return sent;
}

/** Scrolls through the whole page instantly so every scroll-reveal animation has run, then returns to the top. */
export async function revealWholePage(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(800); // let the last fade-ins finish
}

/** Switches the Create account lamp on and waits for the card to finish sliding in. */
export async function lightTheLamp(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Turn the lamp on' }).click();
  await expect(page.getByRole('button', { name: 'Turn the lamp off' })).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(900);
}
