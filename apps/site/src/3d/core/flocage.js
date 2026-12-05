// The Alcoria symbol "floqué" (inlaid) on the top of an object: a thin gold plate cut to the exact
// symbol, lying flat, star hollow. In the scenes the AI is a set of small real tools in light plaster
// (library, card file, printer, server cabinet), never a black box; the inlay says
// the AI is Alcoria's (Tom, 5 December 2026: « représenter l'IA par le logo Alcoria, incrusté dedans,
// comme si c'était floqué »). Gold: someone who already works with AI (rule of the site).
//   const f = flocage({ size: 0.3, material });  f.position.y = topOfObject;  object.add(f)
// size: half-width of the symbol (it spans about -size..size). The plate sits on y = 0, facing +y,
// read upright from a camera on +z.
import * as THREE from 'three';
import { fusedGeometry } from './fused.js';

export function flocage({ size = 0.3, depth = 0.008, material, turn = 0 } = {}) {
  const k = 1 / size;
  const g = fusedGeometry([0, 1, 2, 3], { depth: depth * k, bevel: Math.min(0.012, depth * k * 0.45), bevelSegments: 2, steps: 96 });
  g.scale(size, size, size);
  g.rotateX(-Math.PI / 2);
  g.translate(0, depth / 2, 0);
  if (turn) g.rotateY(turn);
  const m = new THREE.Mesh(g, material);
  m.name = 'alcoria-flocage';
  m.castShadow = false; m.receiveShadow = true;
  return m;
}
