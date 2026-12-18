// Tiny static server for e2e tests: serves build/client like Cloudflare Pages does
// (folder/index.html, 404.html with status 404, and the headers from `_headers`), so the CSP is tested too.
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../build/client/', import.meta.url));
const PORT = Number(process.env.PORT ?? 5181);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.data': 'text/x-script',
};

/** Global headers from the `/*` block of _headers. */
async function globalHeaders() {
  const text = await readFile(join(ROOT, '_headers'), 'utf8');
  const block = text.split(/\r?\n\r?\n/)[0] ?? '';
  return Object.fromEntries(
    block
      .split(/\r?\n/)
      .slice(1)
      .map((line) =>
        line
          .trim()
          .split(/:\s(.*)/s)
          .slice(0, 2),
      ),
  );
}

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  for (const candidate of [join(ROOT, safe), join(ROOT, safe, 'index.html')]) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      // try the next candidate
    }
  }
  return null;
}

const headers = await globalHeaders();

createServer(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  const file = await resolveFile(path);
  const status = file ? 200 : 404;
  const served = file ?? join(ROOT, '404.html');
  const body = await readFile(served);
  res.writeHead(status, { ...headers, 'Content-Type': TYPES[extname(served)] ?? 'application/octet-stream' });
  res.end(body);
}).listen(PORT, '127.0.0.1', () => console.log(`e2e server on http://127.0.0.1:${PORT}`));
