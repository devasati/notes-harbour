// `pnpm --filter @notes-harbour/website e2e`: build the site for the browser tests, then run them.
// The build points the pages at the test API on port 8001 (see api-server.mjs); extra arguments go to Playwright,
// e.g. `pnpm --filter @notes-harbour/website e2e -- --last-failed`.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const env = { ...process.env, API_URL: 'http://127.0.0.1:8001', SITE_URL: '', NOINDEX: 'false' };
const run = (args) => spawnSync('pnpm', args, { cwd, env, stdio: 'inherit', shell: true }).status ?? 1;

if (!process.argv.includes('--no-build')) {
  const built = run(['build']);
  if (built !== 0) process.exit(built);
}
process.exit(run(['exec', 'playwright', 'test', ...process.argv.slice(2).filter((arg) => arg !== '--no-build')]));
