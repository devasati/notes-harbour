/**
 * Site-wide settings — the ONE place for these values (ADR-0012).
 * The domain and support email are samples until launch: `.example` is reserved and can never belong to anyone.
 * Per-environment overrides (e.g. the staging URL) come from build variables, never from copies of these values.
 */
export const SITE = {
  /** Product name shown everywhere. */
  name: 'Notes Harbour',
  /** Legal / company name for the footer and invoices — placeholder until the business is registered. */
  companyName: 'Notes Harbour',
  /** Domain without protocol. */
  domain: 'notesharbour.example',
  /** Public support address. */
  supportEmail: 'support@notesharbour.example',
  /** Primary tagline and the approved alternatives (docs/specs/website-content.md). */
  taglines: {
    primary: 'Your notes. Your sketches. Your PDFs. One harbour.',
    short: 'Where your learning lives.',
    study: 'Study smarter — everything in one place, even offline.',
    action: 'Think it. Sketch it. Keep it.',
  },
} as const;

/** Canonical site URL; a build may override it (staging) through `SITE_URL`. */
export function siteUrl(override?: string | null): string {
  const value = (override ?? '').trim();
  return (value || `https://${SITE.domain}`).replace(/\/+$/, '');
}
