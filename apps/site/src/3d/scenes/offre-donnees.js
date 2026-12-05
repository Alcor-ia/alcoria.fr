// VOS DONNÉES — le tri, vu de près (page /donnees-ia/). Un établi de plâtre, une pile de dossiers blancs à
// gauche. Un à un, ils traversent lentement une arche de classement ; au passage, l'onglet et une bande
// du dossier prennent une couleur, trois niveaux sans texte (noir : confidentiel ; gris : interne ; gris
// clair : courant). Les dossiers marqués de noir continuent tout droit jusqu'à l'armoire serveur posée au
// bout de l'établi : l'IA installée chez vous, en plâtre clair, grilles d'aération, diodes, le petit
// symbole d'or floqué sur sa porte. Ils entrent par une fente sur le côté et, derrière la porte vitrée, on
// les voit se poser sur une étagère ; le rayonnage monte d'un cran, les diodes s'allument. Les autres
// s'arrêtent sur un plateau tournant qui les envoie vers le fond : ils passent sous le rouleau d'une
// machine à effacer, floquée elle aussi, qui efface leurs lignes une à une (la marque reste), puis montent
// une rampe jusqu'à une petite plateforme lointaine, un modèle hébergé ailleurs, en Europe (sans symbole :
// ce n'est pas l'IA d'Alcoria).
// Sources : Tom, 4 décembre 2026 (deux rails : le confidentiel vers une IA en local, le reste anonymisé
// avant le cloud) ; Gabriel (respect de la classification des documents) ; Tom, 5 décembre 2026, deux
// messages : « Vire les humains sur toutes les animations. Fais juste des systèmes agentiques, des
// systèmes avec versus sans l'IA, des systèmes d'anonymisation. Un truc clean, sans humains. » et « Je
// n'aime pas que ce soit tout le temps Alcoria représenté par une boîte noire […] Je préfère qu'on voie
// qu'on met plusieurs petits outils en place, et que le logo soit floqué sur des trucs qui existent. »
// D'où l'armoire et l'effaceuse (_armoire-kit.js) à la place du caisson de laque noire. La scène
// modeles-locaux de l'accueil montre les deux rails de loin ; celle-ci s'arrête sur le moment du tri.
//
// Boucle parfaite : un dossier quitte la pile toutes les P secondes suivant un motif de 5 (deux
// confidentiels) ; la durée vaut 5 départs. L'état de chaque dossier ne dépend que de son âge ; sa hauteur
// dans l'armoire, du nombre de dossiers confidentiels rangés après lui ; le rouleau tourne d'un nombre
// entier de nervures par passage.
// Finition studio : cyclorama papier, une clé fixe à ombres douces, plâtre mat et or. Les dossiers, leurs
// marques, leurs lignes et les lignes effacées sont 4 InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';
import { armoire, effaceuse, merge } from './_armoire-kit.js';

const P = 1.8, LEVELS = [2, 3, 1, 3, 2];              // un départ toutes les P secondes ; 3 = confidentiel
export const meta = {
  title: 'Vos données — le tri',
  section: 'le confidentiel reste chez vous',
  duration: P * LEVELS.length,
  loop: true,
  poster: 5.45,                                       // un dossier confidentiel vient de se poser dans l'armoire
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.56, TRACK = 0.012;                        // dessus de l'établi, épaisseur du chemin de roulement
const DL = 0.56, DW = 0.38, DT = 0.036;               // dossier : longueur (sens de la marche), largeur, épaisseur
const YR = Y0 + TRACK + DT / 2;                       // centre d'un dossier posé
const PX = -2.5, XA = -1.15, XT = 0.2, XC = 1.5;      // pile, arche, plateau tournant, armoire
const RIM = Y0 + 0.11, YT = RIM + 4 * DT + DT / 2;    // rebord du bac, dossier du dessus
const ZBL = -0.66, ZE = -1.05;                        // le rouleau de l'effaceuse ; le bord arrière de l'établi
const YP = 1.2, ZP = -3.75;                           // la plateforme lointaine (dessus), le fond de sa caisse
const PITCH = 0.2, LV = 3;                            // pas du rayonnage de l'armoire, niveaux visibles derrière la vitre
const MARK = { 1: '#cbc4b7', 2: '#8d877d', 3: '#1d1c1a' };
const INK = '#4f4c47', FADED = '#e4dfd6';
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const line = (a, b) => new THREE.LineCurve3(a, b);
const cubic = (a, b, c, d) => new THREE.CubicBezierCurve3(a, b, c, d);
const UP = v3(0, 1, 0);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };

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
  const sAt = ok => L * Math.max(0, pts.findIndex(ok)) / n;
  return { L, pts, at, n, sAt };
}

