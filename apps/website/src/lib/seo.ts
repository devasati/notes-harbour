/** Per-page meta tags (title, description, canonical, Open Graph, robots) — LLD §7. */
import { SITE, siteUrl } from '@notes-harbour/shared';

declare const __SITE_URL__: string;
declare const __NOINDEX__: boolean;

/** Site URL for this build: staging overrides it with SITE_URL (ADR-0012). */
export const SITE_URL = siteUrl(typeof __SITE_URL__ === 'string' ? __SITE_URL__ : '');
export const NOINDEX = typeof __NOINDEX__ === 'boolean' ? __NOINDEX__ : false;

export interface PageSeo {
  readonly title: string;
  readonly description: string;
}

type MetaDescriptor = Record<string, string>;

export function pageMeta(seo: PageSeo, path: string): MetaDescriptor[] {
  const url = `${SITE_URL}${path === '/' ? '/' : path}`;
  const tags: MetaDescriptor[] = [
    { title: seo.title },
    { name: 'description', content: seo.description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE.name },
    { property: 'og:title', content: seo.title },
    { property: 'og:description', content: seo.description },
    { property: 'og:url', content: url },
    { name: 'twitter:card', content: 'summary' },
  ];
  if (NOINDEX) tags.push({ name: 'robots', content: 'noindex, nofollow' });
  return tags;
}

/** Meta tags for account pages: like pageMeta, but never indexed (they have no value in search results). */
export function accountPageMeta(seo: PageSeo, path: string): MetaDescriptor[] {
  return [...pageMeta(seo, path).filter((tag) => tag['name'] !== 'robots'), { name: 'robots', content: 'noindex' }];
}
