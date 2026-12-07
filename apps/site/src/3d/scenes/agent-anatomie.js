// ANATOMIE D'UN AGENT — de quoi est fait un agent, et la boucle qu'il suit (page /agent-ia/).
// Sur un plateau de plâtre, cinq pièces tangibles autour d'un anneau de rails, d'abord en vue éclatée, qui
// se posent puis travaillent : le carnet d'instructions (la tâche écrite), le mécanisme qui raisonne (deux
// roues dentées à nu, le symbole d'or floqué sur le moyeu), les prises qui se branchent sur trois logiciels,
// le fichier à fiches (la mémoire) et le tampon de la validation, devant un bac de fiches terminées.
// Une fiche sort du carnet (le but : deux lignes), fait le tour sur son chariot et gagne une ligne à chaque
// pièce ; le tampon lui pose sa pastille d'or, elle rejoint le bac, les pièces se soulèvent à nouveau.
// Pas de personne, pas de texte, pas de boîte fermée, pas de centre.
//
// Boucle parfaite de 12 s, tout est fonction de t modulo la durée : pose (0 à 1,3 s), tour de la fiche
// (1,2 à 10,3 s), retour du chariot et vue éclatée (10,3 à 12 s). La fiche posée sur le bac à la fin est
// celle qu'on voit dessus au début : le bac descend d'une épaisseur de fiche.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';

