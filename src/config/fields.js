// ─── Input field definitions ─────────────────────────────────────────────────
// Shared by the input form (labels/hints) and the calculation (validation/defaults).

const F = {
  totalRise: {
    label: "Total rise", unit: "mm", min: 300, max: 12000,
    hint: "Finished floor to finished floor",
  },
  totalRun: {
    label: "Total going", unit: "mm", min: 200, max: 20000,
    hint: "Face of first riser to face of last riser (plan length of the treads)",
  },
  run1: {
    label: "Flight 1 going", unit: "mm", min: 200, max: 20000,
    hint: "Plan length of the treads before the landing",
  },
  run2: {
    label: "Flight 2 going", unit: "mm", min: 200, max: 20000,
    hint: "Plan length of the treads after the landing",
  },
  flightRun: {
    label: "Flight going", unit: "mm", min: 200, max: 20000,
    hint: "Plan length of the treads in the longer flight",
  },
  stairWidth: {
    label: "Clear width", unit: "mm", min: 300, max: 5000,
    hint: (code) => code.widthMin ? `Code minimum ${Math.round(code.widthMin)} mm` : "No code minimum for this stair category",
  },
  landingDepth: {
    label: "Landing depth", unit: "mm", min: 300, max: 5000,
    hint: "In the direction of travel — at least the clear width",
  },
  wellGap: {
    label: "Well gap", unit: "mm", min: 0, max: 3000, optional: true, default: 100,
    hint: "Gap between the two flights",
  },
  floorThickness: {
    label: "Upper floor thickness", unit: "mm", min: 0, max: 1500, optional: true, default: 250,
    hint: "Used to size the stairwell opening for headroom",
  },
  diameter: {
    label: "Outer diameter", unit: "mm", min: 800, max: 6000,
    hint: "Overall diameter of the stair",
  },
  spiralWidth: {
    key: "stairWidth",
    label: "Tread width", unit: "mm", min: 300, max: 3000,
    hint: "Clear width from column to outer edge",
  },
  degPerStep: {
    label: "Rotation per tread", unit: "°", min: 10, max: 60, optional: true, placeholder: "Auto",
    hint: "Leave blank to choose automatically",
  },
  numStepsOverride: {
    label: "Number of risers", unit: "", min: 2, max: 60, optional: true, integer: true, placeholder: "Auto",
    hint: "Leave blank to pick the best compliant count",
  },
};

const field = (name) => ({ key: F[name].key ?? name, ...F[name] });

export const FIELDS = {
  straight: ["totalRise", "totalRun", "stairWidth", "floorThickness", "numStepsOverride"].map(field),
  lshaped:  ["totalRise", "run1", "run2", "stairWidth", "landingDepth", "numStepsOverride"].map(field),
  ushaped:  ["totalRise", "flightRun", "stairWidth", "landingDepth", "wellGap", "numStepsOverride"].map(field),
  spiral:   ["totalRise", "diameter", "spiralWidth", "degPerStep", "numStepsOverride"].map(field),
};

export const DEFAULT_INPUTS = {
  straight: { totalRise: "2700", totalRun: "3640", stairWidth: "900", floorThickness: "250", numStepsOverride: "" },
  lshaped:  { totalRise: "2700", run1: "2080", run2: "1300", stairWidth: "900", landingDepth: "900", numStepsOverride: "" },
  ushaped:  { totalRise: "2700", flightRun: "1820", stairWidth: "900", landingDepth: "950", wellGap: "100", numStepsOverride: "" },
  spiral:   { totalRise: "2700", diameter: "2000", stairWidth: "900", degPerStep: "", numStepsOverride: "" },
};

/** Parse and validate raw string inputs. Returns { values, errors }. */
export function parseInputs(type, raw) {
  const values = {};
  const errors = {};
  for (const f of FIELDS[type] ?? []) {
    const str = String(raw?.[f.key] ?? "").trim().replace(",", ".");
    if (str === "") {
      if (f.optional) { values[f.key] = f.default ?? null; continue; }
      errors[f.key] = "Required";
      continue;
    }
    const v = Number(str);
    if (!Number.isFinite(v)) { errors[f.key] = "Not a number"; continue; }
    if (f.integer && !Number.isInteger(v)) { errors[f.key] = "Whole number"; continue; }
    if (v < f.min || v > f.max) { errors[f.key] = `${f.min}–${f.max}${f.unit ? " " + f.unit : ""}`; continue; }
    values[f.key] = v;
  }
  return { values, errors };
}
