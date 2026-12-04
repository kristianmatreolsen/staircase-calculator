// Run with: npm test   (uses the built-in Node test runner)
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, CALC_TYPES } from "./calculations.js";
import { CODES } from "../config/buildingCodes.js";
import { DEFAULT_INPUTS } from "../config/fields.js";
import { formatLength, convertInputString } from "./units.js";

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);
const calc = (type, inp, code = "NO_DWELLING", opts) => calculate(type, inp, CODES[code], opts).result;
const failedIds = r => r.checks.filter(c => !c.pass && c.level === "required").map(c => c.id);

// ─── Straight ────────────────────────────────────────────────────────────────

test("straight: n risers give n − 1 treads", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "3640", stairWidth: "900", numStepsOverride: "15" });
  assert.equal(r.treads, 14);
  near(r.riser, 180);
  near(r.going, 260);
  near(r.formula, 620);
});

test("straight: automatic count never exceeds riser max (regression)", () => {
  const r = calc("straight", { totalRise: "2750", totalRun: "3640", stairWidth: "1000" }, "US_IRC");
  assert.ok(r.riser <= CODES.US_IRC.riser.max);
});

test("straight: auto selection finds the compliant count", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "3640", stairWidth: "900" });
  assert.equal(r.nSteps, 15);
  assert.ok(r.ok);
});

test("straight: too short run fails and recommends a going range", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "2000", stairWidth: "900" });
  assert.equal(r.ok, false);
  assert.ok(r.recommendations.some(x => x.key === "recLength" && x.p.what === "totalGoing"));
});

test("straight: stairwell opening from headroom geometry", () => {
  // R=180, G=260, floor 250, headroom 2000: x0 = (2700-250-180-2000)·260/180 = 390
  const r = calc("straight", { ...DEFAULT_INPUTS.straight, numStepsOverride: "15" });
  near(r.openingStart, 390);
  near(r.openingLength, 3640 - 390);
});

test("straight: flight rise above 3.3 m needs a landing in TEK17", () => {
  const r = calc("straight", { totalRise: "3600", totalRun: "4940", stairWidth: "900" });
  assert.ok(failedIds(r).includes("flightRise0"));
  assert.ok(r.recommendations.some(x => x.key === "recAddLanding"));
});

// ─── Floor finishes, open risers, nosing ─────────────────────────────────────

test("floor finishes change the finished rise", () => {
  const r = calc("straight", { ...DEFAULT_INPUTS.straight, numStepsOverride: "15" }, "NO_DWELLING",
    { details: { finishBelow: "20", finishAbove: "50" } });
  near(r.totalRise, 2730);
  near(r.measuredRise, 2700);
  near(r.riser, 182);
});

test("open risers: gap = riser − tread thickness is checked", () => {
  const r = calc("straight", { ...DEFAULT_INPUTS.straight, numStepsOverride: "15" }, "NO_DWELLING",
    { details: { risers: "open", treadThickness: "40" } });
  const gap = r.checks.find(c => c.id === "openGap");
  near(gap.value, 140);
  assert.equal(gap.pass, false); // TEK17 § 12-15: ≤ 100 mm
  assert.ok(r.recommendations.some(x => x.key === "recOpenGap"));
  const r2 = calc("straight", { ...DEFAULT_INPUTS.straight, numStepsOverride: "15" }, "NO_DWELLING",
    { details: { risers: "open", treadThickness: "80" } });
  assert.ok(r2.checks.find(c => c.id === "openGap").pass);
});

test("IRC nosing applies only to closed risers with going < 11 in", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "3556", stairWidth: "1000", numStepsOverride: "15" }, "US_IRC",
    { details: { nosing: "10" } });
  assert.ok(failedIds(r).includes("nosing"));
});

// ─── Two flights ─────────────────────────────────────────────────────────────

test("lshaped: total treads = n − 2 and riser counts add up", () => {
  const r = calc("lshaped", DEFAULT_INPUTS.lshaped);
  assert.equal(r.stepsF1 + r.stepsF2, r.nSteps);
  assert.equal(r.treads1 + r.treads2, r.nSteps - 2);
  near(r.landingHeight + r.stepsF2 * r.riser, 2700);
  assert.ok(r.ok, failedIds(r).join());
});

test("straight with landing: TEK17 requires a 1.8 m landing", () => {
  const r = calc("straightLanding", DEFAULT_INPUTS.straightLanding);
  assert.ok(r.ok, failedIds(r).join());
  assert.equal(r.stepsF1 * r.riser <= 3300, true);
  const short = calc("straightLanding", { ...DEFAULT_INPUTS.straightLanding, landingDepth: "1000" });
  assert.ok(failedIds(short).includes("landing"));
});

test("ushaped: odd riser counts still sum to total rise (regression)", () => {
  const r = calc("ushaped", { ...DEFAULT_INPUTS.ushaped, numStepsOverride: "15" });
  assert.equal(r.stepsF1 + r.stepsF2, 15);
  near(r.going, 260);
  assert.ok(r.ok, failedIds(r).join());
});

