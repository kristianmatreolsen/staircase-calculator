// ─── Staircase calculation ───────────────────────────────────────────────────
//
// Conventions (all lengths in mm):
//   n  = number of risers. A flight with k risers has k − 1 treads: its top riser
//        lands on the floor or landing above, which is not counted as a tread.
//   R  = riser height = totalRise / n (all risers equal, required by every code).
//   G  = going (horizontal tread depth, nosing to nosing), measured on the walkline.
//   Pitch α = atan(R / G).  Step formula = 2R + G.
//
// Flights are laid out in plan with flight 1 starting at x = 0 and climbing in +x.
// The width of flight 1 runs from z = 0 to z = w.

import { parseInputs } from "../config/fields.js";

const EPS = 0.05;            // mm tolerance for floating point comparisons
const TREAD_THICKNESS = 40;  // used for spiral headroom (tread underside)
const DEG = 180 / Math.PI;
const FALLBACK_FORMULA_TARGET = 630; // Blondel comfort rule, for codes without a formula

// ─── Formatting helpers ──────────────────────────────────────────────────────

export function fmt(v, digits = 1) {
  if (v == null || !Number.isFinite(v)) return "–";
  const s = v.toFixed(digits);
  return digits > 0 ? s.replace(/\.0+$/, "") : s;
}

function withUnit(v, unit) {
  if (unit === "°") return `${v}°`;
  return unit ? `${v} ${unit}` : `${v}`;
}

function rangeText(min, max, unit) {
  const u = unit === "°" ? "°" : unit ? ` ${unit}` : "";
  if (min != null && max != null) return `${fmt(min)}–${fmt(max)}${u}`;
  if (min != null) return `≥ ${fmt(min)}${u}`;
  return `≤ ${fmt(max)}${u}`;
}

// ─── Checks ──────────────────────────────────────────────────────────────────

/**
 * Build a check. Returns null if the code sets no limit.
 * level: "required" (affects compliance) | "advisory" (shown as a warning only)
 */
function check(id, label, value, unit, min, max, source, level = "required") {
  if (min == null && max == null) return null;
  const pass = (min == null || value >= min - EPS) && (max == null || value <= max + EPS);
  return {
    id, label, value, min, max, unit, pass, level, source: source ?? null,
    display: withUnit(fmt(value), unit),
    req: rangeText(min, max, unit),
  };
}

/** Riser / going / formula / pitch checks for one step geometry. */
function stepChecks(R, G, code, { riserMax, goingMin, goingLabel = "Going" } = {}) {
  const ref = code.references ?? {};
  const out = [
    check("riser", "Riser height", R, "mm", code.riser?.min, riserMax ?? code.riser?.max, ref.riser),
    check("going", goingLabel, G, "mm", goingMin ?? code.going?.min, code.going?.max, ref.going),
  ];
  if (code.formula) {
    out.push(check("formula", "Step formula 2R + G", 2 * R + G, "mm", code.formula.min, code.formula.max, ref.formula));
  }
  if (code.pitchMax) {
    out.push(check("pitch", "Pitch", Math.atan2(R, G) * DEG, "°", null, code.pitchMax, ref.pitch));
  }
  return out;
}

function flightChecks(flights, R, code) {
  const ref = code.references ?? {};
  const out = [];
  flights.forEach((risers, i) => {
    const name = flights.length > 1 ? `Flight ${i + 1} rise` : "Flight rise";
    out.push(check(`flightRise${i}`, name, risers * R, "mm", null, code.maxFlightRise, ref.flightRise));
    out.push(check(`flightRisers${i}`, name.replace("rise", "risers"), risers, "", null, code.maxRisersPerFlight, ref.flightRise));
  });
  return out;
}

function widthCheck(width, code, extra = 0) {
  const min = code.widthMin != null ? code.widthMin + extra : null;
  return check("width", "Clear width", width, "mm", min, null, code.references?.width);
}

function landingCheck(depth, width, code) {
  const min = Math.max(width, code.landingMin ?? 0);
  return check("landing", "Landing depth", depth, "mm", min, null, code.references?.landing);
}

