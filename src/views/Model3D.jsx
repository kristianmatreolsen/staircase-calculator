import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useI18n } from "../i18n.js";

// World coordinates (mm): x / z = plan (same as the 2D plan views), y = up.
// Left-hand stairs are built right-handed and mirrored (scale.z = −1); dimension labels are
// placed separately so their text is not mirrored.

const RISER_T = 18;    // riser board thickness
const STRINGER_T = 40; // stringer thickness
const SLAB_T = 200;    // floor slab / landing thickness
let RAIL_H = 900;      // handrail height above the nosing line (set from the result before each build)

const BG = { dark: 0x0b1622, light: 0xe9eef3 };
const GRID = { dark: [0x2b4866, 0x132538], light: [0xb3c1cf, 0xdde4eb] }; // [major, minor]

function makeMaterials() {
  return {
    tread:    new THREE.MeshStandardMaterial({ color: 0xc89b67, roughness: 0.65 }),
    riser:    new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: 0.8 }),
    stringer: new THREE.MeshStandardMaterial({ color: 0x8a6239, roughness: 0.7 }),
    landing:  new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.7 }),
    slab:     new THREE.MeshStandardMaterial({ color: 0x6f8296, roughness: 0.9, transparent: true, opacity: 0.5 }),
    metal:    new THREE.MeshStandardMaterial({ color: 0x9aa7b4, roughness: 0.35, metalness: 0.6 }),
    rail:     new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.5 }),
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function rod(a, b, radius, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 12), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}

/** Horizontal slab from a plan polygon [[x, z], …] with its top at height y. */
function planSlab(pts, y, thickness, mat) {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2); // shape (x, −z) → world (x, ·, z); extrusion → +y
  const m = new THREE.Mesh(geo, mat);
  m.position.y = y - thickness;
  m.castShadow = m.receiveShadow = true;
  return m;
}

function makeLabel(text, dark) {
  const pad = 24, fontPx = 40;
  const font = `600 ${fontPx}px "JetBrains Mono", monospace`;
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + pad * 2, h = fontPx + pad;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = dark ? "rgba(11,22,34,0.88)" : "rgba(255,255,255,0.92)";
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 12); ctx.fill();
  ctx.font = font;
  ctx.fillStyle = dark ? "#f2a93b" : "#a3580a";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sprite.userData.aspect = w / h;
  sprite.renderOrder = 10;
  return sprite;
}

// ─── Flights ─────────────────────────────────────────────────────────────────

/**
 * One straight flight in local coordinates: climbs +x from y = 0, width along z ∈ [0, w].
 * `risers` risers and risers − 1 treads; the last riser lands on the next level.
 */
