import { createContext, useContext, useId } from "react";
import { useI18n } from "../i18n.js";

/** Print settings for the drawing: { k: paper mm per sheet unit, scale: N or "auto", paper }. */
export const DrawingContext = createContext({ print: null });

// ─── Canvas ──────────────────────────────────────────────────────────────────
// ViewBox units ≈ CSS px at typical sizes. Geometry is in mm and scaled to fit.

const VB_W = 1000, VB_H = 640;
const AREA = { x0: 90, x1: 910, y0: 60, y1: 470 };
const TITLE_Y = 560;

// Styles live inside the SVG so they survive PNG export. `.light` and print use a paper palette.
const PAPER = `--bg:#ffffff; --grid:#eef2f6; --ink:#141c24; --muted:#56616d; --grid-major:#cdd7e1; --grid-label:#7b8794; --solid:#dbe8f4; --solid-edge:#0d3b66;
  --back:#eef3f8; --back-edge:#7d97ae; --landing:#c6dbee; --slab:#e6e6e6; --dim:#b35c00; --walk:#137a3e;
  --ok:#137a3e; --fail:#b3261e; --title-bg:#ffffff; --title-edge:#9aa5b1; --zone:rgba(179,92,0,.08);`;
const STYLE = `
.bp { --bg:#0b1622; --grid:#122136; --ink:#dbe7f3; --muted:#8fa7bf; --grid-major:#1f3a57; --grid-label:#5d7a96; --solid:#173452; --solid-edge:#5bb8f5;
      --back:#11253b; --back-edge:#3d7fae; --landing:#1d3d5c; --slab:#20364d; --dim:#f2a93b; --walk:#3ccb7f;
      --ok:#3ccb7f; --fail:#f47272; --title-bg:#0f1d2c; --title-edge:#20364d; --zone:rgba(242,169,59,.08); }
.bp.light { ${PAPER} }
@media print { .bp { ${PAPER} } }
.bp text { font-family: "JetBrains Mono", ui-monospace, Consolas, monospace; fill: var(--ink); }
.bp .bg { fill: var(--bg); }
.bp .grid { stroke: var(--grid); stroke-width: 0.6; }
.bp .grid-major { stroke: var(--grid-major); stroke-width: 1; }
.bp .grid-label { fill: var(--grid-label); font-size: 9.5px; }
.bp .solid { fill: var(--solid); stroke: var(--solid-edge); stroke-width: 1.6; stroke-linejoin: round; }
.bp .back { fill: var(--back); stroke: var(--back-edge); stroke-width: 1.2; stroke-linejoin: round; }
.bp .tread-line { stroke: var(--solid-edge); stroke-width: 1; }
.bp .back-line { stroke: var(--back-edge); stroke-width: 0.9; }
.bp .landing { fill: var(--landing); stroke: var(--solid-edge); stroke-width: 1.6; }
.bp .slab { stroke: var(--muted); stroke-width: 1.2; }
.bp .floor { stroke: var(--muted); stroke-width: 1.6; }
.bp .thin { stroke: var(--muted); stroke-width: 1; fill: none; }
.bp .pitch { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 8 5; fill: none; }
.bp .dim { stroke: var(--dim); stroke-width: 1; fill: none; }
.bp .dim-text { fill: var(--dim); font-size: 13px; }
.bp .walk { stroke: var(--walk); stroke-width: 1.5; fill: none; }
.bp .walk-text { fill: var(--walk); font-size: 13px; font-weight: 600; }
.bp .inner-line { stroke: var(--walk); stroke-width: 1; stroke-dasharray: 3 4; fill: none; opacity: .7; }
.bp .zone { fill: var(--zone); stroke: none; }
.bp .opening { fill: var(--zone); stroke: var(--dim); stroke-width: 1.2; stroke-dasharray: 6 4; }
.bp .label { fill: var(--muted); font-size: 12px; letter-spacing: .06em; }
.bp .num { fill: var(--muted); font-size: 10.5px; }
.bp .title-bg { fill: var(--title-bg); stroke: var(--title-edge); stroke-width: 1; }
.bp .t-title { font-size: 15px; font-weight: 700; letter-spacing: .04em; }
.bp .t-sub { fill: var(--muted); font-size: 12px; }
.bp .t-key { font-size: 13px; }
.bp .ok { fill: var(--ok); font-weight: 700; font-size: 14px; }
.bp .fail { fill: var(--fail); font-weight: 700; font-size: 14px; }
`;

const FAMILY_OF = { straight: "straight", straightLanding: "straight", lshaped: "lshaped", lwinder: "lshaped", ushaped: "ushaped", uwinder: "ushaped", spiral: "spiral" };
const textW = (str, size = 13) => str.length * size * 0.62;

/**
 * Map a drawing into the sheet.
 *   b      : bounds that must fit (stair + annotations), in the view's internal coordinates
 *   focus  : the stair's footprint, in the same coordinates. It is centred in the drawing area,
 *            and its bottom-left corner is the origin (0, 0) of the measuring grid.
 *   yUp    : elevations (y up). Plans use an internal coordinate q pointing down the sheet,
 *            with mz mapping model z → q (mirroring for left-hand stairs).
 */
function makeView(b, { yUp = true, mz = z => z, focus = b, print = null } = {}) {
  const cx = (focus.minX + focus.maxX) / 2, cy = (focus.minY + focus.maxY) / 2;
  const hx = Math.max(cx - b.minX, b.maxX - cx, 1), hy = Math.max(cy - b.minY, b.maxY - cy, 1);
  let s = Math.min((AREA.x1 - AREA.x0) / (2 * hx), (AREA.y1 - AREA.y0) / (2 * hy));
  // True-scale printing: 1 mm on the stair = 1/N mm on paper, where one sheet unit is k mm of paper.
  // "auto" picks the largest standard scale that still fits.
  let printInfo = null;
  if (print) {
    const fitN = 1 / (s * print.k);
    const N = print.scale === "auto" ? (PRINT_SCALES.find(n => n >= fitN - 1e-9) ?? PRINT_SCALES[PRINT_SCALES.length - 1]) : print.scale;
    printInfo = { N, paper: print.paper, fits: N >= fitN - 1e-9 };
    s = 1 / (N * print.k);
  }
  const ax = (AREA.x0 + AREA.x1) / 2, ay = (AREA.y0 + AREA.y1) / 2;
  const X = x => ax + (x - cx) * s;
  const Y = yUp ? y => ay - (y - cy) * s : z => ay + (mz(z) - cy) * s;
  const P = pts => pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
  // measuring-grid coordinates (u right, w up) with the origin at the footprint's bottom-left corner
  const gu = px => cx + (px - ax) / s - focus.minX;
  const pu = u => X(u + focus.minX);
  const gw = yUp ? py => cy - (py - ay) / s - focus.minY : py => focus.maxY - (cy + (py - ay) / s);
  const pw = yUp ? w => ay - (w + focus.minY - cy) * s : w => ay + (focus.maxY - w - cy) * s;
  return { s, X, Y, P, gu, pu, gw, pw, print: printInfo };
}

export const PRINT_SCALES = [5, 10, 20, 25, 50, 100, 200];
/** Printable width (mm) of landscape paper with 10 mm margins; the sheet is 1000 units wide. */
export const PAPER_WIDTH = { A4: 277, A3: 400 };

function useView(b, opts) {
  const { print } = useContext(DrawingContext);
  return makeView(b, { ...opts, print });
}

function usePlanView(b, hand, w, fp) {
  const { print } = useContext(DrawingContext);
  return makePlanView(b, hand, w, fp, print);
}

// ─── Measuring grid ──────────────────────────────────────────────────────────
// Minor / major spacing in mm, chosen so minor lines are at least 6 px apart.

