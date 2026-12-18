/**
 * Not found (404) — shown for any unknown address.
 * At build time it is pre-rendered as /404 and copied to 404.html, which Cloudflare Pages serves with status 404.
 * It is never indexed by search engines, whatever the environment.
 */
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { notFound } from '../content/meta';
import { pageMeta } from '../lib/seo';
import type { Route } from './+types/not-found';
import styles from './not-found.module.css';

export const meta: Route.MetaFunction = () => [
  // Same tags as other pages, minus the canonical link and robots tag, then an explicit "noindex".
  ...pageMeta(notFound.seo, '/404').filter((tag) => tag['rel'] !== 'canonical' && tag['name'] !== 'robots'),
  { name: 'robots', content: 'noindex' },
];

export default function NotFound() {
  return (
    <section className={styles.page}>
      <Container narrow className={styles.inner}>
        <p className={styles.code} aria-hidden="true">
          {notFound.code}
        </p>
        <h1 className={styles.title}>{notFound.title}</h1>
        <p className={styles.text}>{notFound.text}</p>
        <Button href="/">{notFound.back}</Button>
      </Container>
    </section>
  );
}
