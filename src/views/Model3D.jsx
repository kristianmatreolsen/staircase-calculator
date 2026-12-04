import { useRef, useEffect } from "react";
import * as THREE from "three";
import { fmt } from "../utils/calculations.js";

// World coordinates (mm): x / z = plan (same as the 2D plan views), y = up.

const T = 40;          // tread thickness
const NOSING = 20;     // tread overhang past the riser
const RISER_T = 18;    // riser board thickness
const STRINGER_T = 40; // stringer thickness
const SLAB_T = 200;    // floor slab / landing thickness
const RAIL_H = 900;    // handrail height above nosing line

function makeMaterials() {
  return {
    tread:    new THREE.MeshStandardMaterial({ color: 0xc89b67, roughness: 0.65 }),
    riser:    new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: 0.8 }),
    stringer: new THREE.MeshStandardMaterial({ color: 0x8a6239, roughness: 0.7 }),
    landing:  new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.7 }),
    slab:     new THREE.MeshStandardMaterial({ color: 0x6f8296, roughness: 0.9, transparent: true, opacity: 0.55 }),
    metal:    new THREE.MeshStandardMaterial({ color: 0x9aa7b4, roughness: 0.35, metalness: 0.6 }),
    rail:     new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.5 }),
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Cylinder between two points. */
function rod(a, b, radius, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 12), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}

