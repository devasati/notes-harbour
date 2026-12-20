// Short commands for the backend, so you don't need to remember uv/alembic/docker options.
// Used by the "api:*" and "db:*" scripts in the root package.json (docs/runbooks/local-backend.md).
//
//   node scripts/api.mjs <command> [extra arguments passed through]
//
// Every Python command runs inside services/api with the repo's pinned uv (.venv-tools, ADR-0014).

import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const apiDir = join(root, 'services', 'api');
const composeFile = join(root, 'infra', 'dev', 'docker-compose.yml');
const uv = join(root, '.venv-tools', process.platform === 'win32' ? 'Scripts/uv.exe' : 'bin/uv');
const openapiFile = join(root, 'docs', 'api', 'openapi.json');

/** Run a program, show its output live, and stop with its exit code if it fails. */
function run(command, args, cwd = apiDir, options = {}) {
  // `shell: true` is needed for pnpm on Windows (it's a .cmd script); only fixed arguments are passed then.
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', ...options });
  if (result.error) {
    console.error(`Could not start ${command}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function uvRun(args) {
  if (!existsSync(uv)) {
    console.error(
      'uv is missing. Install the tools first (docs/dev-setup.md): .venv-tools\\Scripts\\pip install -r requirements-tools.txt',
    );
    process.exit(1);
  }
  run(uv, ['run', '--frozen', ...args]);
}

/** Create services/api/.env from the example, with a fresh random JWT secret (never committed). */
function setup() {
  const envFile = join(apiDir, '.env');
  if (existsSync(envFile)) {
    console.log('services/api/.env already exists - kept as it is.');
  } else {
    copyFileSync(join(apiDir, '.env.example'), envFile);
    const secret = randomBytes(48).toString('base64url');
    const text = readFileSync(envFile, 'utf8').replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`);
    writeFileSync(envFile, text);
    console.log('Created services/api/.env with a new random JWT_SECRET.');
  }
  run(uv, ['sync', '--frozen']);
}

const [command, ...rest] = process.argv.slice(2);
const commands = {
  setup,
  dev: () => uvRun(['uvicorn', 'app.main:create_app', '--factory', '--reload', '--port', '8000', ...rest]),
  migrate: () => uvRun(['alembic', 'upgrade', 'head', ...rest]),
  test: () => uvRun(['pytest', '--cov', '--cov-report=term-missing', ...rest]),
  check: () => {
    uvRun(['ruff', 'check', '.']);
    uvRun(['ruff', 'format', '--check', '.']);
    uvRun(['mypy']);
  },
  openapi: () => {
    // 1) the contract file from the code, 2) the website's TypeScript types from the contract.
    uvRun(['python', '-m', 'app.cli', 'export-openapi', '--out', openapiFile]);
    run('pnpm', ['--filter', '@notes-harbour/shared', 'api:types'], root, { shell: true });
  },
  'create-admin': () => uvRun(['python', '-m', 'app.cli', 'create-admin', ...rest]),
  'db-up': () => run('docker', ['compose', '-f', composeFile, 'up', '-d', '--wait'], root),
  'db-down': () => run('docker', ['compose', '-f', composeFile, 'stop'], root),
};

if (!commands[command]) {
  console.error(`Unknown command "${command ?? ''}". Use one of: ${Object.keys(commands).join(', ')}`);
  process.exit(1);
}
commands[command]();
