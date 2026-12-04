// ─── Input field definitions ─────────────────────────────────────────────────
// Shared by the form (labels come from the i18n dictionary: `field.<key>` / `hint.<key>`)
// and the calculation (validation, defaults). Lengths are stored as strings in the
// current display unit and converted to mm when parsed.

import { toMm } from "../utils/units.js";

const LEN = "length";

const F = {
  totalRise:        { kind: LEN, min: 300, max: 12000 },
  totalRun:         { kind: LEN, min: 200, max: 20000 },
  run1:             { kind: LEN, min: 200, max: 20000 },
  run2:             { kind: LEN, min: 200, max: 20000 },
  flightRun:        { kind: LEN, min: 200, max: 20000 },
  overall1:         { kind: LEN, min: 900, max: 20000 },
  overall2:         { kind: LEN, min: 900, max: 20000 },
  stairWidth:       { kind: LEN, min: 300, max: 5000 },
  landingDepth:     { kind: LEN, min: 300, max: 6000 },
  wellGap:          { kind: LEN, min: 0, max: 3000, optional: true, default: 100 },
  floorThickness:   { kind: LEN, min: 0, max: 1500, optional: true, default: 250 },
  diameter:         { kind: LEN, min: 800, max: 6000 },
  degPerStep:       { kind: "angle", min: 10, max: 60, optional: true, placeholder: "auto" },
  numStepsOverride: { kind: "count", min: 2, max: 60, optional: true, integer: true, placeholder: "auto" },
  // shared detail fields
  finishBelow:      { kind: LEN, min: -500, max: 500, optional: true, default: 0 },
  finishAbove:      { kind: LEN, min: -500, max: 500, optional: true, default: 0 },
  treadThickness:   { kind: LEN, min: 15, max: 150, optional: true, default: 40 },
  nosing:           { kind: LEN, min: 0, max: 60, optional: true, default: 20 },
  handrailHeight:   { kind: LEN, min: 500, max: 1500, optional: true, default: 900 },
  guardHeight:      { kind: LEN, min: 500, max: 2000, optional: true, default: 1100 },
  guardGap:         { kind: LEN, min: 10, max: 400, optional: true, default: 100 },
};

const field = (key) => ({ key, ...F[key] });

/** Fields per calculation type (in form order). */
export const FIELDS = {
  straight:        ["totalRise", "totalRun", "stairWidth", "numStepsOverride"].map(field),
  straightLanding: ["totalRise", "run1", "landingDepth", "run2", "stairWidth", "numStepsOverride"].map(field),
  lshaped:         ["totalRise", "run1", "run2", "stairWidth", "landingDepth", "numStepsOverride"].map(field),
  lwinder:         ["totalRise", "overall1", "overall2", "stairWidth", "numStepsOverride"].map(field),
  ushaped:         ["totalRise", "flightRun", "stairWidth", "landingDepth", "wellGap", "numStepsOverride"].map(field),
  uwinder:         ["totalRise", "overall1", "stairWidth", "wellGap", "numStepsOverride"].map(field),
  spiral:          ["totalRise", "diameter", "stairWidth", "degPerStep", "numStepsOverride"].map(field),
};

/** Fields shared by all types (floor finishes and tread details). */
export const DETAIL_FIELDS = ["finishBelow", "finishAbove", "floorThickness", "treadThickness", "nosing", "handrailHeight", "guardHeight", "guardGap"].map(field);

/** Default values in millimetres. Each design complies with TEK17 (inside dwelling). */
export const DEFAULT_INPUTS = {
  straight:        { totalRise: "2700", totalRun: "3640", stairWidth: "900", numStepsOverride: "" },
  straightLanding: { totalRise: "3600", run1: "2340", landingDepth: "1800", run2: "2340", stairWidth: "900", numStepsOverride: "" },
  lshaped:         { totalRise: "2700", run1: "2080", run2: "1300", stairWidth: "900", landingDepth: "900", numStepsOverride: "" },
  lwinder:         { totalRise: "2700", overall1: "2700", overall2: "2030", stairWidth: "900", numStepsOverride: "" },
  ushaped:         { totalRise: "2700", flightRun: "1820", stairWidth: "900", landingDepth: "950", wellGap: "100", numStepsOverride: "" },
  uwinder:         { totalRise: "2700", overall1: "1960", stairWidth: "900", wellGap: "100", numStepsOverride: "" },
  spiral:          { totalRise: "2700", diameter: "2000", stairWidth: "900", degPerStep: "", numStepsOverride: "" },
};

export const DEFAULT_DETAILS = { finishBelow: "", finishAbove: "", floorThickness: "", treadThickness: "", nosing: "", handrailHeight: "", guardHeight: "", guardGap: "", risers: "closed" };

/** Every length field key (for unit conversion of stored strings). */
export const LENGTH_KEYS = new Set(Object.entries(F).filter(([, f]) => f.kind === LEN).map(([k]) => k));

/**
 * Parse and validate raw string inputs. Returns { values (mm), errors }.
 * errors[key] = { code: "required" | "nan" | "integer" | "range", min, max } (min/max in mm).
 */
export function parseFields(fields, raw, units = "mm") {
  const values = {};
  const errors = {};
  for (const f of fields) {
    const str = String(raw?.[f.key] ?? "").trim().replace(",", ".");
    if (str === "") {
      if (f.optional) { values[f.key] = f.default ?? null; continue; }
      errors[f.key] = { code: "required" };
      continue;
    }
    const num = Number(str);
    if (!Number.isFinite(num)) { errors[f.key] = { code: "nan" }; continue; }
    if (f.integer && !Number.isInteger(num)) { errors[f.key] = { code: "integer" }; continue; }
    const v = f.kind === LEN ? toMm(num, units) : num;
    if (v < f.min - 0.01 || v > f.max + 0.01) { errors[f.key] = { code: "range", min: f.min, max: f.max, kind: f.kind }; continue; }
    values[f.key] = v;
  }
  return { values, errors };
}

export function parseInputs(type, raw, details = {}, units = "mm") {
  const a = parseFields(FIELDS[type] ?? [], raw, units);
  const b = parseFields(DETAIL_FIELDS, details, units);
  return {
    values: { ...a.values, ...b.values, risers: details.risers === "open" ? "open" : "closed" },
    errors: { ...a.errors, ...b.errors },
  };
}
