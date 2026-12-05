// AGENT ET LOGICIELS — un agent au quotidien, dirigé par une personne (page /agent-ia/). Au centre,
// l'agent : un cylindre laqué noir, cerclé d'or, qui porte le symbole Alcoria floqué sur le dessus, en or :
// l'IA, c'est celle d'Alcoria (Tom, 5 décembre 2026). Autour, cinq logiciels de l'entreprise, chacun sur
// son socle de plâtre, reconnaissables sans texte : le support (une pile d'enveloppes), les commandes (des
// colis), les fournisseurs (un camion), la prospection (une loupe) et le marketing (un porte-voix). Un rail
// relie chaque logiciel à l'agent. Les tâches de Tom (5 décembre 2026) : support, commandes, fournisseurs,
// prospection, marketing.
//
// À droite, une personne assise (la figurine commune de core/personne.js) dirige et fait le travail
// humain. Retour de Tom du 5 décembre 2026 : « Dans la majorité des vidéos, l'humain c'est juste un mec
// qui tamponne. [...] ils n'ont pas envie d'être juste des gens qui tamponnent. » ; son choix : « Il dirige
// et fait le travail humain ». Donc, plus de tampon ni de bureau :
//  1. elle donne le cap : sur une petite table de pilotage reliée à l'agent par un rail, elle relève un
//     jalon couché et le plante dans une cible cerclée d'or ; une perle d'or file sur le rail jusqu'à
//     l'agent, le symbole s'allume, et les fiches partent des logiciels ;
//  2. pendant que l'agent travaille, elle pivote sur son tabouret vers une deuxième personne assise en face
//     d'elle à une petite table ronde (deux tasses) : bustes tournés l'un vers l'autre, l'un parle avec les
//     mains, l'autre hoche la tête, tour à tour ;
//  3. la validation reste discrète : chaque fiche (une demande : deux lignes) entre dans l'agent, ressort
//     préparée (cinq lignes) et retourne dans son logiciel ; deux d'entre elles passent d'abord par la table
//     de pilotage, elle y jette un coup d'œil sans quitter la conversation, une pastille d'or apparaît.
// À la fin, elle reprend le jalon et le couche : la journée suivante commence quand elle le replante.
// L'IA exécute ; l'humain donne la direction, juge, garde la responsabilité et passe son temps sur ce qui a
// le plus de valeur humaine (Tom, 5 décembre 2026). Pas de texte.
//
// Boucle parfaite de 9,6 s : sept fiches partent, une toutes les 0,75 s, d'un logiciel après l'autre ;
// l'état de chaque fiche ne dépend que de son âge, et toutes sont rentrées avant la fin. Finition studio,
// comme modeles-locaux.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';
import { personne } from '../core/personne.js';

const N = 5;
export const meta = {
  title: 'Un agent au quotidien — l\'agent et vos logiciels',
  section: 'un agent branché sur vos logiciels',
  duration: 9.6,
  loop: true,
  poster: 4.95,                                       // elle parle ; la fiche qu'elle vient de regarder porte son or
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012;                       // dessus du plateau, épaisseur des rails
const DL = 0.42, DW = 0.3, DT = 0.03;                 // fiche : longueur (sens du rail), largeur, épaisseur
const YR = Y0 + TRACK + DT / 2;
const LANE = 0.13, RW = 0.6;                          // décalage de voie (on roule à droite), largeur d'un rail
const AR = 0.5, AH = 0.62, PR = 0.5, PH = 0.16;       // agent : rayon, hauteur ; socle d'un logiciel
const CX = 0, CZ = 0.25, R0 = 4.45;                   // plateau rond (l'entreprise)
const STATIONS = [[-3.3, 0.55], [-2.55, -1.6], [-0.55, -2.75], [1.65, -2.45], [3.35, -0.85]];
const PILOTE = [2.5, 2.05], LH = 0.53;                // la table de pilotage : position, hauteur du plateau
const ELLE = [2.95, 1.45], LUI = [1.95, 0.68];          // elle (qui dirige) et la personne en face, assises
const TAILLE = 1.36, TH = 0.53;                       // taille des personnes ; hauteur de la table ronde
const or = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const line = (a, b) => new THREE.LineCurve3(a, b);
const cubic = (a, b, c, d) => new THREE.CubicBezierCurve3(a, b, c, d);
const UP = v3(0, 1, 0);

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
  return { L, pts, at, n };
}

