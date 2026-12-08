// The symbol as ONE seamless solid: the blades are merged in 2D (boolean union) before extrusion,
// so no edge or joint shows between them. The star in the middle stays a hole.
import * as THREE from 'three';
import polygonClipping from '../lib/polygon-clipping/index.js';
import { bladeFrame } from './logo.js';

/** Blade k as a closed polygon [[x,y],...] in logo space (arc sampled with `steps` segments). */
export function bladePolygon(k, steps = 128) {
  const f = bladeFrame(k), c = f.corner, r = f.radius, pts = [[c.x, c.y]];
  for (let i = 0; i <= steps; i++) { const a = f.a0 + (f.a1 - f.a0) * (i / steps); pts.push([c.x + r * Math.cos(a), c.y + r * Math.sin(a)]); }
  pts.push([c.x, c.y]);
  return pts;
}

/** Union of the given blades -> MultiPolygon (polygon-clipping format: [[outer, ...holes], ...]). */
export function unionPolygons(blades = [0, 1, 2, 3], steps = 128) {
  return polygonClipping.union(...blades.map(k => [[bladePolygon(k, steps)]]));
}

/** Union of the given blades as THREE.Shape[] (holes included). */
export function fusedShapes(blades = [0, 1, 2, 3], steps = 128) {
  return unionPolygons(blades, steps).map(([outer, ...holes]) => {
    const s = new THREE.Shape(outer.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of holes) s.holes.push(new THREE.Path(h.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y))));
    return s;
  });
}

export function fusedGeometry(blades = [0, 1, 2, 3], { depth = 0.14, bevel = 0.03, bevelSegments = 6, steps = 128 } = {}) {
  const g = new THREE.ExtrudeGeometry(fusedShapes(blades, steps), {
    depth, curveSegments: 1, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}
