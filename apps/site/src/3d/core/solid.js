// The symbol as ONE seamless solid: the four blades are merged in 2D before extrusion (core/fused.js),
// so no edge or joint ever shows between them. The symbol is always shown this way, never as separate blades.
import { fusedGeometry } from './fused.js';
import * as THREE from 'three';

export function createSolidLogo({ material, materials, depth = 0.14, bevel = 0.022, castShadow = true } = {}) {
  const group = new THREE.Group(); group.name = 'alcoria-symbol';
  const solid = new THREE.Mesh(fusedGeometry([0, 1, 2, 3], { depth, bevel: Math.max(0.012, bevel) }), material || (materials && materials[0]));
  solid.castShadow = castShadow; solid.receiveShadow = true; solid.name = 'alcoria-symbol-solid';
  group.add(solid);
  return { group, solid, dispose() { solid.geometry.dispose(); } };
}
