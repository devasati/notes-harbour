// vitest.config.ts sets a staging SITE_URL (with a trailing slash) and NOINDEX=true.
import { describe, expect, it } from 'vitest';

import { NOINDEX, SITE_URL, pageMeta } from './seo';

const seo = { title: 'Pricing — Notes Harbour', description: 'Plans and prices.' };

describe('pageMeta', () => {
  it('uses the build-time site URL without a trailing slash', () => {
    expect(SITE_URL).toBe('https://staging.example.dev');
  });

  it('builds title, description and canonical URL', () => {
    const tags = pageMeta(seo, '/pricing');
    expect(tags).toContainEqual({ title: seo.title });
    expect(tags).toContainEqual({ name: 'description', content: seo.description });
    expect(tags).toContainEqual({ tagName: 'link', rel: 'canonical', href: 'https://staging.example.dev/pricing' });
    expect(tags).toContainEqual({ property: 'og:url', content: 'https://staging.example.dev/pricing' });
  });

  it('uses a trailing slash for the home page canonical', () => {
    expect(pageMeta(seo, '/')).toContainEqual({
      tagName: 'link',
      rel: 'canonical',
      href: 'https://staging.example.dev/',
    });
  });

  it('adds noindex on staging builds', () => {
    expect(NOINDEX).toBe(true);
    expect(pageMeta(seo, '/')).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
  });
});
