// ─── Winder (balanced, "verzogene") stair geometry ───────────────────────────
//
// Plan coordinates (x, z) in mm, z pointing "down" on the sheet. The canonical stair
// turns RIGHT: flight 1 climbs +x with its inner (turning) edge at z = w and its outer
// edge at z = 0. Left-hand stairs are drawn by mirroring the result.
//
// Method
//  1. The inner boundary is a polyline whose corners are the newel posts.
//  2. The walkline runs at a constant distance d from the inner boundary (quarter arcs
//     of radius d around each newel). All treads get the same going G on the walkline.
//  3. Each nosing line passes through its walkline point and a point on the inner
//     boundary. Away from the turn the inner point is directly opposite (square tread);
//     in a balancing zone of m treads either side of the turn the inner points are spread
//     evenly, so the narrowing is shared by several treads instead of meeting at the newel.
//  4. The line is extended to the outer boundary (square corners).

const EPS = 1e-9;

// ─── Paths made of straight segments and arcs ────────────────────────────────

function lineSeg(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { kind: "line", a, b, len };
}

function arcSeg(c, r, a0, sweep) {
  return { kind: "arc", c, r, a0, sweep, len: Math.abs(sweep) * r };
}

function segPoint(seg, t) { // t ∈ [0, len]
  if (seg.kind === "line") {
    const f = seg.len ? t / seg.len : 0;
    return [seg.a[0] + (seg.b[0] - seg.a[0]) * f, seg.a[1] + (seg.b[1] - seg.a[1]) * f];
  }
  const ang = seg.a0 + Math.sign(seg.sweep) * (t / seg.r);
  return [seg.c[0] + seg.r * Math.cos(ang), seg.c[1] + seg.r * Math.sin(ang)];
}

class Path {
  constructor(segs) {
    this.segs = segs.filter(s => s.len > EPS);
    let s = 0;
    for (const seg of this.segs) { seg.s0 = s; s += seg.len; }
    this.length = s;
  }

  pointAt(s) {
    const c = Math.min(Math.max(s, 0), this.length);
    for (const seg of this.segs) {
      if (c <= seg.s0 + seg.len + EPS) return segPoint(seg, c - seg.s0);
    }
    const last = this.segs[this.segs.length - 1];
    return segPoint(last, last.len);
  }