const IN = 25.4, FT = 304.8;

export function gridSpec(s, units) {
  const minors = units === "in" ? [IN, 3 * IN, 6 * IN, FT] : [100, 250, 500, 1000];
  const minor = minors.find(m => m * s >= 6) ?? minors[minors.length - 1];
  const major = units === "in" ? (minor < FT ? FT : 5 * FT) : (minor < 1000 ? 1000 : 5000);
  return { minor, major };
}

/** "1 m", "250 mm", "2′", "3″" — labels for grid and scale bar. */
export function gridLabel(mm, units) {
  if (Math.abs(mm) < 1e-6) return "0";
  if (units === "in") {
    if (Math.abs(mm / FT - Math.round(mm / FT)) < 1e-6) return `${Math.round(mm / FT)}′`;
    return `${+(mm / IN).toFixed(2)}″`;
  }
  return Math.abs(mm) >= 1000 ? `${+(mm / 1000).toFixed(2)} m` : `${Math.round(mm)} mm`;
}

const GRID_BOTTOM = TITLE_Y - 8;

function MeasureGrid({ v, units }) {
  const { minor, major } = gridSpec(v.s, units);
  const isMajor = val => Math.abs(val / major - Math.round(val / major)) < 1e-6;
  const range = (a, b) => {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    const out = [];
    for (let k = Math.ceil(lo / minor - 1e-9); k * minor <= hi + 1e-9; k++) out.push(k * minor);
    return out;
  };
  const us = range(v.gu(0), v.gu(VB_W));
  const ws = range(v.gw(0), v.gw(GRID_BOTTOM));
  return (
    <g aria-hidden>
      {us.map(u => <line key={`gx${u}`} className={isMajor(u) ? "grid-major" : "grid"} x1={v.pu(u)} y1={0} x2={v.pu(u)} y2={GRID_BOTTOM} />)}
      {ws.map(w => <line key={`gy${w}`} className={isMajor(w) ? "grid-major" : "grid"} x1={0} y1={v.pw(w)} x2={VB_W} y2={v.pw(w)} />)}
      {us.filter(u => isMajor(u) && v.pu(u) > 34).map(u => <text key={`lx${u}`} className="grid-label" x={v.pu(u) + 3} y={11}>{gridLabel(u, units)}</text>)}
      {ws.filter(w => isMajor(w) && v.pw(w) > 24).map(w => <text key={`ly${w}`} className="grid-label" x={3} y={v.pw(w) - 3}>{gridLabel(w, units)}</text>)}
    </g>
  );
}

/**
 * Plan view for stairs that can be mirrored (left-hand). Bounds and footprint are in model
 * coordinates (unmirrored z); they are converted to the sheet coordinate q = mz(z).
 */
function makePlanView(b, hand, w, fp, print = null) {
  const left = hand === "left";
  const mz = left ? z => w - z : z => z;
  const toQ = (box, a, c) => { const [q0, q1] = [mz(box[a]), mz(box[c])].sort((m, n) => m - n); return { minX: box.minX, maxX: box.maxX, minY: q0, maxY: q1 }; };
  const v = makeView(toQ(b, "minZ", "maxZ"), { yUp: false, mz, focus: toQ(fp, "minZ", "maxZ"), print });
  v.dirZ = left ? -1 : 1;  // screen direction of +z
  return v;
}

const rectPts = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/**
 * Plan overlay: treads and landings whose top is above r.openingHeight need the upper floor
 * open above them to give the required headroom — this outlines the stairwell opening.
 *   surfaces: [{ pts: [[x, z], …], h }]
 */
function OpeningOverlay({ v, r, surfaces }) {
  const { t } = useI18n();
  // treads: the pitch line over a tread rises to the next nosing (h + R); landings are flat
  const open = surfaces.filter(s => (s.landing ? s.h : s.h + r.riser) > r.openingHeight + 0.05);
  if (!open.length) return null;
  const pts = open[Math.floor(open.length / 2)].pts;
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return (
    <g>
      {open.map((s, i) => <polygon key={i} className="opening" points={v.P(s.pts)} />)}
      <text className="dim-text" x={v.X(cx)} y={v.Y(cz) - 10} textAnchor="middle">{t("d_opening")}</text>
    </g>
  );
}

const flightRects = (n, x0, z0, G, w, axis, dir, hs) =>
  [...Array(n)].map((_, i) => {
    const a = x0 + dir * i * G, b = x0 + dir * (i + 1) * G;
    return { pts: axis === "x" ? rectPts(Math.min(a, b), z0, Math.max(a, b), z0 + w) : rectPts(x0, z0 + i * G, x0 + w, z0 + (i + 1) * G), h: hs[i] };
  });

// ─── Primitives ──────────────────────────────────────────────────────────────

function Tick({ x, y }) {
  return <line className="dim" x1={x - 4} y1={y + 4} x2={x + 4} y2={y - 4} strokeWidth="1.4" />;
}

function DimH({ x1, x2, y, ref1 = y, ref2 = y, text, below = false }) {
  const [a, b] = x1 < x2 ? [x1, x2] : [x2, x1];
  const fits = b - a > textW(text) + 12;
  const tx = fits ? (a + b) / 2 : b + 6;
  const ty = below ? y + 16 : y - 6;
  const ext = (rx, ry) => {
    const dir = Math.sign(y - ry) || 1;
    return <line className="dim" x1={rx} y1={ry + dir * 4} x2={rx} y2={y + dir * 6} strokeWidth="0.7" />;
  };
  return (
    <g>
      {Math.abs(ref1 - y) > 5 && ext(x1, ref1)}
      {Math.abs(ref2 - y) > 5 && ext(x2, ref2)}
      <line className="dim" x1={a - 6} y1={y} x2={b + 6} y2={y} />
      <Tick x={a} y={y} /><Tick x={b} y={y} />
      <text className="dim-text" x={tx} y={ty} textAnchor={fits ? "middle" : "start"}>{text}</text>
    </g>
  );
}

function DimV({ y1, y2, x, ref1 = x, ref2 = x, text, right = false }) {
  const [a, b] = y1 < y2 ? [y1, y2] : [y2, y1];
  const fits = b - a > textW(text) + 12;
  const tx = right ? x + 16 : x - 6;
  const ty = fits ? (a + b) / 2 : a - 6;
  const ext = (rx, ry) => {
    const dir = Math.sign(x - rx) || 1;
    return <line className="dim" x1={rx + dir * 4} y1={ry} x2={x + dir * 6} y2={ry} strokeWidth="0.7" />;
  };
  return (
    <g>
      {Math.abs(ref1 - x) > 5 && ext(ref1, y1)}
      {Math.abs(ref2 - x) > 5 && ext(ref2, y2)}
      <line className="dim" x1={x} y1={a - 6} x2={x} y2={b + 6} />
      <Tick x={x} y={a} /><Tick x={x} y={b} />
      {fits
        ? <text className="dim-text" x={tx} y={ty} textAnchor="middle" transform={`rotate(-90 ${tx} ${ty})`}>{text}</text>
        : <text className="dim-text" x={x} y={ty} textAnchor="middle">{text}</text>}
    </g>
  );
}

function AngleArc({ cx, cy, angle, r = 56 }) {
  const a = angle * Math.PI / 180;
  const ex = cx + r * Math.cos(a), ey = cy - r * Math.sin(a);
  const lx = cx + (r + 18) * Math.cos(a / 2), ly = cy - (r + 18) * Math.sin(a / 2) + 4;
  return (
    <g>
      <path className="dim" d={`M ${cx + r} ${cy} A ${r} ${r} 0 0 0 ${ex} ${ey}`} />
      <text className="dim-text" x={lx} y={ly}>{angle.toFixed(1)}°</text>
    </g>
  );
}

