// ─── Rendering of the language pages ─────────────────────────────────────────
// Shared by the build step (scripts/seo-pages.mjs) and the dev server (vite.config.js),
// so the language pages look the same locally and on the live site.

import { PAGES, SITE, REPO } from "./content.js";

/** Site path the app is served under (vite `base`). Links between pages use it, so they
 *  work on the dev server, in preview and on GitHub Pages alike. */
export const BASE = "/staircase-calculator/";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = p => SITE + p.path;           // absolute: canonical, hreflang, sitemap, social tags
const href = p => BASE + p.path;          // site-relative: links a visitor clicks
const OG_IMAGE = `${SITE}og-image.png`;
const HREFLANG = { en: "en", nb: "nb", sv: "sv", da: "da", de: "de" };

/** The page for a request path such as "/staircase-calculator/no/" (default: English). */
export function pageForPath(path = "/") {
  const rel = path.split(/[?#]/)[0].replace(BASE, "").replace(/^\//, "");
  return PAGES.find(p => p.path && rel.startsWith(p.path)) ?? PAGES[0];
}

function head(page, version) {
  const alternates = PAGES.map(p => `<link rel="alternate" hreflang="${HREFLANG[p.lang]}" href="${url(p)}" />`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE}" />`);
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: page.name,
    alternateName: PAGES.filter(p => p !== page).map(p => p.name),
    url: url(page),
    description: page.description,
    inLanguage: page.lang,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any (web browser)",
    softwareVersion: version,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    image: OG_IMAGE,
    sameAs: [REPO],
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: page.lang,
    mainEntity: page.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  const json = o => JSON.stringify(o).replace(/</g, "\\u003c");
  return [
    `<link rel="canonical" href="${url(page)}" />`,
    ...alternates,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(page.name)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url(page)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${page.locale}" />`,
    ...PAGES.filter(p => p !== page).map(p => `<meta property="og:locale:alternate" content="${p.locale}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">${json(app)}</script>`,
    `<script type="application/ld+json">${json(faq)}</script>`,
  ].map(l => `    ${l}`).join("\n");
}

function guide(page, version) {
  const parts = [`<article id="guide" class="seo-guide" lang="${page.lang}">`];
  parts.push(`<nav class="seo-langs" aria-label="Language">${PAGES.map(p =>
    p === page ? `<strong>${esc(p.langName)}</strong>` : `<a href="${href(p)}" hreflang="${HREFLANG[p.lang]}">${esc(p.langName)}</a>`).join(" · ")}</nav>`);
  if (page.uiNote) parts.push(`<p class="seo-note">${esc(page.uiNote)}</p>`);
  for (const s of page.sections) {
    parts.push(`<section><h2>${esc(s.h)}</h2>`);
    for (const p of s.p ?? []) parts.push(`<p>${esc(p)}</p>`);
    if (s.list) parts.push(`<ul>${s.list.map(li => `<li>${esc(li)}</li>`).join("")}</ul>`);
    parts.push(`</section>`);
  }
  parts.push(`<section><h2>FAQ</h2>`);
  for (const [q, a] of page.faq) parts.push(`<h3>${esc(q)}</h3><p>${esc(a)}</p>`);
  parts.push(`</section>`);
  parts.push(`<p class="seo-foot"><a href="${REPO}">GitHub</a> · v${version}</p>`);
  parts.push(`</article>`);
  return parts.join("\n    ");
}

/** Turn the app's index.html into the page for one language. */
export function renderPage(template, page, version) {
  const html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${page.lang}" data-page="${page.lang}"${page.code ? ` data-code="${page.code}"` : ""}>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(page.description)}" />`)
    .replace("</head>", `${head(page, version)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"></div>\n    ${guide(page, version)}`);
  if (!html.includes('id="guide"')) throw new Error("seo: could not find <div id=\"root\"></div> in index.html");
  return html;
}

export function sitemapXml(date = new Date().toISOString().slice(0, 10)) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.map(p => `  <url>
    <loc>${url(p)}</loc>
    <lastmod>${date}</lastmod>
${PAGES.map(a => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[a.lang]}" href="${url(a)}" />`).join("\n")}
  </url>`).join("\n")}
</urlset>
`;
}
