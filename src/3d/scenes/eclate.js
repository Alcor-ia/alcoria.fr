// MÉTHODE / about — exploded view: the four blades come apart in layers, in glass, with gold
// construction lines between their corners, then close back. Seamless 10 s loop.
import * as THREE from 'three';
import { createLogo } from '../core/logo.js';
import { mat } from '../core/materials.js';
import { palette } from '../core/brand.js';
import { seg, inOutQuint, phase, TAU } from '../core/ease.js';
import { starLight, gradientDome, glow } from '../core/fx.js';

export const meta = {
  title: 'Éclaté',
  section: 'méthode / à propos',
  duration: 10,
  loop: true,
  poster: 4.5,
  stage: { background: palette.nuit, fov: 26, exposure: 1.1, envIntensity: 1.0, bloom: { strength: 0.45, radius: 0.5, threshold: 0.85 } },
};

export function setup({ stage, camera, scene }) {
  scene.add(gradientDome({ top: '#243066', bottom: '#060a18', exponent: 1.2 }));
  stage.keyLight({ position: [3, 5, 4], intensity: 2.0, shadow: false });
  const logo = createLogo({ materials: [mat('or'), mat('verre')], pitchDeg: 3, depth: 0.12, bevel: 0.03 });
  scene.add(logo.group);
  const star = starLight({ color: palette.or, intensity: 2.5 }); logo.group.add(star);
  const halo = glow({ color: palette.or, size: 1.6, opacity: 0.5 }); logo.group.add(halo);

  // guide lines: from each blade corner (and arc ends) down the explode axis
  const N = 4 * 3;
  const pos = new Float32Array(N * 2 * 3);
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const guides = new THREE.LineSegments(geo, new THREE.LineDashedMaterial({ color: palette.or, dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0.8 }));
  logo.group.add(guides);
  const local = logo.blades.map(b => {
    const f = b.frame, c = f.corner, r = f.radius;
    return [[c.x, c.y], [c.x + r * Math.cos(f.a0), c.y + r * Math.sin(f.a0)], [c.x + r * Math.cos(f.a1), c.y + r * Math.sin(f.a1)]];
  });

  return {
    update(t) {
      const p = phase(t, meta.duration);
      const e = inOutQuint(seg(t, 0.8, 3.6)) * (1 - inOutQuint(seg(t, 6.6, 9.4)));
      for (const b of logo.blades) {
        const k = b.index;
        b.root.position.copy(b.home).addScaledVector(b.radial, 0.22 * e);
        b.root.position.z = (k - 1.5) * 0.85 * e;
        b.root.rotation.z = (k - 1.5) * 0.06 * e;
      }
      star.position.z = 0; star.setIntensity(1.5 + 2 * e, 0.6 + 0.4 * e);
      halo.material.opacity = 0.25 + 0.35 * e;
      // lines go from the top layer to the bottom layer, along each point's own blade
      let i = 0;
      for (const b of logo.blades) {
        for (const [x, y] of local[b.index]) {
          const z0 = -1.275 * e, z1 = 1.275 * e;
          const v = new THREE.Vector3(x, y, 0).add(b.radial.clone().multiplyScalar(0.22 * e));
          pos.set([v.x, v.y, z0, v.x, v.y, z1], i); i += 6;
        }
      }
      geo.attributes.position.needsUpdate = true; guides.computeLineDistances();
      guides.material.opacity = 0.75 * e;
      logo.group.rotation.set(0, 0, p * TAU * 0.25 + 0.15);
      // three-quarter camera that swings around a little
      const a = 0.75 + 0.35 * Math.sin(p * TAU);
      camera.position.set(Math.sin(a) * 6.6, 2.6 + 0.4 * Math.cos(p * TAU), Math.cos(a) * 6.6);
      camera.lookAt(0, 0, 0);
    },
  };
}
