// ─── Build sheet: cut list, stringer layout and tread templates ──────────────
// Pure functions of a calculation result. Lengths in mm.
//
// Assumptions (shown on the sheet): treads span the clear width between stringers,
// riser boards run from the tread below to the underside of the tread above, a 300 mm
// handrail extension at each end, 40 mm balusters, and a 140 mm stringer waist below the
// notches. Stringer sizes are a starting point only — they are not structurally verified.

const RAIL_EXTENSION = 300;
const BALUSTER_W = 40;
const STRINGER_WAIST = 140;
const LENGTH_ALLOWANCE = 100;

/** Straight flights of the result: [{ risers, treads, going, rise (vertical), start height }]. */
export function straightFlights(r) {
  switch (r.type) {
    case "straight":
      return [{ risers: r.nSteps, treads: r.treads, going: r.going, z0: 0 }];
    case "straightLanding":
    case "lshaped":
      return [
        { risers: r.stepsF1, treads: r.treads1, going: r.going1, z0: 0 },
        { risers: r.stepsF2, treads: r.treads2, going: r.going2, z0: r.landingHeight },
      ];
    case "ushaped":
      return [
        { risers: r.stepsF1, treads: r.treads1, going: r.going, z0: 0 },
        { risers: r.stepsF2, treads: r.treads2, going: r.going, z0: r.landingHeight },
      ];
    default:
      return [];
  }
}

/** Stringer layout for one straight flight (framing-square settings and board size). */
export function stringerLayout(f, R, T) {
  const run = f.treads * f.going;
  const rise = f.risers * R;
  const diag = Math.hypot(R, f.going);
  const notchDepth = (R * f.going) / diag;          // perpendicular depth of each notch
  return {
    risers: f.risers, treads: f.treads, rise: R, run: f.going,
    angle: Math.atan2(R, f.going) * 180 / Math.PI,
    length: Math.hypot(rise, run + f.going) + LENGTH_ALLOWANCE, // along the pitch line, with allowance
    notchDepth,
    minWidth: notchDepth + STRINGER_WAIST,
    firstCut: R - T,                                // bottom of the stringer is dropped by the tread thickness
  };
}

function polygonEdges(pts) {
  return pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
}

/**
 * Rotate a polygon so the front edge pts[a] → pts[b] lies along +x with the tread on the +y side,
 * and translate it to the origin. `mirror` flips it for left-hand stairs.
 */
function orient(pts, a, b, mirror = false) {
  const ang = Math.atan2(pts[b][1] - pts[a][1], pts[b][0] - pts[a][0]);
  const c = Math.cos(-ang), s = Math.sin(-ang);
  let rot = pts.map(([x, y]) => [(x - pts[a][0]) * c - (y - pts[a][1]) * s, (x - pts[a][0]) * s + (y - pts[a][1]) * c]);
  if (rot.reduce((acc, p) => acc + p[1], 0) < 0) rot = rot.map(([x, y]) => [x, -y]);
  if (mirror) rot = rot.map(([x, y]) => [-x, y]);
  const minX = Math.min(...rot.map(p => p[0])), minY = Math.min(...rot.map(p => p[1]));
  return rot.map(([x, y]) => [x - minX, y - minY]);
}

/** Templates for tapered (winder) treads: tread outline in plan, front edge at the bottom. */
export function winderTemplates(r) {
  const sol = r.winder;
  if (!sol) return [];
  const out = [];
  sol.polys.forEach((poly, i) => {
    const k = i + 1;
    if (Math.abs(sol.narrow[i] - r.going) <= 1) return; // square tread → no template needed
    const front = sol.lines[k - 1];
    const back = sol.lines[k];
    const a = poly.findIndex(p => p === front.inner);
    const b = poly.findIndex(p => p === front.outer);
    const pts = orient(poly, a >= 0 ? a : 0, b >= 0 ? b : poly.length - 1, r.hand === "left");
    out.push({
      id: k,
      pts,
      edges: polygonEdges(pts),
      walk: r.going,
      inner: sol.narrow[i],
      outer: Math.hypot(back.outer[0] - front.outer[0], back.outer[1] - front.outer[1]),
      width: Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])),
      depth: Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1])),
    });
  });
  return out;
}