/** plat chanfreiné de largeur w balayé le long de points : dessus à top(p), dessous à bot(p) ; extrémités fermées */
function sweep(pts, w, { top = p => p.y, bot = () => 0, bevel = 0.006 } = {}) {
  const b = Math.min(bevel, w / 4);
  const rings = [], tg = v3(), side = v3();
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    tg.subVectors(c, a); tg.y = 0; tg.normalize();
    side.crossVectors(tg, UP).normalize();
    const y0 = bot(p), h = Math.max(top(p) - y0, 2 * b + 1e-4);
    const prof = [[-w / 2, 0], [w / 2, 0], [w / 2, h - b], [w / 2 - b, h], [-w / 2 + b, h], [-w / 2, h - b]];
    rings.push(prof.map(([u, v]) => v3(p.x + side.x * u, y0 + v, p.z + side.z * u)));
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

/** rectangle arrondi (x0..x1, z0..z1) comme chemin de Shape (le plan de la Shape est ensuite couché) */
function roundRect(s, x0, x1, z0, z1, r) {
  s.moveTo(x0 + r, -z1); s.lineTo(x1 - r, -z1); s.quadraticCurveTo(x1, -z1, x1, -z1 + r);
  s.lineTo(x1, -z0 - r); s.quadraticCurveTo(x1, -z0, x1 - r, -z0);
  s.lineTo(x0 + r, -z0); s.quadraticCurveTo(x0, -z0, x0, -z0 - r);
  s.lineTo(x0, -z1 + r); s.quadraticCurveTo(x0, -z1, x0 + r, -z1);
  return s;
}
function slab(shape, h, bevel = 0.018) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 12 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

const CAM = { look: [-0.62, 0.92, -0.75], off: [-3.3, 5.75, 11.8] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude de modeles-locaux, ciel doux, contre-jour froid, un reflet bas sur la laque
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -4.5); key.target.position.set(-0.3, 0.4, -0.8);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.35, 0, 0.5, 1, 0);
  glint.position.set(6.5, 1.2, 8.5); glint.target.position.set(XC, 0.9, 0.3);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- les chemins (centre du dossier). FEED : de la pile au caisson, tout droit, par l'arche et le plateau
  const FEED = path([
    line(v3(PX, YT, 0), v3(PX + 0.3, YT, 0)),
    cubic(v3(PX + 0.3, YT, 0), v3(PX + 0.62, YT, 0), v3(PX + 0.78, YR, 0), v3(PX + 1.12, YR, 0)),
    line(v3(PX + 1.12, YR, 0), v3(XC + 0.03, YR, 0)),
  ]);
  const S_A = FEED.sAt(p => p.x >= XA), S_T = FEED.sAt(p => p.x >= XT), S_C = FEED.L;
  // OUT : du plateau vers le fond, sous la lame, puis la rampe jusqu'à la plateforme
  const YQ = YP + TRACK + DT / 2, ZR0 = ZE - 0.12, ZR1 = ZP + 1.15;
  const OUT = path([
    line(v3(XT, YR, 0), v3(XT, YR, ZR0)),
    cubic(v3(XT, YR, ZR0), v3(XT, YR, ZR0 - 0.6), v3(XT, YQ, ZR1 + 0.6), v3(XT, YQ, ZR1)),
    line(v3(XT, YQ, ZR1), v3(XT, YQ, ZP + 0.05)),
  ]);
  const S_BL = OUT.sAt(p => p.z <= ZBL);

  // --- l'établi (l'entreprise) : un long bloc de plâtre, fermé à droite par le caisson
  const XE = XC - 0.545;
  add(slab(roundRect(new THREE.Shape(), -3.1, XE, ZE, 0.75, 0.12), Y0), finish.platre('#e4e0d8'));
  // chemin de roulement : un lit à peine plus sombre, de la rampe de la pile jusqu'au caisson, et vers le fond
  const railMat = finish.platre('#d6d1c7');
  add(sweep([v3(PX + 0.95, 0, 0), v3(XE - 0.01, 0, 0)], DW + 0.12, { top: () => Y0 + TRACK, bot: () => Y0 - 0.01, bevel: 0.004 }), railMat, { cast: false });
  add(sweep([v3(XT, 0, -0.3), v3(XT, 0, ZE + 0.02)], DW + 0.12, { top: () => Y0 + TRACK, bot: () => Y0 - 0.01, bevel: 0.004 }), railMat, { cast: false });
  // la descente de la pile : son dessus suit le dessous des dossiers
  add(sweep(FEED.pts.filter(p => p.x > PX + 0.36 && p.x < PX + 1.0), DW + 0.12, { top: p => p.y - DT / 2, bot: () => Y0 - 0.01, bevel: 0.004 }), railMat);

  // --- la pile : un bac bas
  const IW = DL + 0.16, ID = DW + 0.1, TW = 0.05, RH = RIM - Y0;
  const bac = merge([[0, -(ID + TW) / 2, IW + 2 * TW, TW], [0, (ID + TW) / 2, IW + 2 * TW, TW], [-(IW + TW) / 2, 0, TW, ID], [(IW + TW) / 2, 0, TW, ID]]
    .map(([x, z, w, d]) => at(blockGeometry(w, RH, d, { r: 0.015 }), PX - 0.03 + x, Y0 + RH / 2, z)));
  add(bac, finish.platre('#cdc7bc'));

  // --- l'arche de classement : un arc de plâtre au-dessus du chemin, un filet de lumière à l'intérieur
  const RI = 0.36, RO = 0.47, LEG = 0.1, AD = 0.15;
  const arc = new THREE.Shape();
  arc.moveTo(RO, -0.01); arc.lineTo(RO, LEG); arc.absarc(0, LEG, RO, 0, Math.PI, false); arc.lineTo(-RO, -0.01);
  arc.lineTo(-RI, -0.01); arc.lineTo(-RI, LEG); arc.absarc(0, LEG, RI, Math.PI, 0, true); arc.lineTo(RI, -0.01); arc.closePath();
  const archGeo = new THREE.ExtrudeGeometry(arc, { depth: AD - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3, curveSegments: 48 });
  archGeo.translate(0, 0, -(AD - 0.03) / 2); archGeo.rotateY(Math.PI / 2);
  add(at(archGeo, XA, Y0, 0), finish.platre('#d9d3c8'));

  // --- le plateau tournant : un disque de plâtre, deux guides
  const tt = new THREE.Group(); tt.position.set(XT, Y0, 0); scene.add(tt);
  add(at(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 96), 0, 0.003, 0), finish.platre('#d0cabf'), { parent: tt, cast: false });
  add(merge([-1, 1].map(sz => at(blockGeometry(0.62, 0.02, 0.03, { r: 0.008, seg: 2 }), 0, 0.028, sz * (DW / 2 + 0.05)))), finish.platre('#bfb8ac'), { parent: tt });

  // --- l'armoire serveur (l'IA installée chez vous) : plâtre clair, porte vitrée, le symbole floqué
  const cab = armoire(scene, { x: XC, z: 0, w: 1.06, d: 0.6, h: 1.62, yIn: Y0 + TRACK, pitch: PITCH, lv: LV, slotW: DW + 0.12, slotH: 0.1, logo: 0.13 });
  // --- la machine à effacer : un rouleau sous un capot floqué, sur le chemin du fond
  const eff = effaceuse(scene, { x: XT, z: ZBL, y: Y0 + TRACK, turn: Math.PI / 2, wd: DW, top: Y0 + TRACK + DT + 0.006, camTurn: Math.atan2(CAM.off[0], CAM.off[2]) });

  // --- la rampe vers la plateforme lointaine, et la plateforme (un modèle hébergé ailleurs)
  const rampPts = OUT.pts.filter(p => p.z < ZE + 0.01 && p.z > ZR1 - 0.02);
  add(sweep(rampPts, DW + 0.12, { top: p => p.y - DT / 2, bot: p => p.y - DT / 2 - 0.05, bevel: 0.01 }), finish.platre('#dcd7ce'));
  const posts = [0.35, 0.7].map(f => { const p = rampPts[Math.floor(f * (rampPts.length - 1))]; return at(new THREE.CylinderGeometry(0.03, 0.03, p.y - DT / 2 - 0.05, 16), XT, (p.y - DT / 2 - 0.05) / 2, p.z); });
  add(merge(posts), finish.platre('#d3cdc2'));
  add(merge([at(new THREE.CylinderGeometry(0.1, 0.13, YP - 0.06, 32), XT, (YP - 0.06) / 2, ZP + 0.55),
    at(blockGeometry(1.15, 0.08, 1.15, { r: 0.03 }), XT, YP - 0.04, ZP + 0.55)]), finish.platre('#e2ded6'));
  add(at(blockGeometry(0.78, 0.46, 0.5, { r: 0.04, joints: [0.78], gap: 0.012, inset: 0.02 }), XT, YP + 0.23, ZP + 0.25), finish.platre('#f2f0eb', { roughness: 0.7 }));
  add(at(new THREE.BoxGeometry(DW + 0.08, DT + 0.04, 0.012), XT, YP + TRACK + (DT + 0.04) / 2, ZP + 0.5 + 0.002), new THREE.MeshStandardMaterial({ color: '#2a2825', roughness: 1 }), { cast: false });

  // --- les dossiers : feuille + onglet, marque (onglet + bande, en couleur), lignes, lignes effacées
  const NI = 20, NL = 5;
  const LX = [0.215, 0.16, 0.105, 0.05, -0.005], W0 = 0.27;
  const LW = LX.map((_, k) => (k === NL - 1 ? 0.15 : W0 - 0.03 * (k % 2)));
  const TAB = [-DL / 2 - 0.03, DW / 2 - 0.1];             // centre de l'onglet (x, z), à l'arrière du dossier
  const docGeo = merge([blockGeometry(DL, DT, DW, { r: 0.01, seg: 2 }), at(blockGeometry(0.1, DT * 0.6, 0.14, { r: 0.012, seg: 2 }), TAB[0], -DT * 0.2, TAB[1])]);
  const MC = [-DL / 2 + 0.095, DT / 2 + 0.0025, 0];        // centre de la bande de marque
  const markGeo = merge([at(blockGeometry(0.13, 0.005, DW - 0.05, { r: 0.002, seg: 1 }), 0, 0, 0),
    at(blockGeometry(0.105, DT * 0.6 + 0.004, 0.145, { r: 0.012, seg: 2 }), TAB[0] - MC[0], -DT * 0.2 - MC[1], TAB[1])]);
  const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const docs = inst(docGeo, finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), NI, true);
  const marks = inst(markGeo, finish.platre('#ffffff', { roughness: 0.6, clearcoat: 0.3 }), NI, false);
  const lines = inst(new THREE.BoxGeometry(0.022, 0.006, 1), finish.platre(INK, { roughness: 0.9 }), NI * NL, false);
  const faded = inst(new THREE.BoxGeometry(0.03, 0.004, 1), finish.platre(FADED, { roughness: 0.95 }), NI * NL, false);
  const cMark = Object.fromEntries(Object.entries(MARK).map(([k, c]) => [k, new THREE.Color(c)]));
  for (let i = 0; i < NI; i++) docs.setColorAt(i, new THREE.Color('#f6f3ec'));
  marks.setColorAt(0, cMark[1]);

  const JIT = LEVELS.map((_, m) => [Math.sin(m * 2.4) * 0.022, Math.cos(m * 3.1) * 0.018, Math.sin(m * 1.7 + 1) * 5 * DEG]);
  const NPAT = LEVELS.length, lvl = k => LEVELS[((k % NPAT) + NPAT) % NPAT];

  // âge -> étape (secondes depuis le départ de la pile)
  const A_ARCH = 0.9, A_GO = 2.0, CREEP = DL / 2 + 0.08;                // l'arche : on approche, on la traverse lentement
  const A_TT = 2.65, A_TURN = 3.1, A_OUT = 3.15, V = 1.15, ACC = 0.4;   // les autres : arrêt, quart de tour, départ
  const A_SAFE = 3.4, RISE = [3.6, 4.3];                               // le confidentiel : dans l'armoire, puis le rayonnage monte
  const rise = a => smoother(seg(a, RISE[0], RISE[1]));
  // le rouleau tourne de la distance parcourue sous lui ; un passage complet vaut un nombre entier de nervures
  const LS = eff.r * eff.RIB * Math.round((DL + 0.2) / (eff.r * eff.RIB));
  const sOut = a => a <= 0 ? 0 : a < ACC ? V * a * a / (2 * ACC) : V * (a - ACC / 2);
  // l'âge où la bande de marque passe sous l'arche (la traversée est monotone : une recherche par dichotomie)
  const markAge = sm => { let lo = A_ARCH, hi = A_GO; for (let n = 0; n < 30; n++) { const mid = (lo + hi) / 2, u = seg(mid, A_ARCH + 0.05, A_GO);
    const sv = S_A - CREEP + 2 * CREEP * (0.65 * u + 0.35 * smooth(u)); if (sv < sm) lo = mid; else hi = mid; } return hi; };
  const A_MARK = markAge(S_A - MC[0]);

  const M = new THREE.Matrix4(), Mm = new THREE.Matrix4(), Ml = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Xa = v3(), Ya = v3(), Za = v3(), POS = v3(), S3 = v3(), Qt = new THREE.Quaternion(), Ry = new THREE.Matrix4();
  const o = { p: v3(), t: v3() };

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      // en colonne étroite, le regard glisse un peu vers l'armoire pour garder une marge à droite
      const narrow = Math.min(1, Math.max(0, (16 / 9 - camera.aspect) / 0.9)), lx = CAM.look[0] + 0.22 * narrow;
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      camera.position.set(lx + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(lx + cx * 0.4, CAM.look[1], CAM.look[2]);

      let turn = 0, pulse = 0, act = 0, angle = 0, racked = 0;
      const kNow = Math.floor(t / P), K0 = kNow - NI + 7;
      for (let k = K0; k <= kNow; k++) if (lvl(k) === 3) racked += rise(t - k * P);
      let above = racked;                                    // montées du rayonnage depuis le dossier k (inclus)
      for (let k = K0; k <= kNow + 6; k++) {
        const i = ((k % NI) + NI) % NI, a = t - k * P, L = lvl(k), m = ((k % NPAT) + NPAT) % NPAT, safe = L === 3;
        let hide = false, marked = 0, eraseFrom = Infinity, lift = -1, rot = 0, pa = FEED, s = 0;
        if (a < 0) {
          // dans la pile : le niveau descend d'un cran quand le dossier du dessus est parti
          const u = -a / P, n = Math.floor(u), fr = u - n;
          const level = n + 1 - smooth(seg((1 - fr) * P, 0.8, 1.2));
          if (level > 5.5) hide = true;
          const [jx, jz, jy] = JIT[m];
          POS.set(PX + jx, YT - level * DT, jz);
          Qt.setFromAxisAngle(UP, jy);
          M.compose(POS, Qt, S3.set(1, 1, 1));
        } else {
          const SA0 = S_A - CREEP, SA1 = S_A + CREEP;
          if (a < A_ARCH) s = SA0 * smoother(seg(a, 0, A_ARCH));
          else if (a < A_GO) { const u = seg(a, A_ARCH + 0.05, A_GO); s = SA0 + (SA1 - SA0) * (0.65 * u + 0.35 * smooth(u)); }
          else if (safe) s = SA1 + (S_C - SA1) * smoother(seg(a, A_GO, A_SAFE));
          else if (a < A_OUT) s = SA1 + (S_T - SA1) * smoother(seg(a, A_GO, A_TT));
          else { pa = OUT; s = sOut(a - A_OUT); }
          // la marque s'imprime quand la bande passe sous l'arche
          marked = a < A_MARK ? 0 : Math.max(0.001, outBack(seg(a, A_MARK, A_MARK + 0.3), 2.2));
          if (!safe) {
            const r = smoother(seg(a, A_TT + 0.05, A_TURN));
            rot = (pa === FEED ? r : 1) * Math.PI / 2;
            turn = Math.max(turn, a < A_OUT ? r : 0);
            if (pa === OUT) {
              turn = Math.max(turn, 1 - smoother(seg(a, A_OUT + 0.72, A_OUT + 1.2)));
              eraseFrom = S_BL - s;                                     // lignes dont x local >= eraseFrom : effacées
              const u = s - (S_BL - LS / 2);
              angle += Math.min(LS, Math.max(0, u)) / eff.r;
              if (u > 0 && u < LS) act = Math.max(act, Math.sin(Math.PI * u / LS));
              if (s >= OUT.L - 0.01) hide = true;
            }
          } else {
            // dans l'armoire : posé sur l'étagère d'entrée, il monte d'un cran à chaque dossier rangé après lui
            if (a >= A_SAFE) { lift = above; if (lift > LV + 0.6) hide = true; }
            pulse = Math.max(pulse, Math.sin(Math.PI * seg(a, A_SAFE - 0.25, RISE[1] + 0.2)));
            above -= rise(a);
          }
          pa.at(Math.min(s, pa.L), o);
          if (pa === OUT) { Xa.copy(o.t); } else { Xa.set(Math.cos(rot), 0, -Math.sin(rot)); }
          if (pa === OUT && s < 0.001) Xa.set(0, 0, -1);
          Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
          M.makeBasis(Xa, Ya, Za);
          const [jx, jz, jy] = JIT[m], f = 1 - smooth(seg(a, 0, 0.45));
          if (f > 0) { Ry.makeRotationY(jy * f); M.premultiply(Ry); o.p.x += jx * f; o.p.z += jz * f; }
          if (lift >= 0) { o.p.set(XC, YR + PITCH * lift, 0); M.makeBasis(Xa.set(1, 0, 0), Ya.set(0, 1, 0), Za.set(0, 0, 1)); }
          M.setPosition(o.p);
        }
        docs.setMatrixAt(i, hide ? Z0 : M);
        if (!hide && marked > 0) {
          Mm.copy(M).multiply(Ml.makeTranslation(MC[0], MC[1], MC[2])).multiply(Ml.makeScale(marked, marked, marked));
          marks.setMatrixAt(i, Mm); marks.setColorAt(i, cMark[L]);
        } else marks.setMatrixAt(i, Z0);
        for (let l = 0; l < NL; l++) {
          const j = i * NL + l;
          if (hide) { lines.setMatrixAt(j, Z0); faded.setMatrixAt(j, Z0); continue; }
          Ml.makeTranslation(LX[l], DT / 2 + 0.003, -(W0 - LW[l]) / 2 + 0.02).multiply(Mm.makeScale(1, 1, LW[l]));
          const Mj = Ml.premultiply(M);
          const gone = LX[l] + 0.012 >= eraseFrom;
          lines.setMatrixAt(j, gone ? Z0 : Mj); faded.setMatrixAt(j, gone ? Mj : Z0);
        }
      }
      tt.rotation.y = turn * Math.PI / 2;
      cab.update(racked % 1, pulse);                     // diodes et symbole s'éclairent quand un dossier se range
      eff.update(angle, act);                            // le symbole de l'effaceuse, quand elle travaille
      for (const im of [docs, marks, lines, faded]) im.instanceMatrix.needsUpdate = true;
      marks.instanceColor.needsUpdate = true;
    },
  };
}

