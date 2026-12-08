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
