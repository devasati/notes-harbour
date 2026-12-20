// Starts a separate copy of the backend API just for the browser tests (Playwright starts and stops it).
//
// Why not the API you run with `pnpm api:dev`? The tests need different settings:
//   - port 8001, so it never clashes with your dev API on 8000;
//   - the test database (notes_harbour_test), so tests never touch your local data;
//   - CORS for the test site at http://127.0.0.1:5181;
//   - its own fresh rate limits on every run.
// Emails go to Mailpit (yours on 1025, or Jenkins' copy on 1026 via E2E_SMTP_PORT).
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const apiDir = join(root, 'services', 'api');
const uv = join(root, '.venv-tools', process.platform === 'win32' ? 'Scripts/uv.exe' : 'bin/uv');

export const E2E_API_PORT = 8001;

const env = {
  ...process.env,
  APP_ENV: 'test',
  DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgresql+psycopg://notes:notes@127.0.0.1:5433/notes_harbour_test', // pragma: allowlist secret
  JWT_SECRET: randomBytes(48).toString('base64url'), // a new throwaway secret every run
  WEBSITE_ORIGIN: 'http://127.0.0.1:5181',
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: process.env.E2E_SMTP_PORT ?? '1025',
  LOG_LEVEL: 'WARNING',
};

// 1) Bring the test database's tables up to date.
const migrate = spawnSync(uv, ['run', '--frozen', 'alembic', 'upgrade', 'head'], {
  cwd: apiDir,
  env,
  stdio: 'inherit',
});
if (migrate.status !== 0) process.exit(migrate.status ?? 1);

// 2) Run the API until Playwright stops it.
const server = spawn(
  uv,
  [
    'run',
    '--frozen',
    'uvicorn',
    'app.main:create_app',
    '--factory',
    '--host',
    '127.0.0.1',
    '--port',
    String(E2E_API_PORT),
  ],
  { cwd: apiDir, env, stdio: 'inherit' },
);
server.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill());
