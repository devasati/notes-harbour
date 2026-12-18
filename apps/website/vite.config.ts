// Vite build for the website (LLD §3). SITE_URL and NOINDEX come from the environment so staging and
// production differ without code edits (ADR-0012); unset = production defaults from site.config.
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

const siteUrl = process.env['SITE_URL'] ?? '';
const noindex = process.env['NOINDEX'] === 'true';

export default defineConfig({
  plugins: [reactRouter()],
  define: {
    __SITE_URL__: JSON.stringify(siteUrl),
    __NOINDEX__: JSON.stringify(noindex),
  },
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
});
