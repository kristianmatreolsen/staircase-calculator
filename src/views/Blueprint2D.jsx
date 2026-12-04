import { fmt } from "../utils/calculations.js";
import { STAIR_TYPES } from "../config/buildingCodes.js";

// ─── Canvas ──────────────────────────────────────────────────────────────────
// ViewBox units ≈ CSS px at typical sizes. Geometry is given in mm and scaled to fit.

const VB_W = 1000, VB_H = 640;
const AREA = { x0: 90, x1: 910, y0: 60, y1: 470 };   // drawing area (dims may extend into margins)
const TITLE_Y = 560;

// Styles live inside the SVG so they survive PNG export; print switches to a paper palette.
const STYLE = `
.bp { --bg:#0b1622; --grid:#13243a; --ink:#dbe7f3; --muted:#8aa3bc; --solid:#173452; --solid-edge:#5bb8f5;
      --back:#11253b; --back-edge:#3d7fae; --landing:#1d3d5c; --slab:#20364d; --dim:#f2a93b; --walk:#3ccb7f;
      --ok:#3ccb7f; --fail:#f26d6d; --title-bg:#0f1e2e; --title-edge:#1f3650; }
@media print { .bp { --bg:#ffffff; --grid:#eef2f6; --ink:#111; --muted:#555; --solid:#dce9f5; --solid-edge:#0d3b66;
      --back:#eef3f8; --back-edge:#6c8aa6; --landing:#c9dced; --slab:#e5e5e5; --dim:#b35c00; --walk:#147a3f;
      --ok:#147a3f; --fail:#b3261e; --title-bg:#fff; --title-edge:#999; } }
.bp text { font-family: "JetBrains Mono", ui-monospace, Consolas, monospace; fill: var(--ink); }
.bp .bg { fill: var(--bg); }
.bp .grid { stroke: var(--grid); stroke-width: 1; }
.bp .solid { fill: var(--solid); stroke: var(--solid-edge); stroke-width: 1.6; stroke-linejoin: round; }
.bp .back { fill: var(--back); stroke: var(--back-edge); stroke-width: 1.2; stroke-linejoin: round; }
.bp .tread-line { stroke: var(--solid-edge); stroke-width: 1; }
.bp .back-line { stroke: var(--back-edge); stroke-width: 0.9; }
.bp .landing { fill: var(--landing); stroke: var(--solid-edge); stroke-width: 1.6; }
.bp .slab { fill: url(#bp-hatch); stroke: var(--muted); stroke-width: 1.2; }
.bp .floor { stroke: var(--muted); stroke-width: 1.6; }
.bp .thin { stroke: var(--muted); stroke-width: 1; fill: none; }
.bp .pitch { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 8 5; fill: none; }
.bp .dim { stroke: var(--dim); stroke-width: 1; fill: none; }
.bp .dim-text { fill: var(--dim); font-size: 13px; }
.bp .walk { stroke: var(--walk); stroke-width: 1.5; fill: none; }
.bp .walk-text { fill: var(--walk); font-size: 13px; font-weight: 600; }
.bp .label { fill: var(--muted); font-size: 12px; letter-spacing: .06em; }
.bp .num { fill: var(--muted); font-size: 10.5px; }
.bp .title-bg { fill: var(--title-bg); stroke: var(--title-edge); stroke-width: 1; }
.bp .t-title { font-size: 15px; font-weight: 700; letter-spacing: .04em; }
.bp .t-sub { fill: var(--muted); font-size: 12px; }
.bp .t-key { font-size: 13px; }
.bp .ok { fill: var(--ok); font-weight: 700; font-size: 14px; }
.bp .fail { fill: var(--fail); font-weight: 700; font-size: 14px; }
`;

/** Fit a mm bounding box into the drawing area. Returns screen mapping helpers. */
function makeView(b, { yUp = true } = {}) {
  const w = Math.max(b.maxX - b.minX, 1), h = Math.max(b.maxY - b.minY, 1);
  const s = Math.min((AREA.x1 - AREA.x0) / w, (AREA.y1 - AREA.y0) / h);
  const ox = AREA.x0 + ((AREA.x1 - AREA.x0) - w * s) / 2;
  const oy = AREA.y0 + ((AREA.y1 - AREA.y0) - h * s) / 2;
  const X = x => ox + (x - b.minX) * s;
  const Y = yUp ? y => oy + (b.maxY - y) * s : y => oy + (y - b.minY) * s;
  const P = pts => pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
  return { s, X, Y, P };
}

