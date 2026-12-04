// MODÈLES LOCAUX — gouvernance. Une enceinte de plâtre (socle et muret bas, sans ouverture) posée sur
// le cyclorama. Dedans, douze documents à plat avancent d'un cran à la fois sur une piste fermée : ils
// sortent de l'archive (un meuble à trois tiroirs, un par niveau de classification), passent sous le
// modèle (un bloc laqué noir) et en ressortent rédigés, puis s'arrêtent au poste de relecture : le
// document se redresse vers nous, un tampon descend et le valide. Il retourne ensuite à l'archive.
// Chaque document garde sa teinte (sa classification) d'un bout à l'autre ; rien ne franchit le muret.
// Pas de symbole : la page d'accueil le montre déjà à trois endroits (règle du site).
//
// Boucle parfaite : un convoyeur à crans. 3 crans de 3,4 s = 10,2 s ; après 3 crans chaque document
// a pris la place d'un document de même teinte, et l'état (rédigé, tamponné) dépend seulement de
// l'endroit de la piste. Les changements d'état se font à couvert, sous le modèle et sous l'archive.
//
// Finition studio (déc. 2026), comme marque-conseil-audit : cyclorama papier, une seule clé à ombres
// douces fixe, plâtre mat aux vraies dimensions, laque pour le modèle et le tampon. Les documents,
// leurs lignes et leurs visas sont 3 InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

