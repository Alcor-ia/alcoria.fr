// The symbol as ONE seamless solid, with the same API as createLogo() (core/logo.js).
// Scenes that move the symbol as a whole can swap createLogo -> createSolidLogo with no other change:
// the per-blade roots still exist (so turnAroundCorner / puffs keep working on invisible blades),
// but what is seen and what casts shadows is a single fused mesh with no joints.
// Tom 2026-12-01: "c'est mieux quand les 4 pales sont fusionnées". Keep createLogo only for scenes
// where the blades separate on purpose (assemblage, éclaté, essaim, turbine, quatre agents, respiration).
import { createLogo } from './logo.js';
import { fusedGeometry } from './fused.js';
import * as THREE from 'three';

export function createSolidLogo({ materials, material, depth = 0.14, bevel = 0.022, castShadow = true, ...rest } = {}) {
  const api = createLogo({ materials: materials || [material], depth, bevel, castShadow, ...rest });
  for (const b of api.blades) { b.mesh.visible = false; b.mesh.castShadow = false; }
  const m = material || (materials && materials[0]);
  const solid = new THREE.Mesh(fusedGeometry([0, 1, 2, 3], { depth, bevel: Math.max(0.012, bevel) }), m);
  solid.castShadow = castShadow; solid.receiveShadow = true; solid.name = 'alcoria-symbol-solid';
  api.group.add(solid);
  api.solid = solid;
  const d = api.dispose; api.dispose = () => { d(); solid.geometry.dispose(); };
  return api;
}