const textW = (str, size = 13) => str.length * size * 0.62;

// ─── Primitives ──────────────────────────────────────────────────────────────

function Tick({ x, y }) {
  return <line className="dim" x1={x - 4} y1={y + 4} x2={x + 4} y2={y - 4} strokeWidth="1.4" />;
}

/** Horizontal dimension. Extension lines run from refY1/refY2 to the dimension line at y. */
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

/** Vertical dimension at x. Text is rotated along the line, on the left unless `right`. */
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
      <text className="dim-text" x={lx} y={ly}>{fmt(angle)}°</text>
    </g>
  );
}

function Arrow({ x, y, angle, cls = "walk" }) {
  const a = angle, L = 10, W = 5;
  const bx = x - L * Math.cos(a), by = y - L * Math.sin(a);
  const p1 = [bx + W * Math.sin(a), by - W * Math.cos(a)];
  const p2 = [bx - W * Math.sin(a), by + W * Math.cos(a)];
  return <polygon points={`${x},${y} ${p1} ${p2}`} style={{ fill: `var(--${cls === "walk" ? "walk" : "dim"})` }} />;
}

/** Walking line: start circle, polyline, arrow head and "UP" label. */
function WalkLine({ pts }) {
  if (pts.length < 2) return null;
  const [lx, ly] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const ang = Math.atan2(ly - py, lx - px);
  return (
    <g>
      <circle cx={pts[0][0]} cy={pts[0][1]} r="4" className="walk" />
      <polyline className="walk" points={pts.map(p => p.join(",")).join(" ")} />
      <Arrow x={lx} y={ly} angle={ang} />
      <text className="walk-text" x={pts[0][0] + 8} y={pts[0][1] - 8}>UP</text>
    </g>
  );
}

function ScaleBar({ s }) {
  // pick a "nice" length that is 80–200 px long
  const opts = [100, 200, 250, 500, 1000, 2000, 5000];
  const len = opts.find(l => l * s >= 80) ?? 5000;
  const px = len * s, x = AREA.x0 - 60, y = TITLE_Y - 22;
  return (
    <g>
      <line className="thin" x1={x} y1={y} x2={x + px} y2={y} strokeWidth="2" />
      <line className="thin" x1={x} y1={y - 5} x2={x} y2={y + 5} />
      <line className="thin" x1={x + px / 2} y1={y - 3} x2={x + px / 2} y2={y + 3} />
      <line className="thin" x1={x + px} y1={y - 5} x2={x + px} y2={y + 5} />
      <text className="num" x={x + px + 6} y={y + 4}>{len >= 1000 ? `${len / 1000} m` : `${len} mm`}</text>
    </g>
  );
}

function TitleBlock({ result, view }) {
  const failed = result.checks.filter(c => !c.pass && c.level === "required").length;
  const title = `${STAIR_TYPES[result.type].label.toUpperCase()} STAIR — ${view === "plan" ? "PLAN" : "ELEVATION"}`;
  const key = `${result.nSteps} risers × ${fmt(result.riser)} mm · ${result.treads} treads · going ${fmt(result.going)} mm · ${fmt(result.angle)}° · 2R+G ${fmt(result.formula, 0)} mm`;
  return (
    <g>
      <rect className="title-bg" x={20} y={TITLE_Y} width={VB_W - 40} height={62} rx={6} />
      <text className="t-title" x={36} y={TITLE_Y + 24}>{title}</text>
      <text className="t-sub" x={36} y={TITLE_Y + 46}>{result.code.citation} · all dimensions in mm</text>
      <text className="t-key" x={VB_W - 36} y={TITLE_Y + 24} textAnchor="end">{key}</text>
      <text className={failed ? "fail" : "ok"} x={VB_W - 36} y={TITLE_Y + 47} textAnchor="end">
        {failed ? `✗ ${failed} code violation${failed > 1 ? "s" : ""}` : "✓ Code compliant"}
      </text>
    </g>
  );
}

function Frame({ children, result, view, s }) {
  return (
    <svg className="bp" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label={result ? `${result.type} stair ${view}` : "Blueprint"}>
      <style>{STYLE}</style>
      <defs>
        <pattern id="bp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" style={{ fill: "var(--slab)" }} />
          <line x1="0" y1="0" x2="0" y2="8" style={{ stroke: "var(--muted)", strokeWidth: 0.8 }} />
        </pattern>
      </defs>
      <rect className="bg" width={VB_W} height={VB_H} />
      {[...Array(Math.ceil(VB_W / 40))].map((_, i) => <line key={`v${i}`} className="grid" x1={i * 40} y1={0} x2={i * 40} y2={TITLE_Y - 8} />)}
      {[...Array(Math.ceil((TITLE_Y - 8) / 40))].map((_, i) => <line key={`h${i}`} className="grid" x1={0} y1={i * 40} x2={VB_W} y2={i * 40} />)}
      {children}
      {s && <ScaleBar s={s} />}
      {result && <TitleBlock result={result} view={view} />}
    </svg>
  );
}

