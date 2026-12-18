// Screenshot run only (`pnpm screenshots`): same server and browser as the tests, but runs screenshots.capture.ts.
import base from './playwright.config';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  ...base,
  testMatch: '**/screenshots.capture.ts',
  projects: [{ name: 'screenshots', use: { channel: 'msedge' } }],
  reporter: 'list',
});
