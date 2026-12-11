// MODÈLES LOCAUX — deux rails. Une pile de documents de l'entreprise, posée dans les locaux (un socle
// et un muret bas). Un aiguillage les trie. Rail 1 : les documents confidentiels (teinte foncée) vont à
// l'IA installée chez vous, une armoire serveur en plâtre clair posée à l'intérieur du muret (grilles
// d'aération, diodes, le petit symbole d'or floqué sur sa porte) : ils entrent par une fente sur le côté
// et, derrière la porte vitrée, on les voit se ranger sur les étagères, qui montent d'un cran à chaque
// arrivée. Rail 2 : les autres passent sous le rouleau d'une machine à effacer, floquée elle aussi (leurs
// lignes ressortent effacées), franchissent le muret par une porte et montent dans le nuage, au loin.
// Le nuage n'a pas de symbole : c'est l'IA d'un autre. Lecture de gauche à droite, sans texte.
// Sources : Tom, 4 décembre 2026 (les deux rails) ; Tom, 5 décembre 2026, deux messages : « Vire les
// humains sur toutes les animations. Fais juste des systèmes agentiques, des systèmes avec versus sans
// l'IA, des systèmes d'anonymisation. Un truc clean, sans humains. » et « Je n'aime pas que ce soit tout le
// temps Alcoria représenté par une boîte noire […] Je préfère qu'on voie qu'on met plusieurs petits outils
// en place, et que le logo soit floqué sur des trucs qui existent. » D'où l'armoire et l'effaceuse
// (_armoire-kit.js) à la place du bloc laqué noir.
//
// Boucle parfaite : un document quitte la pile toutes les 1,6 s, suivant un motif de 5 (2
// confidentiels) ; la durée vaut 5 départs. L'état de chaque document dépend seulement de son âge ; sa
// hauteur dans l'armoire, du nombre de documents confidentiels rangés après lui ; le rouleau tourne d'un
// nombre entier de nervures par passage.
//
// Finition studio (déc. 2026) : cyclorama papier, une seule clé à ombres douces fixe, plâtre mat aux
// vraies dimensions, or. Les documents, leurs lignes et leurs lignes effacées sont 3 InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';
import { armoire, effaceuse, poseSurLit } from './_armoire-kit.js';