const STEP = 3.4, MOVE = 1.55, NSTEP = 3;
export const meta = {
  title: 'Modèles locaux — gouvernance',
  section: 'vos données restent chez vous',
  duration: STEP * NSTEP,
  loop: true,
  poster: MOVE + 1.32,                                // document relu, tampon posé
  stage: { ...look('papier', { fogNear: 20, fogFar: 52 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

// --- la piste : un stade (deux droites, deux demi-cercles), parcourue dans le sens trigonométrique vue de dessus
const LS = 3.2, R = 0.9, L = 2 * LS + 2 * Math.PI * R;
const N = 12, D = L / N;                              // douze documents, un cran = un espacement
const S_MODEL = LS - 0.6;                              // le modèle, sur la droite de devant
const J_REVIEW = 2, J_ARCHIVE = 4;                     // crans après le modèle : relecture, archive
const Y0 = 0.06, TRACK = 0.006;                        // dessus du socle, épaisseur de la piste
const DL = 0.5, DW = 0.36, DT = 0.045;                 // document : longueur (dans le sens de la piste), largeur, épaisseur
const TONES = ['#f2efe9', '#d9d3c7', '#b7b0a3'];       // trois classifications, du clair au taupe
const INK = '#55534e';

function pathAt(s, out) {
  s = ((s % L) + L) % L;
  let x, z, dx, dz;
  if (s < LS) { x = -LS / 2 + s; z = R; dx = 1; dz = 0; }
  else if (s < LS + Math.PI * R) { const a = (s - LS) / R; x = LS / 2 + R * Math.sin(a); z = R * Math.cos(a); dx = Math.cos(a); dz = -Math.sin(a); }
  else if (s < 2 * LS + Math.PI * R) { const u = s - LS - Math.PI * R; x = LS / 2 - u; z = -R; dx = -1; dz = 0; }
  else { const a = (s - 2 * LS - Math.PI * R) / R; x = -LS / 2 - R * Math.sin(a); z = -R * Math.cos(a); dx = -Math.cos(a); dz = Math.sin(a); }
  out.x = x; out.z = z; out.yaw = Math.atan2(-dz, dx);
  return out;
}

/** stade plein (ou anneau si rIn) extrudé vers le haut, base à y = 0 */
function stadium(a, r, h, { rIn = 0, bevel = 0.02 } = {}) {
  // contour échantillonné sans point doublé (un point de fermeture répété laisse une couture sur le flanc)
  const path = (P, rr) => {
    const pts = [], n = 48;
    for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + Math.PI * i / n; pts.push(new THREE.Vector2(a + rr * Math.cos(t), rr * Math.sin(t))); }
    for (let i = 0; i <= n; i++) { const t = Math.PI / 2 + Math.PI * i / n; pts.push(new THREE.Vector2(-a + rr * Math.cos(t), rr * Math.sin(t))); }
    P.setFromPoints(pts); return P;
  };
  const sh = path(new THREE.Shape(), r);
  if (rIn) sh.holes.push(path(new THREE.Path(), rIn));
  const g = new THREE.ExtrudeGeometry(sh, { depth: h - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

const CAM = { look: [0.4, 0.1, 0.05], off: [4.2, 7.4, 11.0] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -10, radius: 7, width: 160 }));

  // --- lumière : la clé de marque-conseil-audit (chaude, douce, fixe), ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -6.0); key.target.position.set(0.4, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  // un reflet bas côté caméra, pour la laque du modèle et du tampon
  const glint = new THREE.SpotLight('#ffffff', 0.25, 0, 0.5, 1, 0);
  glint.position.set(5.5, 0.6, 7); glint.target.position.set(1.2, 0.3, 0.6);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };

  // --- l'enceinte : socle, muret continu, piste incrustée
  add(stadium(LS / 2, R + 0.82, Y0, { bevel: 0.018 }), finish.platre('#e4e0d8'));
  const muret = add(stadium(LS / 2, R + 0.74, 0.24, { rIn: R + 0.62, bevel: 0.022 }), finish.platre('#d6d1c7'));
  muret.position.y = Y0 - 0.005;
  const track = add(stadium(LS / 2, R + 0.25, TRACK + 0.004, { rIn: R - 0.25, bevel: 0.002 }), finish.platre('#d3cec4'), { cast: false });
  track.position.y = Y0 - 0.004;

  // --- le modèle : un bloc laqué noir en arche, sous lequel la piste passe
  const p = {};
  pathAt(S_MODEL, p);
  const top = blockGeometry(0.9, 0.36, 0.74, { r: 0.04, joints: [0.72], gap: 0.014, inset: 0.02 }); top.translate(0, 0.11 + 0.18, 0);
  const feet = [-1, 1].map(k => { const g = blockGeometry(0.9, 0.11, 0.08, { r: 0.02 }); g.translate(0, 0.055, k * 0.33); return g; });
  const model = add(mergeGeometries([top, ...feet]), finish.laque({ roughness: 0.4 }));
  model.position.set(p.x, Y0, p.z);

  // --- l'archive : trois tiroirs, un par classification (taupe en bas), sur la droite du fond
  pathAt(S_MODEL + J_ARCHIVE * D, p);
  const archive = new THREE.Group(); archive.position.set(p.x, Y0, p.z); scene.add(archive);
  [...TONES].reverse().forEach((c, k) => {
    const m = new THREE.Mesh(blockGeometry(0.92, 0.2, 0.78, { r: 0.03 }), finish.platre(c));
    m.position.y = 0.11 + 0.1 + k * 0.212; m.castShadow = m.receiveShadow = true; archive.add(m);
  });
  [-1, 1].forEach(k => { const m = new THREE.Mesh(blockGeometry(0.92, 0.11, 0.08, { r: 0.02 }), finish.platre('#a8a194')); m.position.set(0, 0.055, k * 0.35); m.castShadow = m.receiveShadow = true; archive.add(m); });

  // --- le poste de relecture : potence en plâtre (côté intérieur), tampon laqué au-dessus du coin du document
  const RV = pathAt(S_MODEL + J_REVIEW * D, {});       // sommet du virage de droite
  const MARK = { x: -0.155, z: -0.095 };                 // le visa, en bas de page (repère du document)
  const sx = RV.x + MARK.z, sz = RV.z - MARK.x;         // au sommet, x local -> -z monde, z local -> +x monde
  const post = blockGeometry(0.11, 0.98, 0.11, { r: 0.025 }); post.translate(RV.x - 0.5, 0.49, sz);
  const arm = blockGeometry(0.48, 0.075, 0.11, { r: 0.025 }); arm.translate(RV.x - 0.5 + 0.215 + 0.04, 0.93, sz);
  add(mergeGeometries([post, arm]), finish.platre('#cbc5ba')).position.y = Y0;
  const shaft = new THREE.CylinderGeometry(0.022, 0.022, 0.56, 24); shaft.translate(0, 0.07 + 0.28, 0);
  const knob = new THREE.SphereGeometry(0.045, 24, 16); knob.translate(0, 0.07 + 0.58, 0);
  const head = blockGeometry(0.115, 0.07, 0.115, { r: 0.02 }); head.translate(0, 0.035, 0);
  const stamp = add(mergeGeometries([head, shaft.toNonIndexed(), knob.toNonIndexed()].map(g => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; })), finish.laque());
  const STAMP_UP = 0.36, STAMP_DOWN = TRACK + DT + 0.004;

  // --- les documents (3 InstancedMesh : feuilles, lignes, visas)
  const docGeo = blockGeometry(DL, DT, DW, { r: 0.012, seg: 2 });
  const lineGeo = mergeGeometries([0.165, 0.115, 0.065, 0.015, -0.035].map((x, k) => {
    const w = k === 4 ? 0.17 : 0.27 - 0.03 * (k % 2);
    const g = new THREE.BoxGeometry(0.022, 0.006, w); g.translate(x, DT / 2 + 0.002, -(0.27 - w) / 2); return g;
  }));
  const markGeo = blockGeometry(0.095, 0.006, 0.095, { r: 0.012, seg: 2 }); markGeo.translate(MARK.x, DT / 2 + 0.002, MARK.z);
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const docs = inst(docGeo, finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), true);
  const lines = inst(lineGeo, finish.platre(INK, { roughness: 0.9 }), false);
  const marks = inst(markGeo, finish.platre('#2a2927', { roughness: 0.6 }), false);
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) docs.setColorAt(i, col.set(TONES[i % 3]));

  const M = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0), P = new THREE.Vector3(), Qt = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), ONE = new THREE.Vector3(1, 1, 1);
  const q = {};

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const n = Math.floor(t / STEP), u = t - n * STEP;
      const moving = u < MOVE, f = moving ? smoother(seg(u, 0, MOVE)) : 0, tau = u - MOVE;
      // relecture (pendant l'arrêt) : le document se redresse vers nous, redescend ; le tampon descend, marque, remonte
      const tilt = moving ? 0 : smooth(seg(tau, 0.05, 0.45)) * (1 - smooth(seg(tau, 0.72, 1.02)));
      const press = moving ? 0 : smooth(seg(tau, 0.98, 1.28)) * (1 - smooth(seg(tau, 1.42, 1.8)));
      const stamped = !moving && tau >= 1.27;

      // caméra : une respiration très lente, périodique
      const w = TAU * t / T, cx = 0.22 * Math.sin(w), cy = 0.08 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      stamp.position.set(sx, Y0 + STAMP_DOWN + (STAMP_UP - STAMP_DOWN) * (1 - press), sz);

      for (let i = 0; i < N; i++) {
        const j = ((i + n + (moving ? 0 : 1)) % N);    // cran de départ (en mouvement) ou d'arrêt
        pathAt(S_MODEL + (j + f) * D, q);
        const atReview = !moving && j === J_REVIEW;
        const a = atReview ? tilt : 0;
        E.set(26 * DEG * a, q.yaw, 0); Qt.setFromEuler(E);
        P.set(q.x, Y0 + TRACK + DT / 2 + 0.11 * a + 0.03 * a * a, q.z);
        M.compose(P, Qt, ONE);
        docs.setMatrixAt(i, M);
        // rédigé : de la sortie du modèle à l'entrée de l'archive (les bascules se font à couvert)
        const written = j < J_ARCHIVE && !(j === 0 && f === 0);
        lines.setMatrixAt(i, written ? M : Z);
        const visa = (j === J_REVIEW && (moving || stamped)) || j === J_REVIEW + 1;
        marks.setMatrixAt(i, visa ? M : Z);
      }
      docs.instanceMatrix.needsUpdate = lines.instanceMatrix.needsUpdate = marks.instanceMatrix.needsUpdate = true;
    },
  };
}
