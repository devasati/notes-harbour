/**
 * Hero section texts (top of the home page). Approved in docs/specs/website-content.md.
 * The headline is the primary tagline from site.config (ADR-0012), so it changes in one place.
 */
import { SITE } from '@notes-harbour/shared';

export const hero = {
  title: SITE.taglines.primary,
  lead: 'Notes Harbour brings rich notes, whiteboards, A4 note sheets and annotated PDFs together in one private workspace on your computer.',
  primaryCta: 'Download',
  secondaryCta: 'See pricing',
  highlights: ['Ask AI about your notes', 'Free plan available', 'Works offline'],
  /** Small decorative cards floating around the app illustration. */
  floatingCards: {
    sticky: 'Revise chapter 3 ✓',
    pdfTag: 'PDF',
    saved: 'Saved locally',
  },
} as const;