  /** First intersection of the ray p + t·dir (t > tMin). Returns { t, s, point } or null. */
  intersect(p, dir, tMin = EPS) {
    let best = null;
    const consider = (t, s) => {
      if (t > tMin && (!best || t < best.t)) best = { t, s, point: [p[0] + dir[0] * t, p[1] + dir[1] * t] };
    };
    for (const seg of this.segs) {
      if (seg.kind === "line") {
        const ex = seg.b[0] - seg.a[0], ez = seg.b[1] - seg.a[1];
        const den = dir[0] * ez - dir[1] * ex;
        if (Math.abs(den) < EPS) continue;
        const qx = seg.a[0] - p[0], qz = seg.a[1] - p[1];
        const t = (qx * ez - qz * ex) / den;
        const u = (qx * dir[1] - qz * dir[0]) / den;
        if (u >= -1e-7 && u <= 1 + 1e-7) consider(t, seg.s0 + Math.min(Math.max(u, 0), 1) * seg.len);
      } else {
        const fx = p[0] - seg.c[0], fz = p[1] - seg.c[1];
        const b = fx * dir[0] + fz * dir[1];
        const cc = fx * fx + fz * fz - seg.r * seg.r;
        const disc = b * b - cc;
        if (disc < 0) continue;
        for (const t of [-b - Math.sqrt(disc), -b + Math.sqrt(disc)]) {
          const x = p[0] + dir[0] * t - seg.c[0], z = p[1] + dir[1] * t - seg.c[1];
          let off = (Math.atan2(z, x) - seg.a0) * Math.sign(seg.sweep);
          off = ((off % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          if (off > 2 * Math.PI - 1e-7) off = 0;
          if (off <= Math.abs(seg.sweep) + 1e-7) consider(t, seg.s0 + off * seg.r);
        }
      }
    }
    return best;
  }

  sample(step = 20) {
    const n = Math.max(2, Math.ceil(this.length / step));
    return [...Array(n + 1)].map((_, i) => this.pointAt((i / n) * this.length));
  }
}

// ─── Building the boundaries ─────────────────────────────────────────────────

const normalOf = (a, b) => { // outward normal (towards the outer edge) of a segment travelling a → b
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  return [dz, -dx];
};

/** Path at constant distance o from the inner polyline Q (arcs around each newel). */
function offsetPath(Q, o) {
  const segs = [];
  for (let i = 0; i < Q.length - 1; i++) {
    const n = normalOf(Q[i], Q[i + 1]);
    segs.push(lineSeg([Q[i][0] + o * n[0], Q[i][1] + o * n[1]], [Q[i + 1][0] + o * n[0], Q[i + 1][1] + o * n[1]]));
    if (i < Q.length - 2) {
      const n2 = normalOf(Q[i + 1], Q[i + 2]);
      const a0 = Math.atan2(n[1], n[0]);
      let sweep = Math.atan2(n2[1], n2[0]) - a0;
      if (sweep > Math.PI) sweep -= 2 * Math.PI;
      if (sweep < -Math.PI) sweep += 2 * Math.PI;
      segs.push(arcSeg(Q[i + 1], o, a0, sweep));
    }
  }
  return new Path(segs);
}

/** Outer boundary: the inner polyline offset by w with square (mitred) corners. */
function outerPolyline(Q, w) {
  const V = [];
  for (let i = 0; i < Q.length; i++) {
    const nPrev = i > 0 ? normalOf(Q[i - 1], Q[i]) : null;
    const nNext = i < Q.length - 1 ? normalOf(Q[i], Q[i + 1]) : null;
    if (nPrev && nNext) V.push([Q[i][0] + w * (nPrev[0] + nNext[0]), Q[i][1] + w * (nPrev[1] + nNext[1])]);
    else { const n = nPrev ?? nNext; V.push([Q[i][0] + w * n[0], Q[i][1] + w * n[1]]); }
  }
  return V;
}

const polyPath = V => new Path(V.slice(0, -1).map((p, i) => lineSeg(p, V[i + 1])));

function vertexParams(V) {
  const out = [0];
  for (let i = 1; i < V.length; i++) out.push(out[i - 1] + Math.hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1]));
  return out;
}

// ─── Layouts ─────────────────────────────────────────────────────────────────

/** Inner polyline for a quarter-turn (L) winder stair with overall plan X × Z. */
export function lWinderInner(X, Z, w) {
  const A = X - w, B = Z - w;
  return [[0, w], [A, w], [A, w + B]];
}

/** Inner polyline for a half-turn (U) winder stair: overall length X, two flights, well gap. */
export function uWinderInner(X, w, gap) {
  const A = X - w;
  return [[0, w], [A, w], [A, w + gap], [0, w + gap]];
}

// ─── Solver ──────────────────────────────────────────────────────────────────

