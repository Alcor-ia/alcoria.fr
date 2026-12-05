// OUTILS SUR MESURE — une construction qui grandit, dirigée par une personne (page /outils-sur-mesure/).
// Au centre, le cœur d'IA : un bloc de laque noire floqué sur sa face avant du symbole d'or (Tom,
// 5 décembre 2026 : « représenter l'IA par le logo Alcoria, incrusté dedans, comme si c'était floqué »).
// Une petite tuile s'emboîte d'abord contre lui : un skill, une seule tâche (une fiche dans un creux).
// Puis des modules de plâtre de plus en plus grands viennent se brancher autour, chacun relié au cœur par
// un rail fin : une application (un petit écran), un fichier à fiches (le CRM), des rayonnages chargés de
// boîtes (l'ERP). Des fiches circulent sur les rails : les outils se parlent par le cœur.
// Devant, à droite, une personne debout (la figurine commune de core/personne.js) dirige et fait le
// travail humain. Retour de Tom du 5 décembre 2026 : « Dans la majorité des vidéos, l'humain c'est juste
// un mec qui tamponne. [...] ils n'ont pas envie d'être juste des gens qui tamponnent. » ; son choix :
// « Il dirige et fait le travail humain ». Donc, plus de tampon ni de pupitre :
//  1. elle donne le cap : sur une petite table de pilotage reliée au cœur par un rail, elle relève un
//     jalon couché et le plante dans une cible cerclée d'or ; une perle d'or file sur le rail jusqu'au
//     cœur, le symbole s'allume et la construction commence ;
//  2. pendant que l'IA construit et fait circuler les fiches, elle se tourne vers une deuxième personne,
//     debout en face d'elle à une petite table haute (deux tasses) : bustes tournés l'un vers l'autre,
//     l'un parle avec les mains, l'autre hoche la tête, tour à tour ;
//  3. la validation reste discrète : deux fois, une fiche monte sur la table de pilotage ; elle y jette un
//     coup d'œil sans quitter la conversation, une pastille d'or apparaît sur la fiche, qui repart.
// À la fin, la construction se défait dans l'ordre inverse ; elle reprend le jalon et le couche : la
// mission suivante commence quand elle le replante.
// Source : Tom, 4 et 5 décembre 2026 (« ça peut être un skill mais aussi des applications ultra
// complexes jusqu'à la refonte d'un CRM ou ERP » ; l'IA exécute, l'humain donne la direction, juge et
// garde la responsabilité, et passe son temps sur ce qui a le plus de valeur humaine). Pas de texte.
//
// Boucle parfaite de 10 s : tout est fonction de t ; au début comme à la fin, seuls le cœur, les deux
// tables et les deux personnes sont sur le plateau, le jalon couché sous la main. Les fiches sont 4
// InstancedMesh (feuille, lignes, lignes préparées, pastille d'or). Finition studio, comme
// agent-logiciels : cyclorama papier, une clé chaude à ombres douces, plâtre mat, laque pour le cœur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { personne } from '../core/personne.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

