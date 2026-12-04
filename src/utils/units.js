// ─── Number and unit formatting ──────────────────────────────────────────────
// All geometry is calculated in millimetres. Imperial display uses inches with
// fractions to the nearest 1/16″ (feet and inches above 4 ft).

export const MM_PER_IN = 25.4;

/** Plain number formatting with trailing zeros removed. */
export function fmt(v, digits = 1) {
  if (v == null || !Number.isFinite(v)) return "–";
  const s = v.toFixed(digits);
  return digits > 0 ? s.replace(/\.?0+$/, "") : s;
}

function gcd(a, b) { return b ? gcd(b, a % b) : a; }

/** 106.3 → "106 5⁄16″" ; feet when ≥ 48 in. */
function formatInches(inches, { feet = true } = {}) {
  const sign = inches < 0 ? "−" : "";
  let sixteenths = Math.round(Math.abs(inches) * 16);
  let ft = 0;
  if (feet && sixteenths >= 48 * 16) {
    ft = Math.floor(sixteenths / (12 * 16));
    sixteenths -= ft * 12 * 16;
  }
  const whole = Math.floor(sixteenths / 16);
  const num = sixteenths % 16;
  let frac = "";
  if (num) {
    const g = gcd(num, 16);
    frac = `${num / g}⁄${16 / g}`;
  }
  const inchPart = whole && frac ? `${whole} ${frac}″` : frac ? `${frac}″` : `${whole}″`;
  return ft ? `${sign}${ft}′ ${inchPart}` : `${sign}${inchPart}`;
}

/**
 * Format a length given in mm.
 *   units: "mm" | "in"
 *   digits: decimals for mm
 *   unit: append the unit label (mm)
 */
export function formatLength(mm, units = "mm", { digits = 0, unit = true, feet = true } = {}) {
  if (mm == null || !Number.isFinite(mm)) return "–";
  if (units === "in") return formatInches(mm / MM_PER_IN, { feet });
  return unit ? `${fmt(mm, digits)} mm` : fmt(mm, digits);
}

/** Formatter bound to a unit system — passed around the UI as `L`. */
export function lengthFormatter(units) {
  const f = (mm, opts) => formatLength(mm, units, opts);
  f.units = units;
  f.label = units === "in" ? "in" : "mm";
  return f;
}

/** Format a value of a given kind ("length" | "angle" | "count"). */
export function formatValue(v, kind, L) {
  if (kind === "angle") return `${fmt(v, 1)}°`;
  if (kind === "count") return fmt(v, 0);
  return L(v, { digits: 1 });
}

/** "≥ 250 mm", "600–640 mm", "≤ 42°". */
export function formatRange(min, max, kind, L) {
  const f = v => formatValue(v, kind, L);
  if (min != null && max != null) return `${f(min)} – ${f(max)}`;
  if (min != null) return `≥ ${f(min)}`;
  return `≤ ${f(max)}`;
}

// ─── Input conversion ────────────────────────────────────────────────────────

/** Convert an input string between unit systems (lengths only). */
export function convertInputString(str, from, to) {
  if (from === to) return str;
  const s = String(str ?? "").trim().replace(",", ".");
  if (s === "") return "";
  const v = Number(s);
  if (!Number.isFinite(v)) return str;
  if (to === "in") return fmt(v / MM_PER_IN, 2);
  return fmt(v * MM_PER_IN, 0);
}

export const toMm = (v, units) => (units === "in" ? v * MM_PER_IN : v);
export const fromMm = (v, units) => (units === "in" ? v / MM_PER_IN : v);

/** "3500 mm – 3920 mm", or "≥ 3500 mm" when there is no upper limit (rounded inwards). */
export function rangeTxt(lo, hi, L) {
  return Number.isFinite(hi) ? `${L(Math.ceil(lo))} – ${L(Math.floor(hi))}` : `≥ ${L(Math.ceil(lo))}`;
}
