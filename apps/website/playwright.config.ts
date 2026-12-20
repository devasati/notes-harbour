// End-to-end + accessibility tests against the built static site and a test copy of the API.
// Run them with `pnpm --filter @notes-harbour/website e2e` (builds the site for the tests first, see e2e/run.mjs).
// Needs PostgreSQL + Mailpit running (`pnpm db:up`). Uses the installed Microsoft Edge, so nothing is downloaded.
import { defineConfig, devices } from '@playwright/test';

const PORT = 5181;

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.ts', // screenshots.capture.ts runs separately (pnpm screenshots)
  fullyParallel: true,
  // Real Edge tabs are slow to open on Windows (1–6 s measured); one test at a time keeps each within the timeout.
  workers: 1,
  timeout: 60_000,
  // How long a check waits for the page (default 5 s). Account steps wait for the API (password hashing is slow
  // on purpose) on a PC that is often fully busy during test runs; real failures still fail, just later.
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['junit', { outputFile: 'test-results/junit.xml' }], ['line']] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: 'msedge',
    trace: 'retain-on-failure',
    // Edge's sign-in and sync services slow every new tab and aren't needed for tests.
    launchOptions: {
      args: [
        '--no-first-run',
        '--disable-sync',
        '--disable-background-networking',
        '--disable-features=msEdgeIdentityPlatform,msImplicitSignin,EdgeIdentity,msEdgeSync',
      ],
    },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Edge'], viewport: { width: 1440, height: 900 }, channel: 'msedge' } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: false, channel: 'msedge' } },
  ],
  webServer: [
    // The built website, served like Cloudflare Pages would (headers and CSP included).
    {
      command: 'node e2e/serve.mjs',
      url: `http://127.0.0.1:${PORT}/`,
      reuseExistingServer: !process.env['CI'],
      env: { PORT: String(PORT) },
    },
    // A test copy of the API on port 8001 with the test database (e2e/api-server.mjs).
    {
      command: 'node e2e/api-server.mjs',
      url: 'http://127.0.0.1:8001/health/ready',
      reuseExistingServer: !process.env['CI'],
      timeout: 120_000,
    },
  ],
});