// ─── Shared shapes ───────────────────────────────────────────────────────────

/** Elevation profile of a flight: points from the bottom of the first riser up to the top of the last riser. */
function flightProfile(x0, y0, risers, R, G, dir = 1) {
  const pts = [[x0, y0]];
  for (let i = 1; i <= risers; i++) {
    const x = x0 + dir * (i - 1) * G;
    pts.push([x, y0 + i * R]);
    if (i < risers) pts.push([x + dir * G, y0 + i * R]);
  }
  return pts;
}

/** Closed section of a flight with a waist (soffit) parallel to the pitch line. */
function flightSection(x0, y0, risers, R, G, dir = 1, waist = 150) {
  const prof = flightProfile(x0, y0, risers, R, G, dir);
  const tan = R / G, cos = Math.cos(Math.atan(tan));
  // soffit: y = y0 + R + |x − x0|·tan − waist / cos
  const run = (risers - 1) * G;
  const soffitAt = d => y0 + R + d * tan - waist / cos;
  const dStart = Math.max(0, (waist / cos - R) / tan);
  const top = prof[prof.length - 1];
  return [...prof, [top[0], Math.max(y0, soffitAt(run))], [x0 + dir * dStart, y0]];
}

// ─── Elevations ──────────────────────────────────────────────────────────────

function StraightElevation({ r }) {
  const { nSteps: n, riser: R, going: G, totalRise: rise, totalRun: run, floorThickness: ft, code } = r;
  const slabT = Math.max(ft, 120);
  const openStart = Math.min(Math.max(r.openingStart, -G), run);
  const v = makeView({ minX: -Math.max(G, 400) - 300, maxX: run + 700, minY: -50, maxY: rise + 50 });
  const { X, Y, P, s } = v;
  const sec = flightSection(0, 0, n, R, G);
  const pitchX0 = -G, headroomX = openStart;
  const pitchY = x => R + x * R / G;
  const k = Math.max(2, Math.ceil(n / 3)); // step used for the R / G detail dimensions

  return (
    <Frame result={r} view="elevation" s={s}>
      {/* floors */}
      <line className="floor" x1={X(-Math.max(G, 400) - 300)} y1={Y(0)} x2={X(run + 700)} y2={Y(0)} />
      <polygon className="slab" points={P([[run, rise], [run + 700, rise], [run + 700, rise - slabT], [run, rise - slabT]])} />
      {openStart > -Math.max(G, 400) - 300 && (
        <polygon className="slab" points={P([[-Math.max(G, 400) - 300, rise], [openStart, rise], [openStart, rise - slabT], [-Math.max(G, 400) - 300, rise - slabT]])} />
      )}
      <text className="label" x={X(run + 350)} y={Y(rise) - 8} textAnchor="middle">UPPER FLOOR</text>
      <text className="label" x={X(-Math.max(G, 400) - 280)} y={Y(0) - 8}>LOWER FLOOR</text>

      {/* stair */}
      <polygon className="solid" points={P(sec)} />
      <line className="pitch" x1={X(pitchX0)} y1={Y(0)} x2={X(run)} y2={Y(rise)} />

      {/* headroom */}
      {headroomX > 0 && headroomX < run && (
        <DimV x={X(headroomX)} y1={Y(pitchY(headroomX))} y2={Y(rise - ft)} text={`headroom ${fmt(code.headroomMin, 0)}`} right />
      )}
      {r.openingLength > 0 && (
        <DimH x1={X(Math.max(openStart, -Math.max(G, 400) - 300))} x2={X(run)} y={Y(rise) - 26} ref1={Y(rise)} ref2={Y(rise)}
          text={`min. opening ${fmt(Math.ceil(r.openingLength / 10) * 10, 0)}`} />
      )}

      {/* dimensions */}
      <DimV x={X(-Math.max(G, 400) - 300) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(run)} text={`total rise ${fmt(rise, 0)}`} />
      <DimH x1={X(0)} x2={X(run)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(0)} text={`total going ${fmt(run, 0)}`} below />
      <DimV x={X((k - 1) * G) - 14} y1={Y((k - 1) * R)} y2={Y(k * R)} text={`R ${fmt(R)}`} />
      <DimH x1={X((k - 1) * G)} x2={X(k * G)} y={Y(k * R) - 22} ref1={Y(k * R)} ref2={Y(k * R)} text={`G ${fmt(G)}`} />
      <AngleArc cx={X(pitchX0)} cy={Y(0)} angle={r.angle} r={Math.min(70, G * s * 1.3)} />

      {/* riser numbers */}
      {G * s > 18 && [...Array(n - 1)].map((_, i) => (
        <text key={i} className="num" x={X(i * G + G / 2)} y={Y((i + 1) * R) + 13} textAnchor="middle">{i + 1}</text>
      ))}
    </Frame>
  );
}