function WalkLine({ pts, label }) {
  if (pts.length < 2) return null;
  const [lx, ly] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const a = Math.atan2(ly - py, lx - px), L = 10, W = 5;
  const bx = lx - L * Math.cos(a), by = ly - L * Math.sin(a);
  return (
    <g>
      <circle cx={pts[0][0]} cy={pts[0][1]} r="4" className="walk" />
      <polyline className="walk" points={pts.map(p => p.join(",")).join(" ")} />
      <polygon points={`${lx},${ly} ${bx + W * Math.sin(a)},${by - W * Math.cos(a)} ${bx - W * Math.sin(a)},${by + W * Math.cos(a)}`} style={{ fill: "var(--walk)" }} />
      <text className="walk-text" x={pts[0][0] + 8} y={pts[0][1] - 8}>{label}</text>
    </g>
  );
}

/** Scale bar matching the grid: one major division when it fits, otherwise a multiple of the minor. */
function ScaleBar({ v, units }) {
  const s = v.s;
  const { minor, major } = gridSpec(s, units);
  const len = [major, 2 * major, 5 * major, minor * 5, minor * 2, minor].find(l => l * s <= 260 && l * s >= 50) ?? major;
  // start at the grid origin (0) so the bar reads "0 → 1 m"; fall back to the first grid line from the left
  const px = len * s;
  const startMm = v.pu(0) >= 20 && v.pu(0) + px <= VB_W - 60 ? 0 : Math.ceil(v.gu(24) / len - 1e-9) * len;
  const x = v.pu(startMm), y = TITLE_Y - 22;
  return (
    <g>
      <line className="thin" x1={x} y1={y} x2={x + px} y2={y} strokeWidth="2" />
      {[0, px / 2, px].map((d, i) => <line key={i} className="thin" x1={x + d} y1={y - (i === 1 ? 3 : 5)} x2={x + d} y2={y + (i === 1 ? 3 : 5)} />)}
      <text className="num" x={x} y={y - 8} textAnchor="middle">{gridLabel(startMm, units)}</text>
      <text className="num" x={x + px} y={y - 8} textAnchor="middle">{gridLabel(startMm + len, units)}</text>
    </g>
  );
}

function TitleBlock({ r, view, v, showGrid }) {
  const { t, L } = useI18n();
  const s = v?.s;
  const g = s ? gridSpec(s, L.units) : null;
  const gridText = g && showGrid ? ` · ${t("d_grid", { a: gridLabel(g.minor, L.units), b: gridLabel(g.major, L.units) })}` : "";
  const scaleText = v?.print ? ` · ${t("d_scale", { n: v.print.N, paper: v.print.paper })}${v.print.fits ? "" : ` — ${t("d_noFit")}`}` : "";
  const winder = r.type === "lwinder" || r.type === "uwinder";
  const typeName = t(`fam_${FAMILY_OF[r.type]}`) + (winder ? ` · ${t("variant_winders")}` : r.type === "straightLanding" ? ` · ${t("variant_midLanding")}` : "");
  const viewName = view === "plan" ? t("d_plan") : winder ? t("d_developed") : t("d_elevation");
  // shrink the title when it would run into the key figures on the right (long in some languages)
  const title = t("d_title", { type: typeName.toUpperCase(), view: viewName });
  const key = t("d_key", { n: r.nSteps, R: r.riser, t: r.treads, G: r.going, a: r.angle });
  const room = VB_W - 72 - textW(key, 13) - 24;
  const titleSize = Math.max(10, Math.min(15, room / (title.length * 0.62)));
  return (
    <g>
      <rect className="title-bg" x={20} y={TITLE_Y} width={VB_W - 40} height={62} rx={6} />
      <text className="t-title" x={36} y={TITLE_Y + 24} style={{ fontSize: titleSize }}>{title}</text>
      <text className="t-sub" x={36} y={TITLE_Y + 46}>{r.code.citation} · {t("d_units", { u: L.units === "in" ? "inches" : "mm" })}{gridText}{scaleText}</text>
      <text className="t-key" x={VB_W - 36} y={TITLE_Y + 24} textAnchor="end">
        {key}
      </text>
      <text className={r.failed ? "fail" : "ok"} x={VB_W - 36} y={TITLE_Y + 47} textAnchor="end">
        {r.failed ? t("d_fail", { n: r.failed }) : t("d_ok")}
      </text>
    </g>
  );
}

