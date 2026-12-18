/**
 * Root — the HTML document shell around every page (React Router "root route").
 *
 * Order matters in <head>: the tiny theme script runs first, before any paint, so a dark-mode visitor never
 * sees a flash of the light theme. Styles load in layers: fonts → design tokens → base reset → site globals;
 * each component then brings its own CSS module.
 */
import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse } from 'react-router';

import '@notes-harbour/shared/styles/fonts.css';
import '@notes-harbour/shared/styles/tokens.css';
import '@notes-harbour/shared/styles/base.css';
import './styles/global.css';

import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { Button } from './components/ui/Button';
import { Container } from './components/ui/Container';
import { errorPage } from './content/meta';
import { frame } from './content/nav';
import { THEME_BOOTSTRAP } from './lib/theme';
import type { Route } from './+types/root';

export const links: Route.LinksFunction = () => [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }];

/** The page frame shared by every route: head tags, skip link, header, main content and footer. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the theme script deliberately adds `class="js"` and `data-theme` to <html> before
    // React loads, so React must not treat that difference as an error. It applies to this one element only.
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="skip-link" href="#main">
          {frame.skipLink}
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

/** Shown if a page crashes. Users see a calm message; the technical error goes to the console for developers. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const title = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : errorPage.title;
  if (!isRouteErrorResponse(error)) console.error(error);
  return (
    <section className="section">
      <Container narrow>
        <h1>{title}</h1>
        <p>{errorPage.text}</p>
        <Button href="/">{errorPage.back}</Button>
      </Container>
    </section>
  );
}