function buildFlight({ risers, R, G, w, mats, d }) {
  const g = new THREE.Group();
  const treads = risers - 1, T = d.T, nose = d.nosing;
  for (let i = 1; i <= treads; i++) {
    const x0 = (i - 1) * G - nose;
    g.add(box(G + nose, T, w, mats.tread, x0 + (G + nose) / 2, i * R - T / 2, w / 2));
  }
  if (!d.open) {
    for (let i = 1; i <= risers; i++) {
      const h = R - T;
      g.add(box(RISER_T, h, w - 2 * STRINGER_T, mats.riser, (i - 1) * G + RISER_T / 2, (i - 1) * R + h / 2, w / 2));
    }
  }
  // cut stringers under closed risers; closed strings beside the treads for open risers
  const shape = new THREE.Shape();
  const tan = R / G, cos = Math.cos(Math.atan(tan)), run = treads * G;
  if (d.open) {
    const top = x => R + x * tan + 40, bot = x => R + x * tan - 260;
    shape.moveTo(Math.max(0, (260 - R) / tan), 0);
    shape.lineTo(0, 0); shape.lineTo(0, top(0));
    shape.lineTo(run, top(run)); shape.lineTo(run, Math.max(0, bot(run)));
  } else {
    const waist = 140;
    shape.moveTo(Math.max(0, (waist / cos - R) / tan), 0);
    shape.lineTo(0, 0);
    for (let i = 1; i <= risers; i++) {
      shape.lineTo((i - 1) * G, i * R - T);
      if (i < risers) shape.lineTo(i * G, i * R - T);
    }
    shape.lineTo(run, Math.max(0, R + run * tan - waist / cos));
  }
  shape.closePath();
  const sGeo = new THREE.ExtrudeGeometry(shape, { depth: STRINGER_T, bevelEnabled: false });
  (d.open ? [-STRINGER_T, w] : [0, w - STRINGER_T]).forEach(z => {
    const s = new THREE.Mesh(sGeo, mats.stringer);
    s.position.z = z;
    s.castShadow = s.receiveShadow = true;
    g.add(s);
  });
  // handrails along the nosing line on both sides
  if (treads >= 1) {
    [30, w - 30].forEach(z => {
      const a = V(-nose, R + RAIL_H, z), b = V(run - nose, R + run * tan + RAIL_H, z);
      g.add(rod(a, b, 22, mats.rail));
      [a, b].forEach(p => g.add(rod(V(p.x, p.y - RAIL_H, z), p, 15, mats.metal)));
    });
  }
  return g;
}

function place(obj, x, y, z, rotY = 0) {
  obj.position.set(x, y, z);
  obj.rotation.y = rotY;
  return obj;
}

// ─── Stair builders: return { mesh, dims: [[a, b, text, offset]] } ──────────

function buildStraight(r, mats, d, L) {
  const { nSteps: n, riser: R, going: G, stairWidth: w, totalRise: rise, totalRun: run } = r;
  const mesh = new THREE.Group();
  mesh.add(buildFlight({ risers: n, R, G, w, mats, d }));
  mesh.add(box(900, SLAB_T, w + 400, mats.slab, run + 450, rise - SLAB_T / 2, w / 2));
  return { mesh, dims: [
    [V(-300, 0, w + 300), V(-300, rise, w + 300), L(rise)],
    [V(0, 0, w + 300), V(run, 0, w + 300), L(run), V(0, 120, 0)],
    [V(run + 950, rise, 0), V(run + 950, rise, w), L(w), V(0, 150, 0)],
  ] };
}