function Frame({ children, r, view, v, theme }) {
  const { L, showGrid = true } = useI18n();
  // unique ids: the screen drawing and the (hidden) print drawing are on the page together
  const uid = `bp${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg id={uid} className={`bp${theme === "light" ? " light" : ""}`} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg" role="img" aria-label={r ? `${r.type} ${view}` : "drawing"}
      data-scale={v?.s} data-ox={v ? v.pu(0) : undefined} data-oy={v ? v.pw(0) : undefined}
      data-print-n={v?.print?.N} data-print-fits={v?.print ? String(v.print.fits) : undefined}>
      <style>{STYLE}{`#${uid} .slab { fill: url(#${uid}-hatch); }`}</style>
      <defs>
        <pattern id={`${uid}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" style={{ fill: "var(--slab)" }} />
          <line x1="0" y1="0" x2="0" y2="8" style={{ stroke: "var(--muted)", strokeWidth: 0.8 }} />
        </pattern>
      </defs>
      <rect className="bg" width={VB_W} height={VB_H} />
      {v && showGrid && <MeasureGrid v={v} units={L.units} />}
      {children}
      {v && <ScaleBar v={v} units={L.units} />}
      {r && <TitleBlock r={r} view={view} v={v} showGrid={showGrid} />}
    </svg>
  );
}

// ─── Flights in elevation ────────────────────────────────────────────────────

function flightProfile(x0, y0, risers, R, G, dir = 1) {
  const pts = [[x0, y0]];
  for (let i = 1; i <= risers; i++) {
    const x = x0 + dir * (i - 1) * G;
    pts.push([x, y0 + i * R]);
    if (i < risers) pts.push([x + dir * G, y0 + i * R]);
  }
  return pts;
}

function flightSection(x0, y0, risers, R, G, dir = 1, waist = 150) {
  const prof = flightProfile(x0, y0, risers, R, G, dir);
  const tan = R / G, cos = Math.cos(Math.atan(tan));
  const run = (risers - 1) * G;
  const soffitAt = d => y0 + R + d * tan - waist / cos;
  const dStart = Math.max(0, (waist / cos - R) / tan);
  const top = prof[prof.length - 1];
  return [...prof, [top[0], Math.max(y0, soffitAt(run))], [x0 + dir * dStart, y0]];
}

/** A flight in elevation: solid section for closed risers, separate treads on a stringer for open risers. */
function FlightElev({ v, x0, y0, risers, R, G, dir = 1, r, cls = "solid" }) {
  if (r.risers !== "open") return <polygon className={cls} points={v.P(flightSection(x0, y0, risers, R, G, dir))} />;
  const T = r.treadThickness, nose = r.nosing, tan = R / G, run = (risers - 1) * G;
  const top = d => y0 + R + d * tan + 40, bot = d => y0 + R + d * tan - 260;
  const dEnd = Math.max(0, (260 - R) / tan);
  const stringer = [[0, y0], [0, top(0)], [run, top(run)], [run, Math.max(y0, bot(run))], [dEnd, y0]].map(([d, y]) => [x0 + dir * d, y]);
  return (
    <g>
      <polygon className="back" points={v.P(stringer)} opacity="0.8" />
      {[...Array(risers - 1)].map((_, k) => {
        const i = k + 1, a = (i - 1) * G - nose, b = i * G;
        return <polygon key={i} className={cls} points={v.P([[x0 + dir * a, y0 + i * R], [x0 + dir * b, y0 + i * R], [x0 + dir * b, y0 + i * R - T], [x0 + dir * a, y0 + i * R - T]])} />;
      })}
    </g>
  );
}

// ─── Elevations ──────────────────────────────────────────────────────────────

function StraightElevation({ r, theme }) {
  const { t, L } = useI18n();
  const { nSteps: n, riser: R, going: G, totalRise: rise, totalRun: run, floorThickness: ft, code } = r;
  const slabT = Math.max(ft, 120);
  const left = -Math.max(G, 400) - 300;
  const openStart = Math.min(Math.max(r.openingStart, left), run);
  const v = useView({ minX: left, maxX: run + 700, minY: -50, maxY: rise + 50 }, { focus: { minX: 0, maxX: run, minY: 0, maxY: rise } });
  const { X, Y, P, s } = v;
  const pitchY = x => R + x * R / G;
  const k = Math.max(2, Math.ceil(n / 3));
  return (
    <Frame r={r} view="elevation" v={v} theme={theme}>
      <line className="floor" x1={X(left)} y1={Y(0)} x2={X(run + 700)} y2={Y(0)} />
      <polygon className="slab" points={P(rectPts(run, rise, run + 700, rise - slabT))} />
      {openStart > left && <polygon className="slab" points={P(rectPts(left, rise, openStart, rise - slabT))} />}
      <text className="label" x={X(run + 350)} y={Y(rise) - 8} textAnchor="middle">{t("d_upperFloor")}</text>
      <text className="label" x={X(run + 350)} y={Y(0) - 8} textAnchor="middle">{t("d_lowerFloor")}</text>
      <FlightElev v={v} x0={0} y0={0} risers={n} R={R} G={G} r={r} />
      <line className="pitch" x1={X(-G)} y1={Y(0)} x2={X(run)} y2={Y(rise)} />
      {openStart > 0 && openStart < run && (
        <DimV x={X(openStart)} y1={Y(pitchY(openStart))} y2={Y(rise - ft)} text={`${t("d_headroom")} ${L(code.headroomMin)}`} right />
      )}
      {r.openingLength > 0 && (
        <DimH x1={X(openStart)} x2={X(run)} y={Y(rise) - 26} ref1={Y(rise)} ref2={Y(rise)}
          text={`${t("d_minOpening")} ${L(Math.ceil(r.openingLength / 10) * 10)}`} />
      )}
      <DimV x={X(left) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(run)} text={`${t("d_totalRise")} ${L(rise)}`} />
      <DimH x1={X(0)} x2={X(run)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(0)} text={`${t("d_totalGoing")} ${L(run)}`} below />
      <DimV x={X((k - 1) * G) - 14} y1={Y((k - 1) * R)} y2={Y(k * R)} text={`R ${L(R, { digits: 1 })}`} />
      <DimH x1={X((k - 1) * G)} x2={X(k * G)} y={Y(k * R) - 22} ref1={Y(k * R)} ref2={Y(k * R)} text={`G ${L(G, { digits: 1 })}`} />
      <AngleArc cx={X(-G)} cy={Y(0)} angle={r.angle} r={Math.min(70, G * s * 1.3)} />
      {G * s > 18 && [...Array(n - 1)].map((_, i) => (
        <text key={i} className="num" x={X(i * G + G / 2)} y={Y((i + 1) * R) + 13} textAnchor="middle">{i + 1}</text>
      ))}
    </Frame>
  );
}

function StraightLandingElevation({ r, theme }) {
  const { t, L } = useI18n();
  const { riser: R, going1: g1, going2: g2, totalRise: rise, run1, run2, landingDepth: Ld, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const x2 = run1 + Ld, end = x2 + run2;
  const v = useView({ minX: -500, maxX: end + 600, minY: -50, maxY: rise + 50 }, { focus: { minX: 0, maxX: end, minY: 0, maxY: rise } });
  const { X, Y, P, s } = v;
  return (
    <Frame r={r} view="elevation" v={v} theme={theme}>
      <line className="floor" x1={X(-500)} y1={Y(0)} x2={X(end + 600)} y2={Y(0)} />
      <polygon className="slab" points={P(rectPts(end, rise, end + 600, rise - 200))} />
      <text className="label" x={X(end + 300)} y={Y(rise) - 8} textAnchor="middle">{t("d_upperFloor")}</text>
      <FlightElev v={v} x0={0} y0={0} risers={n1} R={R} G={g1} r={r} />
      <polygon className="landing" points={P(rectPts(run1, H1, x2, H1 - 180))} />
      <text className="label" x={X(run1 + Ld / 2)} y={Y(H1 - 90) + 4} textAnchor="middle">{t("d_landing")}</text>
      <FlightElev v={v} x0={x2} y0={H1} risers={n2} R={R} G={g2} r={r} />
      <line className="pitch" x1={X(-g1)} y1={Y(0)} x2={X(run1)} y2={Y(H1)} />
      <line className="pitch" x1={X(x2 - g2)} y1={Y(H1)} x2={X(end)} y2={Y(rise)} />
      <DimV x={X(-500) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(end)} text={`${t("d_totalRise")} ${L(rise)}`} />
      <DimV x={X(end + 600) - 30} y1={Y(0)} y2={Y(H1)} ref2={X(x2)} text={`${n1} × ${L(R, { digits: 1 })}`} right />
      <DimV x={X(end + 600) - 30} y1={Y(H1)} y2={Y(rise)} ref2={X(end)} text={`${n2} × ${L(R, { digits: 1 })}`} right />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(H1 - 180)} text={`${t("d_flight")} 1 ${L(run1)}`} below />
      <DimH x1={X(run1)} x2={X(x2)} y={Y(0) + 34} ref2={Y(H1 - 180)} text={`${t("d_landing").toLowerCase()} ${L(Ld)}`} below />
      <DimH x1={X(x2)} x2={X(end)} y={Y(0) + 34} ref2={Y(H1)} text={`${t("d_flight")} 2 ${L(run2)}`} below />
      <AngleArc cx={X(-g1)} cy={Y(0)} angle={r.angle} r={Math.min(70, g1 * s * 1.3)} />
    </Frame>
  );
}

function LShapedElevation({ r, theme }) {
  const { t, L } = useI18n();
  const { riser: R, going1: g1, totalRise: rise, run1, landingDepth: Ld, stairWidth: w, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const x2a = run1 + Ld - w, x2b = run1 + Ld;
  const v = useView({ minX: -500, maxX: x2b + 500, minY: -50, maxY: rise + 50 }, { focus: { minX: 0, maxX: x2b, minY: 0, maxY: rise } });
  const { X, Y, P, s } = v;
  return (
    <Frame r={r} view="elevation" v={v} theme={theme}>
      <line className="floor" x1={X(-500)} y1={Y(0)} x2={X(x2b + 500)} y2={Y(0)} />
      <polygon className="back" points={P(rectPts(x2a, H1, x2b, rise))} />
      {[...Array(n2 - 1)].map((_, i) => <line key={i} className="back-line" x1={X(x2a)} x2={X(x2b)} y1={Y(H1 + (i + 1) * R)} y2={Y(H1 + (i + 1) * R)} />)}
      <polygon className="slab" points={P(rectPts(x2a, rise, x2b + 500, rise - 160))} opacity="0.6" />
      <text className="label" x={X((x2a + x2b) / 2)} y={Y((H1 + rise) / 2)} textAnchor="middle">{t("d_flightN", { n: 2 })}</text>
      <text className="num" x={X((x2a + x2b) / 2)} y={Y((H1 + rise) / 2) + 16} textAnchor="middle">{t("d_away")}</text>
      <FlightElev v={v} x0={0} y0={0} risers={n1} R={R} G={g1} r={r} />
      <polygon className="landing" points={P(rectPts(run1, H1, x2b, H1 - 180))} />
      <line className="pitch" x1={X(-g1)} y1={Y(0)} x2={X(run1)} y2={Y(H1)} />
      <text className="label" x={X(run1 + Ld / 2)} y={Y(H1 - 90) + 4} textAnchor="middle">{t("d_landing")}</text>
      <DimV x={X(-500) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(x2a)} text={`${t("d_totalRise")} ${L(rise)}`} />
      <DimV x={X(x2b) + 40} y1={Y(0)} y2={Y(H1)} ref2={X(x2b)} text={`${n1} × ${L(R, { digits: 1 })}`} right />
      <DimV x={X(x2b) + 40} y1={Y(H1)} y2={Y(rise)} ref2={X(x2b)} text={`${n2} × ${L(R, { digits: 1 })}`} right />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(H1 - 180)} text={`${t("d_flight")} 1 ${L(run1)}`} below />
      <DimH x1={X(run1)} x2={X(x2b)} y={Y(0) + 34} ref2={Y(H1 - 180)} text={`${t("d_landing").toLowerCase()} ${L(Ld)}`} below />
      <AngleArc cx={X(-g1)} cy={Y(0)} angle={r.angle} r={Math.min(70, g1 * s * 1.3)} />
    </Frame>
  );
}

function UShapedElevation({ r, theme }) {
  const { t, L } = useI18n();
  const { riser: R, going: G, totalRise: rise, run1, run2, landingDepth: Ld, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const minX = Math.min(0, run1 - run2) - 600;
  const v = useView({ minX, maxX: run1 + Ld + 500, minY: -50, maxY: rise + 50 }, { focus: { minX: Math.min(0, run1 - run2), maxX: run1 + Ld, minY: 0, maxY: rise } });
  const { X, Y, P, s } = v;
  const topX = run1 - run2;
  return (
    <Frame r={r} view="elevation" v={v} theme={theme}>
      <line className="floor" x1={X(minX)} y1={Y(0)} x2={X(run1 + Ld + 500)} y2={Y(0)} />
      <FlightElev v={v} x0={run1} y0={H1} risers={n2} R={R} G={G} dir={-1} r={r} cls="back" />
      <polygon className="slab" points={P(rectPts(minX, rise, topX, rise - 200))} />
      <text className="label" x={X(minX) + 10} y={Y(rise) - 8}>{t("d_upperFloor")}</text>
      <FlightElev v={v} x0={0} y0={0} risers={n1} R={R} G={G} r={r} />
      <polygon className="landing" points={P(rectPts(run1, H1, run1 + Ld, H1 - 180))} />
      <text className="label" x={X(run1 + Ld / 2)} y={Y(H1 - 90) + 4} textAnchor="middle">{t("d_landing")}</text>
      <line className="pitch" x1={X(-G)} y1={Y(0)} x2={X(run1)} y2={Y(H1)} />
      <DimV x={X(minX) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(minX)} text={`${t("d_totalRise")} ${L(rise)}`} />
      <DimV x={X(run1 + Ld) + 40} y1={Y(0)} y2={Y(H1)} ref2={X(run1 + Ld)} text={`${n1} × ${L(R, { digits: 1 })}`} right />
      <DimV x={X(run1 + Ld) + 40} y1={Y(H1)} y2={Y(rise)} ref2={X(run1)} text={`${n2} × ${L(R, { digits: 1 })}`} right />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(H1 - 180)} text={`${t("d_flight")} 1 ${L(run1)}`} below />
      <DimH x1={X(run1)} x2={X(run1 + Ld)} y={Y(0) + 34} ref2={Y(H1 - 180)} text={`${t("d_landing").toLowerCase()} ${L(Ld)}`} below />
      <DimH x1={X(topX)} x2={X(run1)} y={Y(rise) - 26} ref1={Y(rise)} ref2={Y(H1 + R)} text={`${t("d_flight")} 2 ${L(run2)}`} />
      <AngleArc cx={X(-G)} cy={Y(0)} angle={r.angle} r={Math.min(70, G * s * 1.3)} />
    </Frame>
  );
}

/** Winder stairs: section developed (unrolled) along the walkline. */
function DevelopedSection({ r, theme }) {
  const { t, L } = useI18n();
  const { nSteps: n, riser: R, going: G, totalRise: rise, walklineLength: Lw, winder } = r;
  const v = useView({ minX: -Math.max(G, 400) - 300, maxX: Lw + 600, minY: -50, maxY: rise + 50 }, { focus: { minX: 0, maxX: Lw, minY: 0, maxY: rise } });
  const { X, Y, P, s } = v;
  // treads whose narrow end differs from the walkline going are the tapered (winder) treads
  const tapered = winder.narrow.map((g, k) => (Math.abs(g - G) > 1 ? k : -1)).filter(k => k >= 0);
  const zone = tapered.length ? [tapered[0] * G, (tapered[tapered.length - 1] + 1) * G] : null;
  const left = -Math.max(G, 400) - 300;
  return (
    <Frame r={r} view="elevation" v={v} theme={theme}>
      {zone && <rect className="zone" x={X(zone[0])} y={Y(rise + 40)} width={(zone[1] - zone[0]) * s} height={(rise + 40) * s} />}
      {zone && <text className="dim-text" x={X((zone[0] + zone[1]) / 2)} y={Y(rise + 40) + 16} textAnchor="middle">{t("d_winders")}</text>}
      <line className="floor" x1={X(left)} y1={Y(0)} x2={X(Lw + 600)} y2={Y(0)} />
      <polygon className="slab" points={P(rectPts(Lw, rise, Lw + 600, rise - 200))} />
      <text className="label" x={X(Lw + 300)} y={Y(rise) - 8} textAnchor="middle">{t("d_upperFloor")}</text>
      <FlightElev v={v} x0={0} y0={0} risers={n} R={R} G={G} r={r} />
      <line className="pitch" x1={X(-G)} y1={Y(0)} x2={X(Lw)} y2={Y(rise)} />
      <DimV x={X(left) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(Lw)} text={`${t("d_totalRise")} ${L(rise)}`} />
      <DimH x1={X(0)} x2={X(Lw)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(0)} text={`${t("d_walkline")} ${L(Lw)} = ${n - 1} × ${L(G, { digits: 1 })}`} below />
      <AngleArc cx={X(-G)} cy={Y(0)} angle={r.angle} r={Math.min(70, G * s * 1.3)} />
      {G * s > 18 && [...Array(n - 1)].map((_, i) => (
        <text key={i} className="num" x={X(i * G + G / 2)} y={Y((i + 1) * R) + 13} textAnchor="middle">{i + 1}</text>
      ))}
    </Frame>
  );
}

function SpiralElevation({ r, theme }) {
  const { t, L } = useI18n();
  const { riser: R, treads, degPerStep: th, outerRadius: ro, innerRadius: ri, totalRise: rise, treadThickness: T } = r;
  const mirror = r.hand === "left" ? -1 : 1;
  const v = useView({ minX: -ro - 600, maxX: ro + 600, minY: -50, maxY: rise + 1000 }, { focus: { minX: -ro, maxX: ro, minY: 0, maxY: rise } });
  const { X, Y, s } = v;
  const rad = d => d * Math.PI / 180;
  const side = Math.cos(rad(treads * th)) >= 0 ? 1 : -1;
  const treadsGeo = [...Array(treads)].map((_, i) => {
    const a0 = rad(i * th), a1 = rad((i + 1) * th);
    const xs = [ri * Math.cos(a0), ro * Math.cos(a0), ri * Math.cos(a1), ro * Math.cos(a1)];
    for (let k = 0; k <= 8; k++) if (k * Math.PI > a0 && k * Math.PI < a1) xs.push(ro * Math.cos(k * Math.PI));
    return { i, x0: Math.min(...xs), x1: Math.max(...xs), y: (i + 1) * R, depth: mirror * Math.sin((a0 + a1) / 2) };
  }).sort((a, b) => a.depth - b.depth);
  const rail = [...Array(Math.ceil(treads * th / 5) + 1)].map((_, k) => {
    const y = (k * 5 / th) * R + R + 900;
    return `${X(ro * Math.cos(rad(k * 5)))},${Y(Math.min(y, rise + 900))}`;
  });
  return (
    <Frame r={r} view="elevation" v={v} theme={theme}>
      <line className="floor" x1={X(-ro - 600)} y1={Y(0)} x2={X(ro + 600)} y2={Y(0)} />
      <rect className="back" x={X(-ri)} y={Y(rise + 900)} width={2 * ri * s} height={(rise + 900) * s} />
      {treadsGeo.map(g => (
        <rect key={g.i} className={g.depth >= 0 ? "solid" : "back"} x={X(g.x0)} y={Y(g.y)} width={(g.x1 - g.x0) * s} height={Math.max(T * s, 2)} />
      ))}
      <polyline className="thin" points={rail.join(" ")} strokeDasharray="4 3" />
      <polygon className="slab" points={v.P(rectPts(side * ro, rise, side * (ro + 600), rise - 200))} />
      <text className="label" x={X(side * (ro + 300))} y={Y(rise) - 8} textAnchor="middle">{t("d_upperFloor")}</text>
      <text className="label" x={X(-side * ro) + (side > 0 ? -8 : 8)} y={Y(rise + 600)} textAnchor={side > 0 ? "end" : "start"}>{t("d_handrail")}</text>
      <DimV x={X(-ro - 600) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(-ro)} text={`${t("d_totalRise")} ${L(rise)}`} />
      <DimV x={X(ro) + 60} y1={Y(0)} y2={Y(R)} text={`R ${L(R, { digits: 1 })}`} right />
      <DimH x1={X(-ro)} x2={X(ro)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(0)} text={`Ø ${L(2 * ro)}`} below />
    </Frame>
  );
}

// ─── Plans ───────────────────────────────────────────────────────────────────

function treadLines(v, { x0, z0, w, count, G, axis = "x", dir = 1 }) {
  const { X, Y } = v;
  return [...Array(Math.max(0, count))].map((_, i) => {
    const d = (i + 1) * G * dir;
    return axis === "x"
      ? <line key={`${x0}-${z0}-${i}`} className="tread-line" x1={X(x0 + d)} x2={X(x0 + d)} y1={Y(z0)} y2={Y(z0 + w)} />
      : <line key={`${x0}-${z0}-${i}`} className="tread-line" y1={Y(z0 + d)} y2={Y(z0 + d)} x1={X(x0)} x2={X(x0 + w)} />;
  });
}

/** Horizontal dimension placed outside an edge at plan z = zEdge, on the side of decreasing (side −1) or increasing z. */
function PlanDimH({ v, x1, x2, zEdge, side, dist = 32, text }) {
  const yEdge = v.Y(zEdge);
  const sy = side * (v.dirZ ?? 1);
  return <DimH x1={v.X(x1)} x2={v.X(x2)} y={yEdge + sy * dist} ref1={yEdge} ref2={yEdge} text={text} below={sy > 0} />;
}

function StraightPlan({ r, theme }) {
  const { t, L } = useI18n();
  const { going: G, totalRun: run, stairWidth: w, treads } = r;
  const v = usePlanView({ minX: -300, maxX: run + 600, minZ: -300, maxZ: w + 300 }, "right", w, { minX: 0, maxX: run, minZ: 0, maxZ: w });
  const { X, Y, P, s } = v;
  return (
    <Frame r={r} view="plan" v={v} theme={theme}>
      <polygon className="solid" points={P(rectPts(0, 0, run, w))} />
      {treadLines(v, { x0: 0, z0: 0, w, count: treads - 1, G })}
      <polygon className="slab" points={P(rectPts(run, -150, run + 600, w + 150))} opacity="0.6" />
      <text className="label" x={X(run + 300)} y={Y(w / 2) + 4} textAnchor="middle">{t("d_upperFloor")}</text>
      {G * s > 16 && [...Array(treads)].map((_, i) => <text key={i} className="num" x={X(i * G + G / 2)} y={Y(w) - 6} textAnchor="middle">{i + 1}</text>)}
      <OpeningOverlay v={v} r={r} surfaces={r.openingLength > 0 ? [{ pts: rectPts(Math.max(0, r.openingStart), 0, run, w), h: Infinity, landing: true }] : []} />
      <WalkLine pts={[[X(G * 0.3), Y(w / 2)], [X(run - G * 0.3), Y(w / 2)]]} label={t("d_up")} />
      <PlanDimH v={v} x1={0} x2={run} zEdge={w} side={1} dist={36} text={`${t("d_totalGoing")} ${L(run)} = ${treads} × ${L(G, { digits: 1 })}`} />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`${t("d_width")} ${L(w)}`} />
      {r.openingLength > 0 && (
        <PlanDimH v={v} x1={Math.max(r.openingStart, -300)} x2={run} zEdge={0} side={-1} dist={24}
          text={`${t("d_minOpening")} ${L(Math.ceil(r.openingLength / 10) * 10)}`} />
      )}
    </Frame>
  );
}

function StraightLandingPlan({ r, theme }) {
  const { t, L } = useI18n();
  const { going1: g1, going2: g2, run1, run2, landingDepth: Ld, stairWidth: w, treads1: t1, treads2: t2 } = r;
  const x2 = run1 + Ld, end = x2 + run2;
  const v = usePlanView({ minX: -300, maxX: end + 600, minZ: -300, maxZ: w + 300 }, "right", w, { minX: 0, maxX: end, minZ: 0, maxZ: w });
  const { X, Y, P, s } = v;
  return (
    <Frame r={r} view="plan" v={v} theme={theme}>
      <polygon className="solid" points={P(rectPts(0, 0, run1, w))} />
      {treadLines(v, { x0: 0, z0: 0, w, count: t1 - 1, G: g1 })}
      <polygon className="landing" points={P(rectPts(run1, 0, x2, w))} />
      <text className="label" x={X(run1 + Ld / 2)} y={Y(w / 2) - 10} textAnchor="middle">{t("d_landing")}</text>
      <polygon className="solid" points={P(rectPts(x2, 0, end, w))} />
      {treadLines(v, { x0: x2, z0: 0, w, count: t2 - 1, G: g2 })}
      <polygon className="slab" points={P(rectPts(end, -150, end + 600, w + 150))} opacity="0.6" />
      <text className="label" x={X(end + 300)} y={Y(w / 2) + 4} textAnchor="middle">{t("d_upperFloor")}</text>
      <OpeningOverlay v={v} r={r} surfaces={[...flightRects(t1, 0, 0, g1, w, "x", 1, r.treadHeights), { pts: rectPts(run1, 0, x2, w), h: r.landingHeight, landing: true }, ...flightRects(t2, x2, 0, g2, w, "x", 1, r.treadHeights.slice(t1))]} />
      <WalkLine pts={[[X(g1 * 0.3), Y(w / 2)], [X(end - g2 * 0.3), Y(w / 2)]]} label={t("d_up")} />
      <PlanDimH v={v} x1={0} x2={run1} zEdge={0} side={-1} text={`${t1} × ${L(g1, { digits: 1 })}`} />
      <PlanDimH v={v} x1={run1} x2={x2} zEdge={0} side={-1} text={`${t("d_landing").toLowerCase()} ${L(Ld)}`} />
      <PlanDimH v={v} x1={x2} x2={end} zEdge={0} side={-1} text={`${t2} × ${L(g2, { digits: 1 })}`} />
      <PlanDimH v={v} x1={0} x2={end} zEdge={w} side={1} dist={36} text={`${t("d_overall")} ${L(end)}`} />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`${t("d_width")} ${L(w)}`} />
    </Frame>
  );
}

function LShapedPlan({ r, theme }) {
  const { t, L } = useI18n();
  const { going1: g1, going2: g2, run1, run2, landingDepth: Ld, stairWidth: w, treads1: t1, treads2: t2 } = r;
  const x2a = run1 + Ld - w;
  const v = usePlanView({ minX: -300, maxX: run1 + Ld + 380, minZ: -300, maxZ: w + run2 + 600 }, r.hand, w, { minX: 0, maxX: run1 + Ld, minZ: 0, maxZ: w + run2 });
  const { X, Y, P, s } = v;
  return (
    <Frame r={r} view="plan" v={v} theme={theme}>
      <polygon className="solid" points={P(rectPts(0, 0, run1, w))} />
      {treadLines(v, { x0: 0, z0: 0, w, count: t1 - 1, G: g1 })}
      <polygon className="landing" points={P(rectPts(run1, 0, run1 + Ld, w))} />
      <text className="label" x={X(run1 + Ld / 2)} y={Y(w / 2) + 4} textAnchor="middle">{t("d_landing")}</text>
      <polygon className="solid" points={P(rectPts(x2a, w, x2a + w, w + run2))} />
      {treadLines(v, { x0: x2a, z0: w, w, count: t2 - 1, G: g2, axis: "z" })}
      <polygon className="slab" points={P(rectPts(x2a - 150, w + run2, x2a + w + 150, w + run2 + 450))} opacity="0.6" />
      <text className="label" x={X(x2a + w / 2)} y={Y(w + run2 + 260) + 4} textAnchor="middle">{t("d_upperFloor")}</text>
      <OpeningOverlay v={v} r={r} surfaces={[...flightRects(t1, 0, 0, g1, w, "x", 1, r.treadHeights), { pts: rectPts(run1, 0, run1 + Ld, w), h: r.landingHeight, landing: true }, ...flightRects(t2, x2a, w, g2, w, "z", 1, r.treadHeights.slice(t1))]} />
      <WalkLine pts={[[X(g1 * 0.3), Y(w / 2)], [X(x2a + w / 2), Y(w / 2)], [X(x2a + w / 2), Y(w + run2 - g2 * 0.3)]]} label={t("d_up")} />
      <PlanDimH v={v} x1={0} x2={run1} zEdge={0} side={-1} text={`${t1} × ${L(g1, { digits: 1 })} = ${L(run1)}`} />
      <PlanDimH v={v} x1={run1} x2={run1 + Ld} zEdge={0} side={-1} text={`${t("d_landing").toLowerCase()} ${L(Ld)}`} />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`${t("d_width")} ${L(w)}`} />
      <DimV x={X(run1 + Ld) + 36} y1={Y(w)} y2={Y(w + run2)} ref1={X(run1 + Ld)} ref2={X(run1 + Ld)} text={`${t2} × ${L(g2, { digits: 1 })} = ${L(run2)}`} right />
    </Frame>
  );
}

function UShapedPlan({ r, theme }) {
  const { t, L } = useI18n();
  const { going: G, run1, run2, landingDepth: Ld, stairWidth: w, wellGap: gap, treads1: t1, treads2: t2 } = r;
  const W = 2 * w + gap, z2 = w + gap, x2a = run1 - run2;
  const v = usePlanView({ minX: Math.min(0, x2a) - 600, maxX: run1 + Ld + 380, minZ: -300, maxZ: W + 300 }, r.hand, w, { minX: Math.min(0, x2a), maxX: run1 + Ld, minZ: 0, maxZ: W });
  const { X, Y, P, s } = v;
  return (
    <Frame r={r} view="plan" v={v} theme={theme}>
      <polygon className="solid" points={P(rectPts(0, 0, run1, w))} />
      {treadLines(v, { x0: 0, z0: 0, w, count: t1 - 1, G })}
      <polygon className="landing" points={P(rectPts(run1, 0, run1 + Ld, W))} />
      <text className="label" x={X(run1 + Ld / 2)} y={Y(W / 2) + 4} textAnchor="middle">{t("d_landing")}</text>
      <polygon className="solid" points={P(rectPts(x2a, z2, run1, W))} />
      {treadLines(v, { x0: run1, z0: z2, w, count: t2 - 1, G, dir: -1 })}
      <polygon className="slab" points={P(rectPts(x2a - 600, z2 - 100, x2a, W + 100))} opacity="0.6" />
      <text className="label" x={X(x2a - 300)} y={Y(z2 + w / 2) + 4} textAnchor="middle">{t("d_upperFloor")}</text>
      <OpeningOverlay v={v} r={r} surfaces={[...flightRects(t1, 0, 0, G, w, "x", 1, r.treadHeights), { pts: rectPts(run1, 0, run1 + Ld, W), h: r.landingHeight, landing: true }, ...flightRects(t2, run1, z2, G, w, "x", -1, r.treadHeights.slice(t1))]} />
      <WalkLine label={t("d_up")} pts={[
        [X(G * 0.3), Y(w / 2)], [X(run1 + Ld / 2), Y(w / 2)], [X(run1 + Ld / 2), Y(z2 + w / 2)], [X(x2a + G * 0.3), Y(z2 + w / 2)],
      ]} />
      <PlanDimH v={v} x1={0} x2={run1} zEdge={0} side={-1} text={`${t1} × ${L(G, { digits: 1 })} = ${L(run1)}`} />
      <PlanDimH v={v} x1={run1} x2={run1 + Ld} zEdge={0} side={-1} text={`${t("d_landing").toLowerCase()} ${L(Ld)}`} />
      <PlanDimH v={v} x1={x2a} x2={run1} zEdge={W} side={1} dist={36} text={`${t2} × ${L(G, { digits: 1 })} = ${L(run2)}`} />
      <DimV x={X(run1 + Ld) + 36} y1={Y(0)} y2={Y(W)} ref1={X(run1 + Ld)} ref2={X(run1 + Ld)} text={`${t("d_overall")} ${L(W)}`} right />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`${t("d_width")} ${L(w)}`} />
      {gap > 0 && <text className="num" x={X(run1 * 0.5)} y={Y(w + gap / 2) + 4} textAnchor="middle">{t("d_well")} {L(gap)}</text>}
    </Frame>
  );
}

function WinderPlan({ r, theme }) {
  const { t, L } = useI18n();
  const { stairWidth: w, winder: sol, overall1: X1, overall2: Z1, type } = r;
  const isL = type === "lwinder";
  const A = X1 - w;
  const bounds = isL
    ? { minX: -300, maxX: X1 + 380, minZ: -300, maxZ: Z1 + 600 }
    : { minX: -700, maxX: X1 + 380, minZ: -300, maxZ: Z1 + 300 };
  const v = usePlanView(bounds, r.hand, w, { minX: 0, maxX: X1, minZ: 0, maxZ: Z1 });
  const { X, Y, P, s } = v;
  const walk = sol.walkSamples;
  const walkPts = walk.slice(Math.round(walk.length * 0.02), Math.round(walk.length * 0.98)).map(([x, z]) => [X(x), Y(z)]);
  const slab = isL ? rectPts(A - 150, Z1, X1 + 150, Z1 + 450) : rectPts(-600, w + r.wellGap - 100, 0, Z1 + 100);
  const slabLabel = isL ? [A + w / 2, Z1 + 260] : [-300, w + r.wellGap + w / 2];
  return (
    <Frame r={r} view="plan" v={v} theme={theme}>
      {sol.polys.map((poly, k) => <polygon key={k} className="solid" points={P(poly)} />)}
      <polygon className="slab" points={P(slab)} opacity="0.6" />
      <text className="label" x={X(slabLabel[0])} y={Y(slabLabel[1]) + 4} textAnchor="middle">{t("d_upperFloor")}</text>
      {sol.innerLineSamples && <polyline className="inner-line" points={sol.innerLineSamples.map(([x, z]) => `${X(x)},${Y(z)}`).join(" ")} />}
      {r.going * s > 16 && sol.lines.slice(1).map((b, k) => {
        // number each tread between the walkline and the outer edge
        const a = sol.lines[k];
        const wx = (a.walk[0] + b.walk[0]) / 2, wz = (a.walk[1] + b.walk[1]) / 2;
        const ox = (a.outer[0] + b.outer[0]) / 2, oz = (a.outer[1] + b.outer[1]) / 2;
        return <text key={k} className="num" x={X(wx + (ox - wx) * 0.5)} y={Y(wz + (oz - wz) * 0.5) + 4} textAnchor="middle">{k + 1}</text>;
      })}
      <OpeningOverlay v={v} r={r} surfaces={sol.polys.map((pts, k) => ({ pts, h: r.treadHeights[k] }))} />
      <WalkLine pts={walkPts} label={t("d_up")} />
      <PlanDimH v={v} x1={0} x2={X1} zEdge={0} side={-1} text={`${t("d_overall")} ${L(X1)}`} />
      <DimV x={X(X1) + 36} y1={Y(0)} y2={Y(Z1)} ref1={X(X1)} ref2={X(X1)} text={`${t("d_overall")} ${L(Z1)}`} right />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`${t("d_width")} ${L(w)}`} />
      {!isL && r.wellGap > 0 && <text className="num" x={X(A * 0.4)} y={Y(w + r.wellGap / 2) + 4} textAnchor="middle">{t("d_well")} {L(r.wellGap)}</text>}
    </Frame>
  );
}

function SpiralPlan({ r, theme }) {
  const { t, L } = useI18n();
  const { treads, degPerStep: th, outerRadius: ro, innerRadius: ri, walklineRadius: rw } = r;
  const v = useView({ minX: -ro - 250, maxX: ro + 250, minY: -ro - 250, maxY: ro + 250 }, { yUp: false, focus: { minX: -ro, maxX: ro, minY: -ro, maxY: ro } });
  const { X, Y, s } = v;
  const m = r.hand === "left" ? -1 : 1;
  const cx = X(0), cy = Y(0);
  const pol = (rr, deg) => [cx + rr * s * Math.cos(deg * Math.PI / 180), cy + m * rr * s * Math.sin(deg * Math.PI / 180)];
  const sweep = m > 0 ? 1 : 0;
  const sector = (a0, a1) => {
    const large = a1 - a0 > 180 ? 1 : 0;
    const [p1, p2, p3, p4] = [pol(ri, a0), pol(ro, a0), pol(ro, a1), pol(ri, a1)];
    return `M ${p1} L ${p2} A ${ro * s} ${ro * s} 0 ${large} ${sweep} ${p3} L ${p4} A ${ri * s} ${ri * s} 0 ${large} ${1 - sweep} ${p1} Z`;
  };
  const start = -90 * m;
  const total = treads * th;
  const landSpan = Math.max(90, th);
  const underLanding = i => i * th + 360 >= total - 1e-6 && (i + 1) * th + 360 <= total + landSpan + 1e-6;
  const covered = i => (i + 1) * th <= total - 360 + 1e-6 || underLanding(i);
  const walkEnd = Math.min(total, 340);
  const walkPts = [...Array(41)].map((_, k) => pol(rw, start + th * 0.3 + (walkEnd - th * 0.3) * k / 40));
  const landLabel = pol((ri + ro) / 2, start + total + landSpan / 2);
  return (
    <Frame r={r} view="plan" v={v} theme={theme}>
      <circle className="thin" cx={cx} cy={cy} r={ro * s} />
      {[...Array(treads)].map((_, i) => <path key={i} d={sector(start + i * th, start + (i + 1) * th)} className={covered(i) ? "back" : "solid"} />)}
      <path d={sector(start + total, start + total + landSpan)} className="landing" />
      <text className="label" x={landLabel[0]} y={landLabel[1] + 4} textAnchor="middle">{t("d_landing")}</text>
      <circle className="solid" cx={cx} cy={cy} r={ri * s} />
      <circle className="pitch" cx={cx} cy={cy} r={rw * s} />
      {[...Array(treads)].map((_, i) => {
        if (covered(i)) return null;
        const [x, y] = pol(ro - 70, start + (i + 0.5) * th);
        return <text key={i} className="num" x={x} y={y + 4} textAnchor="middle">{i + 1}</text>;
      })}
      <WalkLine pts={walkPts} label={t("d_up")} />
      <DimH x1={X(-ro)} x2={X(ro)} y={Y(ro) + 40} ref1={cy} ref2={cy} text={`Ø ${L(2 * ro)}`} below />
      {[
        `${th.toFixed(1)}° ${t("d_perTread")} · ${total.toFixed(0)}° ${t("d_total")}`,
        `${t("d_walkline")} r ${L(rw)}`,
        `${t("d_column")} Ø ${L(2 * ri)}`,
      ].map((line, i) => <text key={i} className="dim-text" x={X(ro) + 40} y={Y(-ro) + 14 + i * 20}>{line}</text>)}
    </Frame>
  );
}

// ─── Entry ───────────────────────────────────────────────────────────────────

const VIEWS = {
  straight:        { elevation: StraightElevation, plan: StraightPlan },
  straightLanding: { elevation: StraightLandingElevation, plan: StraightLandingPlan },
  lshaped:         { elevation: LShapedElevation, plan: LShapedPlan },
  lwinder:         { elevation: DevelopedSection, plan: WinderPlan },
  ushaped:         { elevation: UShapedElevation, plan: UShapedPlan },
  uwinder:         { elevation: DevelopedSection, plan: WinderPlan },
  spiral:          { elevation: SpiralElevation, plan: SpiralPlan },
};

/**
 * print: { paper: "A4" | "A3", scale: N | "auto" } renders at a true scale for that paper;
 * omit for the on-screen drawing (scaled to fit).
 */
export default function Blueprint2D({ result, viewMode = "elevation", theme = "dark", print = null }) {
  const ctx = { print: print ? { ...print, k: PAPER_WIDTH[print.paper] / VB_W } : null };
  return (
    <DrawingContext.Provider value={ctx}>
      <Drawing result={result} viewMode={viewMode} theme={theme} />
    </DrawingContext.Provider>
  );
}

function Drawing({ result, viewMode, theme }) {
  const { t } = useI18n();
  if (!result) {
    return (
      <Frame theme={theme}>
        <text x={VB_W / 2} y={VB_H / 2 - 10} textAnchor="middle" style={{ fontSize: 16, fill: "var(--muted)" }}>{t("d_empty")}</text>
        <text x={VB_W / 2} y={VB_H / 2 + 16} textAnchor="middle" style={{ fontSize: 13, fill: "var(--muted)" }}>{t("d_empty2")}</text>
      </Frame>
    );
  }
  const View = VIEWS[result.type]?.[viewMode] ?? StraightElevation;
  return <View r={result} theme={theme} />;
}
