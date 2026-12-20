/**
 * Account pages, now working with the API (Step 5): Sign in, Create account (lamp scene), Confirm email,
 * Forgot / Reset password and Account, plus the 404 page.
 *
 * The full journey runs against a test copy of the API (e2e/api-server.mjs) and reads the emails from Mailpit.
 * It runs once (desktop): the API allows only a few sign-ups per hour from one address, on purpose.
 */
import AxeBuilder from '@axe-core/playwright';
import { type Page, expect, test } from '@playwright/test';

import { account } from '../src/content/account';
import {
  checkInbox,
  createAccount,
  forgotPassword,
  formErrors,
  resetPassword,
  signIn,
  verifyEmail,
} from '../src/content/auth';
import { notFound } from '../src/content/meta';
import { frame } from '../src/content/nav';
import { isPhone, lightTheLamp, waitForHydration } from './helpers';
import { tokenLink, uniqueEmail, waitForEmail } from './mailpit';

const PASSWORD = 'e2e-first-passphrase'; // pragma: allowlist secret
const NEW_PASSWORD = 'e2e-second-passphrase'; // pragma: allowlist secret
const NAME = 'Esha Tester';

/** The card on the page (the header also has "Sign in"/"Account" buttons). */
const card = (page: Page) => page.locator('#main');

async function signInWith(page: Page, email: string, password: string, remember = false) {
  await page.goto('/sign-in');
  await waitForHydration(page);
  await page.getByLabel(signIn.email).fill(email);
  await page.getByLabel(signIn.password, { exact: true }).fill(password);
  if (remember) await page.getByText(signIn.remember).click();
  await card(page).getByRole('button', { name: signIn.submit, exact: true }).click();
}

test.describe('Sign in', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sign-in');
    await waitForHydration(page);
  });

  test('fields are labelled and the page is not indexed', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(signIn.title);
    await expect(page.getByLabel(signIn.email)).toHaveAttribute('type', 'email');
    await expect(page.getByLabel(signIn.password, { exact: true })).toHaveAttribute('type', 'password');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('eye button shows and hides the password', async ({ page }) => {
    const password = page.getByLabel(signIn.password, { exact: true });
    await page.getByRole('button', { name: signIn.showPassword }).click();
    await expect(password).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: signIn.hidePassword }).click();
    await expect(password).toHaveAttribute('type', 'password');
  });

  test('empty fields get messages, and focus moves to the first one', async ({ page }) => {
    await card(page).getByRole('button', { name: signIn.submit, exact: true }).click();
    await expect(page.getByText(formErrors.emailRequired)).toBeVisible();
    await expect(page.getByText(formErrors.passwordRequired)).toBeVisible();
    await expect(page.getByLabel(signIn.email)).toBeFocused();
    await expect(page.getByLabel(signIn.email)).toHaveAttribute('aria-invalid', 'true');
  });

  test('"Forgot password?" and "Create an account" open their pages', async ({ page }) => {
    await page.getByRole('link', { name: signIn.forgot }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(forgotPassword.title);
    await page.goto('/sign-in');
    await page.getByRole('link', { name: signIn.createAccount }).click();
    await expect(page).toHaveURL(/\/create-account$/);
  });
});

