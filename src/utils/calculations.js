// ─── Staircase calculation ───────────────────────────────────────────────────
//
// Conventions (all lengths in mm):
//   n  = number of risers. A flight with k risers has k − 1 treads: its top riser lands on
//        the floor or landing above, which is not counted as a tread.
//   R  = riser height = finished rise / n (all risers equal, required by every code).
//   G  = going (horizontal tread depth, nosing to nosing), measured on the walkline.
//   Pitch α = atan(R / G).  Step formula = 2R + G.
//   Finished rise = measured rise − finish below + finish above.
//
// Results contain only numbers and translation keys; formatting happens in the UI.

import { parseInputs } from "../config/fields.js";
import { solveWinders, lWinderInner, uWinderInner } from "./winders.js";
export { fmt } from "./units.js";

const EPS = 0.05;                     // mm tolerance for floating point comparisons
const DEG = 180 / Math.PI;
const FALLBACK_FORMULA_TARGET = 630;  // Blondel comfort rule, for codes without a formula

// ─── Checks ──────────────────────────────────────────────────────────────────

/**
 * Build a check, or null if the code sets no limit.
 *   kind: "length" | "angle" | "count"
 *   level: "required" (affects compliance) | "advisory" (warning only)
 */
function check(id, value, kind, min, max, { source = null, level = "required", label = id, params } = {}) {
  if (min == null && max == null) return null;
  const pass = (min == null || value >= min - EPS) && (max == null || value <= max + EPS);
  return { id, label, params, value, kind, min, max, pass, level: level ?? "required", source };
}

function stepChecks(R, G, code, { riserMax, goingMin, goingLabel = "going" } = {}) {
  const ref = code.references ?? {};
  const out = [
    check("riser", R, "length", code.riser?.min, riserMax ?? code.riser?.max, { source: ref.riser }),
    check("going", G, "length", goingMin ?? code.going?.min, code.going?.max, { source: ref.going, label: goingLabel, level: code.levels?.going }),
  ];
  if (code.formula) out.push(check("formula", 2 * R + G, "length", code.formula.min, code.formula.max, { source: ref.formula }));
  if (code.pitchMax) out.push(check("pitch", Math.atan2(R, G) * DEG, "angle", null, code.pitchMax, { source: ref.pitch }));
  return out;
}

function flightChecks(flights, R, code) {
  const ref = code.references ?? {};
  return flights.flatMap((risers, i) => {
    const params = flights.length > 1 ? { flight: i + 1 } : undefined;
    return [
      check(`flightRise${i}`, risers * R, "length", null, code.maxFlightRise, { source: ref.flightRise, label: params ? "flightRiseN" : "flightRise", params }),
      check(`flightRisers${i}`, risers, "count", null, code.maxRisersPerFlight, { source: ref.flightRise, label: params ? "flightRisersN" : "flightRisers", params }),
    ];
  });
}

function widthCheck(width, code, extra = 0) {
  const min = code.widthMin != null ? code.widthMin + extra : null;
  return check("width", width, "length", min, null, { source: code.references?.width });
}

function landingCheck(depth, width, code, straightRun = false) {
  const min = Math.max(width, code.landingMin ?? 0, straightRun ? code.straightLandingMin ?? 0 : 0);
  return check("landing", depth, "length", min, null, { source: code.references?.landing, level: code.levels?.landing });
}

