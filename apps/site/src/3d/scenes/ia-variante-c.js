// PROPOSAL C, "le monde recâblé": the world as it was, hundreds of ink blocks in rows on the paper, each in its
// place, with its shadow. A gold line writes itself in the air above them, a knot with no beginning and no end.
// Where it has passed, the blocks leave the ground, a few, then all of them, faster and faster, and take their
// place in the knot: the same pieces, in an order nobody had seen, turning at a dizzying speed over the empty ground.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { palette } from '../core/brand.js';
import { seg, smooth, smoother, rng, noise3 } from '../core/ease.js';

export const meta = {
  title: 'IA, variante C : le monde recâblé', duration: 12, loop: true, poster: 10.4,
  stage: { transparent: true, fov: 30, shadows: true, envIntensity: .9 },
  video: { fond: palette.papier, w: 1280, h: 1280 },
};

const T0 = 1.1, PRIS = 5.6, FIN = 11.2, B = .42, COTE = 23, PAS = .36, Y0 = 2.9, S = .92;
const GERMES = [[-2.6, 1.9, 0], [2.9, -1.2, .5], [.4, 3.1, .9], [-1.5, -3, 1.2]];

export function setup({ scene, camera, stage }) {
  const r = rng(3);
  stage.keyLight({ position: [-5, 10, 4], intensity: 2.6, area: 7, mapSize: 2048 });
  const sol = stage.shadowCatcher({ size: 40, opacity: .2, y: 0, color: palette.encre });

  // the knot leans towards the reader, so its three lobes are seen
  const CP = Math.cos(.62), SP = Math.sin(.62);
  const noeud = (a, o = new THREE.Vector3()) => { const x = (2 + Math.cos(3 * a)) * Math.cos(2 * a) * S, y = Math.sin(3 * a) * .9 * S, z = (2 + Math.cos(3 * a)) * Math.sin(2 * a) * S; return o.set(x, Y0 + y * CP - z * SP, y * SP + z * CP); };

  const blocs = [];
  for (let i = 0; i < COTE; i++) for (let j = 0; j < COTE; j++) {
    const x = (i - (COTE - 1) / 2) * PAS, z = (j - (COTE - 1) / 2) * PAS;
    if (r() < .1) { r(); r(); r(); r(); r(); r(); continue; }
    const relief = .5 + .5 * noise3(x * .55 + 3, z * .55, 1.7), h = .1 + .78 * Math.pow(relief, 2.2) * (.5 + .5 * r());
    let d = Infinity; for (const [gx, gz, retard] of GERMES) d = Math.min(d, Math.hypot(x - gx, z - gz) + retard * 1.6);
    blocs.push({ x, z, h, l: .2 + .06 * r(), p: .2 + .06 * r(), d, gris: r() < .22, a: r() * Math.PI * 2, rho: .15 + .3 * Math.sqrt(r()), phi: r() * Math.PI * 2, vr: .6 + 1.2 * r() });
  }
  const DMAX = Math.max(...blocs.map(b => b.d)), E = Math.exp(B * PRIS) - 1;
  for (const b of blocs) b.t = Math.log(1 + b.d / DMAX * E) / B + .25 * r();

  const matiere = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .5, metalness: 0, transparent: true });
  const maille = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, .1), matiere, blocs.length);
  maille.castShadow = true; maille.receiveShadow = true; maille.frustumCulled = false;
  const encre = new THREE.Color('#1d1d1c'), gris = new THREE.Color(palette.gris);
  blocs.forEach((b, i) => maille.setColorAt(i, b.gris ? gris : encre));
  scene.add(maille);

  const courbe = new THREE.Curve(); courbe.getPoint = (q, o = new THREE.Vector3()) => noeud(q * Math.PI * 2, o);
  const SEG = 900, RAD = 10;
  const fil = new THREE.Mesh(new THREE.TubeGeometry(courbe, SEG, .04, RAD, true), new THREE.MeshStandardMaterial({ color: palette.or, roughness: .42, metalness: 0, emissive: palette.or, emissiveIntensity: .32, transparent: true }));
  fil.castShadow = true; scene.add(fil);
  const tete = new THREE.Mesh(new THREE.SphereGeometry(.1, 24, 16), fil.material); tete.castShadow = true; scene.add(tete);

  const m = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), ech = new THREE.Vector3();
  const c = new THREE.Vector3(), c2 = new THREE.Vector3(), tg = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), tourne = new THREE.Quaternion();

  return {
    update(t) {
      const s = t - T0, K = smooth(seg(t, .15, .9)) * (1 - smooth(seg(t, FIN, FIN + .7)));
      matiere.opacity = K; fil.material.opacity = K; sol.material.opacity = .2 * K;
      // the gold line writes itself, slowly then fast, before most of the blocks have moved
      const trace = smoother(seg(s, .2, 3.6));
      fil.geometry.setDrawRange(0, Math.floor(trace * SEG) * RAD * 6);
      noeud(trace * Math.PI * 2, tete.position); tete.visible = trace > 0 && trace < 1;
      const flux = .22 * Math.max(0, s) + .0105 * Math.pow(Math.max(0, s), 3);

      blocs.forEach((b, i) => {
        const w = smoother(seg(s, b.t + .9, b.t + 2.5)), a = b.a + flux;
        if (w <= 0) { pos.set(b.x, b.h / 2, b.z); q.identity(); }
        else {
          noeud(a, c); noeud(a + .01, c2); tg.copy(c2).sub(c).normalize();
          n1.crossVectors(tg, Y).normalize(); n2.crossVectors(tg, n1);
          const phi = b.phi + s * b.vr;
          c.addScaledVector(n1, Math.cos(phi) * b.rho).addScaledVector(n2, Math.sin(phi) * b.rho);
          pos.set(b.x, b.h / 2, b.z).lerp(c, w); pos.y += .5 * Math.sin(Math.PI * w) * (1 - w);
          q0.setFromUnitVectors(Y, tg); tourne.setFromAxisAngle(Y, phi); q0.multiply(tourne);
          q.identity().slerp(q0, w);
        }
        // a block shivers just before it leaves the ground
        const frisson = seg(s, b.t + .55, b.t + .9) * (1 - seg(s, b.t + .9, b.t + 1.1));
        pos.y += .03 * frisson * Math.sin(s * 40 + i);
        m.compose(pos, q, ech.set(b.l, b.h, b.p)); maille.setMatrixAt(i, m);
      });
      maille.instanceMatrix.needsUpdate = true;

      // the camera leaves the ground with the blocks
      const v = smoother(seg(s, 2.5, 8.5)), tour = .3 - .5 * v + .05 * s, recul = 15.5 - 3.3 * v, haut = 9.5 - 3.2 * v;
      camera.position.set(Math.sin(tour) * recul, haut, Math.cos(tour) * recul);
      camera.lookAt(0, .5 + (Y0 - 1.25) * v, 0);
    },
  };
}