function buildStraightLanding(r, mats, d, L) {
  const { riser: R, going1: g1, going2: g2, stairWidth: w, totalRise: rise, run1, run2, landingDepth: Ld, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const x2 = run1 + Ld, end = x2 + run2;
  const mesh = new THREE.Group();
  mesh.add(buildFlight({ risers: n1, R, G: g1, w, mats, d }));
  mesh.add(box(Ld, SLAB_T, w, mats.landing, run1 + Ld / 2, H1 - SLAB_T / 2, w / 2));
  mesh.add(place(buildFlight({ risers: n2, R, G: g2, w, mats, d }), x2, H1, 0));
  mesh.add(box(900, SLAB_T, w + 400, mats.slab, end + 450, rise - SLAB_T / 2, w / 2));
  return { mesh, dims: [
    [V(-300, 0, w + 300), V(-300, rise, w + 300), L(rise)],
    [V(0, 0, w + 300), V(end, 0, w + 300), L(end), V(0, 120, 0)],
  ] };
}

function buildLShaped(r, mats, d, L) {
  const { riser: R, going1: g1, going2: g2, stairWidth: w, totalRise: rise, run1, run2, landingDepth: Ld, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const mesh = new THREE.Group();
  mesh.add(buildFlight({ risers: n1, R, G: g1, w, mats, d }));
  mesh.add(box(Ld, SLAB_T, w, mats.landing, run1 + Ld / 2, H1 - SLAB_T / 2, w / 2));
  mesh.add(place(buildFlight({ risers: n2, R, G: g2, w, mats, d }), run1 + Ld, H1, w, -Math.PI / 2));
  mesh.add(box(w + 400, SLAB_T, 900, mats.slab, run1 + Ld - w / 2, rise - SLAB_T / 2, w + run2 + 450));
  return { mesh, dims: [
    [V(-300, 0, -300), V(-300, rise, -300), L(rise)],
    [V(0, 0, -300), V(run1 + Ld, 0, -300), L(run1 + Ld), V(0, 120, 0)],
    [V(run1 + Ld + 300, 0, 0), V(run1 + Ld + 300, 0, w + run2), L(w + run2), V(0, 120, 0)],
  ] };
}

function buildUShaped(r, mats, d, L) {
  const { riser: R, going: G, stairWidth: w, totalRise: rise, run1, run2, landingDepth: Ld, wellGap: gap, stepsF1: n1, stepsF2: n2, landingHeight: H1 } = r;
  const W = 2 * w + gap;
  const mesh = new THREE.Group();
  mesh.add(buildFlight({ risers: n1, R, G, w, mats, d }));
  mesh.add(box(Ld, SLAB_T, W, mats.landing, run1 + Ld / 2, H1 - SLAB_T / 2, W / 2));
  mesh.add(place(buildFlight({ risers: n2, R, G, w, mats, d }), run1, H1, W, Math.PI));
  mesh.add(box(900, SLAB_T, w + 200, mats.slab, run1 - run2 - 450, rise - SLAB_T / 2, w + gap + w / 2));
  return { mesh, dims: [
    [V(run1 + Ld + 300, 0, -200), V(run1 + Ld + 300, rise, -200), L(rise)],
    [V(0, 0, -300), V(run1 + Ld, 0, -300), L(run1 + Ld), V(0, 120, 0)],
    [V(run1 + Ld + 200, 0, 0), V(run1 + Ld + 200, 0, W), L(W), V(0, 120, 0)],
  ] };
}

function buildWinders(r, mats, d, L) {
  const { riser: R, stairWidth: w, totalRise: rise, winder: sol, overall1: X1, overall2: Z1, type } = r;
  const T = d.T;
  const mesh = new THREE.Group();
  sol.polys.forEach((poly, k) => mesh.add(planSlab(poly, (k + 1) * R, T, mats.tread)));
  // riser boards along each nosing line
  if (!d.open) {
    sol.lines.forEach((ln, j) => {
      const [ix, iz] = ln.inner, [ox, oz] = ln.outer;
      const len = Math.hypot(ox - ix, oz - iz), h = R - T;
      const m = box(len, h, RISER_T, mats.riser, (ix + ox) / 2, j * R + h / 2, (iz + oz) / 2);
      m.rotation.y = -Math.atan2(oz - iz, ox - ix);
      mesh.add(m);
    });
  }
  // newel posts at the inner corners
  sol.innerPoly.slice(1, -1).forEach(([x, z]) => mesh.add(rod(V(x, 0, z), V(x, rise + RAIL_H, z), 45, mats.metal)));
  // handrail along the outer edge, following the nosings
  const railPts = sol.lines.slice(1).map((ln, k) => {
    const [ix, iz] = ln.inner, [ox, oz] = ln.outer;
    const f = Math.max(0, 1 - 40 / Math.hypot(ox - ix, oz - iz));
    return V(ix + (ox - ix) * f, (k + 1) * R + RAIL_H, iz + (oz - iz) * f);
  });
  if (railPts.length > 1) {
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), railPts.length * 4, 22, 10), mats.rail);
    rail.castShadow = true;
    mesh.add(rail);
    railPts.forEach((p, k) => { if (k % 2 === 0) mesh.add(rod(V(p.x, p.y - RAIL_H, p.z), p, 10, mats.metal)); });
  }
  const A = X1 - w;
  if (type === "lwinder") mesh.add(box(w + 400, SLAB_T, 900, mats.slab, A + w / 2, rise - SLAB_T / 2, Z1 + 450));
  else mesh.add(box(900, SLAB_T, w + 200, mats.slab, -450, rise - SLAB_T / 2, w + r.wellGap + w / 2));
  return { mesh, dims: [
    [V(-300, 0, -300), V(-300, rise, -300), L(rise)],
    [V(0, 0, -300), V(X1, 0, -300), L(X1), V(0, 120, 0)],
    [V(X1 + 300, 0, 0), V(X1 + 300, 0, Z1), L(Z1), V(0, 120, 0)],
  ] };
}

