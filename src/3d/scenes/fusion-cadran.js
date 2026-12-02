// FUSION · CADRAN — le symbole d'un seul tenant, laque noire, debout sur le papier comme une
// petite sculpture. La lumière passe lentement derrière lui : l'ombre tourne comme sur un cadran
// solaire et l'étoile en creux dessine une étoile de lumière au sol. 8 s, boucle.
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { palette } from '../core/brand.js';
import { phase, TAU } from '../core/ease.js';
import { fusedSolid, meshOf } from './_fusion-kit.js';

export const meta = {
  title: 'Fusion · cadran', section: 'à propos / séparateur (ombre et étoile de lumière)', duration: 8, loop: true, poster: 0,
  stage: { background: palette.papier, fov: 26, exposure: 1.0, envIntensity: 0.7 },
};

export function setup({ stage, camera, scene }) {
  const FLOOR = -1.02;
  const sun = stage.keyLight({ position: [0, 4, -5], intensity: 2.6, area: 4.5, mapSize: 2048 });
  sun.shadow.radius = 3;
  stage.shadowCatcher({ opacity: 0.2, y: FLOOR, size: 40 });
  const fill = new THREE.DirectionalLight('#ffffff', 0.9); fill.position.set(-2, 2, 6); scene.add(fill);

  const rig = new THREE.Group(); scene.add(rig);
  const lacquer = mat('encre', { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  rig.add(meshOf(fusedSolid({ depth: 0.3, bevel: 0.04, bevelSegments: 8 }), lacquer));

  return {
    update(t) {
      const p = phase(t, meta.duration), a = p * TAU;
      const az = 0.5 * Math.sin(a);                                   // la lumière va et vient derrière l'objet
      sun.position.set(6 * Math.sin(az), 4.9 + 0.4 * Math.cos(a), -6 * Math.cos(az));
      rig.rotation.y = -0.22 * Math.sin(a);                             // le symbole se tourne à peine vers elle
      camera.position.set(0.3 * Math.sin(a + 1), 4.3, 7.7);
      camera.lookAt(0, -0.5, 0.95);
    },
  };
}