const N = 5;
export const meta = {
  title: "De quoi est fait un agent — les pièces et la boucle",
  section: "les pièces d'un agent et sa boucle",
  duration: 12,
  loop: true,
  poster: 9.5,                                        // le tampon vient de se relever : la fiche est complète, pastille d'or
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.014;
const RR = 1.12, RW = 0.5;                            // anneau : rayon, largeur
const PR = 0.62, PH = 0.16;                           // socle d'une pièce : rayon, hauteur
const RS = RR + RW / 2 + 0.03 + PR;
const R0 = RS + PR + 0.24;
const DL = 0.38, DW = 0.28, DT = 0.024;               // fiche : longueur (radiale), largeur, épaisseur
const YD = Y0 + PH + DT / 2;                          // centre d'une fiche posée sur le chariot ou sur un socle
const SPOT = 0.27;                                    // place de la fiche sur un socle, depuis son bord intérieur
const ANGLES = [-36, -108, 180, 108, 36].map(a => a * DEG);   // carnet, mécanisme, prises, fichier, tampon
// arrêts du chariot à chaque pièce [arrivée, départ]
const HALTE = [[0, 1.9], [2.8, 3.8], [4.7, 5.7], [6.6, 7.6], [8.5, 10.3]], RETOUR = 11.6;
const NE = [1.15, 1.45, 1.85];                        // la fiche sort du carnet, glisse sur le chariot
const TAMPON = [8.6, 8.95, 9.1, 9.45];                // descend, appuie, remonte
const SORT = [9.6, 9.95, 10.3];                       // la fiche quitte le chariot, se pose sur le bac
const ZC = -(RS - RR);                                // le rail, dans le repère d'un socle (z vers l'extérieur)
const MX = 0.125, MZ = -0.08;                         // la pastille sur la fiche
const or = (o = {}) => finish.or({ color: '#e9ae38', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#fabb3c', emissiveIntensity: 0.22, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };
const radial = (a, r, y) => v3(r * Math.sin(a), y, r * Math.cos(a));

function disc(r, h, bevel = 0.02, hole = 0) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  if (hole) { const p = new THREE.Path(); p.absarc(0, 0, hole, 0, TAU, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 128 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

/** roue dentée à plat, ajourée (n dents, rayon primitif r) */
function roue(r, n, h) {
  const s = new THREE.Shape(), d = 0.024;
  for (let k = 0; k < n; k++) [[0.04, -d], [0.2, d], [0.5, d], [0.66, -d]].forEach(([f, e], j) => {
    const a = (k + f) * TAU / n, x = (r + e) * Math.cos(a), y = (r + e) * Math.sin(a);
    if (k + j) s.lineTo(x, y); else s.moveTo(x, y);
  });
  s.closePath();
  for (let k = 0; k < 4; k++) { const p = new THREE.Path(); p.absarc(r * 0.56 * Math.cos(k * TAU / 4 + 0.785), r * 0.56 * Math.sin(k * TAU / 4 + 0.785), r * 0.2, 0, TAU, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); g.translate(0, 0.006, 0);
  return g;
}

const CAM = { look: [0.02, 0.25, 0.4], off: [0.42, 10.3, 10.5] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.34);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.35, 0, 0.5, 1, 0);
  glint.position.set(4.5, 1.6, 7.5); glint.target.position.set(0, 0.3, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const clair = c => finish.platre(c, { roughness: 0.78 });
  const blanc = () => finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 });
  const sombre = () => finish.platre('#5a554d', { roughness: 0.7 });
  const encre = () => finish.platre('#4f4c47', { roughness: 0.9 });

  // --- le plateau, l'anneau de rails, les cinq socles
  add(disc(R0, Y0), finish.platre('#e4e0d8'));
  add(at(disc(RR + RW / 2, TRACK, 0.005, RR - RW / 2), 0, Y0 - 0.001, 0), finish.platre('#d1ccc2'), { cast: false });
  const joint = new THREE.TorusGeometry(RR, 0.006, 6, 160); joint.rotateX(Math.PI / 2);
  add(at(joint, 0, Y0 + TRACK, 0), finish.platre('#c2bcb0'), { cast: false });
  const socles = ANGLES.map(a => {
    const c = radial(a, RS, Y0);
    add(at(disc(PR, PH, 0.025), c.x, c.y, c.z), finish.platre('#cfc9be'));
    const g = new THREE.Group(); g.position.copy(radial(a, RS, Y0 + PH)); g.rotation.y = a; scene.add(g);
    return g;
  });
  const groupe = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // --- 0. le carnet d'instructions : un bloc de pages, la page du dessus écrite, la spirale
  const carnet = groupe(socles[0], 0, 0, 0.14); carnet.scale.setScalar(1.3);
  add(at(blockGeometry(0.4, 0.07, 0.5, { r: 0.012, seg: 2 }), 0, 0.035, 0), clair('#d9d3c9'), { parent: carnet });
  const page = groupe(carnet, 0, 0.07, 0);
  add(at(blockGeometry(0.38, 0.012, 0.48, { r: 0.005, seg: 1 }), 0, 0.006, 0), blanc(), { parent: page });
  add(merge([0.26, 0.2, 0.26, 0.15, 0.22].map((w, i) => at(new THREE.BoxGeometry(w, 0.004, 0.018), -0.03 - (0.26 - w) / 2, 0.014, -0.15 + i * 0.065))), encre(), { parent: page, cast: false });
  const orCarnet = or(), flCarnet = flocage({ size: 0.042, material: orCarnet, turn: -ANGLES[0] });
  flCarnet.position.set(0.1, 0.012, 0.17); page.add(flCarnet);
  const spirale = groupe(carnet, -0.19, 0.045, 0);
  add(merge([...Array(8)].map((_, i) => at(new THREE.TorusGeometry(0.03, 0.006, 8, 20), 0, 0, -0.2 + i * 0.057))), sombre(), { parent: spirale });

  // --- 1. le mécanisme qui raisonne : une platine, deux axes, deux roues dentées à nu
  const meca = groupe(socles[1], 0, 0, 0.1); meca.scale.setScalar(1.3);
  const AX = [[-0.11, 0], [0.205, 0]];
  add(merge([at(blockGeometry(0.72, 0.05, 0.5, { r: 0.03 }), 0.02, 0.025, 0), ...AX.map(([x, z]) => at(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 20), x, 0.1, z))]), clair('#d4cdc1'), { parent: meca });
  const roues = [[0.2, 14, '#ece8e0'], [0.115, 8, '#c8bfb0']].map(([r, n, c], i) => {
    const g = groupe(meca, AX[i][0], 0.09 + i * 0.035, AX[i][1]);
    add(roue(r, n, 0.06), finish.platre(c, { roughness: 0.7 }), { parent: g });
    add(at(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.075, 28), 0, 0.0375, 0), finish.platre(c, { roughness: 0.7 }), { parent: g });
    return g;
  });
  const orMeca = or(), flMeca = flocage({ size: 0.05, material: orMeca, turn: -ANGLES[1] });
  flMeca.position.y = 0.075; roues[0].add(flMeca);

  // --- 2. les accès : un boîtier, trois câbles, trois prises qui entrent dans trois logiciels
  const acces = groupe(socles[2]); acces.scale.setScalar(1.12);
  const PX = [-0.32, 0, 0.32], PZ0 = -0.03, PZ1 = 0.085, HZ = -0.34;
  const boitier = groupe(acces, 0, 0, HZ);
  add(at(blockGeometry(0.3, 0.1, 0.14, { r: 0.03 }), 0, 0.05, 0), clair('#d4cdc1'), { parent: boitier });
  const LOGI = [0.17, 0.25, 0.2];
  const dessus = [
    [-34, 34].map((r, i) => { const b = new THREE.BoxGeometry(0.125, 0.004, 0.014); b.rotateY(r * DEG); return at(b, (i ? 1 : -1) * 0.05, 0, -0.03); }),
    [(() => { const b = new THREE.TorusGeometry(0.06, 0.009, 6, 36); b.rotateX(Math.PI / 2); return b; })()],
    [-0.06, 0, 0.06].map(z => at(new THREE.BoxGeometry(0.14, 0.004, 0.014), 0, 0, z)),
  ];
  const logiciels = PX.map((x, i) => {
    const g = groupe(acces, x, 0, 0.28);
    add(at(blockGeometry(0.24, LOGI[i], 0.24, { r: 0.03 }), 0, LOGI[i] / 2, 0), clair(['#ddd8cf', '#d9d3c9', '#dbd5ca'][i]), { parent: g });
    add(at(merge(dessus[i]), 0, LOGI[i] + 0.002, 0), sombre(), { parent: g, cast: false });
    add(at(new THREE.BoxGeometry(0.1, 0.05, 0.01), 0, 0.075, -0.121), sombre(), { parent: g, cast: false });
    return g;
  });
  const prises = PX.map(x => {
    const g = groupe(acces, x, 0.05, PZ0);
    add(at(blockGeometry(0.11, 0.07, 0.1, { r: 0.02, seg: 2 }), 0, 0.025, 0), blanc(), { parent: g });
    add(merge([-0.025, 0.025].map(dx => at(new THREE.BoxGeometry(0.014, 0.02, 0.05), dx, 0.025, 0.07))), sombre(), { parent: g });
    const cable = add(at(new THREE.BoxGeometry(0.022, 0.022, 1), 0, 0, 0.5), sombre(), { parent: acces });
    return { g, cable, x };
  });

  // --- 3. la mémoire : un fichier ouvert, ses fiches debout, une fiche qui sort
  const fichier = groupe(socles[3], 0, 0, 0.12); fichier.scale.setScalar(1.3);
  const FW = 0.5, FD = 0.4, FH = 0.19, EP = 0.022;
  add(merge([at(blockGeometry(FW, EP, FD, { r: 0.008, seg: 1 }), 0, EP / 2, 0),
    ...[-1, 1].map(s => at(blockGeometry(EP, FH, FD, { r: 0.008, seg: 1 }), s * (FW - EP) / 2, FH / 2, 0)),
    ...[-1, 1].map(s => at(blockGeometry(FW, FH, EP, { r: 0.008, seg: 1 }), 0, FH / 2, s * (FD - EP) / 2))]), clair('#d4cdc1'), { parent: fichier });
  const NF = 7, VIF = 3, fiches = groupe(fichier), fz = i => -0.14 + i * 0.047;
  const fiche = i => merge([at(new THREE.BoxGeometry(FW - 0.07, 0.25, 0.012), 0, 0.15, fz(i)), at(new THREE.BoxGeometry(0.1, 0.035, 0.012), -0.15 + (i * 3 % 4) * 0.1, 0.29, fz(i))]);
  add(merge([...Array(NF)].map((_, i) => i).filter(i => i !== VIF).map(fiche)), finish.platre('#efeae1', { roughness: 0.8 }), { parent: fiches });
  const vive = add(fiche(VIF), blanc(), { parent: fiches });

  // --- 4. la validation : une potence, le tampon, et le bac des fiches terminées
  const valid = socles[4];
  const TX = -MZ, TZ = ZC + MX, POT = [0.38, -0.4], HB = 0.42;
  const bras = Math.hypot(TX - POT[0], TZ - POT[1]), cap = Math.atan2(TX - POT[0], TZ - POT[1]);
  const potence = groupe(valid, POT[0], 0, POT[1]);
  potence.rotation.y = cap;
  add(at(blockGeometry(0.1, HB, 0.1, { r: 0.025 }), 0, HB / 2, 0), clair('#d4cdc1'), { parent: potence });
  const haut = groupe(potence, 0, HB, 0);
  add(merge([at(blockGeometry(0.07, 0.05, bras + 0.14, { r: 0.02, seg: 2 }), 0, 0, bras / 2 - 0.01), at(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 24), 0, 0, bras)]), clair('#c8bfb0'), { parent: haut });
  const tampon = groupe(haut, 0, 0, bras);
  const TB = Y0 + PH + DT - (Y0 + PH + HB);            // dessous du tampon quand il appuie, dans le repère du bras
  add(merge([at(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 16), 0, 0.275, 0), at(new THREE.SphereGeometry(0.06, 24, 16), 0, 0.52, 0), at(new THREE.CylinderGeometry(0.075, 0.085, 0.07, 32), 0, 0.035, 0)]), finish.platre('#f2eee7', { roughness: 0.66 }), { parent: tampon });
  const BAC = 0.16, NP = 4;
  const bac = groupe(valid, 0, 0, BAC);
  add(merge([[-1, 0], [1, 0], [0, 1]].map(([sx, sz]) => at(blockGeometry(sx ? 0.02 : DW + 0.06, 0.1, sx ? DL + 0.04 : 0.02, { r: 0.006, seg: 1 }), sx * (DW / 2 + 0.02), 0.05, sz * (DL / 2 + 0.01)))), clair('#d4cdc1'), { parent: bac });
  const pile = add(at(blockGeometry(DW, NP * DT, DL, { r: 0.007, seg: 2 }), 0, -NP * DT / 2, 0), finish.platre('#f4f1ea', { roughness: 0.8 }), { parent: bac });

  // --- le chariot de la fiche
  const char = new THREE.Group(); scene.add(char);
  const CH = PH - TRACK - 0.016;
  add(at(blockGeometry(0.5, CH, 0.42, { r: 0.04, joints: [0.45], gap: 0.01, inset: 0.016 }), 0, TRACK + 0.016 + CH / 2, 0), finish.platre('#c8bfb0', { roughness: 0.72 }), { parent: char });
  add(merge([[-0.16, 1], [-0.16, -1], [0.16, 1], [0.16, -1]].map(([x, s]) => { const g = new THREE.CylinderGeometry(0.035, 0.035, 0.04, 20); g.rotateX(Math.PI / 2); return at(g, x, TRACK + 0.028, s * 0.18); })), sombre(), { parent: char });

  // --- les fiches : celle qui fait le tour, celle du dessus du bac (3 InstancedMesh : feuille, lignes, pastille)
  const NI = 2, NL = 5;
  const LX = [-0.115, -0.07, -0.025, 0.02, 0.065], LW = [0.17, 0.135, 0.17, 0.12, 0.085], LZ = -0.095;
  const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const sheet = inst(blockGeometry(DL, DT, DW, { r: 0.007, seg: 2 }), blanc(), NI, true);
  const lines = inst(at(new THREE.BoxGeometry(0.016, 0.005, 1), 0, 0, 0.5), encre(), NI * NL, false);
  const mark = inst(new THREE.CylinderGeometry(0.038, 0.038, 0.006, 30), or({ emissiveIntensity: 0.3 }), NI, false);

  const M4 = new THREE.Matrix4(), L4 = new THREE.Matrix4(), S4 = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3();
  const T = meta.duration;
  const put = (k, p, a, sc, done, gold) => {
    Xa.set(Math.sin(a), 0, Math.cos(a)); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
    M4.makeBasis(Xa, Ya, Za); M4.scale(S3.set(sc, sc, sc)); M4.setPosition(p);
    sheet.setMatrixAt(k, M4);
    for (let q = 0; q < NL; q++) {
      if (done[q] < 0.01) { lines.setMatrixAt(k * NL + q, Z0); continue; }
      L4.makeTranslation(LX[q], DT / 2 + 0.002, LZ).multiply(S4.makeScale(1, 1, LW[q] * done[q]));
      lines.setMatrixAt(k * NL + q, M4.clone().multiply(L4));
    }
    if (gold > 0.01) { const g = outBack(gold, 1.8); L4.makeTranslation(MX, DT / 2 + 0.003, MZ).multiply(S4.makeScale(g, 1, g)); mark.setMatrixAt(k, M4.clone().multiply(L4)); }
    else mark.setMatrixAt(k, Z0);
  };
  const PLEIN = [1, 1, 1, 1, 1];
  // le travail de chaque pièce pendant l'arrêt du chariot : 0 → 1 → 0
  const travail = (t, i) => smooth(seg(t, HALTE[i][0] + 0.05, HALTE[i][0] + 0.35)) * (1 - smooth(seg(t, HALTE[i][1] - 0.2, HALTE[i][1] + 0.1)));

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      const f = camera.aspect < 16 / 9 ? Math.pow(camera.aspect / (16 / 9), 0.12) : 1;
      camera.position.set(CAM.look[0] + CAM.off[0] * f + cx, CAM.look[1] + CAM.off[1] * f + cy, CAM.look[2] + CAM.off[2] * f);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      // --- la vue éclatée : chaque pièce a ses parties soulevées, qui se posent l'une après l'autre
      const ecl = i => { const d = i * 0.1; return (1 - smoother(seg(t, 0.1 + d, 0.9 + d)) + smoother(seg(t, 10.5 + d, 11.4 + d))) * (1 + 0.05 * Math.sin(3 * w + i)); };
      const e = [0, 1, 2, 3, 4].map(ecl);

      // --- le chariot
      let pos = 0;
      for (let i = 0; i < N; i++) pos += smoother(seg(t, HALTE[i][1], i < N - 1 ? HALTE[i + 1][0] : RETOUR));
      const phi = ANGLES[0] - pos * 72 * DEG;
      char.position.copy(radial(phi, RR, Y0));
      char.rotation.y = phi;
      const deck = radial(phi, RR, YD);

      // --- la fiche qui fait le tour
      const a0 = ANGLES[0], a4 = ANGLES[4];
      const lignes = [1, 1, smooth(seg(t, 3.1, 3.5)), smooth(seg(t, 5.0, 5.4)), smooth(seg(t, 6.9, 7.3))];
      const gold = seg(t, TAMPON[1], TAMPON[1] + 0.25);
      const descend = DT * smooth(seg(t, SORT[2], RETOUR));
      if (t < NE[0] || t >= RETOUR) put(0, deck, 0, 0, PLEIN, 0);
      else if (t < NE[2]) {
        const spot = radial(a0, RS - PR + SPOT, YD), from = radial(a0, RS - PR + SPOT + 0.2, YD + 0.03);
        const p = t < NE[1] ? from.lerp(spot, smooth(seg(t, NE[0], NE[1]))) : spot.lerp(deck, smoother(seg(t, NE[1], NE[2])));
        put(0, p, a0, smooth(seg(t, NE[0], NE[1] - 0.04)), lignes, 0);
      } else if (t < SORT[0]) put(0, deck, phi, 1, lignes, gold);
      else {
        const spot = radial(a4, RS - PR + SPOT, YD + 0.012), fin = radial(a4, RS + BAC, YD + DT / 2);
        const p = t < SORT[1] ? deck.lerp(spot, smoother(seg(t, SORT[0], SORT[1]))) : spot.lerp(fin, smoother(seg(t, SORT[1], SORT[2])));
        p.y -= descend;
        put(0, p, a4, 1, PLEIN, 1);
      }
      // la fiche du dessus du bac, et le bac qui descend d'une fiche quand la nouvelle s'y pose
      pile.position.y = DT / 2 - descend;
      put(1, radial(a4, RS + BAC, YD - descend), a4, 1, PLEIN, 1);
      [sheet, lines, mark].forEach(im => { im.instanceMatrix.needsUpdate = true; });

      // --- 0. le carnet
      const w0 = bump(t, NE[0] + 0.1, 0.3);
      page.position.y = 0.07 + 0.2 * e[0] + 0.02 * w0;
      spirale.position.y = 0.045 + 0.1 * e[0];
      orCarnet.emissiveIntensity = 0.22 + 0.6 * w0;
      // --- 1. le mécanisme : un tour de la grande roue pendant l'arrêt
      const tour = TAU * smoother(seg(t, HALTE[1][0], HALTE[1][1] + 0.1));
      roues[0].rotation.y = tour; roues[1].rotation.y = -tour * 14 / 8 + 0.1;
      roues[0].position.y = 0.09 + 0.26 * e[1]; roues[1].position.y = 0.125 + 0.14 * e[1];
      orMeca.emissiveIntensity = 0.22 + 0.7 * travail(t, 1);
      // --- 2. les prises entrent l'une après l'autre dans les logiciels
      boitier.position.y = 0.16 * e[2];
      logiciels.forEach((g, i) => { g.position.y = (0.1 + 0.05 * i) * e[2]; });
      prises.forEach(({ g, cable, x }, i) => {
        const k = smooth(seg(t, HALTE[2][0] + 0.05 + i * 0.12, HALTE[2][0] + 0.3 + i * 0.12)) * (1 - smooth(seg(t, HALTE[2][1] - 0.1, HALTE[2][1] + 0.2)));
        g.position.set(x, 0.05 + 0.22 * e[2], PZ0 + (PZ1 - PZ0) * k);
        const dx = x, dy = g.position.y - 0.02 - boitier.position.y, dz = g.position.z - 0.05 - HZ;
        cable.position.set(0, 0.045 + boitier.position.y, HZ);
        cable.lookAt(acces.localToWorld(v3(dx, 0.045 + boitier.position.y + dy, HZ + dz)));
        cable.scale.z = Math.hypot(dx, dy, dz);
      });
      // --- 3. une fiche sort du fichier
      fiches.position.y = 0.3 * e[3];
      vive.position.y = 0.13 * travail(t, 3);
      // --- 4. le tampon
      haut.position.y = HB + 0.18 * e[4];
      const appui = smoother(seg(t, TAMPON[0], TAMPON[1])) * (1 - smoother(seg(t, TAMPON[2], TAMPON[3])));
      tampon.position.y = -0.14 + (TB + 0.14) * appui;
    },
  };
}