/** Open risers and nosing projection. */
function detailChecks(v, R, G, code, spiral = false) {
  const ref = code.references ?? {};
  const out = [];
  if (v.risers === "open") {
    const o = code.openRisers ?? {};
    const exempt = o.exemptRise != null && v.totalRise <= o.exemptRise;
    if (!exempt && !(spiral && code.spiral?.openRisersExempt)) out.push(check("openGap", R - v.treadThickness, "length", null, o.maxGap, { source: ref.openRisers }));
    out.push(check("overlap", v.nosing, "length", o.minNosing, null, { source: ref.openRisers, level: o.nosingLevel }));
  } else if (code.nosing && (code.nosing.whenGoingBelow == null || G < code.nosing.whenGoingBelow - EPS)) {
    if (code.nosing.goingPlusMin != null) out.push(check("nosingSum", G + v.nosing, "length", code.nosing.goingPlusMin, null, { source: ref.nosing }));
    else out.push(check("nosing", v.nosing, "length", code.nosing.min, code.nosing.max, { source: ref.nosing }));
  }
  // handrails and guards
  if (code.handrail) out.push(check("handrail", v.handrailHeight, "length", code.handrail.min, code.handrail.max, { source: ref.handrail, level: code.levels?.handrail }));
  if (code.guard) {
    out.push(check("guardHeight", v.guardHeight, "length", code.guard.min, null, { source: ref.guard, level: code.levels?.guard }));
    out.push(check("guardGap", v.guardGap, "length", null, code.guard.maxGap, { source: ref.guardGap, level: code.levels?.guardGap }));
  }
  return out;
}

function finish(r, code, v) {
  r.checks = r.checks.filter(Boolean);
  r.ok = r.checks.every(c => c.pass || c.level !== "required");
  r.failed = r.checks.filter(c => !c.pass && c.level === "required").length;
  r.warnings = r.checks.filter(c => !c.pass && c.level !== "required").length;
  r.formula = 2 * r.riser + r.going;
  r.angle = Math.atan2(r.riser, r.going) * DEG;
  r.code = code;
  r.risers = v.risers;
  r.treadThickness = v.treadThickness;
  r.nosing = v.nosing;
  r.measuredRise = v.measuredRise;
  r.finishBelow = v.finishBelow;
  r.finishAbove = v.finishAbove;
  r.floorThickness = v.floorThickness;
  r.handrailHeight = v.handrailHeight;
  r.guardHeight = v.guardHeight;
  r.guardGap = v.guardGap;
  // Stairwell opening: any tread or landing whose top is higher than this needs the
  // upper floor to be open above it (headroom measured vertically above the nosing).
  const h0 = r.totalRise - v.floorThickness - code.headroomMin;
  r.openingHeight = h0;
  if (r.treadHeights) {
    // the pitch line over tread k rises to the next nosing, (k + 1)·R, at its back edge
    const i = r.treadHeights.findIndex(h => h + r.riser > h0 + EPS);
    r.openingFromTread = i >= 0 ? i + 1 : null;
  }
  r.landingInOpening = r.landingHeight != null && r.landingHeight > h0 + EPS;
  return r;
}

const heights = (from, count, R) => [...Array(Math.max(0, count))].map((_, i) => (from + i) * R);

// ─── Geometry per stair type (for a given riser count n) ─────────────────────

function straight(v, n, code) {
  const { totalRise: rise, totalRun: run, stairWidth: w, floorThickness: floorT } = v;
  const treads = n - 1;
  const R = rise / n;
  const G = run / treads;
  // Stairwell opening: the slab underside (rise − floorT) must be ≥ headroom above the
  // pitch line through the nosings, y = R + x·R/G (x measured from the first riser face).
  const openingStart = ((rise - floorT) - R - code.headroomMin) * G / R;
  const r = {
    type: "straight", nSteps: n, treads, riser: R, going: G,
    totalRise: rise, totalRun: run, stairWidth: w, floorThickness: floorT,
    stringer: Math.hypot(rise, run + G),
    openingStart, openingLength: run - openingStart,
    footprint: { x: run, z: w }, treadHeights: heights(1, treads, R),
  };
  r.checks = [...stepChecks(R, G, code), widthCheck(w, code), ...flightChecks([n], R, code), ...detailChecks(v, R, G, code)];
  return finish(r, code, v);
}

