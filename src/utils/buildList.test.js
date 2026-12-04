// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate } from "./calculations.js";
import { cutList, stringerLayout, straightFlights, winderTemplates, spiralTemplate, handrailLength } from "./buildList.js";
import { encodeDesign, decodeDesign } from "./share.js";
import { CODES } from "../config/buildingCodes.js";
import { DEFAULT_INPUTS } from "../config/fields.js";

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);
const calc = (type, inp = DEFAULT_INPUTS[type], code = "NO_DWELLING", opts) => calculate(type, inp, CODES[code], opts).result;
const failedIds = r => r.checks.filter(c => !c.pass && c.level === "required").map(c => c.id);

// ─── Cut list and stringers ──────────────────────────────────────────────────

test("cut list: straight stair has n − 1 treads, n risers and two stringers", () => {
  const r = calc("straight");
  const rows = cutList(r);
  const get = k => rows.filter(x => x.key === k);
  assert.equal(get("cl_tread")[0].qty, 14);
  near(get("cl_tread")[0].w, 260 + 20);   // going + nosing
  assert.equal(get("cl_riser")[0].qty, 15);
  near(get("cl_riser")[0].w, 180 - 40);   // riser − tread thickness
  assert.equal(get("cl_stringer")[0].qty, 2);
});

test("cut list: open risers have no riser boards", () => {
  const r = calc("straight", undefined, "NO_DWELLING", { details: { risers: "open", treadThickness: "80" } });
  assert.equal(cutList(r).some(x => x.key === "cl_riser"), false);
});

test("stringer layout: framing square settings and first cut", () => {
  const r = calc("straight");
  const s = stringerLayout(straightFlights(r)[0], r.riser, r.treadThickness);
  near(s.rise, 180); near(s.run, 260);
  near(s.firstCut, 140);
  near(s.notchDepth, 180 * 260 / Math.hypot(180, 260));
  near(s.length, Math.hypot(2700, 3640 + 260) + 100);
});

test("two-flight stairs list both flights", () => {
  for (const type of ["straightLanding", "lshaped", "ushaped"]) {
    const r = calc(type);
    const f = straightFlights(r);
    assert.equal(f.length, 2);
    assert.equal(f[0].risers + f[1].risers, r.nSteps);
    assert.ok(cutList(r).some(x => x.key === "cl_landing"), type);
  }
});

test("winder templates: only tapered treads, edges match the polygon", () => {
  const r = calc("lwinder");
  const tpl = winderTemplates(r);
  assert.ok(tpl.length > 0 && tpl.length < r.treads);
  for (const t of tpl) {
    assert.equal(t.edges.length, t.pts.length);
    assert.ok(t.pts.every(([x, y]) => x >= -1e-6 && y >= -1e-6)); // moved to the origin
    near(t.walk, r.going);
  }
  // mirrored for left-hand stairs: same edge lengths
  const left = winderTemplates(calc("lwinder", undefined, "NO_DWELLING", { hand: "left" }));
  near(left[0].edges.reduce((a, b) => a + b), tpl[0].edges.reduce((a, b) => a + b), 0.5);
});

test("spiral template: chords from radius and angle", () => {
  const r = calc("spiral");
  const s = spiralTemplate(r);
  near(s.outerChord, 2 * r.outerRadius * Math.sin(r.degPerStep * Math.PI / 360));
  near(s.side, r.stairWidth);
});

test("handrail length includes 300 mm extensions", () => {
  const r = calc("straight");
  near(handrailLength(r), Math.hypot(14 * 260, 14 * 180) + 600);
});

// ─── Stairwell opening ───────────────────────────────────────────────────────

test("opening: first tread whose nosing lacks headroom under the upper floor", () => {
  // rise 2700, floor 250, headroom 2000 → ceiling at 2450; the pitch line over tread 2 reaches 540 mm > 450
  const r = calc("straight");
  near(r.openingHeight, 450);
  assert.equal(r.openingFromTread, 2);
  near(r.openingStart, 390); // the opening starts within tread 2 (260–520 mm)
  const l = calc("lshaped");
  assert.equal(l.landingInOpening, true); // landing at 1440 mm
});

// ─── Guards and handrails ────────────────────────────────────────────────────

test("handrail and guard checks follow the code", () => {
  const ok = calc("straight");
  for (const id of ["handrail", "guardHeight", "guardGap"]) assert.ok(ok.checks.find(c => c.id === id)?.pass, id);
  const bad = calc("straight", undefined, "NO_DWELLING", { details: { handrailHeight: "1000", guardHeight: "850", guardGap: "120" } });
  assert.deepEqual(failedIds(bad).filter(id => ["handrail", "guardHeight", "guardGap"].includes(id)).sort(), ["guardGap", "guardHeight", "handrail"]);
  assert.ok(bad.recommendations.some(x => x.key === "recGuard"));
});

test("IBC requires 42 in guards; Sweden's guard height is advisory", () => {
  const ibc = calc("straight", undefined, "US_IBC", { details: { guardHeight: "1000" } });
  assert.equal(ibc.checks.find(c => c.id === "guardHeight").pass, false);
  const se = calc("straight", undefined, "SE", { details: { guardHeight: "800" } });
  const g = se.checks.find(c => c.id === "guardHeight");
  assert.equal(g.pass, false);
  assert.equal(g.level, "advisory");
});

test("DIN 18065: going + nosing ≥ 260 mm when the going is under 260 mm", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "3220", stairWidth: "900", numStepsOverride: "15" }, "DE", { details: { nosing: "20" } });
  near(r.going, 230);
  const c = r.checks.find(x => x.id === "nosingSum");
  assert.equal(c.pass, false); // 230 + 20 = 250
  const r2 = calc("straight", { totalRise: "2700", totalRun: "3220", stairWidth: "900", numStepsOverride: "15" }, "DE", { details: { nosing: "30" } });
  assert.ok(r2.checks.find(x => x.id === "nosingSum").pass);
});

test("IRC: spiral stairs have no open-riser gap limit", () => {
  const r = calc("spiral", { totalRise: "2700", diameter: "1600", stairWidth: "700" }, "US_IRC", { details: { risers: "open" } });
  assert.equal(r.checks.some(c => c.id === "openGap"), false);
});

// ─── Share links ─────────────────────────────────────────────────────────────

test("share links round-trip a design, including non-ASCII text", () => {
  const d = { family: "lshaped", options: { variant: "winders", hand: "left" }, inputs: { totalRise: "2700", overall1: "2700", numStepsOverride: "" }, details: { risers: "open", nosing: "25" }, region: "NO_UU", units: "mm" };
  const hash = encodeDesign(d);
  assert.ok(hash.startsWith("#d="));
  const back = decodeDesign(hash);
  assert.equal(back.family, "lshaped");
  assert.deepEqual(back.options, d.options);
  assert.equal(back.inputs.overall1, "2700");
  assert.equal("numStepsOverride" in back.inputs, false); // empty values are dropped
  assert.equal(back.region, "NO_UU");
  assert.equal(decodeDesign("#garbage"), null);
  assert.equal(decodeDesign("#d=%%%"), null);
});