function finish(result, code) {
  result.checks = result.checks.filter(Boolean);
  result.ok = result.checks.every(c => c.pass || c.level !== "required");
  result.warnings = result.checks.filter(c => !c.pass && c.level !== "required").length;
  result.formula = 2 * result.riser + result.going;
  result.angle = Math.atan2(result.riser, result.going) * DEG;
  result.code = code;
  return result;
}

// ─── Geometry per stair type (for a given riser count n) ─────────────────────

function straight(v, n, code) {
  const { totalRise: rise, totalRun: run, stairWidth: w, floorThickness: floorT } = v;
  const treads = n - 1;
  const R = rise / n;
  const G = run / treads;

  // Stairwell opening: the slab underside (rise − floorT) must be ≥ headroom above the
  // pitch line through the nosings, y = R + x·R/G (x from the first riser face).
  const xHeadroom = ((rise - floorT) - R - code.headroomMin) * G / R;
  const openingLength = run - xHeadroom;

  const r = {
    type: "straight", nSteps: n, treads, riser: R, going: G,
    totalRise: rise, totalRun: run, stairWidth: w, floorThickness: floorT,
    stringer: Math.hypot(rise, run + G), // pitch line length from lower to upper floor
    openingStart: xHeadroom,
    openingLength,
    flights: [{ risers: n, treads, going: G }],
    footprint: { x: run, z: w },
  };
  r.checks = [
    ...stepChecks(R, G, code),
    widthCheck(w, code),
    ...flightChecks([n], R, code),
  ];
  return finish(r, code);
}

function lshaped(v, n, code) {
  const { totalRise: rise, run1, run2, stairWidth: w, landingDepth: L } = v;
  if (n < 4) return null;
  const totalTreads = n - 2;           // one riser lands on the landing, one on the top floor
  const g0 = (run1 + run2) / totalTreads;
  const t1 = Math.min(totalTreads - 1, Math.max(1, Math.round(run1 / g0)));
  const t2 = totalTreads - t1;
  const g1 = run1 / t1, g2 = run2 / t2;
  const R = rise / n;
  const n1 = t1 + 1, n2 = t2 + 1;

  const r = {
    type: "lshaped", nSteps: n, treads: totalTreads, riser: R,
    going: Math.min(g1, g2), going1: g1, going2: g2,
    stepsF1: n1, stepsF2: n2, treads1: t1, treads2: t2,
    totalRise: rise, run1, run2, stairWidth: w, landingDepth: L,
    landingHeight: n1 * R,
    flights: [{ risers: n1, treads: t1, going: g1 }, { risers: n2, treads: t2, going: g2 }],
    footprint: { x: run1 + L, z: w + run2 },
  };
  r.checks = [
    ...stepChecks(R, Math.min(g1, g2), code, { goingLabel: "Going (shortest)" }),
    code.formula && Math.abs(g1 - g2) > EPS
      ? check("formula2", "Step formula (longest going)", 2 * R + Math.max(g1, g2), "mm", code.formula.min, code.formula.max, code.references?.formula)
      : null,
    check("goingDiff", "Going difference F1/F2", Math.abs(g1 - g2), "mm", null, 10, "Same going in both flights is good practice", "advisory"),
    widthCheck(w, code),
    landingCheck(L, w, code),
    ...flightChecks([n1, n2], R, code),
  ];
  return finish(r, code);
}

function ushaped(v, n, code) {
  const { totalRise: rise, flightRun, stairWidth: w, landingDepth: L, wellGap: gap } = v;
  if (n < 4) return null;
  const totalTreads = n - 2;
  const t1 = Math.ceil(totalTreads / 2);
  const t2 = totalTreads - t1;
  const G = flightRun / t1;
  const R = rise / n;
  const n1 = t1 + 1, n2 = t2 + 1;

  const r = {
    type: "ushaped", nSteps: n, treads: totalTreads, riser: R, going: G,
    stepsF1: n1, stepsF2: n2, treads1: t1, treads2: t2,
    run1: t1 * G, run2: t2 * G,
    totalRise: rise, flightRun, stairWidth: w, landingDepth: L, wellGap: gap,
    landingHeight: n1 * R,
    totalWidth: 2 * w + gap, totalDepth: flightRun + L,
    flights: [{ risers: n1, treads: t1, going: G }, { risers: n2, treads: t2, going: G }],
    footprint: { x: flightRun + L, z: 2 * w + gap },
  };
  r.checks = [
    ...stepChecks(R, G, code),
    widthCheck(w, code),
    landingCheck(L, w, code),
    ...flightChecks([n1, n2], R, code),
  ];
  return finish(r, code);
}