/** Two straight flights with a landing: L-shaped (90°) or straight with a mid-landing. */
function twoFlights(v, n, code, layout) {
  const { totalRise: rise, run1, run2, stairWidth: w, landingDepth: L } = v;
  if (n < 4) return null;
  const totalTreads = n - 2;           // one riser lands on the landing, one on the top floor
  const g0 = (run1 + run2) / totalTreads;
  const t1 = Math.min(totalTreads - 1, Math.max(1, Math.round(run1 / g0)));
  const t2 = totalTreads - t1;
  const g1 = run1 / t1, g2 = run2 / t2;
  const R = rise / n;
  const n1 = t1 + 1, n2 = t2 + 1;
  const isStraight = layout === "straight";
  const r = {
    type: isStraight ? "straightLanding" : "lshaped", nSteps: n, treads: totalTreads, riser: R,
    going: Math.min(g1, g2), going1: g1, going2: g2,
    stepsF1: n1, stepsF2: n2, treads1: t1, treads2: t2,
    totalRise: rise, run1, run2, stairWidth: w, landingDepth: L, landingHeight: n1 * R,
    footprint: isStraight ? { x: run1 + L + run2, z: w } : { x: run1 + L, z: w + run2 },
    treadHeights: [...heights(1, t1, R), ...heights(n1 + 1, t2, R)],
  };
  r.checks = [
    ...stepChecks(R, Math.min(g1, g2), code, { goingLabel: "goingShortest" }),
    code.formula && Math.abs(g1 - g2) > EPS
      ? check("formula2", 2 * R + Math.max(g1, g2), "length", code.formula.min, code.formula.max, { source: code.references?.formula })
      : null,
    check("goingDiff", Math.abs(g1 - g2), "length", null, 10, { level: "advisory" }),
    widthCheck(w, code),
    landingCheck(L, w, code, isStraight),
    ...flightChecks([n1, n2], R, code),
    ...detailChecks(v, R, Math.min(g1, g2), code),
  ];
  return finish(r, code, v);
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
    totalRise: rise, flightRun, stairWidth: w, landingDepth: L, wellGap: gap, landingHeight: n1 * R,
    footprint: { x: flightRun + L, z: 2 * w + gap }, treadHeights: [...heights(1, t1, R), ...heights(n1 + 1, t2, R)],
  };
  r.checks = [
    ...stepChecks(R, G, code), widthCheck(w, code), landingCheck(L, w, code),
    ...flightChecks([n1, n2], R, code), ...detailChecks(v, R, G, code),
  ];
  return finish(r, code, v);
}

/** Balanced winders: quarter turn ("L") or half turn ("U"). */
function winders(v, n, code, layout) {
  const { totalRise: rise, stairWidth: w } = v;
  if (n < 4) return null;
  const isL = layout === "L";
  const A = v.overall1 - w;
  const B = isL ? v.overall2 - w : A;
  if (A < 0 || B < 0) return null;
  const Q = isL ? lWinderInner(v.overall1, v.overall2, w) : uWinderInner(v.overall1, w, v.wellGap);
  const wc = code.winder ?? {};
  const sol = solveWinders(Q, w, n, {
    walklineOffset: wc.walklineOffset,
    innerLineOffset: wc.innerLineOffset,
    required: { innerLine: wc.innerLineMin, narrow: wc.narrowMin },
  });
  if (!sol) return null;
  const R = rise / n;
  const G = sol.G;
  const ref = code.references ?? {};
  const r = {
    type: isL ? "lwinder" : "uwinder", nSteps: n, treads: n - 1, riser: R, going: G,
    totalRise: rise, stairWidth: w, overall1: v.overall1, overall2: isL ? v.overall2 : 2 * w + v.wellGap,
    wellGap: isL ? 0 : v.wellGap, winder: sol, walklineLength: sol.walkLength,
    footprint: isL ? { x: v.overall1, z: v.overall2 } : { x: v.overall1, z: 2 * w + v.wellGap },
    treadHeights: heights(1, n - 1, R),
  };
  r.checks = [
    ...stepChecks(R, G, code, { goingMin: wc.goingMin, goingLabel: "goingWalkline" }),
    widthCheck(w, code, code.curvedWidthExtra ?? 0),
    sol.minInnerLine != null && wc.innerLineMin != null
      ? check("innerGoing", sol.minInnerLine, "length", wc.innerLineMin, null, { source: ref.innerGoing, label: "innerGoing", params: { offset: wc.innerLineOffset } })
      : null,
    check("narrowEnd", sol.minNarrow, "length", wc.narrowMin, null, { source: ref.winder, level: wc.narrowLevel }),
    ...flightChecks([n], R, code),
    ...detailChecks(v, R, G, code),
  ];
  return finish(r, code, v);
}

