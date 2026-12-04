// ─── DXF export ──────────────────────────────────────────────────────────────
// Converts the rendered drawing (SVG) into an AutoCAD R12 ASCII DXF in millimetres.
// The SVG carries its scale and origin (data-scale, data-ox, data-oy): screen units are
// converted to mm with the same origin as the measuring grid (bottom-left of the stair,
// y up). Curves are flattened into polylines. Each CSS class becomes a layer.

const SKIP = new Set(["bg", "grid", "grid-major", "grid-label", "title-bg", "t-title", "t-sub", "t-key", "ok", "fail"]);
const LAYER = {
  solid: "STAIR", back: "STAIR_HIDDEN", landing: "LANDING", slab: "FLOOR", floor: "FLOOR",
  "tread-line": "STAIR", "back-line": "STAIR_HIDDEN", thin: "LINES", pitch: "PITCH_LINE",
  dim: "DIMENSIONS", "dim-text": "DIMENSIONS", walk: "WALKLINE", "walk-text": "WALKLINE",
  "inner-line": "WALKLINE", label: "TEXT", num: "TEXT", zone: "ZONES",
};
const COLOR = { STAIR: 5, STAIR_HIDDEN: 8, LANDING: 4, FLOOR: 8, LINES: 7, PITCH_LINE: 8, DIMENSIONS: 30, WALKLINE: 3, TEXT: 7, ZONES: 9 };

const n = v => (Math.round(v * 1000) / 1000).toString();

function layerOf(el) {
  let node = el;
  while (node && node.tagName !== "svg") {
    const cls = node.getAttribute?.("class");
    if (cls) {
      const c = cls.split(/\s+/).find(k => LAYER[k] || SKIP.has(k));
      if (c) return SKIP.has(c) ? null : LAYER[c];
    }
    node = node.parentNode;
  }
  return "LINES";
}

/** Points of a geometry element in SVG user units. */
function pointsOf(el) {
  const tag = el.tagName.toLowerCase();
  if (tag === "line") {
    return { pts: [[+el.getAttribute("x1"), +el.getAttribute("y1")], [+el.getAttribute("x2"), +el.getAttribute("y2")]], closed: false };
  }
  if (tag === "polyline" || tag === "polygon") {
    const nums = (el.getAttribute("points") || "").trim().split(/[\s,]+/).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    return { pts, closed: tag === "polygon" };
  }
  if (tag === "rect") {
    const x = +el.getAttribute("x"), y = +el.getAttribute("y"), w = +el.getAttribute("width"), h = +el.getAttribute("height");
    return { pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true };
  }
  if ((tag === "path" || tag === "circle") && typeof el.getTotalLength === "function") {
    const len = el.getTotalLength();
    const steps = Math.max(8, Math.min(400, Math.ceil(len / 2)));
    const pts = [];
    for (let i = 0; i <= steps; i++) { const p = el.getPointAtLength((i / steps) * len); pts.push([p.x, p.y]); }
    return { pts, closed: tag === "circle" || /z\s*$/i.test(el.getAttribute("d") || "") };
  }
  return null;
}

/** Build a DXF string from a rendered drawing SVG. */
export function svgToDxf(svg) {
  const s = +svg.dataset.scale, ox = +svg.dataset.ox, oy = +svg.dataset.oy;
  if (!s) throw new Error("Drawing has no scale information");
  const mm = ([x, y]) => [(x - ox) / s, (oy - y) / s];
  const out = [];
  const push = (...pairs) => { for (let i = 0; i < pairs.length; i += 2) out.push(String(pairs[i]), String(pairs[i + 1])); };
  const layers = new Set();

  push(0, "SECTION", 2, "HEADER", 9, "$ACADVER", 1, "AC1009", 0, "ENDSEC");
  const entities = [];
  const ent = (...pairs) => entities.push(pairs);

  svg.querySelectorAll("line, polyline, polygon, rect, path, circle, text").forEach(el => {
    if (el.closest("defs, pattern, style")) return;
    const layer = layerOf(el);
    if (!layer) return;
    layers.add(layer);
    if (el.tagName.toLowerCase() === "text") {
      const [x, y] = mm([+el.getAttribute("x"), +el.getAttribute("y")]);
      const size = parseFloat(getComputedStyle(el).fontSize || "12") / s;
      const rot = /rotate\((-?[\d.]+)/.exec(el.getAttribute("transform") || "")?.[1];
      const anchor = el.getAttribute("text-anchor");
      const h = anchor === "middle" ? 1 : anchor === "end" ? 2 : 0;
      const text = el.textContent.replace(/[\r\n]+/g, " ");
      ent(0, "TEXT", 8, layer, 10, n(x), 20, n(y), 30, 0, 40, n(size * 0.75), 1, text, 50, n(rot ? -rot : 0), 72, h, 11, n(x), 21, n(y), 31, 0);
      return;
    }
    const g = pointsOf(el);
    if (!g || g.pts.length < 2) return;
    const pts = g.pts.map(mm);
    if (pts.length === 2 && !g.closed) {
      ent(0, "LINE", 8, layer, 10, n(pts[0][0]), 20, n(pts[0][1]), 30, 0, 11, n(pts[1][0]), 21, n(pts[1][1]), 31, 0);
      return;
    }
    const poly = [0, "POLYLINE", 8, layer, 66, 1, 70, g.closed ? 1 : 0];
    pts.forEach(([x, y]) => poly.push(0, "VERTEX", 8, layer, 10, n(x), 20, n(y), 30, 0));
    poly.push(0, "SEQEND", 8, layer);
    entities.push(poly);
  });

  push(0, "SECTION", 2, "TABLES", 0, "TABLE", 2, "LAYER", 70, layers.size);
  layers.forEach(l => push(0, "LAYER", 2, l, 70, 0, 62, COLOR[l] ?? 7, 6, "CONTINUOUS"));
  push(0, "ENDTAB", 0, "ENDSEC");
  push(0, "SECTION", 2, "ENTITIES");
  entities.forEach(e => push(...e));
  push(0, "ENDSEC", 0, "EOF");
  return out.join("\n");
}

/** Standalone SVG file content (styles are embedded in the drawing already). */
export function svgFile(svg) {
  const clone = svg.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}