/** Walkline radius for a spiral given inner radius and width. */
function walklineRadius(innerR, width, code) {
  const off = code.spiral?.walklineOffset;
  return innerR + (off != null ? Math.min(off, width) : width / 2);
}

function spiralHeadroom(code) {
  return code.spiral?.headroomMin ?? code.headroomMin;
}

function spiral(v, n, code) {
  const { totalRise: rise, diameter, stairWidth: w } = v;
  if (n < 3) return null;
  const sp = code.spiral ?? {};
  const outerR = diameter / 2;
  const innerR = outerR - w;            // radius of the centre column
  if (innerR < 40) return null;         // column too thin to be buildable
  const R = rise / n;
  const treads = n - 1;
  const rw = walklineRadius(innerR, w, code);
  const headroomMin = spiralHeadroom(code);

  // Rotation per tread. Headroom: after one full turn the tread above must clear
  // headroom + tread thickness  →  (360/θ)·R ≥ H + t  →  θ ≤ 360·R / (H + t).
  const thetaMaxHead = 360 * R / (headroomMin + TREAD_THICKNESS);
  let theta = v.degPerStep;
  if (!theta) {
    const gMin = sp.goingMin ?? code.going?.min ?? 0;
    const target = Math.max(gMin, (code.formula?.target ?? FALLBACK_FORMULA_TARGET) - 2 * R);
    const thetaGoing = (target / rw) * DEG;
    const thetaMin = (gMin / rw) * DEG;
    theta = Math.max(thetaMin, Math.min(thetaGoing, thetaMaxHead));
  }
  const rad = theta / DEG;
  const G = rw * rad;
  const headroom = (360 / theta) * R - TREAD_THICKNESS;
  const totalRotation = treads * theta;

  const r = {
    type: "spiral", nSteps: n, treads, riser: R, going: G,
    degPerStep: theta, totalRotation, turnsTotal: totalRotation / 360,
    totalRise: rise, diameter, outerRadius: outerR, innerRadius: innerR,
    walklineRadius: rw, outerGoing: outerR * rad, innerGoing: innerR * rad,
    headroom, stairWidth: w,
    flights: [{ risers: n, treads, going: G }],
    footprint: { x: diameter, z: diameter },
  };
  const ref = code.references ?? {};
  r.checks = [
    ...stepChecks(R, G, code, { riserMax: sp.riserMax, goingMin: sp.goingMin, goingLabel: "Going at walkline" }),
    check("width", "Clear width", w, "mm",
      sp.widthMin ?? (code.widthMin != null ? code.widthMin + (code.curvedWidthExtra ?? 0) : null),
      null, ref.spiral ?? ref.width),
    sp.innerLineOffset != null
      ? check("innerGoing", `Going ${sp.innerLineOffset} mm from column`, (innerR + sp.innerLineOffset) * rad, "mm", sp.innerGoingMin, null, ref.innerGoing)
      : null,
    sp.walklineRadiusMax != null
      ? check("walklineRadius", "Walkline radius", rw, "mm", null, sp.walklineRadiusMax, ref.spiral)
      : null,
    check("headroom", "Headroom (one turn)", headroom, "mm", headroomMin, null, ref.spiral ?? ref.headroom),
    ...flightChecks([n], R, code),
  ];
  return finish(r, code);
}

const BUILDERS = { straight, lshaped, ushaped, spiral };

// ─── Choosing the number of risers ───────────────────────────────────────────

function violation(c) {
  if (c.pass || c.level !== "required") return 0;
  if (c.min != null && c.value < c.min) return (c.min - c.value) / Math.max(1, Math.abs(c.min));
  if (c.max != null && c.value > c.max) return (c.value - c.max) / Math.max(1, Math.abs(c.max));
  return 0;
}