/** Walkline radius for a spiral given inner radius and width. */
function walklineRadius(innerR, width, code) {
  const off = code.spiral?.walklineOffset;
  return innerR + (off != null ? Math.min(off, width) : width / 2);
}

const spiralHeadroom = code => code.spiral?.headroomMin ?? code.headroomMin;

function spiral(v, n, code) {
  const { totalRise: rise, diameter, stairWidth: w } = v;
  if (n < 3) return null;
  const sp = code.spiral ?? {};
  const outerR = diameter / 2;
  const innerR = outerR - w;            // radius of the centre column
  if (innerR < 40) return null;         // column too thin to be buildable
  const R = rise / n;
  const treads = n - 1;
  const T = v.treadThickness;
  const rw = walklineRadius(innerR, w, code);
  const headroomMin = spiralHeadroom(code);

  // Headroom: one full turn above a tread, the tread underside must clear the headroom:
  // (360/θ)·R − T ≥ H  →  θ ≤ 360·R / (H + T)
  const thetaMaxHead = 360 * R / (headroomMin + T);
  let theta = v.degPerStep;
  if (!theta) {
    const gMin = sp.goingMin ?? code.going?.min ?? 0;
    const target = Math.max(gMin, (code.formula?.target ?? FALLBACK_FORMULA_TARGET) - 2 * R);
    theta = Math.max((gMin / rw) * DEG, Math.min((target / rw) * DEG, thetaMaxHead));
  }
  const rad = theta / DEG;
  const G = rw * rad;
  const headroom = (360 / theta) * R - T;
  const totalRotation = treads * theta;
  const r = {
    type: "spiral", nSteps: n, treads, riser: R, going: G,
    degPerStep: theta, totalRotation, turnsTotal: totalRotation / 360,
    totalRise: rise, diameter, outerRadius: outerR, innerRadius: innerR,
    walklineRadius: rw, outerGoing: outerR * rad, innerGoing: innerR * rad,
    headroom, stairWidth: w, footprint: { x: diameter, z: diameter },
  };
  const ref = code.references ?? {};
  r.checks = [
    ...stepChecks(R, G, code, { riserMax: sp.riserMax, goingMin: sp.goingMin, goingLabel: "goingWalkline" }),
    check("width", w, "length",
      sp.widthMin ?? (code.widthMin != null ? code.widthMin + (code.curvedWidthExtra ?? 0) : null),
      null, { source: ref.spiral ?? ref.width }),
    sp.innerLineOffset != null
      ? check("innerGoing", (innerR + sp.innerLineOffset) * rad, "length", sp.innerGoingMin, null, { source: ref.innerGoing, params: { offset: sp.innerLineOffset } })
      : null,
    sp.walklineRadiusMax != null ? check("walklineRadius", rw, "length", null, sp.walklineRadiusMax, { source: ref.spiral }) : null,
    check("headroomTurn", headroom, "length", headroomMin, null, { source: ref.spiral ?? ref.headroom }),
    ...flightChecks([n], R, code),
    ...detailChecks(v, R, G, code, true),
  ];
  return finish(r, code, v);
}