function solveWith(Q, w, n, d, m, innerLineOffset) {
  const inner = polyPath(Q);
  const walk = offsetPath(Q, d);
  const outerV = outerPolyline(Q, w);
  const outer = polyPath(outerV);
  const treads = n - 1;
  const G = walk.length / treads;

  // identity mapping walkline → inner boundary on straight walkline segments; arcs are turns
  const straight = [];
  const turns = [];
  let uAcc = 0;
  for (const seg of walk.segs) {
    if (seg.kind === "line") { straight.push({ s0: seg.s0, s1: seg.s0 + seg.len, u0: uAcc }); uAcc += seg.len; }
    else turns.push([seg.s0, seg.s0 + seg.len]);
  }
  const identity = s => {
    for (const st of straight) if (s >= st.s0 - 1e-6 && s <= st.s1 + 1e-6) return st.u0 + (s - st.s0);
    return null;
  };

  // balancing zones (merged when they overlap)
  const zones = [];
  for (const [a, b] of turns) {
    const z = [Math.max(0, a - m * G), Math.min(walk.length, b + m * G)];
    const last = zones[zones.length - 1];
    if (last && z[0] <= last[1]) last[1] = Math.max(last[1], z[1]); else zones.push(z);
  }
  const zoneEnds = zones.map(([a, b]) => ({ a, b, ua: a <= 1e-6 ? 0 : identity(a), ub: b >= walk.length - 1e-6 ? inner.length : identity(b) }));
  const F = s => {
    for (const z of zoneEnds) if (s >= z.a - 1e-9 && s <= z.b + 1e-9) {
      return z.ua + (s - z.a) * (z.ub - z.ua) / Math.max(z.b - z.a, EPS);
    }
    return identity(s) ?? 0;
  };

  const lines = [];
  for (let j = 0; j <= treads; j++) {
    const s = j * G;
    const W = walk.pointAt(s);
    const u = F(s);
    const I = inner.pointAt(u);
    let dir = [W[0] - I[0], W[1] - I[1]];
    const len = Math.hypot(dir[0], dir[1]);
    dir = [dir[0] / len, dir[1] / len];
    const hit = outer.intersect(I, dir, len - 1e-6);
    if (!hit) return null;
    lines.push({ s, u, v: hit.s, inner: I, walk: W, outer: hit.point, dir });
  }

  // checks along the lines
  const narrow = [];
  for (let k = 1; k <= treads; k++) narrow.push(lines[k].u - lines[k - 1].u);
  let innerLine = null;
  if (innerLineOffset != null && innerLineOffset < w) {
    const path = offsetPath(Q, innerLineOffset);
    const q = lines.map(l => path.intersect(l.inner, l.dir, -1e-6)?.s);
    if (q.every(v => v != null)) innerLine = q.slice(1).map((v, k) => v - q[k]);
  }
  const valid = lines.every((l, j) => j === 0 || (l.u >= lines[j - 1].u - 1e-6 && l.v > lines[j - 1].v + 1e-6));

  // tread polygons: between nosing line k−1 and k, following inner/outer corners
  const innerU = vertexParams(Q), outerU = vertexParams(outerV);
  const polys = [];
  for (let k = 1; k <= treads; k++) {
    const a = lines[k - 1], b = lines[k];
    const pts = [a.inner];
    Q.forEach((q, i) => { if (innerU[i] > a.u + 1e-6 && innerU[i] < b.u - 1e-6) pts.push(q); });
    pts.push(b.inner, b.outer);
    const outerMid = [];
    outerV.forEach((p, i) => { if (outerU[i] > a.v + 1e-6 && outerU[i] < b.v - 1e-6) outerMid.push(p); });
    pts.push(...outerMid.reverse(), a.outer);
    polys.push(pts);
  }

  return {
    G, walkLength: walk.length, lines, polys, narrow, innerLine, valid, m,
    minNarrow: Math.min(...narrow),
    minInnerLine: innerLine ? Math.min(...innerLine) : null,
    innerPoly: Q, outerPoly: outerV,
    walkSamples: walk.sample(25),
    innerLineSamples: innerLineOffset != null && innerLineOffset < w ? offsetPath(Q, innerLineOffset).sample(25) : null,
    turnZones: turns, // walkline ranges of the turns (for the developed section)
  };
}

/**
 * Solve a winder stair. The balancing extent m (treads on each side of the turn) is the
 * smallest that keeps every going at or above `required` (+10 mm margin) on the inner line
 * (or at the narrow end) — keeping the taper close to the turn, as builders prefer. When no
 * extent meets it, the one with the widest narrowest going is returned.
 *   required: { innerLine?: mm, narrow?: mm }
 */
export function solveWinders(Q, w, n, { walklineOffset, innerLineOffset, required = {} } = {}) {
  const d = walklineOffset != null ? Math.min(walklineOffset, w) : w / 2;
  let best = null;
  for (let m = 1; m <= 6; m += 0.5) {
    const r = solveWith(Q, w, n, d, m, innerLineOffset);
    if (!r || !r.valid) continue;
    const okInner = required.innerLine == null || r.minInnerLine == null || r.minInnerLine >= required.innerLine + 10;
    const okNarrow = r.minNarrow >= (required.narrow ?? Math.min(100, 0.4 * r.G)) + 10;
    if (okInner && okNarrow) return { ...r, walklineOffset: d };
    const score = Math.min(r.minNarrow, r.minInnerLine ?? Infinity);
    if (!best || score > best.score + 0.5) best = { ...r, score };
  }
  return best ? { ...best, walklineOffset: d } : null;
}