export const meta = {
  title: 'Outils sur mesure — une construction qui grandit',
  section: 'du skill au CRM, autour de l\'IA',
  duration: 10,
  loop: true,
  poster: 5.2,                                         // tout est branché ; elle parle, la fiche vue porte son or
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012, RW = 0.34;            // dessus du plateau, épaisseur et largeur des rails
const DL = 0.3, DW = 0.22, DT = 0.022, LANE = 0.075;  // fiche : longueur (sens du rail), largeur, épaisseur ; voie
const YR = Y0 + TRACK + DT / 2;
const CW = 0.9, CH = 0.8, CD = 0.9;                   // le cœur
const R0 = 2.72, PZ = -0.3;                          // plateau rond
const PILOTE = [1.62, 0.98], LH = 0.74;               // la table de pilotage : position, hauteur du plateau
const ELLE = [1.95, 0.42], LUI = [1.02, 0.12];        // elle (qui dirige) et la personne en face
const TAILLE = 1.28, TH = 0.8;                        // taille des personnes ; hauteur de la table haute
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

/** chemin échantillonné tous les centimètres : at(s) -> position et tangente, en abscisse curviligne */
function path(curves) {
  const cp = new THREE.CurvePath(); curves.forEach(c => cp.add(c));
  const L = cp.getLength(), n = Math.ceil(L / 0.01), pts = [];
  for (let i = 0; i <= n; i++) pts.push(cp.getPoint(i / n));
  const at = (s, out) => {
    const u = Math.min(n - 1e-6, Math.max(0, s / L * n)), i = Math.floor(u), f = u - i;
    out.p.lerpVectors(pts[i], pts[i + 1], f);
    out.t.subVectors(pts[i + 1], pts[i]).normalize();
    return out;
  };
  return { L, at };
}

/** disque épais à bord arrondi (le plateau) */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 96 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

// --- les modules, de plâtre, chacun en deux teintes (origine : au sol, au centre de l'emprise ; face avant en +z)
const BUILD = {
  // un skill : une tuile basse, une seule fiche couchée dans un creux
  skill: () => {
    const body = blockGeometry(0.44, 0.11, 0.3, { r: 0.022 });
    const fiche = blockGeometry(0.3, 0.014, 0.19, { r: 0.004, seg: 2 });
    const lignes = [0.05, 0.015, -0.02, -0.05].map((z, k) => at(new THREE.BoxGeometry(k === 3 ? 0.12 : 0.2, 0.004, 0.014), k === 3 ? -0.04 : 0, 0.122, z));
    return [at(body, 0, 0.055, 0), at(fiche, 0, 0.114, 0), merge(lignes)];
  },
  // une application : un petit écran incliné sur son pied
  app: () => {
    const pied = at(blockGeometry(0.42, 0.05, 0.3, { r: 0.02 }), 0, 0.025, 0.02);
    const col = at(blockGeometry(0.08, 0.2, 0.06, { r: 0.02 }), 0, 0.12, -0.07);
    const ecran = blockGeometry(0.7, 0.46, 0.06, { r: 0.03 }); ecran.rotateX(-12 * DEG); at(ecran, 0, 0.42, -0.06);
    const vitre = new THREE.BoxGeometry(0.6, 0.36, 0.01); vitre.rotateX(-12 * DEG); at(vitre, 0, 0.42, -0.06 + 0.032);
    const n = v3(0, Math.sin(12 * DEG), Math.cos(12 * DEG)), up = v3(0, Math.cos(12 * DEG), -Math.sin(12 * DEG));
    const ui = [[-0.16, 0.1, 0.22, 0.05], [0.13, 0.1, 0.2, 0.05], [0, -0.01, 0.52, 0.09], [-0.12, -0.12, 0.28, 0.05], [0.14, -0.12, 0.16, 0.05]].map(([x, y, w, h]) => {
      const g = new THREE.BoxGeometry(w, h, 0.008); g.rotateX(-12 * DEG);
      const c = v3(x, 0.42, -0.06).addScaledVector(up, y).addScaledVector(n, 0.04);
      return at(g, c.x, c.y, c.z);
    });
    return [merge([pied, col, ecran]), vitre, merge(ui)];
  },
  // le CRM : un fichier à fiches, un bac ouvert et ses fiches debout à onglets
  crm: () => {
    const W = 0.98, D = 0.6, H = 0.32, T = 0.045;
    const bac = [at(blockGeometry(W, 0.04, D, { r: 0.015 }), 0, 0.02, 0),
      at(blockGeometry(W, H, T, { r: 0.015 }), 0, H / 2, D / 2 - T / 2), at(blockGeometry(W, H, T, { r: 0.015 }), 0, H / 2, -D / 2 + T / 2),
      at(blockGeometry(T, H, D, { r: 0.015 }), W / 2 - T / 2, H / 2, 0), at(blockGeometry(T, H, D, { r: 0.015 }), -W / 2 + T / 2, H / 2, 0)];
    const fiches = [];
    for (let i = 0; i < 11; i++) {
      const x = -W / 2 + 0.1 + i * 0.077, h = 0.36 + 0.02 * ((i * 7) % 3), lean = (i === 10 ? -14 : 0) * DEG;
      const f = blockGeometry(0.012, h, D - 2 * T - 0.03, { r: 0.004, seg: 1 });
      const tab = blockGeometry(0.012, 0.06, 0.12, { r: 0.004, seg: 1 });
      at(tab, 0, h / 2 + 0.03, [-0.15, 0, 0.15][i % 3]);
      const g = merge([f, tab]); g.rotateZ(lean); at(g, x, 0.04 + h / 2, 0);
      fiches.push(g);
    }
    return [merge(bac), merge(fiches)];
  },
  // l'ERP : des rayonnages, trois étagères chargées de boîtes
  erp: () => {
    const W = 1.36, H = 1.2, D = 0.46, T = 0.05;
    const cadre = [at(blockGeometry(T, H, D, { r: 0.015 }), -W / 2 + T / 2, H / 2, 0), at(blockGeometry(T, H, D, { r: 0.015 }), W / 2 - T / 2, H / 2, 0),
      at(new THREE.BoxGeometry(W - 2 * T, H - 0.02, 0.016), 0, H / 2, -D / 2 + 0.008)];
    const ys = [0.03, 0.42, 0.81, H - 0.02];
    ys.forEach(y => cadre.push(at(blockGeometry(W - 0.02, 0.04, D, { r: 0.012 }), 0, y, 0)));
    const boites = [];
    const rangs = [[0.3, 0.26, 0.22, 0.32], [0.22, 0.34, 0.2, 0.3], [0.36, 0.2, 0.28, 0.24]];
    rangs.forEach((ws, r) => {
      let x = -W / 2 + T + 0.04;
      ws.forEach((w, k) => {
        const h = [0.28, 0.22, 0.3, 0.25][(k + r) % 4], d = D - 0.1;
        boites.push(at(blockGeometry(w, h, d, { r: 0.02 }), x + w / 2, ys[r] + 0.02 + h / 2, 0.01));
        x += w + 0.035;
      });
    });
    return [merge(cadre), merge(boites)];
  },
};

// les modules autour du cœur : position, rotation, distance du centre où le rail s'arrête, rayon d'approche
const MODS = [
  { k: 'app', x: -1.55, z: 0.4, ry: 0.55, end: 0.34, tons: ['#d9d3c9', '#5a554d', '#e9e5dd'] },
  { k: 'crm', x: -1.08, z: -1.38, ry: 0.32, end: 0.42, tons: ['#d4cdc1', '#f3f0e9'] },
  { k: 'erp', x: 1.08, z: -1.5, ry: -0.3, end: 0.34, tons: ['#d1cbbf', '#e2ddd3'] },
];
// les temps : arrivée du module, rail branché, rail débranché, départ du module
const TIMES = [
  { in: 1.95, on: 2.55, off: 8.6, out: 8.85 },
  { in: 3.0, on: 3.6, off: 8.2, out: 8.45 },
  { in: 4.05, on: 4.65, off: 7.8, out: 8.05 },
];
const SKILL = { in: 1.3, out: 9.2 };                  // la tuile glisse contre le cœur, puis se retire
const D_IN = 0.62, D_RAIL = 0.4, D_OUT = 0.45;
// le jalon (temps de la boucle ; négatif : avant la fin de la boucle précédente)
const J = { turn: -1.3, grab: -1.0, lay: [-0.75, -0.25], plant: [0.25, 0.85], free: 1.0, back: 1.15 };
const T_PLANT = J.plant[1];
// les fiches montées sur la table de pilotage : départ du cœur, durée de la pause ; le coup d'œil
const VUES = [{ t0: 3.25, rest: 1.25 }, { t0: 6.55, rest: 1.2 }];
const T_GO = 0.9, T_LOOK = 0.15;                      // montée vers la table ; le regard part après l'arrivée
// la conversation : qui parle (A : elle, B : l'autre), et quand
const PAROLE = [['A', 1.7, 3.2], ['B', 3.3, 4.75], ['A', 4.85, 6.5], ['B', 6.6, 8.45]];

const CAM = { look: [0.1, 0.62, -0.22], off: [0.45, 8.4, 9.3] };

/** le jalon : une tête ronde sur une tige, un pied ; origine au centre de la tête, tige vers -y */
const JH = 0.2;
function jalonGeo() {
  const tige = at(new THREE.CylinderGeometry(0.011, 0.013, JH - 0.03, 16), 0, -(JH - 0.03) / 2 - 0.016, 0);
  const pied = at(new THREE.CylinderGeometry(0.03, 0.033, 0.014, 28), 0, -JH + 0.007, 0);
  return [merge([tige, pied]), new THREE.SphereGeometry(0.027, 24, 16)];
}
/** une tasse sur sa soucoupe (origine : sous la soucoupe) ; l'anse vers +x */
function tasseGeo() {
  const s = at(new THREE.CylinderGeometry(0.042, 0.036, 0.008, 28), 0, 0.004, 0);
  const c = at(new THREE.CylinderGeometry(0.028, 0.022, 0.046, 24), 0, 0.008 + 0.023, 0);
  const a = new THREE.TorusGeometry(0.013, 0.0045, 8, 20, Math.PI * 1.2); a.rotateZ(-Math.PI * 0.6); at(a, 0.029, 0.034, 0);
  return merge([s, c, a]);
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude d'agent-logiciels, ciel doux, contre-jour froid, un reflet bas sur la laque
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.34);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.35, 0, 0.5, 1, 0);
  glint.position.set(4.0, 1.0, 7.5); glint.target.position.set(0, 0.45, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  add(at(disc(R0, Y0), 0, 0, PZ), finish.platre('#e4e0d8'));

  // --- le cœur : un bloc de laque noire, le symbole d'or floqué sur sa face avant
  add(at(blockGeometry(CW, CH, CD, { r: 0.07, joints: [0.12], gap: 0.014, inset: 0.025 }), 0, Y0 + CH / 2, 0), finish.laque({ roughness: 0.38 }));
  const orFloc = or();
  const floc = flocage({ size: 0.27, material: orFloc });
  floc.rotation.x = Math.PI / 2; floc.position.set(0, Y0 + CH * 0.56, CD / 2 + 0.001);
  scene.add(floc);

  // --- les rails : du cœur à chaque module (et à la table de pilotage), un plat de plâtre qui s'allonge
  const railMat = finish.platre('#d1ccc2');
  const railGeo = at(new THREE.BoxGeometry(1, TRACK, RW), 0.5, TRACK / 2, 0);
  const exitR = d => Math.min(CW / 2 / Math.max(1e-6, Math.abs(d.x)), CD / 2 / Math.max(1e-6, Math.abs(d.z)));
  const rail = (dir, len) => {
    const m = add(railGeo, railMat, { cast: false }); m.position.set(0, Y0 - 0.001, 0);
    m.rotation.y = Math.atan2(-dir.z, dir.x); m.scale.x = len; return m;
  };

  // --- les modules
  const mods = MODS.map((M, i) => {
    const g = new THREE.Group(); g.rotation.y = M.ry; scene.add(g);
    BUILD[M.k]().forEach((geo, j) => add(geo, finish.platre(M.tons[j], { roughness: j ? 0.74 : 0.8 }), { parent: g, cast: true }));
    const dir = v3(M.x, 0, M.z).normalize(), dist = Math.hypot(M.x, M.z);
    const r0 = exitR(dir) - 0.05, r1 = dist - M.end;
    return { g, dir, dist, r0, r1, rail: rail(dir, 0), T: TIMES[i] };
  });
  const skill = new THREE.Group(); scene.add(skill);
  BUILD.skill().forEach((geo, j) => add(geo, finish.platre(['#d6d0c5', '#f6f3ec', '#4f4c47'][j], { roughness: 0.78 }), { parent: skill, cast: j === 0 }));

  // --- la table de pilotage, tournée vers le cœur (repère local : -z regarde le cœur, elle est côté +x) :
  // un plateau sur une colonne ; une cible cerclée d'or où se plante le jalon ; la fiche vue se pose côté -x
  const dL = v3(PILOTE[0], 0, PILOTE[1]).normalize(), thL = Math.atan2(dL.x, dL.z);
  const pilote = new THREE.Group(); pilote.position.set(PILOTE[0], Y0, PILOTE[1]); pilote.rotation.y = thL; scene.add(pilote);
  add(merge([at(blockGeometry(0.34, 0.03, 0.28, { r: 0.012, seg: 2 }), 0, 0.015, 0), at(blockGeometry(0.1, LH - 0.06, 0.1, { r: 0.03 }), 0, (LH - 0.06) / 2 + 0.03, 0)]), finish.platre('#cfc9be'), { parent: pilote });
  add(at(blockGeometry(0.6, 0.04, 0.38, { r: 0.014, seg: 2 }), 0, LH - 0.02, 0), finish.platre('#d8d2c7'), { parent: pilote });
  const CIBLE = v3(0.14, LH, -0.06), COUCHE = v3(0.25, LH + 0.034, 0.115);
  const ringMat = or({ emissiveIntensity: 0.1 });
  const ring = new THREE.TorusGeometry(0.042, 0.006, 10, 40); ring.rotateX(Math.PI / 2);
  add(at(ring, CIBLE.x, LH + 0.002, CIBLE.z), ringMat, { parent: pilote, cast: false });
  add(at(new THREE.CylinderGeometry(0.036, 0.036, 0.003, 28), CIBLE.x, LH + 0.0005, CIBLE.z), finish.platre('#bdb6aa'), { parent: pilote, cast: false });
  const jalon = new THREE.Group(); pilote.add(jalon);
  const [jg1, jg2] = jalonGeo();
  add(jg1, finish.platre('#6f695f', { roughness: 0.7 }), { parent: jalon }); add(jg2, finish.platre('#4f4b45', { roughness: 0.6 }), { parent: jalon });
  pilote.updateMatrixWorld(true);

  // --- la perle d'or qui file de la table de pilotage au cœur quand le jalon est planté
  const perle = add(new THREE.CapsuleGeometry(0.022, 0.05, 6, 16).rotateZ(Math.PI / 2), or({ emissiveIntensity: 0.6 }), { cast: false });
  perle.rotation.y = Math.atan2(-dL.z, dL.x);

  // --- les deux personnes, debout de part et d'autre d'une petite table haute ronde, deux tasses
  const matA = finish.platre('#e6e1d8', { roughness: 0.76, sheen: 0.3, sheenRoughness: 0.8 });
  const matB = finish.platre('#ddd6cb', { roughness: 0.76, sheen: 0.3, sheenRoughness: 0.8 });
  const A = personne({ taille: TAILLE, materiau: matA }), B = personne({ taille: TAILLE * 1.04, materiau: matB });
  const SA = v3(ELLE[0], Y0, ELLE[1]), SB = v3(LUI[0], Y0, LUI[1]);
  const thA = Math.atan2(-(SB.x - SA.x), -(SB.z - SA.z)), thB = thA + Math.PI;
  A.groupe.position.copy(SA); B.groupe.position.copy(SB); scene.add(A.groupe, B.groupe);
  const TC = SA.clone().lerp(SB, 0.5);
  add(merge([at(disc(0.13, 0.016, 0.006), 0, 0, 0), at(new THREE.CylinderGeometry(0.022, 0.026, TH - 0.04, 16), 0, (TH - 0.04) / 2, 0), at(disc(0.19, 0.035, 0.012), 0, TH - 0.035, 0)]),
    finish.platre('#d8d2c7'), {}).position.copy(TC);
  const tasse = tasseGeo(), porcelaine = finish.platre('#f4f1ea', { roughness: 0.5 });
  const fAB = SB.clone().sub(SA).normalize(), sAB = v3(-fAB.z, 0, fAB.x);
  [[-0.08, 0.05, thA], [0.08, -0.05, thB]].forEach(([a, b, th]) => {
    const m = add(tasse, porcelaine); m.position.copy(TC).addScaledVector(fAB, a).addScaledVector(sAB, b).setY(Y0 + TH); m.rotation.y = th + Math.PI;
  });

  // les angles : vers la cible, vers la fiche posée (repère de chaque personne)
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const yawTo = (p, S, th) => wrap(Math.atan2(-(p.x - S.x), -(p.z - S.z)) - th);
  const W_CIBLE = pilote.localToWorld(CIBLE.clone()), W_FICHE = pilote.localToWorld(v3(-0.12, LH, 0.02));
  const aCible = yawTo(W_CIBLE, SA, thA), aFiche = yawTo(W_FICHE, SA, thA), bCible = yawTo(W_CIBLE, SB, thB);

  // le chemin vers la table de pilotage : sur le rail jusqu'au pied, puis une courbe qui monte sur le plateau
  const rL = exitR(dL), distL = Math.hypot(PILOTE[0], PILOTE[1]);
  const E = v3(0, YR, 0).addScaledVector(dL, distL - 0.75);
  const TOPY = Y0 + LH + DT / 2;
  const REST = v3(PILOTE[0], TOPY, PILOTE[1]).addScaledVector(dL, 0.02);
  const TOLECT = path([new THREE.LineCurve3(v3(0, YR, 0).addScaledVector(dL, rL + 0.02), E),
    new THREE.CubicBezierCurve3(E, E.clone().addScaledVector(dL, 0.22), REST.clone().addScaledVector(dL, -0.44).setY(TOPY + 0.2), REST.clone().addScaledVector(dL, -0.2).setY(TOPY + 0.04)),
    new THREE.LineCurve3(REST.clone().addScaledVector(dL, -0.2).setY(TOPY + 0.04), REST)]);
  rail(dL, distL - 0.42);
  const L_END = 0.12;                                  // voie d'arrivée : la fiche se pose côté -x de la table

  // --- les fiches
  const NI = 14;
  const lineSet = (xs, w0) => mergeGeometries(xs.map((x, k) => { const w = k === xs.length - 1 ? w0 * 0.6 : w0 - 0.02 * (k % 2); return at(new THREE.BoxGeometry(0.013, 0.004, w), x, DT / 2 + 0.002, -(w0 - w) / 2 + 0.015); }));
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, NI); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const cards = inst(blockGeometry(DL, DT, DW, { r: 0.006, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), true);
  const ask = inst(lineSet([0.06, 0.025], 0.11), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const done = inst(lineSet([0.075, 0.045, 0.015, -0.015, -0.045], 0.11), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const mark = inst(at(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 28), 0.05, DT / 2 + 0.003, -0.07), or(), false);
  const ALL = [cards, ask, done, mark];

  // les allers-retours sur les rails des modules : une fiche part toutes les 0,7 s, un sens puis l'autre
  const trips = [];
  mods.forEach((m, i) => {
    for (let k = 0, t0 = m.T.on + 0.1 + 0.23 * i; t0 + 0.85 <= m.T.off - 0.05; k++, t0 += 0.7) trips.push({ m, t0, d: 0.85, out: k % 2 === 0 });
  });

  const M4 = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), MK = new THREE.Matrix4();
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3(), o = { p: v3(), t: v3() };
  let slot = 0;
  const put = (p, tan, scale, { done: isDone = false, gold = 0, lane = 0 } = {}) => {
    if (slot >= NI || scale <= 0.001) return;
    Xa.copy(tan); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
    const q = p.clone().addScaledVector(Za, lane);
    M4.makeBasis(Xa, Ya, Za); M4.scale(S3.set(scale, scale, scale)); M4.setPosition(q);
    cards.setMatrixAt(slot, M4); ask.setMatrixAt(slot, isDone ? Z0 : M4); done.setMatrixAt(slot, isDone ? M4 : Z0);
    // la pastille grandit sur place (autour de son centre) quand elle regarde la fiche
    if (gold > 0.001) { const g = outBack(gold, 1.6); MK.makeTranslation(0.05, 0, -0.07).multiply(new THREE.Matrix4().makeScale(g, 1, g)).multiply(new THREE.Matrix4().makeTranslation(-0.05, 0, 0.07)); mark.setMatrixAt(slot, M4.clone().multiply(MK)); }
    else mark.setMatrixAt(slot, Z0);
    slot++;
  };

  // --- le temps : fenêtres cycliques (a peut être négatif : avant la fin de la boucle précédente)
  const T = meta.duration;
  const cyc = (t, a, b, r1, r2 = r1) => Math.max(...[-T, 0, T].map(dt => { const x = t + dt; return smooth(seg(x, a - r1, a)) * (1 - smooth(seg(x, b, b + r2))); }));
  const centre = t => (t > T / 2 ? t - T : t);
  const parle = (t, qui) => PAROLE.reduce((s, [q, a, b]) => (q === qui ? Math.max(s, smooth(seg(t, a, a + 0.35)) * (1 - smooth(seg(t, b - 0.35, b)))) : s), 0);
  // les hochements de celui qui écoute : deux petits signes de tête au milieu de ce que dit l'autre
  const hoche = (t, qui) => PAROLE.reduce((s, [q, a, b]) => (q !== qui ? s + bump(t, a + 0.35 * (b - a), 0.2) + bump(t, a + 0.47 * (b - a), 0.2) + 0.7 * bump(t, a + 0.8 * (b - a), 0.22) : s), 0);
  const geste = (p, sx, t, ph, out) => out.set(sx * (0.1 + 0.025 * Math.sin(TAU * 0.9 * t + ph)), 0.13 + 0.03 * Math.sin(TAU * 1.3 * t + 2 * ph), -0.17 - 0.025 * Math.sin(TAU * 0.7 * t + ph)).applyMatrix4(p.buste.matrixWorld);
  const RD = v3(), RG = v3(), HD = v3(), HG = v3(), JW = v3();

  return {
    update(time) {
      const t = ((time % T) + T) % T, tc = centre(t);
      const w = TAU * t / T, cx = 0.14 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;

      // --- le jalon : couché (u = 0) ou planté dans la cible (u = 1) ; entre les deux, porté par sa main
      const u = tc < 0 ? 1 - smoother(seg(tc, J.lay[0], J.lay[1])) : smoother(seg(tc, J.plant[0], J.plant[1]));
      {
        const P0 = COUCHE, P3 = v3(CIBLE.x, LH + JH, CIBLE.z);
        const a = 1 - u, b = u;
        jalon.position.set(
          a * a * a * P0.x + 3 * a * a * b * P0.x + 3 * a * b * b * P3.x + b * b * b * P3.x,
          a * a * a * P0.y + 3 * a * a * b * (P0.y + 0.17) + 3 * a * b * b * (P3.y + 0.1) + b * b * b * P3.y,
          a * a * a * P0.z + 3 * a * a * b * P0.z + 3 * a * b * b * P3.z + b * b * b * P3.z);
        jalon.rotation.set(0, 0, -Math.PI / 2 * (1 - smooth(seg(u, 0.04, 0.5))));
      }
      const plante = bump(t, T_PLANT + 0.04, 0.3);
      ringMat.emissiveIntensity = 0.1 + 0.25 * smooth(seg(u, 0.95, 1)) + 0.8 * plante;
      // la perle file du pied de la table au cœur ; le cœur s'allume, la construction démarre
      {
        const k = seg(t, T_PLANT + 0.05, T_PLANT + 0.5), r = (distL - 0.5) + (rL - distL + 0.5) * smoother(k);
        const sc = smooth(seg(k, 0, 0.15)) * (1 - smooth(seg(k, 0.85, 1)));
        perle.position.set(dL.x * r, Y0 + TRACK + 0.022, dL.z * r); perle.scale.setScalar(Math.max(1e-4, sc)); perle.visible = sc > 0.001;
        pulse += 1.2 * bump(t, T_PLANT + 0.55, 0.3);
      }
      const actif = cyc(t, T_PLANT + 0.5, J.lay[0] + T, 0.3, 0.6);

      // la tuile : elle glisse vers la face avant du cœur et s'y emboîte ; elle repart à la fin
      {
        const a = smoother(seg(t, SKILL.in, SKILL.in + 0.7)), b = smoother(seg(t, SKILL.out, SKILL.out + 0.5));
        const k = a * (1 - b), s = smooth(seg(k, 0, 0.55));
        skill.position.set(0, Y0, CD / 2 + 0.15 + 0.85 * (1 - k));
        skill.scale.setScalar(Math.max(1e-4, s));
        skill.visible = s > 0.001;
        pulse += bump(t, SKILL.in + 0.72, 0.3);
      }

      // les modules : ils arrivent de l'extérieur et grandissent, le rail sort du cœur, puis l'inverse
      mods.forEach(m => {
        const { T: tm } = m;
        const a = seg(t, tm.in, tm.in + D_IN), b = seg(t, tm.out, tm.out + D_OUT);
        const s = a < 1 ? outBack(smooth(a), 1.2) * (a > 0 ? 1 : 0) : 1 - smooth(seg(b, 0, 0.8));
        const slide = a < 1 ? 0.7 * (1 - smoother(a)) : 0.35 * smoother(b);
        const p = v3(m.dir.x * (m.dist + slide), Y0, m.dir.z * (m.dist + slide));
        m.g.position.copy(p);
        const land = bump(t, tm.in + D_IN + 0.05, 0.18);
        m.g.scale.set(Math.max(1e-4, s) * (1 + 0.03 * land), Math.max(1e-4, s) * (1 - 0.06 * land), Math.max(1e-4, s) * (1 + 0.03 * land));
        m.g.visible = s > 0.001;
        const r = smoother(seg(t, tm.on - D_RAIL, tm.on)) * (1 - smoother(seg(t, tm.off - D_RAIL, tm.off)));
        m.rail.scale.x = Math.max(1e-4, m.r0 + (m.r1 - m.r0) * r);
        m.rail.visible = r > 0.001;
        pulse += 0.6 * bump(t, tm.on, 0.25);
      });

      // les fiches
      slot = 0;
      for (const tr of trips) {
        const uu = (t - tr.t0) / tr.d;
        if (uu < 0 || uu > 1) continue;
        const { m } = tr, f = smoother(uu);
        const r = tr.out ? m.r0 + 0.08 + (m.r1 - m.r0 - 0.16) * f : m.r1 - 0.08 - (m.r1 - m.r0 - 0.16) * f;
        const sc = smooth(seg(uu, 0, 0.14)) * (1 - smooth(seg(uu, 0.86, 1)));
        const tan = m.dir.clone().multiplyScalar(tr.out ? 1 : -1);
        put(v3(m.dir.x * r, YR, m.dir.z * r), tan, sc, { done: tr.out, lane: LANE });
        pulse += 0.5 * (tr.out ? bump(uu, 0, 0.15) : bump(uu, 1, 0.15));
      }
      // vers la table de pilotage : la fiche préparée monte, attend ; un coup d'œil, la pastille d'or ; elle redescend
      let vue = 0;
      for (const V of VUES) {
        const a = t - V.t0, total = 2 * T_GO + V.rest;
        const tl = T_GO + T_LOOK;
        vue = Math.max(vue, smooth(seg(a, tl, tl + 0.28)) * (1 - smooth(seg(a, tl + 0.62, tl + 0.95))));
        if (a < 0 || a > total) continue;
        let s, dir = 1, sc = 1;
        if (a < T_GO) { s = TOLECT.L * smoother(a / T_GO); sc = smooth(seg(a, 0, 0.14)); }
        else if (a < T_GO + V.rest) s = TOLECT.L;
        else { s = TOLECT.L * (1 - smoother((a - T_GO - V.rest) / T_GO)); dir = -1; sc = 1 - smooth(seg(a, total - 0.14, total)); }
        TOLECT.at(s, o);
        const kk = smooth(seg(s, TOLECT.L - 0.8, TOLECT.L - 0.3)), lane = LANE * (1 - kk) + L_END * kk;
        put(o.p, o.t.clone().multiplyScalar(dir), sc, { done: true, gold: smooth(seg(a, tl + 0.2, tl + 0.42)), lane: lane * dir });
        pulse += 0.5 * bump(a, 0, 0.15) + 0.5 * bump(a, total, 0.15);
      }
      for (let i = slot; i < NI; i++) ALL.forEach(im => im.setMatrixAt(i, Z0));
      ALL.forEach(im => { im.instanceMatrix.needsUpdate = true; });

      // --- elle : tournée vers la table de pilotage pour le jalon, sinon vers l'autre ; un coup d'œil aux fiches
      const tourne = cyc(t, J.grab, J.free, J.grab - J.turn, J.back - J.free + 0.3);
      const tient = cyc(t, J.grab, J.free, 0.3, 0.25);
      const pA = parle(t, 'A') * (1 - tourne), pB = parle(t, 'B');
      const nA = hoche(t, 'A') * (1 - tourne), nB = hoche(t, 'B');
      A.repos();
      A.groupe.rotation.y = thA + 0.45 * tourne * aCible + 0.12 * vue * aFiche;
      A.buste.rotation.set(-0.05 - 0.12 * tourne - 0.05 * vue - 0.03 * pA + 0.01 * Math.sin(2 * w), 0.33 * tourne * aCible + 0.2 * vue * aFiche, 0.03 * pA * Math.sin(TAU * 0.6 * t));
      A.tete.rotation.set(-0.03 - 0.36 * tourne - 0.5 * vue - 0.13 * nA + 0.04 * pA * Math.sin(TAU * 1.1 * t), 0.22 * tourne * aCible + 0.62 * vue * aFiche, 0.05 * pA * Math.sin(TAU * 0.5 * t + 1));
      A.groupe.updateMatrixWorld(true);
      A.mainD.getWorldPosition(RD); A.mainG.getWorldPosition(RG);
      pilote.localToWorld(JW.copy(jalon.position)).y += 0.036;
      // la main gauche (côté caméra) parle, puis prend le jalon ; la droite reste le long du corps
      geste(A, -1, t, 0.4, HG); HG.lerpVectors(RG, HG, pA).lerp(JW, tient);
      A.atteindre('G', HG, { paume: tient - 0.25 * pA });
      A.atteindre('D', RD, {});

      // --- l'autre : face à elle ; il suit son geste des yeux, parle avec la main droite, hoche la tête
      B.repos();
      B.groupe.rotation.y = thB + 0.15 * tourne * bCible;
      B.buste.rotation.set(-0.05 - 0.03 * pB + 0.01 * Math.sin(2 * w + 1), 0.2 * tourne * bCible, 0.03 * pB * Math.sin(TAU * 0.7 * t + 2));
      B.tete.rotation.set(-0.04 - 0.25 * tourne - 0.13 * nB + 0.04 * pB * Math.sin(TAU * 1.2 * t + 0.5), 0.3 * tourne * bCible, -0.05 * pB * Math.sin(TAU * 0.45 * t));
      B.groupe.updateMatrixWorld(true);
      B.mainD.getWorldPosition(RD); B.mainG.getWorldPosition(RG);
      geste(B, 1, t, 1.7, HD); B.atteindre('D', HD.lerpVectors(RD, HD, pB), { paume: -0.25 * pB });
      B.atteindre('G', RG, {});

      orFloc.emissiveIntensity = 0.08 + 0.16 * actif + 0.5 * Math.min(1, pulse);
    },
  };
}