const P = 1.6, PATTERN = [0, 1, 0, 0, 1];             // un départ toutes les P secondes ; 1 = confidentiel
const V = 0.95, A0 = 0.45, DWELL = 0.5;               // vitesse, mise en route, ralenti sous le rouleau
export const meta = {
  video: { zoom: 1.2 },
  title: 'Modèles locaux — deux rails',
  section: 'vos données restent chez vous',
  duration: P * PATTERN.length,
  loop: true,
  poster: 7.0,                                        // un document confidentiel entre dans l'armoire, un autre sort effacé du rouleau
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.06, TRACK = 0.012;                       // dessus du socle, épaisseur des rails
const DL = 0.52, DW = 0.38, DT = 0.04;                // document : longueur (dans le sens du rail), largeur, épaisseur
const YR = Y0 + TRACK + DT / 2;                       // centre d'un document posé sur un rail
const PX = -3.3, PZ = 0.15, RIM = Y0 + 0.12;         // la pile et le rebord de son bac
const YT = RIM + 4 * DT + DT / 2;                     // centre du document du dessus
const SWX = -1.55, Z1 = 1.0, Z2 = -0.78;              // aiguillage ; rails 1 (devant) et 2 (fond)
const XS = 0.05, XL = 1.6, XW = 2.3;                  // rouleau de l'effaceuse, armoire (centre), muret de droite (face extérieure)
const XG = 1.12, ZO = -2.45;                          // porte dans le muret du fond ; fin du rail 2, dehors
const CLOUD = new THREE.Vector3(1.05, 2.15, -3.55);
const LIGHT = '#f3f0e9', DARK = '#5a554d', INK = '#4f4c47', PALE_INK = '#cdc6b9', ERASED = '#dcd7ce';
const PITCH = 0.26, LV = 3;                            // pas du rayonnage de l'armoire, niveaux visibles derrière la vitre

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const line = (a, b) => new THREE.LineCurve3(a, b);
const cubic = (a, b, c, d) => new THREE.CubicBezierCurve3(a, b, c, d);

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

/**
 * Profil balayé le long de points : un plat chanfreiné de largeur w, dessus à top(p, i), dessous à bot.
 * Facettes à normales plates (non indexé), extrémités fermées.
 */
function sweep(pts, w, { top = p => p.y, bot = 0, bevel = 0.006 } = {}) {
  const b = Math.min(bevel, w / 4);
  const prof = (h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h - b], [w / 2 - b, h], [-w / 2 + b, h], [-w / 2, h - b]];
  const rings = [], up = v3(0, 1, 0), tg = v3(), side = v3();
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    tg.subVectors(c, a); tg.y = 0; tg.normalize();
    side.crossVectors(tg, up).normalize();
    const y0 = bot, h = Math.max(top(p, i) - y0, 2 * b + 1e-4);
    rings.push(prof(h).map(([u, v]) => v3(p.x + side.x * u, y0 + v, p.z + side.z * u)));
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

/** rectangle arrondi (x0..x1, z0..z1), parcouru dans le sens trigonométrique vu de dessus, comme une Shape */
function roundRect(x0, x1, z0, z1, r) {
  const s = new THREE.Shape();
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

const CAM = { look: [-0.68, 0.9, -0.8], off: [0.92, 13.3, 17.2] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé de marque-conseil-audit (chaude, douce, fixe), ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -6.0); key.target.position.set(-0.3, 0, -0.3);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -7.5, right: 7.5, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.25, 0, 0.5, 1, 0);       // un reflet bas sur la laque
  glint.position.set(5.0, 0.7, 7.5); glint.target.position.set(XL, 0.5, Z1);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };

  // --- les chemins des documents (centre du document)
  const FEED = path([
    line(v3(PX, YT, PZ), v3(PX + 0.3, YT, PZ)),
    cubic(v3(PX + 0.3, YT, PZ), v3(PX + 0.62, YT, PZ), v3(PX + 0.78, YR, PZ), v3(PX + 1.12, YR, PZ)),
    line(v3(PX + 1.12, YR, PZ), v3(SWX, YR, PZ)),
  ]);
  const branch = (z) => cubic(v3(SWX, YR, PZ), v3(SWX + 0.62, YR, PZ), v3(SWX + 0.72, YR, z), v3(SWX + 1.34, YR, z));
  const B1 = path([branch(Z1), line(v3(SWX + 1.34, YR, Z1), v3(XL, YR, Z1))]);
  const XT = XG - 0.58, ZT = Z2 - 0.58;               // le rail 2 tourne vers la porte du fond
  const B2 = path([branch(Z2), line(v3(SWX + 1.34, YR, Z2), v3(XT, YR, Z2)),
    cubic(v3(XT, YR, Z2), v3(XT + 0.32, YR, Z2), v3(XG, YR, ZT + 0.32), v3(XG, YR, ZT)),
    line(v3(XG, YR, ZT), v3(XG, YR, ZO)),
    cubic(v3(XG, YR, ZO), v3(XG, YR, ZO - 0.55), v3(CLOUD.x - 0.05, CLOUD.y - 1.0, CLOUD.z + 0.35), CLOUD.clone())]);
  const feedRest = poseSurLit(FEED, DL, DT);
  const sAt = (pa, ok) => pa.L * pa.pts.findIndex(ok) / pa.n;
  const S_SW = FEED.L, S_ST = FEED.L + sAt(B2, p => p.x >= XS), S_OUT = FEED.L + sAt(B2, p => p.z <= ZO);

  // --- les locaux : socle, muret avec une porte sur la droite, face au rail 2
  const X0 = -4.0, ZB = -1.6, ZF = 1.85;
  add(slab(roundRect(X0 - 0.1, XW + 0.1, ZB - 0.1, ZF + 0.1, 0.62), Y0), finish.platre('#e4e0d8'));
  const GAP = 0.38, WT = 0.12, xw = XW - WT / 2, zb = ZB + WT / 2, zf = ZF - WT / 2, x0 = X0 + WT / 2, r = 0.5, k = 0.5523 * r;
  const wall = path([
    line(v3(XG + GAP, 0, zb), v3(xw - r, 0, zb)),
    cubic(v3(xw - r, 0, zb), v3(xw - r + k, 0, zb), v3(xw, 0, zb + r - k), v3(xw, 0, zb + r)),
    line(v3(xw, 0, zb + r), v3(xw, 0, zf - r)),
    cubic(v3(xw, 0, zf - r), v3(xw, 0, zf - r + k), v3(xw - r + k, 0, zf), v3(xw - r, 0, zf)),
    line(v3(xw - r, 0, zf), v3(x0 + r, 0, zf)),
    cubic(v3(x0 + r, 0, zf), v3(x0 + r - k, 0, zf), v3(x0, 0, zf - r + k), v3(x0, 0, zf - r)),
    line(v3(x0, 0, zf - r), v3(x0, 0, zb + r)),
    cubic(v3(x0, 0, zb + r), v3(x0, 0, zb + r - k), v3(x0 + r - k, 0, zb), v3(x0 + r, 0, zb)),
    line(v3(x0 + r, 0, zb), v3(XG - GAP, 0, zb)),
  ]);
  const WH = Y0 + 0.24;
  add(sweep(wall.pts, WT, { top: () => WH, bot: Y0 - 0.005, bevel: 0.02 }), finish.platre('#d6d1c7'));
  [XG - GAP - 0.02, XG + GAP + 0.02].forEach(x => {      // les montants de la porte
    const g = blockGeometry(0.14, 0.36, 0.2, { r: 0.03 }); g.translate(x, Y0 + 0.18, zb);
    add(g, finish.platre('#cfc9be'));
  });

  // --- les rails (lit en plâtre plus sombre ; dehors, il repose sur le sol du studio)
  const railMat = finish.platre('#d1ccc2');
  const railTop = () => Y0 + TRACK;
  const feedPts = FEED.pts.filter(p => p.x > PX + 0.3 && p.y < YR + 0.001 || p.x > PX + 1.0);
  add(sweep(feedPts, DW + 0.1, { top: railTop, bot: 0, bevel: 0.004 }), railMat, { cast: false });
  add(sweep(B1.pts.filter(p => p.x < XL - 0.4), DW + 0.1, { top: railTop, bot: 0, bevel: 0.004 }), railMat, { cast: false });
  add(sweep(B2.pts.filter(p => p.y < YR + 0.001 && p.z > ZO - 0.3), DW + 0.1, { top: railTop, bot: 0, bevel: 0.004 }), railMat, { cast: false });
  // la rampe qui descend de la pile : son dessus suit le dessous des documents
  add(sweep(FEED.pts.filter(p => p.x > PX + 0.36 && p.x < PX + 1.16), DW + 0.1, { top: p => p.y - DT / 2, bot: 0, bevel: 0.004 }), railMat);

  // --- la pile : un bac bas en plâtre
  const tray = new THREE.Group(); tray.position.set(PX, 0, PZ); scene.add(tray);
  const IW = DL + 0.1, ID = DW + 0.1, TW = 0.05;
  [[0, -(ID + TW) / 2, IW + 2 * TW, TW], [0, (ID + TW) / 2, IW + 2 * TW, TW], [-(IW + TW) / 2, 0, TW, ID], [(IW + TW) / 2, 0, TW, ID]].forEach(([x, z, w, d]) => {
    const m = new THREE.Mesh(blockGeometry(w, RIM, d, { r: 0.015 }), finish.platre('#cdc7bc'));
    m.position.set(x, RIM / 2, z); m.castShadow = m.receiveShadow = true; tray.add(m);
  });

  // --- l'aiguillage : une langue laquée qui pivote vers le rail du document suivant
  const tongue = add((() => { const g = blockGeometry(0.62, 0.012, 0.07, { r: 0.006, seg: 2 }); g.translate(0.28, 0, 0); return g; })(), finish.laque({ roughness: 0.35 }), { cast: false });
  tongue.position.set(SWX - 0.2, Y0 + TRACK - 0.001, PZ);

  // --- l'IA installée chez vous : une armoire serveur claire, porte vitrée, le symbole floqué sur la porte
  const cab = armoire(scene, { x: XL, z: Z1, y0: Y0, w: 0.8, d: 0.58, h: 1.16, yIn: Y0 + TRACK, pitch: PITCH, lv: LV, slotW: DW + 0.1, slotH: 0.1, logo: 0.12 });
  // --- l'anonymisation : la machine à effacer, un rouleau sous un capot floqué, sur le rail 2
  const eff = effaceuse(scene, { x: XS, z: Z2, y: Y0 + TRACK, wd: DW, top: Y0 + TRACK + DT + 0.006, camTurn: Math.atan2(CAM.off[0], CAM.off[2]) });

  // --- le nuage, au loin : des sphères de plâtre très clair, en suspens
  const puffs = [[0, 0, 0, 0.56], [-0.6, -0.14, 0.06, 0.4], [0.62, -0.12, 0, 0.42], [-0.22, 0.3, -0.06, 0.44], [0.28, 0.28, 0.04, 0.4], [-0.95, -0.24, 0, 0.26], [0.98, -0.22, 0.02, 0.27]];
  const cloud = add(mergeGeometries(puffs.map(([x, y, z, s]) => { const g = new THREE.SphereGeometry(s, 48, 32); g.translate(x, y, z); return g; })),
    finish.platre('#faf9f6', { roughness: 0.7, sheen: 0.35, sheenRoughness: 0.8 }));
  cloud.scale.set(1, 0.86, 0.8);

  // --- les documents (3 InstancedMesh : feuilles, lignes, lignes effacées)
  const NI = 24, NL = 6;
  const docGeo = blockGeometry(DL, DT, DW, { r: 0.012, seg: 2 });
  const LX = [0.17, 0.115, 0.06, 0.005, -0.05, -0.105];
  const LW = LX.map((_, k) => (k === NL - 1 ? 0.17 : 0.28 - 0.035 * (k % 2)));
  const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const docs = inst(docGeo, finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), NI, true);
  const lines = inst(new THREE.BoxGeometry(0.024, 0.006, 1), finish.platre('#ffffff', { roughness: 0.9 }), NI * NL, false);
  const faded = inst(new THREE.BoxGeometry(0.03, 0.004, 1), finish.platre(ERASED, { roughness: 0.95 }), NI * NL, false);
  const cLight = new THREE.Color(LIGHT), cDark = new THREE.Color(DARK), cInk = new THREE.Color(INK), cPale = new THREE.Color(PALE_INK);
  for (let i = 0; i < NI; i++) docs.setColorAt(i, cLight);
  for (let j = 0; j < NI * NL; j++) lines.setColorAt(j, cInk);
  const LM = LX.map((x, l) => new THREE.Matrix4().makeTranslation(x, DT / 2 + 0.003, -(0.28 - LW[l]) / 2).multiply(new THREE.Matrix4().makeScale(1, 1, LW[l])));

  // un léger désordre dans la pile, périodique sur le motif
  const JIT = PATTERN.map((_, m) => [Math.sin(m * 2.4) * 0.022, Math.cos(m * 3.1) * 0.018, Math.sin(m * 1.7 + 1) * 5 * DEG]);

  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), ONE = new THREE.Vector3(1, 1, 1);
  const Xa = v3(), Ya = v3(), Za = v3(), UP = v3(0, 1, 0), Qt = new THREE.Quaternion(), Qj = new THREE.Quaternion(), POS = v3();
  const o = { p: v3(), t: v3() };
  const sOf = a => a <= 0 ? 0 : a < A0 ? V * a * a / (2 * A0) : V * (a - A0 / 2);
  const aOf = s => s / V + A0 / 2;                      // inverse, au-delà de la mise en route
  const W2 = 1.7, AC = aOf(S_ST) + DWELL / 2;          // ralenti sous le rouleau, centré sur AC
  const AT_SW = aOf(S_SW);
  // rail 1 : le document freine et s'arrête au centre de l'armoire, puis le rayonnage monte d'un cran
  const S_END = S_SW + B1.L, DEC = 0.4, A_DEC = aOf(S_END - DEC), A_STOP = A_DEC + 2 * DEC / V, RISE = [A_STOP + 0.15, A_STOP + 0.8];
  const rise = a => smoother(seg(a, RISE[0], RISE[1]));
  // le rouleau tourne de la distance parcourue sous lui ; un passage complet vaut un nombre entier de nervures
  const LS = eff.r * eff.RIB * Math.round((DL + 0.2) / (eff.r * eff.RIB));
  const Mj = new THREE.Matrix4();
  const NPAT = PATTERN.length, conf = k => PATTERN[((k % NPAT) + NPAT) % NPAT] === 1;

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;

      // caméra : une respiration très lente, périodique
      const w = TAU * t / T, cx = 0.18 * Math.sin(w), cy = 0.07 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);
      cloud.position.set(CLOUD.x, CLOUD.y + 0.04 * Math.sin(w), CLOUD.z);

      // aiguillage : pendant la demi-période qui précède son passage, la langue vise le rail du document suivant
      const kn = Math.ceil((t - AT_SW - 0.15) / P), prevC = conf(kn - 1), nextC = conf(kn);
      const tw = smooth(seg(t - (kn - 1) * P - AT_SW, 0.45, 0.85));
      const ang = (c) => (c ? -1 : 1) * 13 * DEG;
      tongue.rotation.y = ang(prevC) + (ang(nextC) - ang(prevC)) * tw;

      let act = 0, angle = 0, pulse = 0, racked = 0;
      const kNow = Math.floor(t / P), K0 = kNow - NI + 10;
      for (let k = K0; k <= kNow; k++) if (conf(k)) racked += rise(t - k * P);
      let above = racked;                                    // montées du rayonnage depuis le document k (inclus)
      for (let k = K0; k <= kNow + 9; k++) {
        const i = ((k % NI) + NI) % NI, a = t - k * P, c = conf(k), m = ((k % NPAT) + NPAT) % NPAT;
        docs.setColorAt(i, c ? cDark : cLight);
        let eraseFrom = Infinity, hide = false;
        if (a < 0) {
          // dans la pile : le niveau descend d'un cran quand le document du dessus est parti
          const u = -a / P, n = Math.floor(u), fr = u - n;
          const level = n + 1 - smooth(seg((1 - fr) * P, 0.8, 1.25));
          if (level > 6.5) hide = true;
          const [jx, jz, jy] = JIT[m];
          POS.set(PX + jx, YT - level * DT, PZ + jz);
          Qt.setFromAxisAngle(UP, jy);
          M.compose(POS, Qt, ONE);
        } else {
          let s = sOf(a), pa = FEED, ss = s;
          if (!c) {                                     // rail 2 : ralenti sous le rouleau, les lignes s'effacent
            s = sOf(a - DWELL * smoother(seg(a, AC - W2 / 2, AC + W2 / 2)));
            eraseFrom = S_ST - s;                       // lignes dont x local >= eraseFrom : passées sous le rouleau
            const u = s - (S_ST - LS / 2);
            angle += Math.min(LS, Math.max(0, u)) / eff.r;
            if (u > 0 && u < LS) act = Math.max(act, Math.sin(Math.PI * u / LS));
          } else if (a > A_DEC) s = S_END - DEC * (1 - Math.min(1, (a - A_DEC) / (A_STOP - A_DEC))) ** 2;
          if (s > S_SW) { pa = c ? B1 : B2; ss = s - S_SW; }
          if (!c && ss >= pa.L - 1e-3) hide = true;
          if (pa === FEED) feedRest(ss, o); else pa.at(Math.min(ss, pa.L), o);
          Xa.copy(o.t); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
          M.makeBasis(Xa, Ya, Za);
          // au départ, le document se remet d'équerre
          const [jx, jz, jy] = JIT[m], f = 1 - smooth(seg(a, 0, 0.45));
          if (f > 0) { Qj.setFromAxisAngle(UP, jy * f); M.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(Qj)); o.p.x += jx * f; o.p.z += jz * f; }
          if (c) {
            // dans l'armoire : il monte d'un cran à chaque document rangé après lui
            if (a >= A_STOP) { o.p.y = YR + PITCH * above; if (above > LV + 0.6) hide = true; }
            pulse = Math.max(pulse, Math.sin(Math.PI * seg(a, A_STOP - 0.3, RISE[1] + 0.2)));
            above -= rise(a);
          }
          // dans le nuage, il rapetisse un peu en y entrant
          const shrink = !c && s > S_OUT ? 1 - 0.35 * smooth(seg(ss, B2.L - 0.9, B2.L)) : 1;
          M.scale(POS.set(shrink, shrink, shrink));
          M.setPosition(o.p);
        }
        docs.setMatrixAt(i, hide ? Z0 : M);
        for (let l = 0; l < NL; l++) {
          const j = i * NL + l;
          if (hide) { lines.setMatrixAt(j, Z0); faded.setMatrixAt(j, Z0); continue; }
          Mj.multiplyMatrices(M, LM[l]);
          const gone = LX[l] + 0.012 >= eraseFrom;
          lines.setMatrixAt(j, gone ? Z0 : Mj); faded.setMatrixAt(j, gone ? Mj : Z0);
          if (!gone) lines.setColorAt(j, c ? cPale : cInk);
        }
      }
      cab.update(racked % 1, pulse);                     // diodes et symbole s'éclairent quand un document se range
      eff.update(angle, act);                            // le symbole de l'effaceuse, quand elle travaille
      for (const im of [docs, lines, faded]) im.instanceMatrix.needsUpdate = true;
      docs.instanceColor.needsUpdate = lines.instanceColor.needsUpdate = true;
    },
  };
}
