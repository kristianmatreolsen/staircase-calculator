// ─── Build step: one search-optimised page per language ──────────────────────
// Runs after `vite build`. Takes dist/index.html (the app) and writes:
//   dist/index.html, dist/no/index.html, dist/sv/index.html, dist/da/index.html, dist/de/index.html
// and dist/sitemap.xml. The rendering itself is in seo/render.js (also used by the dev server).

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES } from "../seo/content.js";
import { renderPage, sitemapXml } from "../seo/render.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const template = readFileSync(join(dist, "index.html"), "utf8");

for (const page of PAGES) {
  const out = join(dist, page.path, "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, renderPage(template, page, pkg.version));
}
writeFileSync(join(dist, "sitemap.xml"), sitemapXml());
console.log(`seo-pages: wrote ${PAGES.length} pages and sitemap.xml`);
