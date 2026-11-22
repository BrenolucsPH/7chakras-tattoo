import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

try {
  process.loadEnvFile('.env');
} catch {
  // O arquivo .env é opcional em desenvolvimento.
}

const site = process.env.PUBLIC_SITE_URL ?? 'http://localhost:8787';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
    // CSS e JS sempre em arquivo: permite uma Content-Security-Policy sem 'unsafe-inline'.
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: (pagina) => !pagina.includes('/404') })],
  vite: {
    build: { assetsInlineLimit: 0, sourcemap: false },
    server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
  },
});