/** Template for a spiral tread (all treads are identical wedges). */
export function spiralTemplate(r) {
  if (r.type !== "spiral") return null;
  const th = r.degPerStep * Math.PI / 180;
  return {
    angle: r.degPerStep,
    innerR: r.innerRadius,
    outerR: r.outerRadius,
    innerChord: 2 * r.innerRadius * Math.sin(th / 2),
    outerChord: 2 * r.outerRadius * Math.sin(th / 2),
    side: r.outerRadius - r.innerRadius,
    walk: r.going,
  };
}

/**
 * Cut list. Rows: { key, qty, l, w, t, note, ref }.
 *   key  : i18n key for the item name
 *   l/w/t: length × width × thickness in mm (null = not applicable)
 */
export function cutList(r) {
  const T = r.treadThickness ?? 40;
  const nose = r.nosing ?? 20;
  const open = r.risers === "open";
  const W = r.stairWidth;
  const rows = [];
  const flights = straightFlights(r);

  // treads in straight flights (group equal goings)
  const byGoing = new Map();
  flights.forEach(f => { const g = Math.round(f.going * 10) / 10; byGoing.set(g, (byGoing.get(g) ?? 0) + f.treads); });
  byGoing.forEach((qty, g) => rows.push({ key: "cl_tread", qty, l: W, w: g + nose, t: T }));

  if (r.winder) {
    const tpl = winderTemplates(r);
    const square = r.treads - tpl.length;
    if (square > 0) rows.push({ key: "cl_tread", qty: square, l: W, w: r.going + nose, t: T });
    if (tpl.length) rows.push({ key: "cl_winderTread", qty: tpl.length, l: Math.max(...tpl.map(x => x.width)), w: Math.max(...tpl.map(x => x.depth)) + nose, t: T, note: "cl_seeTemplates" });
  }
  if (r.type === "spiral") {
    const s = spiralTemplate(r);
    rows.push({ key: "cl_spiralTread", qty: r.treads, l: s.side, w: s.outerChord + nose, t: T, note: "cl_seeTemplate" });
    rows.push({ key: "cl_column", qty: 1, l: r.totalRise + 900 + 100, w: 2 * r.innerRadius, t: null, note: "cl_columnNote" });
  }

  // riser boards
  if (!open) {
    const qty = r.type === "spiral" ? 0 : r.nSteps;
    if (qty) rows.push({ key: "cl_riser", qty, l: W, w: r.riser - T, t: 18 });
  }

  // stringers
  flights.forEach((f, i) => {
    const s = stringerLayout(f, r.riser, T);
    rows.push({ key: "cl_stringer", qty: 2, l: s.length, w: s.minWidth, t: null, note: flights.length > 1 ? "cl_flightN" : null, ref: i + 1 });
  });

  // landing
  if (r.landingDepth) {
    const lw = r.type === "ushaped" ? 2 * W + r.wellGap : W;
    rows.push({ key: "cl_landing", qty: 1, l: r.landingDepth, w: lw, t: null, note: "cl_landingNote" });
  }

  // handrail and balusters (per open side)
  const rail = handrailLength(r);
  rows.push({ key: "cl_handrail", qty: null, l: rail, w: null, t: null, note: "cl_perSide" });
  const gap = r.guardGap ?? 100;
  const perTread = Math.max(1, Math.ceil((r.type === "spiral" ? r.outerGoing : r.going) / (gap + BALUSTER_W)));
  rows.push({ key: "cl_balusters", qty: perTread * r.treads, l: null, w: null, t: null, note: "cl_balusterNote", ref: perTread });
  return rows;
}

/** Handrail length along the pitch line on one side, including extensions. */
export function handrailLength(r) {
  const R = r.riser;
  if (r.type === "spiral") {
    const rr = r.outerRadius - 40;
    return Math.hypot(rr * r.totalRotation * Math.PI / 180, r.treads * R) + 2 * RAIL_EXTENSION;
  }
  if (r.winder) {
    // follow the outer edge in plan
    const pts = r.winder.lines.map(l => l.outer);
    let plan = 0;
    for (let i = 1; i < pts.length; i++) plan += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return Math.hypot(plan, r.treads * R) + 2 * RAIL_EXTENSION;
  }
  return straightFlights(r).reduce((sum, f) => sum + Math.hypot(f.treads * f.going, f.treads * R), 0) + 2 * RAIL_EXTENSION;
}

export const BUILD_ASSUMPTIONS = { RAIL_EXTENSION, BALUSTER_W, STRINGER_WAIST, LENGTH_ALLOWANCE };
