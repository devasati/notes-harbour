// Vite build for the website (LLD §3). SITE_URL, NOINDEX and API_URL come from the environment so local,
// staging and production differ without code edits (ADR-0012); unset = defaults (production site, local API).
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

const siteUrl = process.env['SITE_URL'] ?? '';
const noindex = process.env['NOINDEX'] === 'true';
// Where the backend API runs. Until launch it's the local one (ADR-0013).
const apiUrl = (process.env['API_URL'] ?? '').trim() || 'http://localhost:8000';

export default defineConfig({
  plugins: [reactRouter()],
  define: {
    __SITE_URL__: JSON.stringify(siteUrl),
    __NOINDEX__: JSON.stringify(noindex),
    __API_URL__: JSON.stringify(apiUrl),
  },
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
});