function LShapedElevation({ r }) {
  const { riser: R, going1: g1, totalRise: rise, run1, landingDepth: L, stairWidth: w, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const x2a = run1 + L - w, x2b = run1 + L;
  const v = makeView({ minX: -500, maxX: run1 + L + 500, minY: -50, maxY: rise + 50 });
  const { X, Y, P, s } = v;
  const sec = flightSection(0, 0, n1, R, g1);
  const slabT = 160;

  return (
    <Frame result={r} view="elevation" s={s}>
      <line className="floor" x1={X(-500)} y1={Y(0)} x2={X(run1 + L + 500)} y2={Y(0)} />
      {/* flight 2 seen end-on (runs away from the viewer) */}
      <rect className="back" x={X(x2a)} y={Y(rise)} width={(x2b - x2a) * s} height={(rise - H1) * s} />
      {[...Array(n2 - 1)].map((_, i) => (
        <line key={i} className="back-line" x1={X(x2a)} x2={X(x2b)} y1={Y(H1 + (i + 1) * R)} y2={Y(H1 + (i + 1) * R)} />
      ))}
      <polygon className="slab" points={P([[x2a, rise], [run1 + L + 500, rise], [run1 + L + 500, rise - slabT], [x2a, rise - slabT]])} opacity="0.6" />
      <text className="label" x={X((x2a + x2b) / 2)} y={Y((H1 + rise) / 2)} textAnchor="middle">FLIGHT 2 →</text>
      {/* flight 1 + landing */}
      <polygon className="solid" points={P(sec)} />
      <polygon className="landing" points={P([[run1, H1], [run1 + L, H1], [run1 + L, H1 - 180], [run1, H1 - 180]])} />
      <line className="pitch" x1={X(-g1)} y1={Y(0)} x2={X(run1)} y2={Y(H1)} />
      <text className="label" x={X(run1 + L / 2)} y={Y(H1 - 90) + 4} textAnchor="middle">LANDING</text>
      {/* dims */}
      <DimV x={X(-500) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(x2a)} text={`total rise ${fmt(rise, 0)}`} />
      <DimV x={X(run1 + L) + 40} y1={Y(0)} y2={Y(H1)} ref2={X(run1 + L)} text={`${n1} × ${fmt(R)} = ${fmt(H1, 0)}`} right />
      <DimV x={X(run1 + L) + 40} y1={Y(H1)} y2={Y(rise)} ref2={X(x2b)} text={`${n2} × ${fmt(R)}`} right />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(H1 - 180)} text={`flight 1 ${fmt(run1, 0)}`} below />
      <DimH x1={X(run1)} x2={X(run1 + L)} y={Y(0) + 34} ref2={Y(H1 - 180)} text={`landing ${fmt(L, 0)}`} below />
      <AngleArc cx={X(-g1)} cy={Y(0)} angle={r.angle} r={Math.min(70, g1 * s * 1.3)} />
    </Frame>
  );
}

