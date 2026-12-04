// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { STRINGS, LANGS, makeT } from "./i18n.js";
import { lengthFormatter } from "./utils/units.js";
import { CODES } from "./config/buildingCodes.js";
import { PAGES } from "../seo/content.js";

const enKeys = Object.keys(STRINGS.en).sort();

test("every interface language has exactly the English keys", () => {
  for (const lang of Object.keys(LANGS)) {
    const keys = Object.keys(STRINGS[lang]).sort();
    const missing = enKeys.filter(k => !keys.includes(k));
    const extra = keys.filter(k => !enKeys.includes(k));
    assert.deepEqual({ lang, missing, extra }, { lang, missing: [], extra: [] });
  }
});

test("function strings take the same kind of value in every language", () => {
  for (const lang of Object.keys(LANGS)) {
    for (const k of enKeys) assert.equal(typeof STRINGS[lang][k], typeof STRINGS.en[k], `${lang}.${k}`);
  }
});

test("every string renders without leftover placeholders", () => {
  const p = { n: 3, R: 180, G: 260, a: 34.7, t: 14, min: 900, max: 1000, kind: "length", what: "totalGoing", lo: 3500, hi: 3920, gLo: 250, gHi: 280,
    offset: 300, flight: 2, r: 8, type: "X", view: "Y", u: "mm", a2: 1, b: 2, h: 2000, f: 250, l: 3250, d: 1880, width: 900, ext: 300, bal: 40,
    waist: 140, allow: 100, paper: "A4", paper2: "A3" };
  for (const lang of Object.keys(LANGS)) {
    const t = makeT(lang, lengthFormatter("mm"));
    for (const k of enKeys) {
      const out = t(k, { ...p, a: 1, b: 2 });
      assert.ok(typeof out === "string" && out.length > 0, `${lang}.${k}`);
      assert.ok(!/\{\w+\}|undefined|NaN/.test(out), `${lang}.${k}: ${out}`);
    }
  }
});

test("every building-code text exists in all five languages", () => {
  const walk = v => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    if (typeof v.en === "string") { for (const l of Object.keys(LANGS)) assert.ok(v[l], `${l}: ${v.en}`); return; }
    Object.values(v).forEach(walk);
  };
  for (const c of Object.values(CODES)) walk([c.name, c.notes, c.verify]);
});

test("every interface language has a guide page", () => {
  for (const lang of Object.keys(LANGS)) assert.ok(PAGES.some(p => p.lang === lang), lang);
});
