// The Alcoria symbol in 3D, built from the exact charte geometry (see brand.js).
// One unit = 45 SVG units, so the symbol spans about -1..1 on x and y, centred on the origin,
// facing +z (the camera looks down -z by default).
import * as THREE from 'three';
import { symbol } from './brand.js';

const S = 45;
const R = symbol.radius / S;
const DEG = Math.PI / 180;

/** Corner (right-angle apex) of blade k in 3D logo space, plus its arc start angle (radians). */
export function bladeFrame(k) {
  const [cx, cy] = symbol.corners[k];
  const corner = new THREE.Vector2((cx - 50) / S, -(cy - 50) / S);
  // SVG angles grow clockwise on screen; 3D angles grow counter-clockwise, hence the sign flip.
  const a0 = -(-symbol.turnDeg + 90 * k) * DEG; // first straight edge
  const a1 = a0 - 90 * DEG;                      // second straight edge
  const mid = (a0 + a1) / 2;
  const d = (4 * Math.SQRT2 * R) / (3 * Math.PI); // centroid distance of a quarter-disc
  const centroid = new THREE.Vector2(corner.x + d * Math.cos(mid), corner.y + d * Math.sin(mid));
  return { corner, a0, a1, mid, centroid, radius: R };
}

/** 2D shape of blade k. With centered=true the shape is relative to the blade centroid. */
export function bladeShape(k, { centered = true, radiusScale = 1 } = {}) {
  const f = bladeFrame(k);
  const o = centered ? f.centroid : new THREE.Vector2();
  const c = f.corner.clone().sub(o);
  const r = f.radius * radiusScale;
  const s = new THREE.Shape();
  s.moveTo(c.x, c.y);
  s.lineTo(c.x + r * Math.cos(f.a0), c.y + r * Math.sin(f.a0));
  s.absarc(c.x, c.y, r, f.a0, f.a1, true);
  s.lineTo(c.x, c.y);
  return s;
}

/** Is the 2D point (logo space) inside blade k? */
export function insideBlade(k, x, y) {
  const f = bladeFrame(k);
  const vx = x - f.corner.x, vy = y - f.corner.y;
  if (vx * vx + vy * vy > f.radius * f.radius) return false;
  let a = Math.atan2(vy, vx) - f.a1;
  a = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return a <= Math.PI / 2;
}
export const insideSymbol = (x, y) => [0, 1, 2, 3].some(k => insideBlade(k, x, y));

/** The concave four-point star in the middle (negative space), as a THREE.Shape. */
export function starShape(steps = 720) {
  const s = new THREE.Shape();
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    // march outward to the first blade hit, then refine (bisection alone can jump across a blade)
    let lo = 0, hi = 0;
    for (let m = 0; m <= 1.2; m += 0.004) { if (insideSymbol(m * Math.cos(a), m * Math.sin(a))) { hi = m; break; } lo = m; }
    if (!hi) hi = lo;
    for (let j = 0; j < 20; j++) { const m = (lo + hi) / 2; insideSymbol(m * Math.cos(a), m * Math.sin(a)) ? (hi = m) : (lo = m); }
    const x = lo * Math.cos(a), y = lo * Math.sin(a);
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  s.closePath();
  return s;
}

/** n random points inside the symbol (logo space, z=0), each tagged with its blade index. */
export function sampleSymbol(n, rand = Math.random) {
  const out = [];
  while (out.length < n) {
    const x = rand() * 2.1 - 1.05, y = rand() * 2.1 - 1.05;
    for (let k = 3; k >= 0; k--) if (insideBlade(k, x, y)) { out.push({ x, y, blade: k }); break; }
  }
  return out;
}

export function bladeGeometry(k, { depth = 0.14, bevel = 0.022, curveSegments = 96, bevelSegments = 5 } = {}) {
  const g = new THREE.ExtrudeGeometry(bladeShape(k), {
    depth, curveSegments, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelOffset: -bevel, bevelSegments,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/**
 * Build the 3D symbol.
 *   materials: array of 4 materials (blade 0..3) or 2 (alternating).
 *   pitchDeg: tilt of each blade around its radial axis. A few degrees gives the cyclic
 *             overlap of the flat logo; 20-40 turns it into a turbine.
 * Hierarchy per blade: group > blade.root (at centroid, free for your animation)
 *                      > blade.tilt (pitch) > blade.mesh
 */
export function createLogo({ materials, depth = 0.14, bevel = 0.022, pitchDeg = 3, curveSegments = 96, castShadow = true } = {}) {
  if (!materials) throw new Error('createLogo: pass materials (see core/materials.js)');
  const mats = materials.length === 2 ? [materials[0], materials[1], materials[0], materials[1]] : materials;
  const group = new THREE.Group();
  group.name = 'alcoria-symbol';
  const blades = [0, 1, 2, 3].map(k => {
    const f = bladeFrame(k);
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    const mesh = new THREE.Mesh(bladeGeometry(k, { depth, bevel, curveSegments }), mats[k]);
    mesh.castShadow = castShadow; mesh.receiveShadow = true;
    root.add(tilt); tilt.add(mesh); group.add(root);
    const home = new THREE.Vector3(f.centroid.x, f.centroid.y, 0);
    root.position.copy(home);
    const radial = home.clone().normalize();
    const corner = new THREE.Vector3(f.corner.x, f.corner.y, 0);
    return { index: k, root, tilt, mesh, home, radial, corner, frame: f };
  });
  const api = {
    group, blades,
    setPitch(deg) { for (const b of blades) b.tilt.quaternion.setFromAxisAngle(b.radial, deg * DEG); api.pitchDeg = deg; },
    /** put every blade back at its home position/orientation (keeps pitch) */
    reset() { for (const b of blades) { b.root.position.copy(b.home); b.root.quaternion.identity(); b.root.scale.setScalar(1); } },
    /** rotate blade k by angle (radians) around an axis through its right-angle corner */
    turnAroundCorner(k, angle, axis = new THREE.Vector3(0, 0, 1)) {
      const b = blades[k];
      const q = new THREE.Quaternion().setFromAxisAngle(axis, angle);
      const off = b.home.clone().sub(b.corner).applyQuaternion(q);
      b.root.position.copy(b.corner).add(off);
      b.root.quaternion.copy(q);
    },
    dispose() { for (const b of blades) b.mesh.geometry.dispose(); },
  };
  api.setPitch(pitchDeg);
  return api;
}