function makeLabel(text) {
  const pad = 24, fontPx = 40;
  const ctx0 = document.createElement("canvas").getContext("2d");
  ctx0.font = `600 ${fontPx}px "JetBrains Mono", monospace`;
  const w = Math.ceil(ctx0.measureText(text).width) + pad * 2, h = fontPx + pad;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(11,22,34,0.85)";
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 12); ctx.fill();
  ctx.font = `600 ${fontPx}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#f2a93b";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sprite.userData.aspect = w / h;
  sprite.renderOrder = 10;
  return sprite;
}

function dimLine(a, b, text, offset = new THREE.Vector3()) {
  const g = new THREE.Group();
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xf2a93b })));
  const label = makeLabel(text);
  label.position.copy(a).add(b).multiplyScalar(0.5).add(offset);
  g.add(label);
  return g;
}

/**
 * One flight in local coordinates: climbs +x from y = 0, width along z ∈ [0, w].
 * `risers` risers, `treads` = risers − 1 treads; the last riser lands on the next level.
 */
function buildFlight({ risers, treads, R, G, w, mats, rails = [true, true] }) {
  const g = new THREE.Group();
  for (let i = 1; i <= treads; i++) {
    const x0 = (i - 1) * G - NOSING;
    g.add(box(G + NOSING, T, w, mats.tread, x0 + (G + NOSING) / 2, i * R - T / 2, w / 2));
  }
  for (let i = 1; i <= risers; i++) {
    const h = R - T;
    g.add(box(RISER_T, h, w - 2 * STRINGER_T, mats.riser, (i - 1) * G + RISER_T / 2, (i - 1) * R + h / 2, w / 2));
  }
  // cut stringers under both edges
  const shape = new THREE.Shape();
  const tan = R / G, cos = Math.cos(Math.atan(tan)), waist = 140;
  shape.moveTo(Math.max(0, (waist / cos - R) / tan), 0);
  shape.lineTo(0, 0);
  for (let i = 1; i <= risers; i++) {
    shape.lineTo((i - 1) * G, i * R - T);
    if (i < risers) shape.lineTo(i * G, i * R - T);
  }
  const run = (risers - 1) * G;
  shape.lineTo(run, Math.max(0, R + run * tan - waist / cos));
  shape.closePath();
  const sGeo = new THREE.ExtrudeGeometry(shape, { depth: STRINGER_T, bevelEnabled: false });
  [0, w - STRINGER_T].forEach(z => {
    const s = new THREE.Mesh(sGeo, mats.stringer);
    s.position.z = z;
    s.castShadow = s.receiveShadow = true;
    g.add(s);
  });
  // handrails along the nosing line
  rails.forEach((on, side) => {
    if (!on || treads < 1) return;
    const z = side === 0 ? 30 : w - 30;
    const a = new THREE.Vector3(-NOSING, R + RAIL_H, z);
    const b = new THREE.Vector3(run - NOSING, R + run * tan + RAIL_H, z);
    g.add(rod(a, b, 22, mats.rail));
    [a, b].forEach(p => g.add(rod(new THREE.Vector3(p.x, p.y - RAIL_H, z), p, 15, mats.metal)));
  });
  return g;
}

function place(obj, x, y, z, rotY = 0) {
  obj.position.set(x, y, z);
  obj.rotation.y = rotY;
  return obj;
}

// ─── Stair builders ──────────────────────────────────────────────────────────

function buildStraight(r, mats) {
  const { nSteps: n, treads, riser: R, going: G, stairWidth: w, totalRise: rise, totalRun: run } = r;
  const g = new THREE.Group();
  g.add(buildFlight({ risers: n, treads, R, G, w, mats }));
  g.add(box(900, SLAB_T, w + 400, mats.slab, run + 450, rise - SLAB_T / 2, w / 2));
  g.add(dimLine(new THREE.Vector3(-300, 0, w + 300), new THREE.Vector3(-300, rise, w + 300), `rise ${fmt(rise, 0)}`));
  g.add(dimLine(new THREE.Vector3(0, 0, w + 300), new THREE.Vector3(run, 0, w + 300), `going ${fmt(run, 0)}`, new THREE.Vector3(0, 120, 0)));
  g.add(dimLine(new THREE.Vector3(run + 950, rise, 0), new THREE.Vector3(run + 950, rise, w), `width ${fmt(w, 0)}`, new THREE.Vector3(0, 150, 0)));
  return g;
}

function buildLShaped(r, mats) {
  const { riser: R, going1: g1, going2: g2, stairWidth: w, totalRise: rise, run1, run2, landingDepth: L,
    stepsF1: n1, stepsF2: n2, treads1: t1, treads2: t2, landingHeight: H1 } = r;
  const g = new THREE.Group();
  g.add(buildFlight({ risers: n1, treads: t1, R, G: g1, w, mats }));
  g.add(box(L, SLAB_T, w, mats.landing, run1 + L / 2, H1 - SLAB_T / 2, w / 2));
  g.add(place(buildFlight({ risers: n2, treads: t2, R, G: g2, w, mats }), run1 + L, H1, w, -Math.PI / 2));
  g.add(box(w + 400, SLAB_T, 900, mats.slab, run1 + L - w / 2, rise - SLAB_T / 2, w + run2 + 450));
  g.add(dimLine(new THREE.Vector3(-300, 0, -300), new THREE.Vector3(-300, rise, -300), `rise ${fmt(rise, 0)}`));
  g.add(dimLine(new THREE.Vector3(0, 0, -300), new THREE.Vector3(run1, 0, -300), `flight 1 ${fmt(run1, 0)}`, new THREE.Vector3(0, 120, 0)));
  g.add(dimLine(new THREE.Vector3(run1 + L + 300, H1, w), new THREE.Vector3(run1 + L + 300, H1, w + run2), `flight 2 ${fmt(run2, 0)}`, new THREE.Vector3(0, 120, 0)));
  return g;
}

function buildUShaped(r, mats) {
  const { riser: R, going: G, stairWidth: w, totalRise: rise, run1, run2, landingDepth: L, wellGap: gap,
    stepsF1: n1, stepsF2: n2, treads1: t1, treads2: t2, landingHeight: H1 } = r;
  const W = 2 * w + gap;
  const g = new THREE.Group();
  g.add(buildFlight({ risers: n1, treads: t1, R, G, w, mats }));
  g.add(box(L, SLAB_T, W, mats.landing, run1 + L / 2, H1 - SLAB_T / 2, W / 2));
  g.add(place(buildFlight({ risers: n2, treads: t2, R, G, w, mats }), run1, H1, W, Math.PI));
  g.add(box(900, SLAB_T, w + 200, mats.slab, run1 - run2 - 450, rise - SLAB_T / 2, w + gap + w / 2));
  g.add(dimLine(new THREE.Vector3(run1 + L + 300, 0, -200), new THREE.Vector3(run1 + L + 300, rise, -200), `rise ${fmt(rise, 0)}`));
  g.add(dimLine(new THREE.Vector3(0, 0, -300), new THREE.Vector3(run1, 0, -300), `flight ${fmt(run1, 0)}`, new THREE.Vector3(0, 120, 0)));
  g.add(dimLine(new THREE.Vector3(run1 + L + 200, 0, 0), new THREE.Vector3(run1 + L + 200, 0, W), `overall ${fmt(W, 0)}`, new THREE.Vector3(0, 120, 0)));
  return g;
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
  geo.rotateX(-Math.PI / 2); // shape plane → horizontal, extrusion → +y
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function buildSpiral(r, mats) {
  const { treads, riser: R, degPerStep, outerRadius: ro, innerRadius: ri, totalRise: rise } = r;
  const th = degPerStep * Math.PI / 180;
  const g = new THREE.Group();
  const colH = rise + RAIL_H + 100;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(ri, ri, colH, 32), mats.metal);
  col.position.y = colH / 2;
  col.castShadow = true;
  g.add(col);

  for (let i = 0; i < treads; i++) {
    const t = horizontalSector(ri, ro, i * th, (i + 1) * th + 0.01, T, mats.tread);
    t.position.y = (i + 1) * R - T;
    g.add(t);
    // baluster at the outer leading edge
    const a = (i + 0.5) * th;
    const p = new THREE.Vector3(Math.cos(a) * (ro - 40), (i + 1) * R, -Math.sin(a) * (ro - 40));
    g.add(rod(p, p.clone().setY((i + 1) * R + RAIL_H), 10, mats.metal));
  }
  // top landing (part of the upper floor)
  const landing = horizontalSector(ri, ro, treads * th, treads * th + Math.max(Math.PI / 2, th), SLAB_T, mats.landing);
  landing.position.y = rise - SLAB_T;
  g.add(landing);

  // helical handrail following the nosings
  const pts = [];
  const steps = Math.ceil(treads * 8);
  for (let k = 0; k <= steps; k++) {
    const a = (k / steps) * treads * th + th * 0.5;
    const y = R + (a / th - 0.5) * R + RAIL_H;
    pts.push(new THREE.Vector3(Math.cos(a) * (ro - 40), y, -Math.sin(a) * (ro - 40)));
  }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps * 2, 22, 10), mats.rail);
  rail.castShadow = true;
  g.add(rail);

  g.add(dimLine(new THREE.Vector3(ro + 300, 0, 0), new THREE.Vector3(ro + 300, rise, 0), `rise ${fmt(rise, 0)}`));
  g.add(dimLine(new THREE.Vector3(-ro, 0, ro + 300), new THREE.Vector3(ro, 0, ro + 300), `Ø ${fmt(2 * ro, 0)}`, new THREE.Vector3(0, 120, 0)));
  return g;
}

const BUILDERS = { straight: buildStraight, lshaped: buildLShaped, ushaped: buildUShaped, spiral: buildSpiral };

// ─── Scene management ────────────────────────────────────────────────────────

function disposeTree(obj) {
  obj.traverse(o => {
    o.geometry?.dispose();
    if (o.isSprite || o.isLine) {
      o.material.map?.dispose();
      o.material.dispose();
    }
  });
}

function scaleLabels(group, camDist) {
  const h = Math.max(90, camDist * 0.02);
  group.traverse(o => {
    if (o.isSprite) o.scale.set(h * o.userData.aspect, h, 1);
  });
}

export default function Model3D({ result, captureRef }) {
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
    scene.background = new THREE.Color(0x0b1622);
    const camera = new THREE.PerspectiveCamera(40, 1, 10, 60000);

    scene.add(new THREE.HemisphereLight(0xdfeaf5, 0x1a2633, 1.1));
    const sun = new THREE.DirectionalLight(0xfff2e0, 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), new THREE.ShadowMaterial({ opacity: 0.35 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const grid = new THREE.GridHelper(20000, 40, 0x2c4a6a, 0x16283c);
    grid.position.y = 0.5;
    scene.add(grid);

    const orb = { theta: -0.75, phi: 1.1, r: 6000, minR: 500, maxR: 30000, target: new THREE.Vector3() };
    const update = () => {
      camera.position.set(
        orb.target.x + orb.r * Math.sin(orb.phi) * Math.sin(orb.theta),
        orb.target.y + orb.r * Math.cos(orb.phi),
        orb.target.z + orb.r * Math.sin(orb.phi) * Math.cos(orb.theta),
      );
      camera.lookAt(orb.target);
      const stairs = scene.getObjectByName("stairs");
      if (stairs) scaleLabels(stairs, orb.r);
    };

    // pointer orbit + wheel zoom (works with mouse, pen and touch)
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
    const onWheel = e => {
      e.preventDefault();
      orb.r = Math.min(orb.maxR, Math.max(orb.minR, orb.r * Math.exp(e.deltaY * 0.001)));
      update();
    };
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
    ctx.current = { scene, camera, orb, update, sun, mats };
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
      const stairs = scene.getObjectByName("stairs");
      if (stairs) disposeTree(stairs);
      Object.values(mats).forEach(m => m.dispose());
      renderer.dispose();
      el.removeChild(canvas);
      ctx.current = null;
    };
  }, [captureRef]);

  // rebuild geometry when the result changes
  useEffect(() => {
    const c = ctx.current;
    if (!c) return;
    const old = c.scene.getObjectByName("stairs");
    if (old) { c.scene.remove(old); disposeTree(old); }
    if (!result) return;

    const group = BUILDERS[result.type]?.(result, c.mats);
    if (!group) return;
    group.name = "stairs";
    // centre the footprint on the origin
    const box3 = new THREE.Box3().setFromObject(group);
    const center = box3.getCenter(new THREE.Vector3());
    group.position.set(-center.x, 0, -center.z);
    c.scene.add(group);

    const size = box3.getSize(new THREE.Vector3());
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
  }, [result]);

  return (
    <div className="model3d">
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
      {result && (
        <div className="model-legend">
          {result.nSteps} risers × {fmt(result.riser)} · going {fmt(result.going)} · {fmt(result.angle)}°
          <br />drag to orbit · scroll to zoom
        </div>
      )}
    </div>
  );
}
