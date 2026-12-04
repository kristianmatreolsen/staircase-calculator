// Run with: npm test   (uses the built-in Node test runner)
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate } from "./calculations.js";
import { CODES } from "../config/buildingCodes.js";
import { DEFAULT_INPUTS } from "../config/fields.js";

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);
const calc = (type, inp, code = "NO_DWELLING") => calculate(type, inp, CODES[code]).result;
const failedIds = r => r.checks.filter(c => !c.pass && c.level === "required").map(c => c.id);

test("straight: n risers give n − 1 treads", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "3640", stairWidth: "900", numStepsOverride: "15" });
  assert.equal(r.nSteps, 15);
  assert.equal(r.treads, 14);
  near(r.riser, 180);
  near(r.going, 260);
  near(r.formula, 620);
  near(r.angle, Math.atan(180 / 260) * 180 / Math.PI);
});

test("straight: automatic count never exceeds riser max (regression: Math.round picked 183 mm)", () => {
  const r = calc("straight", { totalRise: "2750", totalRun: "3640", stairWidth: "1000" }, "US_IRC");
  assert.ok(r.riser <= CODES.US_IRC.riser.max, `riser ${r.riser}`);
});

test("straight: default inputs comply with every code that can be met", () => {
  const r = calc("straight", DEFAULT_INPUTS.straight);
  assert.ok(r.ok, failedIds(r).join());
});

test("straight: auto selection finds the compliant count when one exists", () => {
  // 2700 rise, 3640 going: only 15 risers (180/260) satisfies 2R+G = 600–640
  const r = calc("straight", { totalRise: "2700", totalRun: "3640", stairWidth: "900" });
  assert.equal(r.nSteps, 15);
  assert.ok(r.ok);
});

test("straight: too short run fails and recommends a compliant going range", () => {
  const r = calc("straight", { totalRise: "2700", totalRun: "2000", stairWidth: "900" });
  assert.equal(r.ok, false);
  assert.ok(r.recommendations.some(t => t.includes("total going")), r.recommendations.join("\n"));
});

test("straight: stairwell opening from headroom geometry", () => {
  // R=180, G=260, floor 250, headroom 2000: x0 = (2700-250-180-2000)·260/180 = 390
  const r = calc("straight", { totalRise: "2700", totalRun: "3640", stairWidth: "900", floorThickness: "250", numStepsOverride: "15" });
  near(r.openingStart, 390);
  near(r.openingLength, 3640 - 390);
});

test("straight: flight rise above 3.3 m needs a landing in TEK17", () => {
  const r = calc("straight", { totalRise: "3600", totalRun: "4940", stairWidth: "900" });
  assert.ok(failedIds(r).includes("flightRise0"));
});

test("lshaped: total treads = n − 2 and riser counts add up", () => {
  const r = calc("lshaped", DEFAULT_INPUTS.lshaped);
  assert.equal(r.stepsF1 + r.stepsF2, r.nSteps);
  assert.equal(r.treads1 + r.treads2, r.nSteps - 2);
  near(r.landingHeight + r.stepsF2 * r.riser, 2700);
  near(r.going1, 260);
  near(r.going2, 260);
  assert.ok(r.ok, failedIds(r).join());
});

test("ushaped: odd riser counts still sum to total rise (regression)", () => {
  const r = calc("ushaped", { ...DEFAULT_INPUTS.ushaped, numStepsOverride: "15" });
  assert.equal(r.stepsF1 + r.stepsF2, 15);
  near((r.stepsF1 + r.stepsF2) * r.riser, 2700);
  near(r.going, 260);
  assert.ok(r.ok, failedIds(r).join());
});

test("landing shorter than width fails", () => {
  const r = calc("ushaped", { ...DEFAULT_INPUTS.ushaped, landingDepth: "700" });
  assert.ok(failedIds(r).includes("landing"));
});

test("spiral: rotation is not forced to one turn (regression)", () => {
  const r = calc("spiral", DEFAULT_INPUTS.spiral);
  assert.notEqual(r.turnsTotal, 1);
  near(r.totalRotation, r.treads * r.degPerStep);
});

test("spiral: going measured on walkline and headroom per turn", () => {
  const r = calc("spiral", { ...DEFAULT_INPUTS.spiral, numStepsOverride: "15", degPerStep: "27" });
  const rw = 100 + 450; // column radius 100 + half the 900 width (TEK17 walkline at centre)
  near(r.walklineRadius, rw);
  near(r.going, rw * 27 * Math.PI / 180);
  near(r.headroom, (360 / 27) * 180 - 40);
});

test("spiral: default design complies with TEK17 dwelling", () => {
  const r = calc("spiral", DEFAULT_INPUTS.spiral);
  assert.ok(r.ok, failedIds(r).join());
});

test("spiral: IRC uses its spiral limits (26 in width, 9½ in riser)", () => {
  const r = calc("spiral", { totalRise: "2700", diameter: "1600", stairWidth: "700" }, "US_IRC");
  const w = r.checks.find(c => c.id === "width");
  near(w.min, 26 * 25.4);
  assert.ok(r.riser <= 9.5 * 25.4 + 0.05);
});

test("spiral: too small diameter fails headroom/going and suggests a diameter", () => {
  const r = calc("spiral", { totalRise: "2700", diameter: "1200", stairWidth: "500" });
  assert.equal(r.ok, false);
  assert.ok(r.recommendations.some(t => t.includes("diameter")), r.recommendations.join("\n"));
});

test("invalid input yields field errors instead of a result", () => {
  const { result, errors } = calculate("straight", { totalRise: "", totalRun: "abc", stairWidth: "900" }, CODES.NO);
  assert.equal(result, null);
  assert.ok(errors.totalRise && errors.totalRun);
});

test("every code produces a result for every stair type", () => {
  for (const key of Object.keys(CODES)) {
    for (const type of ["straight", "lshaped", "ushaped", "spiral"]) {
      const r = calc(type, DEFAULT_INPUTS[type], key);
      assert.ok(r, `${key}/${type}`);
      for (const c of r.checks) assert.ok(Number.isFinite(c.value), `${key}/${type}/${c.id}`);
    }
  }
});