function score(r, code) {
  const failed = r.checks.filter(c => c.level === "required" && !c.pass);
  const target = code.formula?.target ?? FALLBACK_FORMULA_TARGET;
  const comfort = Math.abs(r.formula - target) + 0.5 * Math.abs(r.riser - code.idealRiser) + 5 * r.warnings;
  return [failed.length, failed.reduce((s, c) => s + violation(c), 0), comfort];
}

function better(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) > 1e-9) return a[i] < b[i];
  }
  return false;
}

function bestRiserCount(type, v, code) {
  const build = BUILDERS[type];
  let best = null, bestScore = null;
  const nMax = Math.min(60, Math.ceil(v.totalRise / 80));
  for (let n = 2; n <= nMax; n++) {
    const r = build(v, n, code);
    if (!r) continue;
    const s = score(r, code);
    if (!best || better(s, bestScore)) { best = r; bestScore = s; }
  }
  return best;
}

// ─── Recommendations ─────────────────────────────────────────────────────────

/** Going range [min, max] that satisfies going, formula and pitch limits for a riser R. */
function goingRange(R, code, { goingMin } = {}) {
  let lo = goingMin ?? code.going?.min ?? 0;
  let hi = code.going?.max ?? Infinity;
  if (code.formula) {
    lo = Math.max(lo, code.formula.min - 2 * R);
    hi = Math.min(hi, code.formula.max - 2 * R);
  }
  if (code.pitchMax) lo = Math.max(lo, R / Math.tan(code.pitchMax / DEG));
  return lo <= hi + EPS ? [lo, hi] : null;
}

function riserOk(R, code, riserMax) {
  const max = riserMax ?? code.riser?.max;
  return (code.riser?.min == null || R >= code.riser.min - EPS) && (max == null || R <= max + EPS);
}

/** For flights whose total plan length is `treadsFor(n) × G`, list compliant length ranges. */
function lengthOptions(rise, code, treadsFor, nMin = 2) {
  const opts = [];
  for (let n = nMin; n <= 60; n++) {
    const R = rise / n;
    if (!riserOk(R, code)) continue;
    const g = goingRange(R, code);
    if (!g) continue;
    const t = treadsFor(n);
    if (t < 1) continue;
    opts.push({ n, R, gLo: g[0], gHi: g[1], lo: t * g[0], hi: Number.isFinite(g[1]) ? t * g[1] : Infinity });
  }
  return opts;
}

function describeOptions(opts, current, what) {
  if (!opts.length) return [`No riser count gives compliant steps for this rise with ${what}.`];
  // closest options to the current length
  const dist = o => (current < o.lo ? o.lo - current : current > o.hi ? current - o.hi : 0);
  const pick = [...opts].sort((a, b) => dist(a) - dist(b)).slice(0, 2);
  const range = (lo, hi) => (Number.isFinite(hi) ? `${fmt(Math.ceil(lo), 0)}–${fmt(Math.floor(hi), 0)}` : `≥ ${fmt(Math.ceil(lo), 0)}`);
  return pick.map(o =>
    `${o.n} risers of ${fmt(o.R)} mm → ${what} ${range(o.lo, o.hi)} mm (going ${range(o.gLo, o.gHi)} mm)`);
}

