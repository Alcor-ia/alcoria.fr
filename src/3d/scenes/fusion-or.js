// FUSION · OR — le symbole coulé d'un seul bloc dans l'or, en lévitation au-dessus d'un sol satiné,
// dans un studio nuit. Il tourne à peine, les boîtes à lumière glissent sur ses congés, le sol le
// reflète, et une lumière chaude passe par l'étoile en creux. 8 s, boucle parfaite.
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { palette } from '../core/brand.js';
import { phase, TAU } from '../core/ease.js';
import { fusedSolid, meshOf, softboxEnv, satinFloor, glowWall, castMaps, lightPool, exact } from './_fusion-kit.js';

export const meta = {
  title: 'Fusion · or', section: 'hero (logo d\'un seul tenant, or coulé)', duration: 8, loop: true, poster: 5,
  stage: {
    background: '#070b1c', fov: 17, exposure: 1.0, envIntensity: 1.0, shadows: false,
    bloom: { strength: 0.14, radius: 0.7, threshold: 0.92 },
    post: { ao: false, vignette: 0.42, grain: 0.028 },
  },
};

const FLOOR = -1.2, WALL = -11, POOL = -1.3;

export function setup({ stage, camera, scene }) {
  // ce que l'or reflète : une grande boîte au-dessus, deux bandes latérales, un rappel bas, le reste dans le noir bleuté
  scene.environment = softboxEnv(stage.renderer, {
    room: '#0b1230', roomPower: 0.5,
    panels: [
      { pos: [-3, 9, 4], size: [12, 6], color: '#fff3dc', power: 5.5, edge: 0.6 },    // plafonnier, large et doux
      { pos: [-9, 2.5, 5], size: [2.2, 11], color: '#fff6e6', power: 9, edge: 0.3 },  // bande gauche (reflet net)
      { pos: [9, 1, 2], size: [1.6, 10], color: '#ffe2b0', power: 6, edge: 0.3 },     // bande droite, plus chaude
      { pos: [-3, 3.5, 11], size: [20, 12], color: '#fff0d4', power: 2.3, edge: 1 },     // face, très doux : dégradé sur la face plane
      { pos: [11, 2, 8], size: [8, 10], color: '#ffe6bd', power: 1.5, edge: 1 },      // débouchage à droite : la face ne tombe jamais dans le noir
      { pos: [0, -6, 6], size: [10, 3], color: '#ffd9a0', power: 1.2, edge: 0.6 },    // rebond du sol
      { pos: [5, 4, -9], size: [3, 9], color: '#ffe9c4', power: 7, edge: 0.3 },       // contre-jour
    ],
  });
  scene.background = exact('#090e22');
  const wall = glowWall({ z: WALL, core: exact('#151f49'), edge: exact('#090e22'), center: [0, FLOOR], radius: [9, 5.5], power: 1.5 });
  scene.add(wall);
  scene.add(satinFloor({ y: FLOOR, color: exact('#070b1b'), strength: 0.7, f0: 0.05, blur: 0.026, far: exact('#090e22'), fadeNear: 30, fadeFar: 40, reach: [-1, 8] }));

  const key = new THREE.DirectionalLight('#fff1d6', 1.1); key.position.set(-3.5, 5, 5); scene.add(key);
  const sweep = new THREE.DirectionalLight('#fff6e0', 0); scene.add(sweep);
  const rim = new THREE.DirectionalLight('#ffd98a', 1.6); rim.position.set(2, 2.5, -5); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);
  const rough = castMaps({ soft: 0.42, grain: 0 });
  const gold = mat('or', { color: '#e6bd5c', roughness: 0.36, clearcoat: 0, roughnessMap: rough });
  rig.add(meshOf(fusedSolid({ depth: 0.3, bevel: 0.05, bevelSegments: 12, pillow: 0.16 }), gold, { cast: false }));

  // la lumière derrière l'étoile : une petite nappe chaude en retrait, gardée dans l'axe caméra → étoile
  const pool = lightPool({ color: palette.orPale, size: 1.15, power: 1.35 }); pool.position.z = POOL; scene.add(pool);

  return {
    update(t) {
      const p = phase(t, meta.duration), a = p * TAU;
      rig.rotation.set(0.07 * Math.sin(a + 0.4), 0.44 * Math.sin(a), 0.02 * Math.sin(2 * a));
      rig.position.y = 0.025 * Math.sin(a + 1);
      // les boîtes à lumière glissent sur l'or (le studio tourne un peu autour de l'objet), et un reflet fait le tour
      scene.environmentRotation.y = 0.35 * Math.sin(a - 0.9);
      sweep.position.set(5 * Math.cos(a + 2.2), 2.2 + 1.2 * Math.sin(a), 5 * Math.sin(a + 2.2));
      sweep.intensity = 0.5 + 0.4 * Math.sin(a + 2.2 - Math.PI / 2 + 1.2);
      const c = Math.sin(p * Math.PI) ** 2;
      camera.position.set(0.5 * Math.sin(a), -0.3 + 0.1 * Math.cos(a), 13 - 0.9 * c);
      camera.lookAt(0, -0.52, 0);
      // la nappe reste derrière l'étoile (droite caméra → centre du symbole, prolongée)
      const k = -POOL / camera.position.z;
      pool.position.x = -camera.position.x * k; pool.position.y = rig.position.y + (rig.position.y - camera.position.y) * k;
      pool.material.opacity = 0.9 + 0.1 * Math.sin(a * 2 + 1);
    },
  };
}
