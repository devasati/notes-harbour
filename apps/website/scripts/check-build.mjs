// Runs after postbuild: fails the build if the static output isn't production-ready.
// Checks: every page is pre-rendered with its real text, account pages and 404 are noindex, the sitemap lists only
// the home page, robots.txt matches the environment, and the CSP allows every inline script (by hash).
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Same single sources the site uses (Node 24 runs these TypeScript files directly).
// (The hero headline is split in the HTML to style "One harbour.", so the Features heading is checked instead.)
import { SITE } from '../../../packages/shared/src/site.config.ts';

const OUT = fileURLToPath(new URL('../build/client/', import.meta.url));
const NOINDEX = process.env.NOINDEX === 'true';
const problems = [];
const check = (ok, message) => {
  if (!ok) problems.push(message);
};
const read = (path) => readFile(join(OUT, path), 'utf8');

// 1. Pages exist with their real text (so search engines and no-JS visitors see content, not an empty shell).
const PAGES = [
  { file: 'index.html', mustContain: SITE.taglines.study, noindex: NOINDEX },
  { file: 'index.html', mustContain: 'Everything you study, in one place', noindex: NOINDEX },
  { file: 'sign-in/index.html', mustContain: 'Welcome back', noindex: true },
  { file: 'create-account/index.html', mustContain: 'Create your account', noindex: true },
  { file: 'verify-email/index.html', mustContain: 'Confirming your email', noindex: true },
  { file: 'forgot-password/index.html', mustContain: 'Forgot your password?', noindex: true },
  { file: 'reset-password/index.html', mustContain: 'Choose a new password', noindex: true },
  { file: 'account/index.html', mustContain: 'Loading your account', noindex: true },
  { file: '404.html', mustContain: 'This page doesn', noindex: true },
];
for (const page of PAGES) {
  let html = '';
  try {
    html = await read(page.file);
  } catch {
    check(false, `${page.file} is missing`);
    continue;
  }
  check(html.includes(page.mustContain), `${page.file} does not contain "${page.mustContain}"`);
  check(html.includes('<title>'), `${page.file} has no <title>`);
  const hasNoindex = /<meta name="robots" content="noindex/.test(html);
  check(hasNoindex === page.noindex, `${page.file} noindex should be ${page.noindex}, is ${hasNoindex}`);
}

// 2. Sitemap lists only the home page; robots.txt matches the environment.
const sitemap = await read('sitemap.xml');
check((sitemap.match(/<loc>/g) ?? []).length === 1, 'sitemap.xml should list exactly one page (/)');
const robots = await read('robots.txt');
check(
  NOINDEX ? robots.includes('Disallow: /') : robots.includes('Allow: /') && robots.includes('Sitemap:'),
  `robots.txt does not match NOINDEX=${NOINDEX}`,
);

// 3. Every inline script in every page has its hash in the CSP (otherwise the browser would block it).
const headers = await read('_headers');
const csp = headers.match(/Content-Security-Policy: (.*)/)?.[1] ?? '';
check(csp.includes("frame-ancestors 'none'"), 'CSP is missing frame-ancestors');
async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) =>
      e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
    ),
  );
  return nested.flat();
}
let inlineScripts = 0;
for (const file of await htmlFiles(OUT)) {
  const html = await readFile(file, 'utf8');
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    const body = match[1] ?? '';
    if (body.trim() === '') continue;
    inlineScripts++;
    const hash = `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`;
    check(csp.includes(hash), `CSP is missing the hash of an inline script in ${file.replace(OUT, '')}`);
  }
}

if (problems.length > 0) {
  console.error(`check-build: ${problems.length} problem(s):\n - ${problems.join('\n - ')}`);
  process.exit(1);
}
console.log(`check-build: OK (${PAGES.length} pages, ${inlineScripts} inline scripts covered by the CSP)`);