function UShapedElevation({ r }) {
  const { riser: R, going: G, totalRise: rise, run1, run2, landingDepth: L, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const minX = Math.min(0, run1 - run2) - 600;
  const v = makeView({ minX, maxX: run1 + L + 500, minY: -50, maxY: rise + 50 });
  const { X, Y, P, s } = v;
  const sec1 = flightSection(0, 0, n1, R, G);
  const sec2 = flightSection(run1, H1, n2, R, G, -1);
  const topX = run1 - run2;

  return (
    <Frame result={r} view="elevation" s={s}>
      <line className="floor" x1={X(minX)} y1={Y(0)} x2={X(run1 + L + 500)} y2={Y(0)} />
      {/* flight 2 (behind) */}
      <polygon className="back" points={P(sec2)} />
      <polygon className="slab" points={P([[minX, rise], [topX, rise], [topX, rise - 200], [minX, rise - 200]])} />
      <text className="label" x={X(minX) + 10} y={Y(rise) - 8}>UPPER FLOOR</text>
      {/* flight 1 + landing (front) */}
      <polygon className="solid" points={P(sec1)} />
      <polygon className="landing" points={P([[run1, H1], [run1 + L, H1], [run1 + L, H1 - 180], [run1, H1 - 180]])} />
      <text className="label" x={X(run1 + L / 2)} y={Y(H1 - 90) + 4} textAnchor="middle">LANDING</text>
      <line className="pitch" x1={X(-G)} y1={Y(0)} x2={X(run1)} y2={Y(H1)} />
      {/* dims */}
      <DimV x={X(minX) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(0)} ref2={X(minX)} text={`total rise ${fmt(rise, 0)}`} />
      <DimV x={X(run1 + L) + 40} y1={Y(0)} y2={Y(H1)} ref2={X(run1 + L)} text={`${n1} × ${fmt(R)} = ${fmt(H1, 0)}`} right />
      <DimV x={X(run1 + L) + 40} y1={Y(H1)} y2={Y(rise)} ref2={X(run1)} text={`${n2} × ${fmt(R)}`} right />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(H1 - 180)} text={`flight 1 ${fmt(run1, 0)}`} below />
      <DimH x1={X(run1)} x2={X(run1 + L)} y={Y(0) + 34} ref2={Y(H1 - 180)} text={`landing ${fmt(L, 0)}`} below />
      <DimH x1={X(topX)} x2={X(run1)} y={Y(rise) - 26} ref1={Y(rise)} ref2={Y(H1 + R)} text={`flight 2 ${fmt(run2, 0)}`} />
      <AngleArc cx={X(-G)} cy={Y(0)} angle={r.angle} r={Math.min(70, G * s * 1.3)} />
    </Frame>
  );
}

function SpiralElevation({ r }) {
  const { riser: R, treads, degPerStep: th, outerRadius: ro, innerRadius: ri, totalRise: rise } = r;
  const T = 40;
  const v = makeView({ minX: -ro - 600, maxX: ro + 600, minY: -50, maxY: rise + 1000 });
  const side = Math.cos(treads * th * Math.PI / 180) >= 0 ? 1 : -1; // the stair arrives on this side
  const { X, Y, s } = v;
  const rad = d => d * Math.PI / 180;
  const treadsGeo = [...Array(treads)].map((_, i) => {
    const a0 = rad(i * th), a1 = rad((i + 1) * th);
    const xs = [ri * Math.cos(a0), ro * Math.cos(a0), ri * Math.cos(a1), ro * Math.cos(a1)];
    // the arc may pass through angle 0 or π where x is extreme
    for (const k of [0, Math.PI, 2 * Math.PI, 3 * Math.PI, 4 * Math.PI]) {
      if (k > a0 && k < a1) xs.push(ro * Math.cos(k));
    }
    const depth = Math.sin((a0 + a1) / 2); // > 0 = in front
    return { i, x0: Math.min(...xs), x1: Math.max(...xs), y: (i + 1) * R, depth };
  }).sort((a, b) => a.depth - b.depth);
  const rail = [...Array(Math.ceil(treads * th / 5) + 1)].map((_, k) => {
    const a = rad(k * 5);
    const y = (k * 5 / th) * R + R + 900;
    return [X(ro * Math.cos(a)), Y(Math.min(y, rise + 900))];
  });

  return (
    <Frame result={r} view="elevation" s={s}>
      <line className="floor" x1={X(-ro - 600)} y1={Y(0)} x2={X(ro + 600)} y2={Y(0)} />
      <rect className="back" x={X(-ri)} y={Y(rise + 900)} width={2 * ri * s} height={(rise + 900) * s} />
      {treadsGeo.map(t => (
        <rect key={t.i} className={t.depth >= 0 ? "solid" : "back"} x={X(t.x0)} y={Y(t.y)} width={(t.x1 - t.x0) * s} height={Math.max(T * s, 2)} />
      ))}
      <polyline className="thin" points={rail.map(([x, y]) => `${x},${y}`).join(" ")} strokeDasharray="4 3" />
      <polygon className="slab" points={v.P([[side * ro, rise], [side * (ro + 600), rise], [side * (ro + 600), rise - 200], [side * ro, rise - 200]])} />
      <text className="label" x={X(side * (ro + 300))} y={Y(rise) - 8} textAnchor="middle">UPPER FLOOR</text>
      <text className="label" x={X(-side * ro) + (side > 0 ? -8 : 8)} y={Y(rise + 600)} textAnchor={side > 0 ? "end" : "start"}>HANDRAIL ≈ 900</text>
      <DimV x={X(-ro - 600) + 30} y1={Y(0)} y2={Y(rise)} ref1={X(-ro)} ref2={X(side > 0 ? -ro : -ro - 600)} text={`total rise ${fmt(rise, 0)}`} />
      <DimV x={X(ro) + 60} y1={Y(0)} y2={Y(R)} text={`R ${fmt(R)}`} right />
      <DimH x1={X(-ro)} x2={X(ro)} y={Y(0) + 34} ref1={Y(0)} ref2={Y(0)} text={`Ø ${fmt(2 * ro, 0)}`} below />
    </Frame>
  );
}

