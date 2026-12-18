/**
 * Account pages (design only until Step 5): Sign in, Create account (lamp scene), plus the 404 page.
 * Key promise tested here: the forms send NO data anywhere yet.
 */
import { expect, test } from '@playwright/test';

import { createAccount, signIn } from '../src/content/auth';
import { notFound } from '../src/content/meta';
import { lightTheLamp, trackDataRequests, waitForHydration } from './helpers';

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

  test('Remember me can be ticked', async ({ page }) => {
    await page.getByText(signIn.remember).click();
    await expect(page.getByLabel(signIn.remember)).toBeChecked();
  });

  test('pressing Sign in sends nothing', async ({ page }) => {
    await page.getByLabel(signIn.email).fill('student@example.com');
    await page.getByLabel(signIn.password, { exact: true }).fill('a-test-password');
    const sent = trackDataRequests(page);
    await page.getByRole('button', { name: signIn.submit, exact: true }).click();
    await page.waitForTimeout(500);
    expect(sent).toEqual([]);
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test('"Create an account" opens the Create account page', async ({ page }) => {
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
  const nameFieldUnreachable = (page: import('@playwright/test').Page) =>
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

  test('submitting sends nothing, and "Sign in" links back', async ({ page }) => {
    await lightTheLamp(page);
    await page.getByLabel(createAccount.name).fill('Test Student');
    await page.getByLabel(createAccount.email).fill('student@example.com');
    await page.getByLabel(createAccount.password, { exact: true }).fill('a-test-password');
    await page.getByText(createAccount.agreeStart).click();
    const sent = trackDataRequests(page);
    await page.getByRole('button', { name: createAccount.submit, exact: true }).click();
    await page.waitForTimeout(500);
    expect(sent).toEqual([]);
    // The card's own link (the header also has a "Sign in" button).
    await page.locator('#main').getByRole('link', { name: createAccount.signIn, exact: true }).click();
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

test('unknown pages return 404 with the not-found page', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(notFound.title);
});