const BUILDERS = {
  straight,
  straightLanding: (v, n, c) => twoFlights(v, n, c, "straight"),
  lshaped: (v, n, c) => twoFlights(v, n, c, "L"),
  ushaped,
  lwinder: (v, n, c) => winders(v, n, c, "L"),
  uwinder: (v, n, c) => winders(v, n, c, "U"),
  spiral,
};

export const CALC_TYPES = Object.keys(BUILDERS);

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
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1e-9) return a[i] < b[i];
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

// ─── Recommendations ({ key, p } — rendered by the UI) ───────────────────────

function goingRange(R, code, goingMin) {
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

/** Compliant plan-length ranges when the plan length is `treadsFor(n) × G`. */
function lengthOptions(rise, code, treadsFor, nMin = 2, goingMin) {
  const opts = [];
  for (let n = nMin; n <= 60; n++) {
    const R = rise / n;
    if (!riserOk(R, code)) continue;
    const g = goingRange(R, code, goingMin);
    if (!g) continue;
    const t = treadsFor(n);
    if (t < 1) continue;
    opts.push({ n, R, gLo: g[0], gHi: g[1], lo: t * g[0], hi: t * g[1] });
  }
  return opts;
}

function optionRecs(opts, current, what) {
  if (!opts.length) return [{ key: "recNoSteps" }];
  const dist = o => (current < o.lo ? o.lo - current : current > o.hi ? current - o.hi : 0);
  return [...opts].sort((a, b) => dist(a) - dist(b)).slice(0, 2)
    .map(o => ({ key: "recLength", p: { ...o, what, current } }));
}

function minSpiralDiameter(totalRise, w, T, code) {
  const sp = code.spiral ?? {};
  const H = spiralHeadroom(code) + T;
  let best = null;
  for (let n = 3; n <= 60; n++) {
    const R = totalRise / n;
    if (!riserOk(R, code, sp.riserMax)) continue;
    const g = goingRange(R, code, sp.goingMin);
    if (!g) continue;
    const rwMin = g[0] / (2 * Math.PI * R / H);
    const off = sp.walklineOffset != null ? Math.min(sp.walklineOffset, w) : w / 2;
    const innerR = Math.max(40, rwMin - off);
    if (sp.walklineRadiusMax != null && innerR + off > sp.walklineRadiusMax) continue;
    const D = 2 * (innerR + w);
    if (best == null || D < best) best = D;
  }
  return best;
}

function buildRecommendations(r, code, v) {
  const recs = [];
  const failed = id => r.checks.some(c => c.id === id && !c.pass && c.level === "required");
  const get = id => r.checks.find(c => c.id === id);
  const stepProblem = ["riser", "going", "formula", "formula2", "pitch"].some(failed);

  if (stepProblem) {
    switch (r.type) {
      case "straight": recs.push(...optionRecs(lengthOptions(r.totalRise, code, n => n - 1), r.totalRun, "totalGoing")); break;
      case "straightLanding":
      case "lshaped": recs.push(...optionRecs(lengthOptions(r.totalRise, code, n => n - 2, 4), r.run1 + r.run2, "bothFlights")); break;
      case "ushaped": recs.push(...optionRecs(lengthOptions(r.totalRise, code, n => Math.ceil((n - 2) / 2), 4), r.flightRun, "flightGoing")); break;
      case "lwinder":
      case "uwinder": recs.push(...optionRecs(lengthOptions(r.totalRise, code, n => n - 1, 4, code.winder?.goingMin), r.walklineLength, "walkline")); break;
      default: break;
    }
  }

  if (r.type === "spiral" && !r.ok) {
    const wc = get("width");
    const width = Math.max(r.stairWidth, wc?.min ?? 0);
    if (failed("width")) recs.push({ key: "recWidth", p: { min: wc.min } });
    const d = minSpiralDiameter(r.totalRise, width, v.treadThickness, code);
    recs.push(d ? { key: "recSpiralDiameter", p: { width, d: Math.ceil(d / 10) * 10 } } : { key: "recSpiralNone" });
  } else if (failed("width")) {
    recs.push({ key: "recWidth", p: { min: get("width").min } });
  }

  if (failed("landing")) recs.push({ key: "recLanding", p: { min: get("landing").min } });
  if (failed("innerGoing") || failed("narrowEnd")) recs.push({ key: "recWinderTaper" });
  if (failed("openGap")) recs.push({ key: "recOpenGap", p: { t: r.riser - get("openGap").max } });
  if (failed("overlap")) recs.push({ key: "recOverlap", p: { min: get("overlap").min } });
  if (failed("nosing")) recs.push({ key: "recNosing", p: { min: get("nosing").min, max: get("nosing").max } });
  if (failed("nosingSum")) recs.push({ key: "recNosingSum", p: { min: get("nosingSum").min - r.going } });
  if (failed("handrail")) recs.push({ key: "recHandrail", p: { min: get("handrail").min, max: get("handrail").max } });
  if (failed("guardHeight")) recs.push({ key: "recGuard", p: { min: get("guardHeight").min } });
  if (failed("guardGap")) recs.push({ key: "recGuardGap", p: { max: get("guardGap").max } });

  if (r.checks.some(c => c.id.startsWith("flightRis") && !c.pass && c.level === "required")) {
    recs.push({ key: ["straight", "lwinder", "uwinder", "spiral"].includes(r.type) ? "recAddLanding" : "recRebalance" });
  }

  if (v.numStepsOverride) {
    const auto = bestRiserCount(r.type, { ...v, numStepsOverride: null }, code);
    if (auto && auto.ok && auto.nSteps !== r.nSteps) recs.push({ key: "recAuto", p: { n: auto.nSteps, R: auto.riser } });
  }
  return recs;
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Compute a staircase.
 *   type: calculation type (see CALC_TYPES)
 *   raw: input strings for that type; details: shared detail inputs; units: "mm" | "in"
 *   options: { hand: "right" | "left" }
 * Returns { result, errors }. result is null when inputs are invalid or the geometry is impossible.
 */
export function calculate(type, raw, code, { details = {}, units = "mm", hand = "right" } = {}) {
  const build = BUILDERS[type];
  if (!build) return { result: null, errors: {} };
  const { values: v, errors } = parseInputs(type, raw, details, units);
  if (Object.keys(errors).length) return { result: null, errors };

  v.measuredRise = v.totalRise;
  v.totalRise = v.totalRise - v.finishBelow + v.finishAbove;
  if (v.totalRise < 300) return { result: null, errors: { totalRise: { code: "finish" } } };
  if (type === "spiral" && v.diameter / 2 - v.stairWidth < 40) return { result: null, errors: { stairWidth: { code: "spiralWidth" } } };
  if ((type === "lwinder" || type === "uwinder") && v.overall1 < v.stairWidth + 100) return { result: null, errors: { overall1: { code: "winderSize" } } };
  if (type === "lwinder" && v.overall2 < v.stairWidth + 100) return { result: null, errors: { overall2: { code: "winderSize" } } };

  let r;
  if (v.numStepsOverride) {
    r = build(v, v.numStepsOverride, code);
    if (!r) return { result: null, errors: { numStepsOverride: { code: "tooFew" } } };
    r.autoSteps = false;
  } else {
    r = bestRiserCount(type, v, code);
    if (!r) return { result: null, errors: {} };
    r.autoSteps = true;
  }
  r.hand = hand;
  r.recommendations = buildRecommendations(r, code, v);
  r.verify = [
    ...(type !== "spiral" ? [{ key: "verifyHeadroom", p: { h: code.headroomMin } }] : []),
    ...(code.verify ?? []),
  ];
  return { result: r, errors: {} };
}

export function compute(type, raw, code, opts) {
  return calculate(type, raw, code, opts).result;
}