test.describe('Create account', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/create-account');
    await waitForHydration(page);
  });

  /** True if the Full name field can't be reached (inside an inert area and not focusable). */
  const nameFieldUnreachable = (page: Page) =>
    page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>('input[name="name"]');
      input?.focus();
      return input !== null && input.closest('[inert]') !== null && document.activeElement !== input;
    });

  test('form is hidden and unreachable while the lamp is off', async ({ page }) => {
    await expect(page.getByRole('button', { name: createAccount.lamp.turnOn })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(await nameFieldUnreachable(page)).toBe(true);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('clicking the cord switches the light on and off', async ({ page }) => {
    await lightTheLamp(page);
    expect(await nameFieldUnreachable(page)).toBe(false);
    await expect(page.getByLabel(createAccount.name)).toBeVisible();
    await page.getByRole('button', { name: createAccount.lamp.turnOff }).click();
    await expect(page.getByRole('button', { name: createAccount.lamp.turnOn })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('the cord works with the keyboard (Enter)', async ({ page }) => {
    await page.getByRole('button', { name: createAccount.lamp.turnOn }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: createAccount.lamp.turnOff })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('dragging the cord down switches the light on', async ({ page }) => {
    const knob = page.getByRole('button', { name: createAccount.lamp.turnOn });
    const box = await knob.boundingBox();
    if (!box) throw new Error('lamp knob not visible');
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 90, { steps: 8 }); // well past the 28px pull threshold (movement is damped)
    await page.mouse.up();
    await expect(page.getByRole('button', { name: createAccount.lamp.turnOff })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('every field explains what is missing, and "Sign in" links back', async ({ page }) => {
    await lightTheLamp(page);
    await page.getByLabel(createAccount.email).fill('not-an-email');
    await page.getByLabel(createAccount.password, { exact: true }).fill('short');
    await page.getByRole('button', { name: createAccount.submit, exact: true }).click();
    for (const message of [
      formErrors.nameRequired,
      formErrors.emailInvalid,
      formErrors.passwordTooShort,
      formErrors.termsRequired,
    ]) {
      await expect(card(page).getByText(message)).toBeVisible();
    }
    await expect(page.getByLabel(createAccount.name)).toBeFocused();
    await card(page).getByRole('link', { name: createAccount.signIn, exact: true }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
  });
});

test.describe('Create account with "reduce motion"', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the lamp starts already on', async ({ page }) => {
    await page.goto('/create-account');
    await waitForHydration(page);
    await expect(page.getByRole('button', { name: createAccount.lamp.turnOff })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

test.describe('Links from emails', () => {
  test('a confirm-email page without a valid link offers a new one', async ({ page }) => {
    await page.goto('/verify-email');
    await waitForHydration(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(verifyEmail.failedTitle);
    await expect(page.getByRole('button', { name: verifyEmail.resend })).toBeVisible();
  });

  test('a reset page with a made-up link says it has expired', async ({ page }) => {
    await page.goto('/reset-password#token=made-up-token');
    await waitForHydration(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(resetPassword.title);
    await expect(page).toHaveURL(/\/reset-password$/); // the token is removed from the address bar
    await page.getByLabel(resetPassword.password, { exact: true }).fill(NEW_PASSWORD);
    await page.getByRole('button', { name: resetPassword.submit }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(resetPassword.invalidTitle);
  });
});

test('the Account page sends signed-out visitors to Sign in', async ({ page }) => {
  await page.goto('/account');
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(signIn.title);
});

test('the whole account journey works end to end', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'runs once: the API limits sign-ups per hour (the phone layout is tested above)');
  test.setTimeout(180_000);
  const email = uniqueEmail('journey');

  // 1. Create the account → "Check your inbox".
  await page.goto('/create-account');
  await waitForHydration(page);
  await lightTheLamp(page);
  await page.getByLabel(createAccount.name).fill(NAME);
  await page.getByLabel(createAccount.email).fill(email);
  await page.getByLabel(createAccount.password, { exact: true }).fill(PASSWORD);
  await page.getByText(createAccount.agreeStart).click();
  await page.getByRole('button', { name: createAccount.submit, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(checkInbox.title);

  // 2. Open the link from the email → "Email confirmed"; the token leaves the address bar.
  const confirmLink = tokenLink(await waitForEmail(email, 'Confirm your email for Notes Harbour'));
  await page.goto(confirmLink);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(verifyEmail.doneTitle);
  await expect(page).toHaveURL(/\/verify-email$/);

  // 3. A wrong password gets one clear message (never "which part" was wrong).
  await signInWith(page, email, 'not-the-right-password');
  await expect(page.getByRole('alert')).toHaveText('The email or password is incorrect.');

  // 4. The right password (with Remember me) opens the account page.
  await signInWith(page, email, PASSWORD, true);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(account.greeting('Esha'));
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText(account.verified, { exact: true })).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

  // 5. The header says "Account" from the very first paint: even with the page's JavaScript blocked
  //    (so React never starts), only the tiny start-up script runs, and "Sign in" never shows.
  const header = page.locator('header');
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(header.getByRole('link', { name: frame.account })).toBeVisible();
  await expect(header.getByRole('link', { name: frame.signIn })).toHaveCount(0);
  await page.unroute('**/assets/*.js');

  // 6. Sign out → home page, and the header is back to "Sign in".
  await page.goto('/account');
  await page.getByRole('button', { name: account.signOut }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(header.getByRole('link', { name: frame.signIn })).toBeVisible();

  // 7. Forgot password → email → choose a new one → signed out everywhere.
  await page.goto('/forgot-password');
  await waitForHydration(page);
  await page.getByLabel(forgotPassword.email).fill(email);
  await page.getByRole('button', { name: forgotPassword.submit }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(forgotPassword.sentTitle);
  const resetLink = tokenLink(await waitForEmail(email, 'Reset your Notes Harbour password'));
  await page.goto(resetLink);
  await page.getByLabel(resetPassword.password, { exact: true }).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: resetPassword.submit }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(resetPassword.doneTitle);

  // 8. The old password no longer works; the new one does.
  await signInWith(page, email, PASSWORD);
  await expect(page.getByRole('alert')).toBeVisible();
  await signInWith(page, email, NEW_PASSWORD);
  await expect(page).toHaveURL(/\/account$/);
});

test('unknown pages return 404 with the not-found page', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(notFound.title);
});