function buildRecommendations(r, code, v) {
  if (!r) return [];
  const recs = [];
  const failed = id => r.checks.some(c => c.id === id && !c.pass && c.level === "required");
  const stepProblem = ["riser", "going", "formula", "formula2", "pitch"].some(failed);

  if (stepProblem && r.type === "straight") {
    recs.push(...describeOptions(lengthOptions(r.totalRise, code, n => n - 1), r.totalRun, "total going"));
  } else if (stepProblem && r.type === "lshaped") {
    recs.push(...describeOptions(lengthOptions(r.totalRise, code, n => n - 2, 4), r.run1 + r.run2, "flight 1 + flight 2 going"));
  } else if (stepProblem && r.type === "ushaped") {
    recs.push(...describeOptions(lengthOptions(r.totalRise, code, n => Math.ceil((n - 2) / 2), 4), r.flightRun, "flight going"));
  }

  if (r.type === "spiral" && !r.ok) {
    const wc = r.checks.find(c => c.id === "width");
    const width = Math.max(r.stairWidth, wc?.min ?? 0);
    if (failed("width")) recs.push(`Increase tread width to ≥ ${fmt(Math.ceil(wc.min), 0)} mm.`);
    const d = minSpiralDiameter(r.totalRise, width, code);
    if (d) recs.push(`With ${fmt(Math.ceil(width), 0)} mm treads the smallest compliant outer diameter is ≈ ${fmt(Math.ceil(d / 10) * 10, 0)} mm.`);
    else recs.push("No spiral geometry satisfies this code for the given rise — consider another stair type.");
  } else if (failed("width")) {
    const c = r.checks.find(c => c.id === "width");
    recs.push(`Increase clear width to ≥ ${fmt(c.min, 0)} mm.`);
  }

  if (failed("landing")) {
    const c = r.checks.find(c => c.id === "landing");
    recs.push(`Increase landing depth to ≥ ${fmt(c.min, 0)} mm.`);
  }

  if (r.checks.some(c => c.id.startsWith("flightRis") && !c.pass)) {
    recs.push(r.type === "straight"
      ? "Flight is too high for one run — add an intermediate landing (use an L- or U-shaped stair, or split the flight)."
      : "Move risers between the flights so each flight stays within the limit (adjust the flight goings).");
  }

  if (v.numStepsOverride) {
    const auto = bestRiserCount(r.type, { ...v, numStepsOverride: null }, code);
    if (auto && auto.ok && auto.nSteps !== r.nSteps) {
      recs.push(`Automatic selection would use ${auto.nSteps} risers (${fmt(auto.riser)} mm), which complies.`);
    }
  }
  return recs;
}

/** Minimum outer diameter for a spiral that satisfies going and headroom with the current width. */
function minSpiralDiameter(totalRise, w, code) {
  const sp = code.spiral ?? {};
  const H = spiralHeadroom(code) + TREAD_THICKNESS;
  let best = null;
  for (let n = 3; n <= 60; n++) {
    const R = totalRise / n;
    if (!riserOk(R, code, sp.riserMax)) continue;
    const g = goingRange(R, code, { goingMin: sp.goingMin });
    if (!g) continue;
    const thetaMax = 2 * Math.PI * R / H;           // radians, from headroom
    const rwMin = g[0] / thetaMax;                  // walkline radius needed
    const off = sp.walklineOffset;
    const innerR = Math.max(40, off != null ? rwMin - Math.min(off, w) : rwMin - w / 2);
    if (sp.walklineRadiusMax != null && innerR + (off != null ? Math.min(off, w) : w / 2) > sp.walklineRadiusMax) continue;
    const D = 2 * (innerR + w);
    if (best == null || D < best) best = D;
  }
  return best;
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Compute a staircase. Returns { result, errors }.
 * result is null when inputs are invalid or the geometry is impossible.
 */
export function calculate(type, rawInputs, code) {
  const { values, errors } = parseInputs(type, rawInputs);
  if (Object.keys(errors).length) return { result: null, errors };
  const build = BUILDERS[type];
  if (!build) return { result: null, errors: {} };

  if (type === "spiral" && values.diameter / 2 - values.stairWidth < 40) {
    return { result: null, errors: { stairWidth: "Too wide for the diameter (column < 80 mm)" } };
  }

  let r;
  if (values.numStepsOverride) {
    r = build(values, values.numStepsOverride, code);
    if (!r) return { result: null, errors: { numStepsOverride: type === "straight" ? "Too few" : "Need at least 4" } };
    r.autoSteps = false;
  } else {
    r = bestRiserCount(type, values, code);
    if (!r) return { result: null, errors: {} };
    r.autoSteps = true;
  }
  r.recommendations = buildRecommendations(r, code, values);
  r.verify = [
    ...(type !== "spiral" ? [`Headroom ≥ ${fmt(code.headroomMin, 0)} mm above the pitch line along the whole stair`] : []),
    ...(code.verify ?? []),
  ];
  return { result: r, errors: {} };
}

/** Backwards-compatible helper: returns only the result. */
export function compute(type, rawInputs, code) {
  return calculate(type, rawInputs, code).result;
}
