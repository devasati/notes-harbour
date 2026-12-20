// After `react-router build`: write sitemap.xml, robots.txt, 404.html and the Cloudflare `_headers` file
// (security headers + a CSP that allows only our own inline scripts, by hash). LLD §6–7.
import { createHash } from 'node:crypto';
import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Single source for the domain (ADR-0012); Node 24 runs this TypeScript file directly.
import { siteUrl } from '../../../packages/shared/src/site.config.ts';

const OUT = fileURLToPath(new URL('../build/client/', import.meta.url));
const SITE_URL = siteUrl(process.env.SITE_URL);
const NOINDEX = process.env.NOINDEX === 'true';
// The backend API's origin: the only other address the pages may call (same default as vite.config.ts).
const API_ORIGIN = new URL((process.env.API_URL ?? '').trim() || 'http://localhost:8000').origin;
// The public site is one page; the sitemap lists only it (the 404 page is never indexed).
const PAGES = ['/'];

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return entry.name.endsWith('.html') ? [path] : [];
    }),
  );
  return nested.flat();
}

/** SHA-256 hashes of every inline <script> (theme bootstrap, React Router hydration data). */
async function inlineScriptHashes(files) {
  const hashes = new Set();
  const pattern = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(pattern)) {
      const body = match[1] ?? '';
      if (body.trim() === '') continue;
      hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>
`;

const robots = NOINDEX
  ? 'User-agent: *\nDisallow: /\n'
  : `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;

// The pre-rendered /404 page becomes Cloudflare Pages' 404 page.
await copyFile(join(OUT, '404', 'index.html'), join(OUT, '404.html'));

const files = await htmlFiles(OUT);
const hashes = await inlineScriptHashes(files);
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${API_ORIGIN}`,
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ');

const headers = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Cross-Origin-Opener-Policy: same-origin${NOINDEX ? '\n  X-Robots-Tag: noindex, nofollow' : ''}

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`;

await writeFile(join(OUT, 'sitemap.xml'), sitemap);
await writeFile(join(OUT, 'robots.txt'), robots);
await writeFile(join(OUT, '_headers'), headers);

console.log(
  `postbuild: ${files.length} HTML files, ${hashes.length} inline script hashes, SITE_URL=${SITE_URL}, NOINDEX=${NOINDEX}, API=${API_ORIGIN}`,
);