/** plat chanfreiné de largeur w balayé le long de points (dessus à top(p)), extrémités fermées */
function sweep(pts, w, { top = p => p.y, bot = 0, bevel = 0.006 } = {}) {
  const b = Math.min(bevel, w / 4);
  const prof = (h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h - b], [w / 2 - b, h], [-w / 2 + b, h], [-w / 2, h - b]];
  const rings = [], tg = v3(), side = v3();
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    tg.subVectors(c, a); tg.y = 0; tg.normalize();
    side.crossVectors(tg, UP).normalize();
    const h = Math.max(top(p, i) - bot, 2 * b + 1e-4);
    rings.push(prof(h).map(([u, v]) => v3(p.x + side.x * u, bot + v, p.z + side.z * u)));
  });
  const pos = [], tri = (a, b, c) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  const m = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) {
    const A = rings[i], B = rings[i + 1];
    for (let k = 0; k < m; k++) { const k2 = (k + 1) % m; tri(A[k], B[k2], A[k2]); tri(A[k], B[k], B[k2]); }
  }
  const cap = (R, flip) => { for (let k = 1; k < m - 1; k++) flip ? tri(R[0], R[k + 1], R[k]) : tri(R[0], R[k], R[k + 1]); };
  cap(rings[0], false); cap(rings[rings.length - 1], true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** disque épais à bord arrondi (le plateau, les socles) */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 96 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

// --- les cinq logiciels, en objets de plâtre posés sur leur socle (origine : dessus du socle)
const OBJETS = [
  // support : une pile d'enveloppes, la dernière avec son rabat
  () => {
    const gs = [0, 1, 2].map(i => { const g = blockGeometry(0.5, 0.045, 0.34, { r: 0.012, seg: 2 }); g.rotateY((i - 1) * 7 * DEG); return at(g, 0, 0.0225 + i * 0.05, 0); });
    [-1, 1].forEach(sx => { const f = new THREE.BoxGeometry(0.29, 0.008, 0.02); f.rotateY(sx * 34 * DEG); gs.push(at(f, sx * 0.12, 0.15, -0.08)); });
    return merge(gs);
  },
  // commandes : trois colis, un ruban sur chacun
  () => {
    const c = (x, y, z, s, r) => { const g = blockGeometry(s, s, s, { r: 0.02 }); g.rotateY(r); const t = new THREE.BoxGeometry(s * 1.01, s * 1.01, s * 0.16); t.rotateY(r); return [at(g, x, y + s / 2, z), at(t, x, y + s / 2, z)]; };
    return merge([...c(-0.15, 0, 0.04, 0.27, 8 * DEG), ...c(0.16, 0, -0.02, 0.25, -12 * DEG), ...c(0.0, 0.26, 0.01, 0.22, 20 * DEG)]);
  },
  // fournisseurs : un petit camion
  () => {
    const gs = [at(blockGeometry(0.46, 0.3, 0.3, { r: 0.03 }), -0.08, 0.2, 0), at(blockGeometry(0.17, 0.22, 0.28, { r: 0.04 }), 0.27, 0.16, 0),
      at(new THREE.BoxGeometry(0.66, 0.04, 0.24), 0.04, 0.07, 0)];
    const roues = [[-0.2, 0.15], [-0.2, -0.15], [0.26, 0.15], [0.26, -0.15]].map(([x, z]) => { const w = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 24); w.rotateX(Math.PI / 2); return at(w, x, 0.07, z); });
    const vitre = at(new THREE.BoxGeometry(0.012, 0.08, 0.22), 0.36, 0.21, 0);
    return [merge(gs), merge([...roues, vitre])];
  },
  // prospection : une loupe debout
  () => {
    const ring = new THREE.TorusGeometry(0.15, 0.035, 18, 48); ring.rotateY(0.6);
    const h = new THREE.CylinderGeometry(0.03, 0.035, 0.26, 18); h.rotateZ(0.0);
    const foot = blockGeometry(0.2, 0.03, 0.14, { r: 0.01, seg: 2 });
    return merge([at(ring, 0, 0.47, 0), at(h, 0, 0.17, 0), at(foot, 0, 0.015, 0)]);
  },
  // marketing : un porte-voix couché
  () => {
    const cone = new THREE.CylinderGeometry(0.17, 0.06, 0.42, 36, 1, true); cone.rotateZ(-Math.PI / 2);
    const rim = new THREE.TorusGeometry(0.17, 0.016, 12, 48); rim.rotateY(Math.PI / 2);
    const back = new THREE.CylinderGeometry(0.07, 0.07, 0.08, 24); back.rotateZ(Math.PI / 2);
    const grip = blockGeometry(0.05, 0.14, 0.05, { r: 0.015, seg: 2 });
    return merge([at(cone, 0, 0.2, 0), at(rim, 0.21, 0.2, 0), at(back, -0.24, 0.2, 0), at(grip, -0.1, 0.07, 0)]);
  },
];
const TONS = ['#ddd8cf', '#d4cdc1', '#d9d3c9', '#d1cbbf', '#dbd5ca'];