function sectorShape(r0, r1, a0, a1) {
  const s = new THREE.Shape();
  s.moveTo(r0 * Math.cos(a0), r0 * Math.sin(a0));
  s.lineTo(r1 * Math.cos(a0), r1 * Math.sin(a0));
  s.absarc(0, 0, r1, a0, a1, false);
  s.lineTo(r0 * Math.cos(a1), r0 * Math.sin(a1));
  s.absarc(0, 0, r0, a1, a0, true);
  return s;
}

function horizontalSector(r0, r1, a0, a1, thickness, mat) {
  const geo = new THREE.ExtrudeGeometry(sectorShape(r0, r1, a0, a1), { depth: thickness, bevelEnabled: false, curveSegments: 24 });
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function buildSpiral(r, mats, d, L) {
  const { treads, riser: R, degPerStep, outerRadius: ro, innerRadius: ri, totalRise: rise } = r;
  const th = degPerStep * Math.PI / 180, T = d.T;
  const mesh = new THREE.Group();
  const colH = rise + RAIL_H + 100;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(ri, ri, colH, 32), mats.metal);
  col.position.y = colH / 2;
  col.castShadow = true;
  mesh.add(col);
  for (let i = 0; i < treads; i++) {
    const tr = horizontalSector(ri, ro, i * th, (i + 1) * th + 0.01, T, mats.tread);
    tr.position.y = (i + 1) * R - T;
    mesh.add(tr);
    const a = (i + 0.5) * th;
    const p = V(Math.cos(a) * (ro - 40), (i + 1) * R, -Math.sin(a) * (ro - 40));
    mesh.add(rod(p, p.clone().setY((i + 1) * R + RAIL_H), 10, mats.metal));
  }
  const landing = horizontalSector(ri, ro, treads * th, treads * th + Math.max(Math.PI / 2, th), SLAB_T, mats.landing);
  landing.position.y = rise - SLAB_T;
  mesh.add(landing);
  const pts = [];
  const steps = Math.ceil(treads * 8);
  for (let k = 0; k <= steps; k++) {
    const a = (k / steps) * treads * th + th * 0.5;
    pts.push(V(Math.cos(a) * (ro - 40), R + (a / th - 0.5) * R + RAIL_H, -Math.sin(a) * (ro - 40)));
  }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps * 2, 22, 10), mats.rail);
  rail.castShadow = true;
  mesh.add(rail);
  return { mesh, dims: [
    [V(ro + 300, 0, 0), V(ro + 300, rise, 0), L(rise)],
    [V(-ro, 0, ro + 300), V(ro, 0, ro + 300), `Ø ${L(2 * ro)}`, V(0, 120, 0)],
  ] };
}

const BUILDERS = {
  straight: buildStraight, straightLanding: buildStraightLanding, lshaped: buildLShaped,
  ushaped: buildUShaped, lwinder: buildWinders, uwinder: buildWinders, spiral: buildSpiral,
};

/** Stair footprint in model coordinates (before mirroring). */
function footprintOf(r) {
  if (r.type === "spiral") return { minX: -r.outerRadius, maxX: r.outerRadius, minZ: -r.outerRadius, maxZ: r.outerRadius };
  return { minX: 0, maxX: r.footprint.x, minZ: 0, maxZ: r.footprint.z };
}

