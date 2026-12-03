// MARQUE · CONSEIL — l'audit. Un champ de blocs en vrac (les tâches de l'entreprise). Le symbole le
// traverse par bonds lourds, un quart de tour à chaque fois ; à chaque atterrissage, la rangée de
// blocs à côté de lui sursaute et retombe rangée, triée par taille. Devant lui : le désordre. Derrière
// lui : des rangs nets. Boucle parfaite (le monde est périodique, la caméra suit) : 4 bonds, 5,6 s.
//
// Finition studio (déc. 2026) : cyclorama papier sans arête, une seule lumière à ombres (douces, fixe
// dans le monde : aucune ombre ne « nage » pendant le travelling), blocs en plâtre mat aux vraies
// dimensions (congé constant, quatre valeurs du clair au taupe, une gorge fine sur les deux grands),
// symbole en or (site, déc. 2026 : l'or, c'est quelqu'un qui travaille déjà avec l'IA, ici nous qui faisons l'audit). Les blocs sont 4 InstancedMesh (un par gabarit) : 4 appels de dessin.
import * as THREE from 'three';
import { createSolidLogo } from '../core/solid.js';
import { seg, smoother, rng, lerp } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { makeActor, pose, dress, finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

const STEP = 1.4, FLY = 0.62, D = 1.55, NPAT = 4, T0 = 0.42;
export const meta = {
  title: 'Marque · conseil — l\'audit',
  section: 'méthode / diagnostic',
  duration: STEP * NPAT,
  loop: true,
  poster: 3.55,
  stage: { ...look('papier', { fogNear: 20, fogFar: 52 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.55, intensity: 1.15 }, vignette: 0.2, grain: 0.028 } },
};

const S = 0.82, ZL = 1.35;                         // taille et couloir du symbole
const ROWS = [-0.4, -1.25, -2.1, -2.95];           // rangs triés : petit devant, grand au fond
const SIZES = [[0.34, 0.3], [0.44, 0.56], [0.54, 0.84], [0.64, 1.16]]; // [côté, hauteur]
const JOINTS = [[], [], [0.74], [0.8]];       // gorges fines sur les deux grands gabarits
const TONES = ['#e0dcd3', '#d2cdc3', '#bfb9ae', '#a09a8f']; // plâtre clair -> taupe, du petit au grand
const NB = SIZES.length, COLS = 13;
const CAM = { look: [0.25, 0.62, -0.9], off: [-4.3, 6.1, 14.6] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -10, radius: 7, width: 160 }));

  // --- lumière : une clé chaude à ombres douces, fixe dans le monde ; ciel doux ; contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.6, 10.5, -6.0); key.target.position.set(0.8, 0, -0.2);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -12.5, right: 12.5, top: 7, bottom: -7, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  // le reflet : une source basse côté caméra, serrée sur le symbole ; elle glisse sur la laque à chaque bond
  const glint = new THREE.SpotLight('#ffffff', 0.2, 0, 0.36, 1, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  // 4 motifs de colonne : état en vrac -> état rangé
  const r = rng(11);
  const perms = [[3, 0, 2, 1], [1, 3, 0, 2], [2, 1, 3, 0], [0, 2, 1, 3]];
  const patterns = perms.map(perm => SIZES.map(([w, h], b) => {
    const sw = 0.96 + 0.08 * r(), sh = 0.95 + 0.1 * r(), w2 = w * sw, h2 = h * sh;
    const tipped = b > 0 && r() < 0.5;             // certains sont couchés sur le flanc
    const ry = (r() - 0.5) * (tipped ? 24 : 70) * DEG;
    const qm = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, tipped ? Math.PI / 2 * (r() < 0.5 ? 1 : -1) : 0, 'YXZ'));
    return { w: w2, h: h2, sw, sh, qm, tint: new THREE.Color().setScalar(0.97 + 0.06 * r()),
      mx: (r() - 0.5) * (tipped ? 0.2 : 0.62), mz: ROWS[perm[b]] + (r() - 0.5) * 0.2, my: (tipped ? w2 : h2) / 2,
      sz: ROWS[b], delay: 0.02 + 0.07 * b + 0.03 * r(), hop: 0.3 + 0.22 * r() };
  }));

  const blocks = SIZES.map(([w, h], b) => {
    const m = new THREE.InstancedMesh(blockGeometry(w, h, w, { r: 0.032, joints: JOINTS[b], gap: 0.014, inset: 0.02 }), finish.platre(TONES[b]), COLS);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < COLS; i++) m.setColorAt(i, patterns[0][b].tint);
    scene.add(m); return m;
  });

  const logo = dress(createSolidLogo({ material: finish.or(), pitchDeg: 3, depth: 0.18, bevel: 0.03 }), null, { depth: 0.18, bevel: 0.036 });
  scene.add(logo.group);
  // bond c : part à c*STEP+T0 de la colonne c-1, atterrit sur la colonne c
  const events = [];
  for (let c = -2; c <= NPAT + 1; c++) events.push({ type: 'hop', t: c * STEP + T0, d: FLY, dx: D, h: 0.95, q: -1 });
  const actor = makeActor({ x0: -3 * D, scale: S, events });
  const qI = new THREE.Quaternion(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3(), SC = new THREE.Vector3();

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const p = actor(t);
      pose(logo, p, S, ZL);
      const camX = (t / STEP) * D - 1.55 * D;
      camera.position.set(CAM.look[0] + CAM.off[0] + camX, CAM.look[1] + CAM.off[1], CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + camX, CAM.look[1], CAM.look[2]);
      glint.position.set(p.x + 0.55, 0.12, ZL + 3.3); glint.target.position.set(p.x, 0.9, ZL); glint.target.updateMatrixWorld();
      const c0 = Math.round(camX / D) - 6;
      for (let i = 0; i < COLS; i++) {
        const c = c0 + i, pat = patterns[((c % NPAT) + NPAT) % NPAT], land = c * STEP + T0 + FLY;
        pat.forEach((b, j) => {
          const v = seg(t, land + b.delay, land + b.delay + 0.56), f = smoother(v);
          const tau = t - (land + b.delay + 0.56);
          const settle = tau > 0 ? 0.035 * Math.exp(-9 * tau) * Math.abs(Math.sin(15 * tau)) : 0;
          P.set(c * D + lerp(b.mx, 0, f), lerp(b.my, b.h / 2, f) + b.hop * 4 * v * (1 - v) + settle, lerp(b.mz, b.sz, f));
          q.copy(b.qm).slerp(qI, f);
          M.compose(P, q, SC.set(b.sw, b.sh, b.sw));
          blocks[j].setMatrixAt(i, M); blocks[j].setColorAt(i, b.tint);
        });
      }
      for (const m of blocks) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    },
  };
}