// ─── Winders ─────────────────────────────────────────────────────────────────

for (const type of ["lwinder", "uwinder"]) {
  test(`${type}: uniform going on the walkline, n − 1 treads, compliant default`, () => {
    const r = calc(type, DEFAULT_INPUTS[type]);
    assert.ok(r.ok, failedIds(r).join());
    assert.equal(r.winder.lines.length, r.nSteps);       // n riser lines → n − 1 treads
    assert.equal(r.winder.polys.length, r.nSteps - 1);
    near(r.going * r.treads, r.walklineLength, 0.5);
    // walkline points are spaced G apart along the walkline
    r.winder.lines.forEach((l, j) => near(l.s, j * r.going, 1e-6));
    // TEK17 inner walkline ≥ 150 mm
    assert.ok(r.winder.minInnerLine >= 150);
  });
}

test("lwinder: first and last nosings sit on the stair ends", () => {
  const r = calc("lwinder", DEFAULT_INPUTS.lwinder);
  const first = r.winder.lines[0], last = r.winder.lines.at(-1);
  near(first.inner[0], 0); near(first.outer[0], 0);
  near(last.inner[1], 2030); near(last.outer[1], 2030);
});

test("winders need TEK17 width + 0.10 m", () => {
  const r = calc("lwinder", { ...DEFAULT_INPUTS.lwinder, stairWidth: "800" });
  const w = r.checks.find(c => c.id === "width");
  near(w.min, 900);
  assert.equal(w.pass, false);
});

test("winders too tight fail the inner walkline and suggest a fix", () => {
  const r = calc("lwinder", { totalRise: "2700", overall1: "1300", overall2: "1300", stairWidth: "900" });
  assert.equal(r.ok, false);
  assert.ok(r.recommendations.length > 0);
});

// ─── Spiral ──────────────────────────────────────────────────────────────────

test("spiral: rotation is not forced to one turn (regression)", () => {
  const r = calc("spiral", DEFAULT_INPUTS.spiral);
  assert.notEqual(r.turnsTotal, 1);
  near(r.totalRotation, r.treads * r.degPerStep);
});

test("spiral: going measured on walkline and headroom per turn", () => {
  const r = calc("spiral", { ...DEFAULT_INPUTS.spiral, numStepsOverride: "15", degPerStep: "27" });
  near(r.walklineRadius, 550);
  near(r.going, 550 * 27 * Math.PI / 180);
  near(r.headroom, (360 / 27) * 180 - 40);
});

test("spiral: default complies; IRC uses its spiral limits", () => {
  assert.ok(calc("spiral", DEFAULT_INPUTS.spiral).ok);
  const r = calc("spiral", { totalRise: "2700", diameter: "1600", stairWidth: "700" }, "US_IRC");
  near(r.checks.find(c => c.id === "width").min, 26 * 25.4);
  assert.ok(r.riser <= 9.5 * 25.4 + 0.05);
});

test("spiral: too small diameter suggests a diameter", () => {
  const r = calc("spiral", { totalRise: "2700", diameter: "1200", stairWidth: "500" });
  assert.equal(r.ok, false);
  assert.ok(r.recommendations.some(x => x.key === "recSpiralDiameter"));
});

// ─── Units, validation, hand ─────────────────────────────────────────────────

test("inch inputs give the same result as mm inputs", () => {
  const mm = calc("straight", DEFAULT_INPUTS.straight);
  const inch = Object.fromEntries(Object.entries(DEFAULT_INPUTS.straight).map(([k, v]) =>
    [k, k === "numStepsOverride" ? v : convertInputString(v, "mm", "in")]));
  const r = calc("straight", inch, "NO_DWELLING", { units: "in" });
  assert.equal(r.nSteps, mm.nSteps);
  near(r.riser, mm.riser, 0.2);
});

test("length formatting", () => {
  assert.equal(formatLength(180, "mm"), "180 mm");
  assert.equal(formatLength(25.4 * 7.5, "in"), "7 1⁄2″");
  assert.equal(formatLength(25.4 * 106, "in"), "8′ 10″");
});

test("invalid input yields field errors instead of a result", () => {
  const { result, errors } = calculate("straight", { totalRise: "", totalRun: "abc", stairWidth: "900" }, CODES.NO);
  assert.equal(result, null);
  assert.equal(errors.totalRise.code, "required");
  assert.equal(errors.totalRun.code, "nan");
});

test("hand is passed through to the result", () => {
  assert.equal(calc("lshaped", DEFAULT_INPUTS.lshaped, "NO", { hand: "left" }).hand, "left");
});

test("every code produces a result for every stair type", () => {
  for (const key of Object.keys(CODES)) {
    for (const type of CALC_TYPES) {
      const r = calc(type, DEFAULT_INPUTS[type], key);
      assert.ok(r, `${key}/${type}`);
      for (const c of r.checks) assert.ok(Number.isFinite(c.value), `${key}/${type}/${c.id}`);
    }
  }
});