/** Mirror plane for left-hand stairs: flight-1 centre line (z = w/2), or z = 0 for spirals. */
function mirrorZ(r) {
  if (r.hand !== "left") return null;
  return r.type === "spiral" ? 0 : r.stairWidth / 2;
}

// ─── Scene management ────────────────────────────────────────────────────────

function disposeTree(obj) {
  obj.traverse(o => {
    o.geometry?.dispose();
    if (o.isSprite || o.isLine) { o.material.map?.dispose(); o.material.dispose(); }
  });
}

function scaleLabels(group, camDist) {
  const h = Math.max(90, camDist * 0.02);
  group.traverse(o => { if (o.isSprite) o.scale.set(h * o.userData.aspect, h, 1); });
}

export default function Model3D({ result, captureRef, theme = "dark" }) {
  const { t, L, showGrid = true } = useI18n();
  const mountRef = useRef(null);
  const ctx = useRef(null);

  // one-time scene setup
  useEffect(() => {
    const el = mountRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 10, 60000);
    scene.add(new THREE.HemisphereLight(0xdfeaf5, 0x1a2633, 1.1));
    const sun = new THREE.DirectionalLight(0xfff2e0, 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), new THREE.ShadowMaterial({ opacity: 0.3 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const orb = { theta: -0.75, phi: 1.1, r: 6000, minR: 500, maxR: 30000, target: V(0, 0, 0) };
    const update = () => {
      camera.position.set(
        orb.target.x + orb.r * Math.sin(orb.phi) * Math.sin(orb.theta),
        orb.target.y + orb.r * Math.cos(orb.phi),
        orb.target.z + orb.r * Math.sin(orb.phi) * Math.cos(orb.theta),
      );
      camera.lookAt(orb.target);
      const dims = scene.getObjectByName("dims");
      if (dims) scaleLabels(dims, orb.r);
    };

    const canvas = renderer.domElement;
    let drag = null;
    const onDown = e => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; };
    const onMove = e => {
      if (!drag) return;
      orb.theta -= (e.clientX - drag.x) * 0.006;
      orb.phi = Math.min(Math.PI * 0.49, Math.max(0.08, orb.phi - (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY };
      update();
    };
    const onUp = () => { drag = null; canvas.style.cursor = "grab"; };
    const onWheel = e => { e.preventDefault(); orb.r = Math.min(orb.maxR, Math.max(orb.minR, orb.r * Math.exp(e.deltaY * 0.001))); update(); };
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    const resize = () => {
      const w = el.clientWidth || 640, h = el.clientHeight || 480;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf;
    const loop = () => { raf = requestAnimationFrame(loop); renderer.render(scene, camera); };
    loop();

    const mats = makeMaterials();
    ctx.current = { scene, camera, orb, update, sun, mats, grid: null };
    if (captureRef) captureRef.current = () => renderer.domElement.toDataURL("image/png");

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      if (captureRef) captureRef.current = null;
      ["stairs", "dims"].forEach(n => { const o = scene.getObjectByName(n); if (o) disposeTree(o); });
      Object.values(mats).forEach(m => m.dispose());
      renderer.dispose();
      el.removeChild(canvas);
      ctx.current = null;
    };
  }, [captureRef]);

  // theme: background; measuring grid on the floor (1 m / 100 mm, or 1 ft / 3 in)
  useEffect(() => {
    const c = ctx.current;
    if (!c) return;
    c.scene.background = new THREE.Color(BG[theme] ?? BG.dark);
    if (c.grid) {
      c.scene.remove(c.grid);
      c.grid.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      c.grid = null;
    }
    if (!showGrid) return;
    const [major, minor] = GRID[theme] ?? GRID.dark;
    const imperial = L.units === "in";
    const size = imperial ? 60 * 304.8 : 20000;
    const minorGrid = new THREE.GridHelper(size, imperial ? 240 : 200, minor, minor);
    const majorGrid = new THREE.GridHelper(size, imperial ? 60 : 20, major, major);
    minorGrid.position.y = 0.4;
    majorGrid.position.y = 0.8;
    c.grid = new THREE.Group();
    c.grid.add(minorGrid, majorGrid);
    if (c.origin) c.grid.position.set(c.origin.x, 0, c.origin.z);
    c.scene.add(c.grid);
  }, [theme, showGrid, L]);

  // rebuild geometry when the result, units or theme change
  useEffect(() => {
    const c = ctx.current;
    if (!c) return;
    ["stairs", "dims"].forEach(n => { const o = c.scene.getObjectByName(n); if (o) { c.scene.remove(o); disposeTree(o); } });
    if (!result) return;
    const build = BUILDERS[result.type];
    if (!build) return;
    RAIL_H = result.handrailHeight ?? 900;
    const d = { T: result.treadThickness ?? 40, nosing: result.nosing ?? 20, open: result.risers === "open" };
    const { mesh, dims } = build(result, c.mats, d, v => L(v));

    const mz = mirrorZ(result);
    const root = new THREE.Group();
    root.name = "stairs";
    if (mz != null) { mesh.scale.z = -1; mesh.position.z = 2 * mz; }
    root.add(mesh);

    const dimGroup = new THREE.Group();
    dimGroup.name = "dims";
    const mirror = p => (mz != null ? V(p.x, p.y, 2 * mz - p.z) : p);
    const dimColor = theme === "light" ? 0xa3580a : 0xf2a93b;
    dims.forEach(([a, b, text, offset]) => {
      const pa = mirror(a), pb = mirror(b);
      dimGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pa, pb]), new THREE.LineBasicMaterial({ color: dimColor })));
      const label = makeLabel(text, theme !== "light");
      label.position.copy(pa).add(pb).multiplyScalar(0.5).add(offset ?? V(0, 0, 0));
      dimGroup.add(label);
    });

    // Centre the stair's footprint on the world origin. The measuring grid starts at the
    // footprint's (min x, max z) corner — the bottom-left corner of the 2D plan (after
    // mirroring, 3D z equals the plan's sheet coordinate).
    root.updateMatrixWorld(true);
    const box3 = new THREE.Box3().setFromObject(root);
    const fp = footprintOf(result);
    const [z0, z1] = mz != null ? [2 * mz - fp.maxZ, 2 * mz - fp.minZ] : [fp.minZ, fp.maxZ];
    const cx = (fp.minX + fp.maxX) / 2, cz = (z0 + z1) / 2;
    root.position.set(-cx, 0, -cz);
    dimGroup.position.copy(root.position);
    c.origin = V(fp.minX - cx, 0, z1 - cz);
    if (c.grid) c.grid.position.set(c.origin.x, 0, c.origin.z);
    c.scene.add(root, dimGroup);

    const size = box3.getSize(V(0, 0, 0));
    const radius = size.length() / 2;
    c.orb.target.set(0, size.y * 0.42, 0);
    c.orb.r = radius / Math.sin((c.camera.fov * Math.PI / 180) / 2) * 0.95;
    c.orb.minR = radius * 0.4;
    c.orb.maxR = radius * 8;
    const sh = c.sun.shadow.camera;
    sh.left = sh.bottom = -radius * 1.5;
    sh.right = sh.top = radius * 1.5;
    sh.near = 10; sh.far = radius * 8;
    sh.updateProjectionMatrix();
    c.sun.position.set(radius * 1.2, radius * 2.5, radius * 1.6);
    c.update();
  }, [result, L, theme]);

  return (
    <div className="model3d">
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
      {result && (
        <div className="model-legend">
          <span className="num">{t("summary", { n: result.nSteps, R: result.riser, G: result.going, a: result.angle })}</span>
          <br />{t("orbit")}
        </div>
      )}
    </div>
  );
}