// ─── Plans ───────────────────────────────────────────────────────────────────

function treadLines(X, Y, { x0, z0, w, count, G, axis = "x", dir = 1, cls = "tread-line" }) {
  return [...Array(Math.max(0, count))].map((_, i) => {
    const d = (i + 1) * G * dir;
    return axis === "x"
      ? <line key={`${x0}-${z0}-${i}`} className={cls} x1={X(x0 + d)} x2={X(x0 + d)} y1={Y(z0)} y2={Y(z0 + w)} />
      : <line key={`${x0}-${z0}-${i}`} className={cls} y1={Y(z0 + d)} y2={Y(z0 + d)} x1={X(x0)} x2={X(x0 + w)} />;
  });
}

function StraightPlan({ r }) {
  const { going: G, totalRun: run, stairWidth: w, treads } = r;
  const v = makeView({ minX: -300, maxX: run + 600, minY: -300, maxY: w + 300 }, { yUp: false });
  const { X, Y, s } = v;
  return (
    <Frame result={r} view="plan" s={s}>
      <rect className="solid" x={X(0)} y={Y(0)} width={run * s} height={w * s} />
      {treadLines(X, Y, { x0: 0, z0: 0, w, count: treads - 1, G })}
      <rect className="slab" x={X(run)} y={Y(-150)} width={600 * s} height={(w + 300) * s} opacity="0.6" />
      <text className="label" x={X(run + 300)} y={Y(w / 2) + 4} textAnchor="middle">UPPER FLOOR</text>
      {G * s > 16 && [...Array(treads)].map((_, i) => (
        <text key={i} className="num" x={X(i * G + G / 2)} y={Y(w) - 6} textAnchor="middle">{i + 1}</text>
      ))}
      <WalkLine pts={[[X(G * 0.3), Y(w / 2)], [X(run - G * 0.3), Y(w / 2)]]} />
      <DimH x1={X(0)} x2={X(run)} y={Y(w) + 36} ref1={Y(w)} ref2={Y(w)} text={`total going ${fmt(run, 0)} = ${treads} × ${fmt(G)}`} below />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`width ${fmt(w, 0)}`} />
      {r.openingLength > 0 && (
        <DimH x1={X(Math.max(r.openingStart, -300))} x2={X(run)} y={Y(0) - 24} ref1={Y(0)} ref2={Y(0)}
          text={`min. floor opening ${fmt(Math.ceil(r.openingLength / 10) * 10, 0)}`} />
      )}
    </Frame>
  );
}

