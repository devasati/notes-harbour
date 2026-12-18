/** Search-engine titles and descriptions for the two pages (home and 404). Used by lib/seo.ts. */
export const homeSeo = {
  title: 'Notes Harbour — notes, whiteboards and PDFs in one place',
  description:
    'A private, offline-first workspace for Windows (macOS coming soon): rich notes, an infinite whiteboard, A4 note sheets and PDF annotation. Free plan and 30-day free trial.',
} as const;

/** Shown if a page crashes (root ErrorBoundary). */
export const errorPage = {
  title: 'Something went wrong',
  text: 'Please try again, or go back to the home page.',
  back: 'Go to the home page',
} as const;

export const notFound = {
  seo: { title: 'Page not found — Notes Harbour', description: "This page doesn't exist." },
  code: '404',
  title: "This page doesn't exist.",
  text: 'The link may be old or mistyped.',
  back: 'Back to the home page',
} as const;
