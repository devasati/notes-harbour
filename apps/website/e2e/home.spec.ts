/**
 * Home page (the single scrolling page): content, header navigation, pricing, FAQ, theme, phone menu, download.
 * Expected texts and prices come from the same content/config files the site uses, so tests never drift from them.
 */
import { expect, test } from '@playwright/test';

import { PLANS, SITE, formatPrice, yearlySavingPercent } from '@notes-harbour/shared';

import { download } from '../src/content/download';
import { faq } from '../src/content/faq';
import { features } from '../src/content/features';
import { hero } from '../src/content/hero';
import { howItWorks } from '../src/content/howItWorks';
import { pricing } from '../src/content/pricing';
import { isPhone, waitForHydration } from './helpers';

const SECTION_HEADINGS = [
  SITE.taglines.primary,
  features.title,
  howItWorks.title,
  pricing.title,
  faq.title,
  download.title,
];

test('pre-rendered HTML contains every section (works without JavaScript)', async ({ request }) => {
  const html = await (await request.get('/')).text();
  // The hero headline is split in the HTML (to style "One harbour."), so the hero is checked by its lead text.
  expect(html).toContain(hero.lead);
  for (const heading of SECTION_HEADINGS.slice(1)) expect(html, heading).toContain(heading);
  expect(html).toContain('<title>');
});

test('every section heading is shown', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(SITE.taglines.primary);
  for (const heading of SECTION_HEADINGS.slice(1)) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeAttached();
  }
});

test('header links scroll to their section and highlight it', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'phones use the menu (tested below)');
  await page.goto('/');
  await waitForHydration(page);
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const [label, id] of [
    ['Pricing', 'pricing'],
    ['FAQ', 'faq'],
    ['Features', 'features'],
  ] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'location');
  }
});

test('pricing switches between monthly and yearly prices from plans.ts', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  for (const plan of PLANS) {
    await expect(page.getByTestId(`price-${plan.id}`)).toHaveText(formatPrice(plan.price.monthly));
  }
  await page.getByRole('button', { name: /^Yearly/ }).click();
  for (const plan of PLANS) {
    await expect(page.getByTestId(`price-${plan.id}`)).toHaveText(formatPrice(plan.price.yearly));
    const saving = yearlySavingPercent(plan);
    if (saving > 0) await expect(page.getByTestId(`plan-${plan.id}`)).toContainText(pricing.save(saving));
  }
  await expect(page.getByTestId('plan-pro')).toContainText(pricing.comingSoon);
});

test('FAQ answers open and close', async ({ page }) => {
  await page.goto('/');
  const item = page.locator('#faq details').first();
  await item.locator('summary').click();
  await expect(item).toHaveAttribute('open', '');
  await expect(item.getByText(faq.items[0].a)).toBeVisible();
  await item.locator('summary').click();
  await expect(item).not.toHaveAttribute('open', '');
});

test('theme switch changes the theme and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await waitForHydration(page);
  const html = page.locator('html');
  await page.getByTestId('theme-switch').click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await waitForHydration(page);
  await page.getByTestId('theme-switch').click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('phone menu opens, closes with Escape, and navigates', async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), 'phone only');
  await page.goto('/');
  await waitForHydration(page);
  const toggle = page.locator('button[aria-controls="mobile-menu"]');
  const menu = page.getByRole('navigation', { name: 'Mobile' });

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await toggle.click();
  await menu.getByRole('link', { name: 'Pricing' }).click();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('download: both platforms shown as inactive, requirements per OS', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#download');
  for (const platform of download.platforms) {
    const button = section.getByText(platform.label);
    await expect(button).toBeAttached();
    await expect(section.locator('[aria-disabled="true"]', { hasText: platform.label })).toHaveCount(1);
  }
  // Each OS has its own card; check each card's own rows (both list "4 GB RAM", which is correct).
  for (const os of download.requirements) {
    const card = section.locator(`article[aria-labelledby="req-${os.id}"]`);
    await expect(card.getByRole('heading', { level: 4, name: os.name })).toBeAttached();
    for (const spec of os.specs) await expect(card.getByText(spec.value, { exact: true })).toBeAttached();
  }
});

test('support email comes from site settings', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`#faq a[href="mailto:${SITE.supportEmail}"]`)).toHaveCount(1);
  await expect(page.locator(`footer a[href="mailto:${SITE.supportEmail}"]`)).toHaveCount(1);
});