function LShapedPlan({ r }) {
  const { going1: g1, going2: g2, run1, run2, landingDepth: L, stairWidth: w, treads1: t1, treads2: t2 } = r;
  const x2a = run1 + L - w;
  const v = makeView({ minX: -300, maxX: run1 + L + 350, minY: -300, maxY: w + run2 + 600 }, { yUp: false });
  const { X, Y, s } = v;
  return (
    <Frame result={r} view="plan" s={s}>
      <rect className="solid" x={X(0)} y={Y(0)} width={run1 * s} height={w * s} />
      {treadLines(X, Y, { x0: 0, z0: 0, w, count: t1 - 1, G: g1 })}
      <rect className="landing" x={X(run1)} y={Y(0)} width={L * s} height={w * s} />
      <text className="label" x={X(run1 + L / 2)} y={Y(w / 2) - 10} textAnchor="middle">LANDING</text>
      <rect className="solid" x={X(x2a)} y={Y(w)} width={w * s} height={run2 * s} />
      {treadLines(X, Y, { x0: x2a, z0: w, w, count: t2 - 1, G: g2, axis: "z" })}
      <rect className="slab" x={X(x2a - 150)} y={Y(w + run2)} width={(w + 300) * s} height={450 * s} opacity="0.6" />
      <text className="label" x={X(x2a + w / 2)} y={Y(w + run2 + 260)} textAnchor="middle">UPPER FLOOR</text>
      <WalkLine pts={[[X(g1 * 0.3), Y(w / 2)], [X(x2a + w / 2), Y(w / 2)], [X(x2a + w / 2), Y(w + run2 - g2 * 0.3)]]} />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) - 30} ref1={Y(0)} ref2={Y(0)} text={`${t1} × ${fmt(g1)} = ${fmt(run1, 0)}`} />
      <DimH x1={X(run1)} x2={X(run1 + L)} y={Y(0) - 30} ref1={Y(0)} ref2={Y(0)} text={`landing ${fmt(L, 0)}`} />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`width ${fmt(w, 0)}`} />
      <DimV x={X(run1 + L) + 36} y1={Y(w)} y2={Y(w + run2)} ref1={X(run1 + L)} ref2={X(run1 + L)} text={`${t2} × ${fmt(g2)} = ${fmt(run2, 0)}`} right />
    </Frame>
  );
}

function UShapedPlan({ r }) {
  const { going: G, run1, run2, landingDepth: L, stairWidth: w, wellGap: gap, treads1: t1, treads2: t2 } = r;
  const W = 2 * w + gap, z2 = w + gap;
  const x2a = run1 - run2;
  const v = makeView({ minX: Math.min(0, x2a) - 600, maxX: run1 + L + 350, minY: -300, maxY: W + 300 }, { yUp: false });
  const { X, Y, s } = v;
  return (
    <Frame result={r} view="plan" s={s}>
      <rect className="solid" x={X(0)} y={Y(0)} width={run1 * s} height={w * s} />
      {treadLines(X, Y, { x0: 0, z0: 0, w, count: t1 - 1, G })}
      <rect className="landing" x={X(run1)} y={Y(0)} width={L * s} height={W * s} />
      <text className="label" x={X(run1 + L / 2)} y={Y(W / 2) + 4} textAnchor="middle">LANDING</text>
      <rect className="solid" x={X(x2a)} y={Y(z2)} width={run2 * s} height={w * s} />
      {treadLines(X, Y, { x0: run1, z0: z2, w, count: t2 - 1, G, dir: -1 })}
      <rect className="slab" x={X(x2a - 600)} y={Y(z2 - 100)} width={600 * s} height={(w + 200) * s} opacity="0.6" />
      <text className="label" x={X(x2a - 300)} y={Y(z2 + w / 2) + 4} textAnchor="middle">UPPER FLOOR</text>
      <WalkLine pts={[
        [X(G * 0.3), Y(w / 2)], [X(run1 + L / 2), Y(w / 2)],
        [X(run1 + L / 2), Y(z2 + w / 2)], [X(x2a + G * 0.3), Y(z2 + w / 2)],
      ]} />
      <DimH x1={X(0)} x2={X(run1)} y={Y(0) - 30} ref1={Y(0)} ref2={Y(0)} text={`${t1} × ${fmt(G)} = ${fmt(run1, 0)}`} />
      <DimH x1={X(run1)} x2={X(run1 + L)} y={Y(0) - 30} ref1={Y(0)} ref2={Y(0)} text={`landing ${fmt(L, 0)}`} />
      <DimH x1={X(x2a)} x2={X(run1)} y={Y(W) + 36} ref1={Y(W)} ref2={Y(W)} text={`${t2} × ${fmt(G)} = ${fmt(run2, 0)}`} below />
      <DimV x={X(run1 + L) + 36} y1={Y(0)} y2={Y(W)} ref1={X(run1 + L)} ref2={X(run1 + L)} text={`overall ${fmt(W, 0)}`} right />
      <DimV x={X(0) - 30} y1={Y(0)} y2={Y(w)} ref1={X(0)} ref2={X(0)} text={`width ${fmt(w, 0)}`} />
      {gap > 0 && <text className="num" x={X(run1 * 0.5)} y={Y(w + gap / 2) + 4} textAnchor="middle">well {fmt(gap, 0)}</text>}
    </Frame>
  );
}

