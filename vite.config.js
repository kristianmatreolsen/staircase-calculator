import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { renderPage, pageForPath } from './seo/render.js';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/**
 * Dev server only: serve the language pages (/no/, /sv/, /da/, /de/) the same way the
 * build does, so they can be tested locally. The build writes them in scripts/seo-pages.mjs.
 */
function seoPagesDev() {
  return {
    name: 'seo-pages-dev',
    apply: 'serve',
    transformIndexHtml: {
      order: 'post',
      handler: (html, ctx) => renderPage(html, pageForPath(ctx.originalUrl ?? ctx.path), pkg.version),
    },
  };
}

export default defineConfig({
  base: '/staircase-calculator/',
  plugins: [react(), seoPagesDev()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    port: 5173,
    open: true,
  },
});
