// End-to-end + accessibility tests against the built static site (run `pnpm build` first).
// Uses the installed Microsoft Edge, so no browser download is needed.
import { defineConfig, devices } from '@playwright/test';

const PORT = 5181;

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.ts', // screenshots.capture.ts runs separately (pnpm screenshots)
  fullyParallel: true,
  // Real Edge tabs are slow to open on Windows (1–6 s measured); one test at a time keeps each within the timeout.
  workers: 1,
  timeout: 60_000,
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
  webServer: {
    command: 'node e2e/serve.mjs',
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env['CI'],
    env: { PORT: String(PORT) },
  },
});
