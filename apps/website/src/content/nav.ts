/**
 * Navigation and site-frame texts (header, mobile menu, footer, theme switch, screen-reader labels).
 *
 * Every link points at a section of the single home page. Links start with "/" ("/#pricing") so they also work
 * from other pages: on the home page the browser simply scrolls; elsewhere it loads the home page at that section.
 */
import { SITE } from '@notes-harbour/shared';

export const SECTION_IDS = {
  features: 'features',
  howItWorks: 'how-it-works',
  pricing: 'pricing',
  faq: 'faq',
  download: 'download',
} as const;

export const NAV_ITEMS = [
  { id: SECTION_IDS.features, label: 'Features' },
  { id: SECTION_IDS.pricing, label: 'Pricing' },
  { id: SECTION_IDS.faq, label: 'FAQ' },
  { id: SECTION_IDS.download, label: 'Download' },
] as const;

/** Section ids the header's scroll-spy watches (same order as on the page). */
export const SPY_IDS: readonly string[] = NAV_ITEMS.map((item) => item.id);

export const sectionHref = (id: string) => `/#${id}`;

/** Account pages (all hidden from search engines). */
export const SIGN_IN_PATH = '/sign-in';
export const CREATE_ACCOUNT_PATH = '/create-account';
export const ACCOUNT_PATH = '/account';
export const FORGOT_PASSWORD_PATH = '/forgot-password'; // pragma: allowlist secret
export const RESET_PASSWORD_PATH = '/reset-password'; // pragma: allowlist secret
export const VERIFY_EMAIL_PATH = '/verify-email';

export const frame = {
  skipLink: 'Skip to content',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  signIn: 'Sign in',
  account: 'Account',
  comingSoon: 'Coming soon',
  theme: {
    unknown: 'Switch theme', // before the page knows the current theme
    switchTo: (theme: 'light' | 'dark') => `Switch to ${theme} theme`,
  },
  footer: {
    productTitle: 'Product',
    helpTitle: 'Help',
    contactLabel: 'Contact support',
    faq: 'FAQ',
    rights: 'All rights reserved.',
  },
  /** Labels read by screen readers only (not shown on screen). */
  a11y: {
    mainNav: 'Main',
    mobileNav: 'Mobile',
    footerNav: 'Footer',
    home: `${SITE.name} — home`,
    aboutPanel: `About ${SITE.name}`,
    appIllustration: `Illustration of the ${SITE.name} app`,
  },
} as const;