function SpiralPlan({ r }) {
  const { treads, degPerStep: th, outerRadius: ro, innerRadius: ri, walklineRadius: rw } = r;
  const v = makeView({ minX: -ro - 250, maxX: ro + 250, minY: -ro - 250, maxY: ro + 250 }, { yUp: false });
  const { X, Y, s } = v;
  const cx = X(0), cy = Y(0);
  const pol = (rr, deg) => [cx + rr * s * Math.cos(deg * Math.PI / 180), cy + rr * s * Math.sin(deg * Math.PI / 180)];
  const sector = (a0, a1, r0 = ri, r1 = ro) => {
    const large = a1 - a0 > 180 ? 1 : 0;
    const [p1, p2, p3, p4] = [pol(r0, a0), pol(r1, a0), pol(r1, a1), pol(r0, a1)];
    return `M ${p1} L ${p2} A ${r1 * s} ${r1 * s} 0 ${large} 1 ${p3} L ${p4} A ${r0 * s} ${r0 * s} 0 ${large} 0 ${p1} Z`;
  };
  const start = -90; // first tread starts pointing "up" on the sheet
  const total = treads * th;
  // a tread is hidden in plan when the tread one full turn higher, or the top landing, sits above it
  const landSpan = Math.max(90, th);
  const underLanding = i => i * th + 360 >= total - 1e-6 && (i + 1) * th + 360 <= total + landSpan + 1e-6;
  const covered = i => (i + 1) * th <= total - 360 + 1e-6 || underLanding(i);
  const walkEnd = start + Math.min(total, 340);
  const walkPts = [...Array(41)].map((_, k) => pol(rw, start + th * 0.3 + (walkEnd - start - th * 0.3) * k / 40));
  const landingA0 = start + total;
  const landLabel = pol((ri + ro) / 2, landingA0 + landSpan / 2);
  const rwLabel = pol(rw, start + 180 + th / 2);

  return (
    <Frame result={r} view="plan" s={s}>
      <circle className="thin" cx={cx} cy={cy} r={ro * s} />
      {[...Array(treads)].map((_, i) => (
        <path key={i} d={sector(start + i * th, start + (i + 1) * th)} className={covered(i) ? "back" : "solid"} />
      ))}
      <path d={sector(landingA0, landingA0 + landSpan)} className="landing" />
      <text className="label" x={landLabel[0]} y={landLabel[1] + 4} textAnchor="middle">LANDING</text>
      <circle className="solid" cx={cx} cy={cy} r={ri * s} />
      <circle className="pitch" cx={cx} cy={cy} r={rw * s} />
      {[...Array(treads)].map((_, i) => {
        if (covered(i)) return null;
        const [x, y] = pol(ro - 70, start + (i + 0.5) * th);
        return <text key={i} className="num" x={x} y={y + 4} textAnchor="middle">{i + 1}</text>;
      })}
      <WalkLine pts={walkPts} />
      <DimH x1={X(-ro)} x2={X(ro)} y={Y(ro) + 40} ref1={cy} ref2={cy} text={`Ø ${fmt(2 * ro, 0)}`} below />
      <text className="dim-text" x={rwLabel[0]} y={rwLabel[1] - 8} textAnchor="middle">walkline r {fmt(rw, 0)}</text>
      <text className="dim-text" x={cx} y={cy + ri * s + 16} textAnchor="middle">column Ø {fmt(2 * ri, 0)}</text>
      <text className="num" x={X(ro) + 10} y={Y(-ro) + 10}>{fmt(th)}° per tread · {fmt(r.totalRotation, 0)}° total</text>
    </Frame>
  );
}

// ─── Entry ───────────────────────────────────────────────────────────────────

const VIEWS = {
  straight: { elevation: StraightElevation, plan: StraightPlan },
  lshaped:  { elevation: LShapedElevation,  plan: LShapedPlan },
  ushaped:  { elevation: UShapedElevation,  plan: UShapedPlan },
  spiral:   { elevation: SpiralElevation,   plan: SpiralPlan },
};

export default function Blueprint2D({ result, viewMode = "elevation" }) {
  if (!result) {
    return (
      <Frame>
        <text x={VB_W / 2} y={VB_H / 2 - 10} textAnchor="middle" style={{ fontSize: 16, fill: "var(--muted)" }}>Enter valid measurements</text>
        <text x={VB_W / 2} y={VB_H / 2 + 16} textAnchor="middle" style={{ fontSize: 13, fill: "var(--muted)" }}>to generate the drawing</text>
      </Frame>
    );
  }
  const View = VIEWS[result.type]?.[viewMode] ?? StraightElevation;
  return <View r={result} />;
}