// le jalon (temps de la boucle ; négatif : avant la fin de la boucle précédente)
const J = { turn: -1.25, grab: -0.95, lay: [-0.7, -0.2], plant: [0.15, 0.75], free: 0.85, back: 1.0 };
const T_PLANT = J.plant[1];
// les fiches : une toutes les 0,75 s, d'un logiciel après l'autre ; deux passent par la table de pilotage
const DEPARTS = Array.from({ length: 7 }, (_, k) => ({ t0: 1.3 + 0.75 * k, m: k % N, rest: k === 0 ? 1.4 : k === 3 ? 1.0 : 0 }));
// âge d'une fiche : entrée dans l'agent, sortie préparée ; vers la table, pause, retour ; retour au logiciel
const T_IN = 1.25, T_A1 = 1.65, T_FRONT = 0.85, T_BACKF = 0.8, T_AGENT = 0.35, T_OUT = 1.15, T_LOOK = 0.15;
// la conversation : qui parle (A : elle, B : l'autre), et quand
const PAROLE = [['A', 1.5, 2.9], ['B', 3.0, 4.45], ['A', 4.55, 5.95], ['B', 6.05, 8.0]];

const CAM = { look: [0.25, 0.35, 0.2], off: [0.6, 10.2, 13.3] };

/** le jalon : une tête ronde sur une tige, un pied ; origine au centre de la tête, tige vers -y */
const JH = 0.24;
function jalonGeo() {
  const tige = at(new THREE.CylinderGeometry(0.013, 0.016, JH - 0.035, 16), 0, -(JH - 0.035) / 2 - 0.019, 0);
  const pied = at(new THREE.CylinderGeometry(0.036, 0.04, 0.016, 28), 0, -JH + 0.008, 0);
  return [merge([tige, pied]), new THREE.SphereGeometry(0.032, 24, 16)];
}
/** une tasse sur sa soucoupe (origine : sous la soucoupe) ; l'anse vers +x */
function tasseGeo() {
  const s = at(new THREE.CylinderGeometry(0.046, 0.04, 0.009, 28), 0, 0.0045, 0);
  const c = at(new THREE.CylinderGeometry(0.031, 0.025, 0.052, 24), 0, 0.009 + 0.026, 0);
  const a = new THREE.TorusGeometry(0.015, 0.005, 8, 20, Math.PI * 1.2); a.rotateZ(-Math.PI * 0.6); at(a, 0.032, 0.038, 0);
  return merge([s, c, a]);
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude de modeles-locaux, ciel doux, contre-jour froid, un reflet bas sur la laque
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6.5, bottom: -6.5, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.3, 0, 0.5, 1, 0);
  glint.position.set(4.5, 0.9, 7.5); glint.target.position.set(0, 0.4, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  add(at(disc(R0, Y0), CX, 0, CZ), finish.platre('#e4e0d8'));

  // --- l'agent : cylindre laqué aux arêtes arrondies, un filet d'or et le symbole floqué qui s'allument
  const prof = [v3(0, 0, 0)];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; prof.push(v3(AR - 0.03 + 0.03 * Math.cos(a), 0.03 + 0.03 * Math.sin(a), 0)); }
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; prof.push(v3(AR - 0.07 + 0.07 * Math.cos(a), AH - 0.07 + 0.07 * Math.sin(a), 0)); }
  prof.push(v3(0, AH, 0));
  const agent = add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x, p.y)), 96), finish.laque({ roughness: 0.38 }));
  agent.position.y = Y0;
  const glow = or({ emissive: '#e9c46a', emissiveIntensity: 0 });
  const band = new THREE.TorusGeometry(AR + 0.004, 0.011, 12, 128); band.rotateX(Math.PI / 2);
  add(at(band, 0, Y0 + AH * 0.74, 0), glow, { cast: false });
  const logo = flocage({ size: 0.31, material: glow, turn: Math.atan2(CAM.off[0], CAM.off[2]) });
  logo.position.y = Y0 + AH - 0.001; scene.add(logo);

  // --- les chemins des fiches : de chaque logiciel jusqu'au cœur de l'agent ; de l'agent à la table de pilotage
  const railMat = finish.platre('#d1ccc2');
  const IN = STATIONS.map(([x, z]) => {
    const d = v3(x, 0, z).normalize(), S = v3(x, YR, z);
    return path([line(S.clone().addScaledVector(d, -(PR - 0.06)), v3(0, YR, 0).addScaledVector(d, 0.18))]);
  });
  STATIONS.forEach(([x, z]) => {
    const d = v3(x, 0, z).normalize();
    const a = v3(0, Y0, 0).addScaledVector(d, AR - 0.02), b = v3(x, Y0, z).addScaledVector(d, -(PR - 0.08));
    const pts = []; for (let i = 0; i <= 20; i++) pts.push(a.clone().lerp(b, i / 20));
    add(sweep(pts, RW, { top: () => Y0 + TRACK, bot: 0, bevel: 0.004 }), railMat, { cast: false });
  });
  const dF = v3(PILOTE[0], 0, PILOTE[1]).normalize(), distF = Math.hypot(PILOTE[0], PILOTE[1]);
  const E = v3(PILOTE[0], YR, PILOTE[1]).addScaledVector(dF, -0.78);         // fin du rail, au pied de la table
  const DT_Y = Y0 + LH + DT / 2;                                             // la fiche posée sur le plateau
  const REST = v3(PILOTE[0], DT_Y, PILOTE[1]).addScaledVector(dF, 0.02);
  const FRONT = path([line(v3(0, YR, 0).addScaledVector(dF, 0.18), E),
    cubic(E, E.clone().addScaledVector(dF, 0.24), REST.clone().addScaledVector(dF, -0.55).setY(DT_Y + 0.2), REST.clone().addScaledVector(dF, -0.26).setY(DT_Y + 0.05)),
    line(REST.clone().addScaledVector(dF, -0.26).setY(DT_Y + 0.05), REST)]);
  {
    const a = v3(0, Y0, 0).addScaledVector(dF, AR - 0.02), b = v3(PILOTE[0], Y0, PILOTE[1]).addScaledVector(dF, -0.42);
    const pts = []; for (let i = 0; i <= 20; i++) pts.push(a.clone().lerp(b, i / 20));
    add(sweep(pts, RW, { top: () => Y0 + TRACK, bot: 0, bevel: 0.004 }), railMat, { cast: false });
  }
  const L_END = 0.15;                                  // voie d'arrivée : la fiche se pose côté -x de la table

  // --- les socles et leurs objets
  const objs = STATIONS.map(([x, z], m) => {
    add(at(disc(PR, PH, 0.025), x, Y0, z), finish.platre('#cfc9be'));
    const g = new THREE.Group(); g.position.set(x, Y0 + PH, z);
    g.rotation.y = Math.atan2(-x, -z) + Math.PI / 2 + [0.25, 0.1, -1.77, 0.4, 0.15][m];
    const geo = OBJETS[m]();
    [geo].flat().forEach((x, j) => add(x, finish.platre(j ? '#8f897f' : TONS[m], { roughness: 0.78 }), { parent: g }));
    scene.add(g); return g;
  });

  // --- la table de pilotage, tournée vers l'agent (repère local : -z regarde l'agent, elle est côté +x) :
  // un plateau sur une colonne ; une cible cerclée d'or où se plante le jalon ; la fiche vue se pose côté -x
  const pilote = new THREE.Group(); pilote.position.set(PILOTE[0], Y0, PILOTE[1]); pilote.rotation.y = Math.atan2(dF.x, dF.z); scene.add(pilote);
  add(merge([at(blockGeometry(0.36, 0.03, 0.3, { r: 0.012, seg: 2 }), 0, 0.015, 0), at(blockGeometry(0.1, LH - 0.06, 0.1, { r: 0.03 }), 0, (LH - 0.06) / 2 + 0.03, 0)]), finish.platre('#cfc9be'), { parent: pilote });
  add(at(blockGeometry(0.74, 0.045, 0.5, { r: 0.016, seg: 2 }), 0, LH - 0.0225, 0), finish.platre('#d8d2c7'), { parent: pilote });
  const CIBLE = v3(0.2, LH, -0.08), COUCHE = v3(0.3, LH + 0.04, 0.15);
  const ringMat = or({ emissive: '#e9c46a', emissiveIntensity: 0.1 });
  const ring = new THREE.TorusGeometry(0.05, 0.007, 10, 40); ring.rotateX(Math.PI / 2);
  add(at(ring, CIBLE.x, LH + 0.002, CIBLE.z), ringMat, { parent: pilote, cast: false });
  add(at(new THREE.CylinderGeometry(0.043, 0.043, 0.003, 28), CIBLE.x, LH + 0.0005, CIBLE.z), finish.platre('#bdb6aa'), { parent: pilote, cast: false });
  const jalon = new THREE.Group(); pilote.add(jalon);
  const [jg1, jg2] = jalonGeo();
  add(jg1, finish.platre('#6f695f', { roughness: 0.7 }), { parent: jalon }); add(jg2, finish.platre('#4f4b45', { roughness: 0.6 }), { parent: jalon });
  pilote.updateMatrixWorld(true);

  // --- la perle d'or qui file de la table de pilotage à l'agent quand le jalon est planté
  const perle = add(new THREE.CapsuleGeometry(0.03, 0.07, 6, 16).rotateZ(Math.PI / 2), or({ emissive: '#e9c46a', emissiveIntensity: 0.6 }), { cast: false });
  perle.rotation.y = Math.atan2(-dF.z, dF.x);

  // --- les deux personnes, assises sur des tabourets ronds de part et d'autre d'une petite table ronde
  const matA = finish.platre('#e6e1d8', { roughness: 0.76, sheen: 0.3, sheenRoughness: 0.8 });
  const matB = finish.platre('#ddd6cb', { roughness: 0.76, sheen: 0.3, sheenRoughness: 0.8 });
  const A = personne({ assise: true, taille: TAILLE, materiau: matA }), B = personne({ assise: true, taille: TAILLE * 1.03, materiau: matB });
  const SA = v3(ELLE[0], Y0, ELLE[1]), SB = v3(LUI[0], Y0, LUI[1]);
  const thA = Math.atan2(-(SB.x - SA.x), -(SB.z - SA.z)), thB = thA + Math.PI;
  A.groupe.position.copy(SA); B.groupe.position.copy(SB); scene.add(A.groupe, B.groupe);
  const tabouret = finish.platre('#cfc9be');
  [[A, SA], [B, SB]].forEach(([p, S]) => {
    const h = p.siege.hauteur;
    add(merge([at(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 32), 0, h - 0.02, 0), at(new THREE.CylinderGeometry(0.035, 0.035, h - 0.06, 16), 0, (h - 0.06) / 2 + 0.02, 0), at(disc(0.13, 0.02, 0.008), 0, 0, 0)]), tabouret).position.copy(S);
  });
  const TC = SA.clone().lerp(SB, 0.5);
  add(merge([at(disc(0.08, 0.016, 0.006), 0, 0, 0), at(new THREE.CylinderGeometry(0.024, 0.028, TH - 0.04, 16), 0, (TH - 0.04) / 2, 0), at(disc(0.24, 0.04, 0.014), 0, TH - 0.04, 0)]),
    finish.platre('#d8d2c7')).position.copy(TC);
  const tasse = tasseGeo(), porcelaine = finish.platre('#f4f1ea', { roughness: 0.5 });
  const fAB = SB.clone().sub(SA).normalize(), sAB = v3(-fAB.z, 0, fAB.x);
  [[-0.1, 0.06, thA], [0.1, -0.06, thB]].forEach(([a, b, th]) => {
    const m = add(tasse, porcelaine); m.position.copy(TC).addScaledVector(fAB, a).addScaledVector(sAB, b).setY(Y0 + TH); m.rotation.y = th + Math.PI;
  });

  // les angles : vers la cible, vers la fiche posée (repère de chaque personne)
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const yawTo = (p, S, th) => wrap(Math.atan2(-(p.x - S.x), -(p.z - S.z)) - th);
  const W_CIBLE = pilote.localToWorld(CIBLE.clone()), W_FICHE = pilote.localToWorld(v3(-0.15, LH, 0.02));
  const aCible = yawTo(W_CIBLE, SA, thA), aFiche = yawTo(W_FICHE, SA, thA), bCible = yawTo(W_CIBLE, SB, thB);

  // --- les fiches : 4 InstancedMesh (feuille, deux lignes de demande, cinq lignes préparées, pastille d'or)
  const NI = 8;
  const lineSet = (xs, w0) => mergeGeometries(xs.map((x, k) => { const w = k === xs.length - 1 ? w0 * 0.6 : w0 - 0.025 * (k % 2); const g = new THREE.BoxGeometry(0.016, 0.005, w); return at(g, x, DT / 2 + 0.002, -(w0 - w) / 2 + 0.02); }));
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, NI); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const cards = inst(blockGeometry(DL, DT, DW, { r: 0.008, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), true);
  const ask = inst(lineSet([0.09, 0.05], 0.15), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const done = inst(lineSet([0.1, 0.065, 0.03, -0.005, -0.04], 0.15), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const MX = -0.095, MZ = -0.055;                     // la pastille, sur la feuille
  const mark = inst(at(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 32), MX, DT / 2 + 0.003, MZ), or({ emissive: '#e9c46a', emissiveIntensity: 0.2 }), false);
  const ALL = [cards, ask, done, mark];

  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), MK = new THREE.Matrix4(), MS = new THREE.Matrix4();
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3(), o = { p: v3(), t: v3() };

  // --- le temps : fenêtres cycliques (a peut être négatif : avant la fin de la boucle précédente)
  const T = meta.duration;
  const cyc = (t, a, b, r1, r2 = r1) => Math.max(...[-T, 0, T].map(dt => { const x = t + dt; return smooth(seg(x, a - r1, a)) * (1 - smooth(seg(x, b, b + r2))); }));
  const centre = t => (t > T / 2 ? t - T : t);
  const parle = (t, qui) => PAROLE.reduce((s, [q, a, b]) => (q === qui ? Math.max(s, smooth(seg(t, a, a + 0.35)) * (1 - smooth(seg(t, b - 0.35, b)))) : s), 0);
  // les hochements de celui qui écoute : deux petits signes de tête au milieu de ce que dit l'autre
  const hoche = (t, qui) => PAROLE.reduce((s, [q, a, b]) => (q !== qui ? s + bump(t, a + 0.35 * (b - a), 0.2) + bump(t, a + 0.47 * (b - a), 0.2) + 0.7 * bump(t, a + 0.8 * (b - a), 0.22) : s), 0);
  const geste = (p, sx, t, ph, out) => out.set(sx * (0.11 + 0.025 * Math.sin(TAU * 0.9 * t + ph)), 0.2 + 0.03 * Math.sin(TAU * 1.3 * t + 2 * ph), -0.19 - 0.025 * Math.sin(TAU * 0.7 * t + ph)).applyMatrix4(p.buste.matrixWorld);
  const RD = v3(), RG = v3(), HD = v3(), HG = v3(), JW = v3();
  const PAUME = 0.57;                                  // mains posées sur les cuisses (comme la pose de repos)

  return {
    update(time) {
      const t = ((time % T) + T) % T, tc = centre(t);
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      // cadre étroit (colonne de droite de l'en-tête) : la caméra recule, les socles des bords restent entiers
      const f = camera.aspect < 16 / 9 ? Math.pow(16 / 9 / camera.aspect, 0.22) : 1;
      camera.position.set(CAM.look[0] + CAM.off[0] * f + cx, CAM.look[1] + CAM.off[1] * f + cy, CAM.look[2] + CAM.off[2] * f);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;
      const sq = new Array(N).fill(0);

      // --- le jalon : couché (u = 0) ou planté dans la cible (u = 1) ; entre les deux, porté par sa main
      const u = tc < 0 ? 1 - smoother(seg(tc, J.lay[0], J.lay[1])) : smoother(seg(tc, J.plant[0], J.plant[1]));
      {
        const P0 = COUCHE, P3 = v3(CIBLE.x, LH + JH, CIBLE.z);
        const a = 1 - u, b = u;
        jalon.position.set(
          a * a * a * P0.x + 3 * a * a * b * P0.x + 3 * a * b * b * P3.x + b * b * b * P3.x,
          a * a * a * P0.y + 3 * a * a * b * (P0.y + 0.2) + 3 * a * b * b * (P3.y + 0.12) + b * b * b * P3.y,
          a * a * a * P0.z + 3 * a * a * b * P0.z + 3 * a * b * b * P3.z + b * b * b * P3.z);
        jalon.rotation.set(0, 0, -Math.PI / 2 * (1 - smooth(seg(u, 0.04, 0.5))));
      }
      ringMat.emissiveIntensity = 0.1 + 0.25 * smooth(seg(u, 0.95, 1)) + 0.8 * bump(t, T_PLANT + 0.04, 0.3);
      // la perle file du pied de la table à l'agent ; le symbole s'allume, les fiches partent
      {
        const k = seg(t, T_PLANT + 0.05, T_PLANT + 0.55), r0 = distF - 0.5, r = r0 + (AR - r0) * smoother(k);
        const sc = smooth(seg(k, 0, 0.12)) * (1 - smooth(seg(k, 0.88, 1)));
        perle.position.set(dF.x * r, Y0 + TRACK + 0.03, dF.z * r); perle.scale.setScalar(Math.max(1e-4, sc)); perle.visible = sc > 0.001;
        pulse += 1.2 * bump(t, T_PLANT + 0.6, 0.3);
      }
      const actif = cyc(t, T_PLANT + 0.55, J.lay[0] + T, 0.3, 0.6);

      // --- les fiches
      let vue = 0;
      DEPARTS.forEach(({ t0, m, rest }, i) => {
        const a = t - t0;
        const tArr = T_A1 + T_FRONT, tl = tArr + T_LOOK;
        if (rest) vue = Math.max(vue, smooth(seg(a, tl, tl + 0.28)) * (1 - smooth(seg(a, tl + 0.62, tl + 0.95))));
        const tBack = rest ? tArr + rest + T_BACKF + T_AGENT : T_A1, tEnd = tBack + T_OUT;
        if (a < 0 || a >= tEnd) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        pulse += bump(a, (T_IN + T_A1) / 2, 0.35) + bump(a, tBack - 0.1, 0.3);
        sq[m] = Math.max(sq[m], bump(a, 0.05, 0.22), bump(a, tEnd - 0.05, 0.22));
        let pa = null, s = 0, scale = 1, keepRight = 1;
        if (a < T_IN) { pa = IN[m]; s = pa.L * smoother(seg(a, 0, T_IN)); scale = smooth(seg(a, 0, 0.22)); }
        else if (a < T_A1) pa = null;
        else if (rest && a < tArr) { pa = FRONT; s = pa.L * smoother(seg(a, T_A1, tArr)); }
        else if (rest && a < tArr + rest) { pa = FRONT; s = pa.L; }
        else if (rest && a < tArr + rest + T_BACKF) { pa = FRONT; s = pa.L * (1 - smoother(seg(a, tArr + rest, tArr + rest + T_BACKF))); keepRight = -1; }
        else if (a < tBack) pa = null;
        else { pa = IN[m]; s = pa.L * (1 - smoother(seg(a, tBack, tEnd))); keepRight = -1; scale = 1 - smooth(seg(a, tEnd - 0.22, tEnd)); }
        if (!pa || scale <= 0.001) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        pa.at(s, o);
        Xa.copy(o.t).multiplyScalar(keepRight); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
        // on roule à droite sur les rails ; à la table, la fiche se pose de son côté, loin du jalon
        let lane = LANE;
        if (pa === FRONT) { const kk = smooth(seg(s, pa.L - 1.0, pa.L - 0.4)); lane = (LANE * (1 - kk) + L_END * kk) * keepRight; }
        o.p.addScaledVector(Za, lane);
        M.makeBasis(Xa, Ya, Za); M.scale(S3.set(scale, scale, scale)); M.setPosition(o.p);
        const prepared = a >= T_A1;
        cards.setMatrixAt(i, M);
        ask.setMatrixAt(i, prepared ? Z0 : M);
        done.setMatrixAt(i, prepared ? M : Z0);
        // la pastille d'or grandit sur place quand elle regarde la fiche
        const gold = rest ? smooth(seg(a, tl + 0.2, tl + 0.42)) : 0;
        if (gold > 0.001) { const g = outBack(gold, 1.6); MK.makeTranslation(MX, 0, MZ).multiply(MS.makeScale(g, 1, g)).multiply(new THREE.Matrix4().makeTranslation(-MX, 0, -MZ)); mark.setMatrixAt(i, M.clone().multiply(MK)); }
        else mark.setMatrixAt(i, Z0);
      });
      for (const im of ALL) im.instanceMatrix.needsUpdate = true;
      glow.emissiveIntensity = 0.06 + 0.12 * actif + 0.85 * Math.min(1, pulse);
      objs.forEach((g, m) => { g.scale.set(1 + 0.03 * sq[m], 1 + 0.08 * sq[m], 1 + 0.03 * sq[m]); });

      // --- elle : elle pivote sur son tabouret vers la table de pilotage pour le jalon, sinon vers l'autre
      const tourne = cyc(t, J.grab, J.free, J.grab - J.turn, J.back - J.free + 0.3);
      const tient = cyc(t, J.grab, J.free, 0.3, 0.25);
      const pA = parle(t, 'A') * (1 - tourne), pB = parle(t, 'B');
      const nA = hoche(t, 'A') * (1 - tourne), nB = hoche(t, 'B');
      A.repos();
      A.groupe.rotation.y = thA + 0.55 * tourne * aCible + 0.1 * vue * aFiche;
      A.buste.rotation.set(0.03 - 0.2 * tourne - 0.06 * vue - 0.04 * pA + 0.01 * Math.sin(2 * w), 0.25 * tourne * aCible + 0.2 * vue * aFiche, 0.03 * pA * Math.sin(TAU * 0.6 * t));
      A.tete.rotation.set(-0.06 - 0.3 * tourne - 0.45 * vue - 0.13 * nA + 0.04 * pA * Math.sin(TAU * 1.1 * t), 0.2 * tourne * aCible + 0.6 * vue * aFiche, 0.05 * pA * Math.sin(TAU * 0.5 * t + 1));
      A.groupe.updateMatrixWorld(true);
      A.mainD.getWorldPosition(RD); A.mainG.getWorldPosition(RG);
      pilote.localToWorld(JW.copy(jalon.position)).y += 0.042;
      // la main gauche (côté caméra) parle, puis prend le jalon ; la droite reste posée sur la cuisse
      geste(A, -1, t, 0.4, HG); HG.lerpVectors(RG, HG, pA).lerp(JW, tient);
      A.atteindre('G', HG, { paume: PAUME * (1 - pA) * (1 - tient) + tient - 0.25 * pA });
      A.atteindre('D', RD, { paume: PAUME });

      // --- l'autre : face à elle ; il suit son geste des yeux, parle avec la main droite, hoche la tête
      B.repos();
      B.groupe.rotation.y = thB + 0.1 * tourne * bCible;
      B.buste.rotation.set(0.0 - 0.04 * pB + 0.01 * Math.sin(2 * w + 1), 0.2 * tourne * bCible, 0.03 * pB * Math.sin(TAU * 0.7 * t + 2));
      B.tete.rotation.set(-0.06 - 0.22 * tourne - 0.13 * nB + 0.04 * pB * Math.sin(TAU * 1.2 * t + 0.5), 0.35 * tourne * bCible, -0.05 * pB * Math.sin(TAU * 0.45 * t));
      B.groupe.updateMatrixWorld(true);
      B.mainD.getWorldPosition(RD); B.mainG.getWorldPosition(RG);
      geste(B, 1, t, 1.7, HD); B.atteindre('D', HD.lerpVectors(RD, HD, pB), { paume: PAUME * (1 - pB) - 0.25 * pB });
      B.atteindre('G', RG, { paume: PAUME });
    },
  };
}
