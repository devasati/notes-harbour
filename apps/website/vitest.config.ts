// Unit tests only (src/**/*.test.ts). Kept separate from vite.config.ts so the React Router plugin isn't loaded.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: {
    __SITE_URL__: JSON.stringify('https://staging.example.dev/'),
    __NOINDEX__: JSON.stringify(true),
    __API_URL__: JSON.stringify('http://api.test'),
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
