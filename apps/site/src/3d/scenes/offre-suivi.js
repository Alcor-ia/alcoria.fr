// OFFRE SUIVI — le suivi mensuel (page /suivi-ia/). Deux plateaux de plâtre reliés par un convoyeur à
// rouleaux. À gauche, l'atelier d'Alcoria : le symbole d'or debout, une table d'où montent les nouveautés
// du mois (douze fiches), un calendrier à feuillets dont les jours se cochent. Trois fiches sont retenues
// (une pastille d'or), les autres redescendent dans la table ; les trois retenues se rangent dans un
// dossier, qui se referme sur le symbole d'or. Le calendrier tourne sa page : le dossier part sur les
// rouleaux et arrive dans le bac à courrier de l'entreprise, à droite. Là, quatre outils déjà installés
// (bibliothèque tournante, poste et son écran, classeur à fiches, armoire serveur), chacun floqué du petit
// symbole d'or. À chaque arrivée, un seul reçoit sa mise à jour, un différent chaque mois : la bibliothèque
// pivote d'un cran, l'écran gagne une ligne, une fiche tombe dans le tiroir du classeur, un module d'or se
// pose dans l'armoire. Pas de personne, pas de texte, pas de boîte noire.
//
// Boucle parfaite : une période P par mois, quatre mois par boucle (un outil par mois). L'état ne dépend
// que de t modulo la durée. Les feuillets du calendrier sont identiques, la bibliothèque a quatre faces
// pareilles, ce qui tombe dans un tiroir y reste caché, les lignes de l'écran défilent d'un cran, le bac
// descend d'une épaisseur de dossier. Le côté droit suit la même horloge, décalée de l'heure du départ.
// En cadre étroit, l'atelier passe au fond et l'entreprise devant ; le convoyeur tourne d'un quart.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows, symbolGeometry, FLAT, H0, DEG } from './_marque-conseil-kit.js';

const P = 3.75, N = 4;
export const meta = {
  title: "Le suivi mensuel — l'atelier d'Alcoria, le calendrier, le dossier envoyé à l'entreprise",
  section: 'chaque mois, un dossier part de chez nous',
  duration: P * N,
  loop: true,
  poster: 3.87,                                       // le dossier du mois est sur le convoyeur, le calendrier vient de tourner
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.45, intensity: 1.0 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.1;                                       // dessus des plateaux
const PW = 2.45, CWD = 2.65, PD = 2.6;                // plateaux : largeur de l'atelier, de l'entreprise, profondeur
const ST = [0.795, 0.8];                              // le poste de départ du dossier, dans le repère de l'atelier
const LTR = 1.41;                                     // du poste de départ au centre du bac
// deux dispositions : A, centre de l'atelier ; C, centre de l'entreprise ; yaw, sens du convoyeur ; tools,
// les quatre outils (bibliothèque, poste, classeur, armoire)
const LARGE = { A: [-1.575, 0.15], C: [1.475, 0.15], yaw: 0, tools: [[0.95, -0.55], [1.62, 0.5], [2.47, 0.45], [2.15, -0.6]] };
const ETROIT = { A: [0, -1.5], C: [0, 1.5], yaw: -Math.PI / 2, tools: [[-0.9, 0.85], [-0.6, 2.15], [0.72, 2.05], [-0.12, 0.8]] };
const ORDER = [0, 1, 2, 3];                           // l'outil mis à jour au mois k
const LW = 0.46, LD = 0.32, LT = 0.01, PG = 0.008;    // le dossier : largeur, profondeur, épaisseur d'un carton, des pages
const HY = LT + PG + 0.016, RG = HY + LT;             // hauteur de la charnière, épaisseur du dossier fermé
const K = 2;                                          // dossiers déjà dans le bac
const FL = 0.05, WF = Y0 + FL, YR = WF + K * RG;      // fond du bac, son dessus ; dessus des rouleaux = dessus de la pile
const TB = { x: -0.275, z: 0.05, w: 1.25, h: 0.26, d: 0.8 };   // la table des nouveautés
const NC = 12, CW = 0.2, CH = 0.24, CT = 0.008;       // fiches : nombre, largeur, hauteur, épaisseur
const SEL = [[1, 6, 8], [3, 4, 10], [0, 7, 9], [2, 5, 11]];    // les trois fiches retenues au mois k
const CAL = { x: 0.6, z: -0.62, lean: 18 * DEG, cols: 7, rows: 4 };
const ND = CAL.cols * CAL.rows;
const OR = { color: '#e9ae38', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#fabb3c', emissiveIntensity: 0.22 };
const or = (o = {}) => finish.or({ ...OR, ...o });

// un mois, côté atelier : les fiches montent, trois sont retenues, les autres redescendent, les trois
// volent dans le dossier, il se ferme, le calendrier tourne, le dossier part
const T_RISE = [0.1, 0.55], T_PICK = [1.3, 1.6], T_DROP = [1.65, 2.1], T_FLY = [1.85, 0.22, 0.55];
const T_CLOSE = [2.75, 3.05], T_FLIP = [2.95, 3.5], T_DEP = 3.3;
// côté entreprise, compté depuis le départ : trajet, descente du bac, mise à jour de l'outil
const T_TRAVEL = 1.2, T_SINK = 1.45, T_AJ = [1.25, 2.3];
const T_NEW = T_DEP + T_SINK - P;                     // le dossier suivant paraît au poste quand le précédent est rangé

const CAM = { look: [0, 0.4, 0.05], off: [0, 6.5, 11.9], lookH: [0, 0.3, 0.25], haut: [0, 9.6, 8.6] };

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); if (h.getAttribute('uv')) h.deleteAttribute('uv'); return h; }));
const bump = (x, a, b) => { const u = seg(x, a, b); return Math.sin(Math.PI * u) ** 2; };
const box = (w, h, d, r = 0.01, s = 2) => blockGeometry(w, h, d, { r, seg: s });

/** plaque rectangulaire aux coins arrondis, chanfreinée, posée sur y = 0 */
function slab(w, d, h, r = 0.35, bevel = 0.02) {
  const s = new THREE.Shape(), x = w / 2 - r, z = d / 2 - r;
  s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.absarc(x, -z, r, -Math.PI / 2, 0); s.lineTo(w / 2, z);
  s.absarc(x, z, r, 0, Math.PI / 2); s.lineTo(-x, d / 2); s.absarc(-x, z, r, Math.PI / 2, Math.PI);
  s.lineTo(-w / 2, -z); s.absarc(-x, -z, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 });
  g.rotateX(Math.PI / 2); g.translate(0, h - bevel, 0);
  return g;
}

// --- la bibliothèque tournante : quatre faces pareilles, trois étagères de classeurs par face
const BQ = { w: 0.56, h: 0.86 };
function bibliotheque() {
  const bois = [], dos = [], eti = [];
  const W = BQ.w, H = BQ.h, sh = [0.03, 0.31, 0.59], hb = 0.22;
  bois.push(at(box(W, 0.035, W, 0.012), 0, 0.0175, 0), at(box(W + 0.03, 0.03, W + 0.03, 0.012), 0, H - 0.015, 0));
  bois.push(at(box(0.2, H, 0.2, 0.01), 0, H / 2, 0));                 // le fût central
  for (let f = 0; f < 4; f++) {
    const face = [], cl = [];
    for (const y of sh.slice(1)) face.push(at(box(W - 0.01, 0.028, W / 2 - 0.1, 0.006), 0, y, W / 4 + 0.05));
    [-1, 1].forEach(s => face.push(at(box(0.022, H - 0.06, W / 2 - 0.1, 0.006), s * (W / 2 - 0.016), H / 2, W / 4 + 0.05)));
    sh.forEach((y, r) => {
      const n = 6, bw = 0.06, gap = 0.012;
      for (let i = 0; i < n; i++) {
        const h = hb - 0.03 * ((i * 5 + r * 3) % 3 === 0 ? 1 : 0), x = -((n - 1) / 2) * (bw + gap) + i * (bw + gap);
        if (r === 2 && i === 4) continue;                                 // une place libre
        const tilt = r === 1 && i === 5, g = box(bw, h, 0.17, 0.008); if (tilt) g.rotateZ(-10 * DEG);
        cl.push(at(g, x + (tilt ? -0.018 : 0), y + 0.014 + h / 2, W / 4 + 0.07));
        if (!tilt) eti.push(at(box(bw * 0.62, 0.05, 0.006, 0.002), x, y + 0.014 + h * 0.62, W / 4 + 0.07 + 0.087).rotateY(f * Math.PI / 2));
      }
    });
    const rot = g => g.rotateY(f * Math.PI / 2);
    face.forEach(g => bois.push(rot(g))); cl.forEach(g => dos.push(rot(g)));
  }
  return [merge(bois), merge(dos), merge(eti)];
}

// --- le poste : un meuble bas, un écran sur son pied ; l'écran est lumineux, ses lignes d'or défilent
const PO = { w: 0.86, h: 0.4, d: 0.5, sw: 0.5, sh: 0.3 };
const SCR = { y: PO.h + 0.07 + 0.19, z: -0.08, tilt: -6 * DEG };
function poste() {
  const meuble = at(blockGeometry(PO.w, PO.h, PO.d, { r: 0.03, joints: [0.55], gap: 0.014, inset: 0.02 }), 0, PO.h / 2, 0);
  const foot = at(box(0.22, 0.014, 0.14, 0.006), 0, PO.h + 0.007, SCR.z - 0.02);
  const neck = at(box(0.05, 0.16, 0.024, 0.008), 0, PO.h + 0.09, SCR.z - 0.04);
  const ecran = box(PO.sw + 0.045, PO.sh + 0.055, 0.032, 0.012);
  ecran.translate(0, -0.008, 0); ecran.rotateX(SCR.tilt); ecran.translate(0, SCR.y, SCR.z);
  const kb = at(box(0.34, 0.014, 0.11, 0.005), -0.04, PO.h + 0.007, 0.15);
  return merge([meuble, foot, neck, ecran, kb]);
}

// --- le classeur à fiches : trois tiroirs ; celui du haut s'ouvre (un tiroir creux, des fiches debout)
const CL = { w: 0.5, h: 0.66, d: 0.52, dh: 0.19 };
function classeur() {
  const corps = [at(box(CL.w, CL.h - CL.dh - 0.02, CL.d, 0.025, 3), 0, (CL.h - CL.dh - 0.02) / 2, 0)];
  const t = 0.02, top = CL.h;
  corps.push(at(box(CL.w, t, CL.d, 0.01), 0, top - t / 2, 0));                                   // le dessus
  [-1, 1].forEach(s => corps.push(at(box(t, CL.dh + 0.02, CL.d, 0.006), s * (CL.w / 2 - t / 2), top - (CL.dh + 0.02) / 2, 0)));
  corps.push(at(box(CL.w, CL.dh + 0.02, t, 0.006), 0, top - (CL.dh + 0.02) / 2, -CL.d / 2 + t / 2));
  // façades des deux tiroirs fixes et leurs poignées
  const fx = [];
  [0.12, 0.33].forEach(y => { fx.push(at(box(CL.w - 0.05, 0.18, 0.02, 0.008), 0, y, CL.d / 2 + 0.005), at(box(0.12, 0.022, 0.03, 0.008), 0, y + 0.04, CL.d / 2 + 0.025)); });
  return merge([...corps, ...fx]);
}
function tiroir() {                                   // repère : avant du tiroir fermé en z = 0, fond en y = 0
  const w = CL.w - 0.05, d = CL.d - 0.06, h = CL.dh - 0.03, t = 0.014;
  const g = [at(box(w, t, d, 0.004), 0, t / 2, -d / 2), at(box(w, h + 0.03, 0.022, 0.008), 0, h / 2 + 0.01, 0.003),
    at(box(0.12, 0.022, 0.03, 0.008), 0, h / 2 + 0.05, 0.028), at(box(w, h, t, 0.004), 0, h / 2, -d + t / 2)];
  [-1, 1].forEach(s => g.push(at(box(t, h, d, 0.004), s * (w / 2 - t / 2), h / 2, -d / 2)));
  const fiches = [];
  for (let i = 0; i < 7; i++) fiches.push(at(box(w - 0.07, h - 0.02 + (i % 2) * 0.012, 0.008, 0.002), 0, (h - 0.02) / 2 + t, -0.06 - i * 0.045));
  return [merge(g), merge(fiches)];
}

// --- l'armoire serveur : claire, à grilles ; le tiroir du haut sort
const SV = { w: 0.56, h: 0.96, d: 0.52, uh: 0.13 };
function armoire() {
  const t = 0.025, g = [];
  g.push(at(box(SV.w, SV.h - SV.uh - 0.1, SV.d, 0.02, 3), 0, (SV.h - SV.uh - 0.1) / 2, 0));
  g.push(at(box(SV.w, 0.1, SV.d, 0.015), 0, SV.h - 0.05, 0));
  [-1, 1].forEach(s => g.push(at(box(t, SV.uh + 0.02, SV.d, 0.006), s * (SV.w / 2 - t / 2), SV.h - 0.1 - SV.uh / 2, 0)));
  g.push(at(box(SV.w, SV.uh + 0.02, t, 0.006), 0, SV.h - 0.1 - SV.uh / 2, -SV.d / 2 + t / 2));
  // la grille : des lames horizontales en relief sur la porte
  const grille = [];
  for (let i = 0; i < 13; i++) grille.push(at(box(SV.w - 0.12, 0.016, 0.02, 0.006), 0, 0.08 + i * 0.044, SV.d / 2 + 0.006));
  return [merge(g), merge(grille)];
}
function rack() {                                     // repère : avant fermé en z = 0, fond en y = 0
  const w = SV.w - 0.06, d = SV.d - 0.06, h = SV.uh - 0.02, t = 0.012;
  const g = [at(box(w, t, d, 0.004), 0, t / 2, -d / 2), at(box(w, h, 0.02, 0.006), 0, h / 2, 0)];
  [-1, 1].forEach(s => g.push(at(box(t, h * 0.6, d, 0.004), s * (w / 2 - t / 2), h * 0.3, -d / 2)));
  const mods = [];
  for (let i = 0; i < 3; i++) mods.push(at(box(0.09, 0.045, d - 0.1, 0.008), -0.17 + i * 0.11, t + 0.0225, -d / 2));
  return [merge(g), merge(mods)];
}


/** le dossier : un carton, quelques pages, une couverture à charnière qui porte le symbole d'or */
function dossier(papier, pages, orL) {
  const g = new THREE.Group();
  const mk = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  mk(merge([at(box(LW, LT, LD, 0.003), 0, LT / 2, 0), at(box(LW, HY - LT, 0.012, 0.003), 0, LT + (HY - LT) / 2, -LD / 2 + 0.006)]), papier, g);
  mk(at(box(LW - 0.03, PG, LD - 0.03, 0.002), 0, LT + PG / 2, 0.003), pages, g);
  const haut = new THREE.Group(); haut.position.set(0, HY, -LD / 2); g.add(haut);
  mk(at(box(LW, LT, LD, 0.003), 0, LT / 2, LD / 2), papier, haut);
  const fl = flocage({ size: 0.085, depth: 0.005, material: orL }); fl.position.set(0, LT, LD / 2); haut.add(fl);
  g.open = a => { haut.rotation.x = -a; };
  return g;
}

/** le calendrier : un chevalet, un bloc de feuillets, deux anneaux. Repère : pied avant en z = 0 */
const CP = { w: 0.74, h: 0.58, y: 0.44, z: 0.0225 + 0.03, top: 0.735 };   // le bloc, dans le repère penché du chevalet
const cell = (i) => [(i % CAL.cols - (CAL.cols - 1) / 2) * 0.092, 0.575 - Math.floor(i / CAL.cols) * 0.1];
function chevalet() {
  const lean = g => { g.rotateX(-CAL.lean); return g; };
  const front = lean(at(box(0.84, 0.82, 0.045, 0.015), 0, 0.41, 0));
  const back = at(box(0.84, 0.82, 0.045, 0.015), 0, 0.41, 0); back.rotateX(CAL.lean); back.translate(0, 0, -2 * 0.82 * Math.sin(CAL.lean));
  const bloc = lean(at(box(CP.w, CP.h, 0.03, 0.006), 0, CP.y, 0.0225 + 0.015));
  const rings = [-0.2, 0.2].map(x => lean(at(new THREE.TorusGeometry(0.04, 0.008, 10, 28).rotateY(Math.PI / 2), x, 0.775, -0.002)));
  return [merge([front, back]), bloc, merge(rings)];
}
/** ce qui est imprimé sur un feuillet (z = 0 : sa face) : le bandeau, les cases ; full : tous les jours cochés */
function feuillet(full) {
  const bandeau = at(new THREE.BoxGeometry(CP.w, 0.085, 0.003), 0, CP.top - 0.0425 - 0.005, 0.0015);
  const cases = [], coches = [];
  for (let i = 0; i < ND; i++) {
    const [x, y] = cell(i);
    if (i < ND - 1) cases.push(at(new THREE.BoxGeometry(0.066, 0.066, 0.002), x, y, 0.001));
    if (full && i < ND - 1) coches.push(at(new THREE.BoxGeometry(0.046, 0.046, 0.004), x, y, 0.002));
  }
  const [gx, gy] = cell(ND - 1);
  return { encre: merge([bandeau, ...coches]), cases: merge(cases), jour: at(new THREE.BoxGeometry(0.066, 0.066, 0.004), gx, gy, 0.002) };
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  const key = new THREE.DirectionalLight('#fff1dd', 3.0);
  key.position.set(-6.0, 10.5, 2.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.4);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.55); rim.position.set(6, 3.5, 8);
  scene.add(key, key.target, sky, rim);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const inst = (geo, mat, n, parent, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); parent.add(m); return m; };
  const platre = finish.platre('#efebe4', { roughness: 0.78 });
  const platre2 = finish.platre('#e2ddd4', { roughness: 0.8 });
  const sombre = finish.platre('#d2ccc1');
  const papier = finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 });
  const encre = finish.platre('#4f4c47', { roughness: 0.9 });
  const orLogo = [0, 1, 2, 3].map(() => or());
  const floque = (i, size, parent, { x = 0, y, z = 0, face = false }) => {
    const f = flocage({ size, material: orLogo[i] });
    if (face) f.rotation.x = Math.PI / 2;
    f.position.set(x, y, z); parent.add(f); return f;
  };

  // --- les deux plateaux
  const sol = finish.platre('#e4e0d8');
  const gA = new THREE.Group(), gC = new THREE.Group(); scene.add(gA, gC);
  add(slab(PW, PD, Y0, 0.4), sol, { parent: gA });
  add(slab(CWD, PD, Y0, 0.4), sol, { parent: gC });

  // --- l'atelier : le symbole d'or debout sur son socle
  const SY = { x: -0.72, z: -0.82, s: 0.27, h: 0.1 };
  add(at(box(0.66, SY.h, 0.3, 0.02), SY.x, Y0 + SY.h / 2, SY.z), platre2, { parent: gA });
  const symbole = add(symbolGeometry({ depth: 0.3, bevel: 0.034 }), or({ metalness: 0.7, emissiveIntensity: 0.3 }), { parent: gA });
  symbole.name = 'alcoria-symbol-solid';
  symbole.scale.setScalar(SY.s); symbole.rotation.z = FLAT; symbole.position.set(SY.x, Y0 + SY.h + H0 * SY.s, SY.z);

  // --- la table des nouveautés : douze fentes, douze fiches
  const TOP = Y0 + TB.h;
  const slot = i => [TB.x + (i % 4 - 1.5) * 0.28, TB.z + (Math.floor(i / 4) - 1) * 0.23];
  add(at(blockGeometry(TB.w, TB.h, TB.d, { r: 0.03, joints: [0.55], gap: 0.014, inset: 0.02 }), TB.x, Y0 + TB.h / 2, TB.z), platre, { parent: gA });
  add(merge(Array.from({ length: NC }, (_, i) => { const [x, z] = slot(i); return at(new THREE.BoxGeometry(CW + 0.03, 0.004, 0.026), x, TOP + 0.001, z); })), finish.platre('#b9b2a6'), { parent: gA, cast: false });
  const fiches = inst(box(CW, CH, CT, 0.003), papier, NC, gA);
  const fLignes = inst(merge([0.05, 0.01, -0.03].map((y, i) => at(new THREE.BoxGeometry(0.13 - 0.04 * (i % 2), 0.014, 0.003), -0.015 - 0.02 * (i % 2), y, CT / 2 + 0.001))), encre, NC, gA, false);
  const fOr = inst(at(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 24).rotateX(Math.PI / 2), 0.062, 0.082, CT / 2 + 0.002), or(), NC, gA, false);

  // --- le calendrier : les jours se cochent, le feuillet du mois passe par-dessus le chevalet
  const gCal = new THREE.Group(); gCal.position.set(CAL.x, Y0, CAL.z); gA.add(gCal);
  const [chv, bloc, anneaux] = chevalet();
  add(chv, platre2, { parent: gCal }); add(bloc, papier, { parent: gCal }); add(anneaux, encre, { parent: gCal });
  const gPen = new THREE.Group(); gPen.rotation.x = -CAL.lean; gCal.add(gPen);       // le plan du bloc
  const casesMat = finish.platre('#e6e1d8'), orJour = or();
  const imprime = (parent, z, full) => { const f = feuillet(full); const g = new THREE.Group(); g.position.z = z; parent.add(g);
    add(f.encre, encre, { parent: g, cast: false }); add(f.cases, casesMat, { parent: g, cast: false }); add(f.jour, orJour, { parent: g, cast: false }); return g; };
  imprime(gPen, CP.z, false);
  const coches = inst(new THREE.BoxGeometry(0.046, 0.046, 0.004), encre, ND - 1, gPen, false);
  const gFlip = new THREE.Group(); gFlip.position.set(0, CP.top, CP.z + 0.006); gPen.add(gFlip);
  add(at(box(CP.w, CP.h, 0.004, 0.001), 0, -CP.h / 2 + (CP.y + CP.h / 2 - CP.top), 0), papier, { parent: gFlip });
  imprime(gFlip, 0.002, true).position.y = -CP.top;

  // --- le convoyeur, du poste de départ au bac de l'entreprise ; x est le sens du trajet
  const gTr = new THREE.Group(); scene.add(gTr);
  const BW = LW + 0.08, BD = LD + 0.1, WALL = 0.035, RIMH = FL + K * RG + 0.03, RL = LD + 0.06;
  const X0 = -LW / 2 - 0.08, X1 = LTR - BW / 2 - 0.012, LC = X1 - X0, NR = Math.floor(LC / 0.085);
  add(merge([-1, 1].map(s => at(box(LC, 0.11, 0.03, 0.008), (X0 + X1) / 2, Y0 + 0.055, s * (RL / 2 + 0.015)))), sombre, { parent: gTr });
  const rouleaux = inst(new THREE.CylinderGeometry(0.028, 0.028, RL, 20).rotateX(Math.PI / 2), platre, NR, gTr);
  const M = new THREE.Matrix4();
  for (let i = 0; i < NR; i++) rouleaux.setMatrixAt(i, M.makeTranslation(X0 + (i + 0.5) * LC / NR, YR - 0.03, 0));
  add(merge([
    at(box(BW, FL, BD, 0.012), 0, FL / 2, 0), at(box(WALL, RIMH, BD, 0.012), BW / 2 - WALL / 2, RIMH / 2, 0),
    at(box(BW, RIMH, WALL, 0.012), 0, RIMH / 2, -BD / 2 + WALL / 2), at(box(BW, RIMH, WALL, 0.012), 0, RIMH / 2, BD / 2 - WALL / 2),
  ]).translate(LTR, Y0, 0), platre2, { parent: gTr });
  const pagesMat = finish.platre('#ece8df'), orL = or();
  const pile = new THREE.Group(); gTr.add(pile);
  for (let j = 0; j < K; j++) { const l = dossier(papier, pagesMat, orL); l.open(0); l.position.set(LTR, WF + j * RG, 0); pile.add(l); }
  const vol = dossier(papier, pagesMat, orL); gTr.add(vol);

  // --- l'entreprise : la bibliothèque tournante, le symbole sur le dessus
  const gBib = new THREE.Group(); scene.add(gBib);
  const [bibBois, bibCl, bibEt] = bibliotheque();
  add(bibBois, platre, { parent: gBib }); add(bibCl, finish.platre('#cfc7b9', { roughness: 0.8 }), { parent: gBib }); add(bibEt, papier, { parent: gBib, cast: false });
  floque(0, 0.15, gBib, { y: BQ.h + 0.0005 });

  // --- le poste et son écran
  const gPo = new THREE.Group(); scene.add(gPo);
  add(poste(), platre, { parent: gPo });
  floque(1, 0.075, gPo, { y: PO.h * 0.28, z: PO.d / 2 + 0.0005, face: true });
  const ecran = new THREE.MeshPhysicalMaterial({ color: '#f6f0e4', roughness: 0.75, emissive: '#fff4dc', emissiveIntensity: 0.32 });
  const scr = new THREE.Group(); scr.position.set(0, SCR.y, SCR.z); scr.rotation.x = SCR.tilt; gPo.add(scr);
  add(new THREE.PlaneGeometry(PO.sw, PO.sh).translate(0, -0.003, 0.0165), ecran, { parent: scr, cast: false });
  const NL = 6, DY = 0.048;                           // lignes de l'écran : une de plus que ce qui se voit
  const lignes = inst(new THREE.BoxGeometry(1, 0.018, 0.002), or({ emissiveIntensity: 0.45 }), NL, scr, false);
  lignes.receiveShadow = false;
  const LWID = [0.34, 0.27, 0.36, 0.22, 0.31, 0.25];

  // --- le classeur à fiches, le symbole sur le dessus
  const gCl = new THREE.Group(); scene.add(gCl);
  add(classeur(), platre, { parent: gCl });
  floque(2, 0.11, gCl, { y: CL.h + 0.0005, z: -0.02 });
  const gTi = new THREE.Group(); gTi.position.set(0, CL.h - CL.dh - 0.005, CL.d / 2 + 0.005); gCl.add(gTi);
  const [tiG, tiF] = tiroir();
  add(tiG, platre, { parent: gTi }); add(tiF, papier, { parent: gTi, cast: false });
  const fiche = add(box(CL.w - 0.12, CL.dh - 0.04, 0.008, 0.002), papier, { parent: gTi });
  const ficheMk = add(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 24).rotateX(Math.PI / 2), or(), { parent: fiche, cast: false });
  ficheMk.position.set(0.1, 0.03, 0.006);

  // --- l'armoire serveur : grilles, le symbole sur le dessus ; son tiroir sort
  const gSv = new THREE.Group(); scene.add(gSv);
  const outils = [gBib, gPo, gCl, gSv];
  const [svG, svGr] = armoire();
  add(svG, platre, { parent: gSv }); add(svGr, platre2, { parent: gSv });
  floque(3, 0.13, gSv, { y: SV.h + 0.0005 });
  const gRk = new THREE.Group(); gRk.position.set(0, SV.h - 0.1 - SV.uh + 0.008, SV.d / 2 - 0.005); gSv.add(gRk);
  const [rkG, rkM] = rack();
  add(rkG, platre, { parent: gRk }); add(rkM, platre2, { parent: gRk });
  const module = add(box(0.09, 0.045, SV.d - 0.16, 0.008), or(), { parent: gRk });

  const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), S3 = v3(1, 1, 1), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const p = v3(), a0 = v3(), a1 = v3(), b0 = v3(), b1 = v3(), UP = v3(0, 1, 0);
  const bez = (f) => { const g = 1 - f; return p.set(0, 0, 0).addScaledVector(a0, g * g * g).addScaledVector(a1, 3 * g * g * f).addScaledVector(b1, 3 * g * f * f).addScaledVector(b0, f * f * f); };
  const YC = TOP + CH / 2 + 0.006;                    // centre d'une fiche sortie de sa fente

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const k = Math.floor(t / P) % N, tau = t - Math.floor(t / P) * P;
      const tr = (((t - T_DEP) % T) + T) % T, kr = Math.floor(tr / P) % N, taur = tr - Math.floor(tr / P) * P;

      // caméra : une respiration très lente, périodique ; plus haute en cadre étroit
      const e = smooth(seg(16 / 9 - camera.aspect, 0.25, 0.9)), L = (a, b) => [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * e);
      const lk = L(CAM.look, CAM.lookH), off = L(CAM.off, CAM.haut);
      const w = TAU * t / T, cx = 0.14 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      camera.position.set(lk[0] + off[0] + cx, lk[1] + off[1] + cy, lk[2] + off[2]);
      camera.lookAt(lk[0] + cx * 0.4, lk[1], lk[2]);
      const D = camera.aspect < 1.25 ? ETROIT : LARGE;
      gA.position.set(D.A[0], 0, D.A[1]); gC.position.set(D.C[0], 0, D.C[1]);
      gTr.position.set(D.A[0] + ST[0], 0, D.A[1] + ST[1]); gTr.rotation.y = D.yaw;
      outils.forEach((g, i) => g.position.set(D.tools[i][0], Y0, D.tools[i][1]));

      // --- les fiches : elles montent de la table, trois sont retenues, les autres redescendent
      const sel = SEL[k], cy0 = Math.cos(D.yaw), sy0 = Math.sin(D.yaw);
      for (let i = 0; i < NC; i++) {
        const [x, z] = slot(i), j = sel.indexOf(i), d = (i % 4 + Math.floor(i / 4) * 1.4) * 0.045;
        const up = smoother(seg(tau, T_RISE[0] + d, T_RISE[0] + d + T_RISE[1]));
        let mk = 0;
        if (j < 0) {
          const y = YC - (CH + 0.02) * (1 - up + smoother(seg(tau, T_DROP[0] + d * 0.5, T_DROP[1] + d * 0.5)));
          M.makeTranslation(x, y, z);
          if (up <= 0 || tau >= T_DROP[1] + 0.4) M.copy(Z0);
        } else {
          mk = smooth(seg(tau, T_PICK[0] + 0.08 * j, T_PICK[1] + 0.08 * j));
          const f0 = T_FLY[0] + T_FLY[1] * j, f = smoother(seg(tau, f0, f0 + T_FLY[2]));
          a0.set(x, YC - (CH + 0.02) * (1 - up) + 0.07 * mk, z);
          // la place de la fiche dans le dossier, vue depuis l'atelier
          const dx = (j - 1) * 0.115;
          b0.set(ST[0] + cy0 * dx, YR + LT + PG + CT / 2 + j * 0.003, ST[1] - sy0 * dx);
          a1.copy(a0).addScaledVector(UP, 0.42); b1.copy(b0).addScaledVector(UP, 0.6);
          bez(f);
          Q.setFromAxisAngle(UP, D.yaw * f).multiply(Q2.setFromEuler(E.set(-Math.PI / 2 * f, 0, 0)));
          M.compose(p, Q, S3);
          if (up <= 0 || tau >= T_CLOSE[1] - 0.03) M.copy(Z0);
        }
        fiches.setMatrixAt(i, M); fLignes.setMatrixAt(i, M);
        if (mk > 0.01) M.scale(p.set(1, 1, mk)); else M.copy(Z0);
        fOr.setMatrixAt(i, M);
      }
      for (const im of [fiches, fLignes, fOr]) im.instanceMatrix.needsUpdate = true;

      // --- le calendrier : un jour de plus à chaque pas, puis le feuillet tourne
      const ph = (tau - T_FLIP[0] + P) % P, flip = T_FLIP[1] - T_FLIP[0];
      gFlip.visible = ph < flip;
      gFlip.rotation.x = -(Math.PI * 2 - 2 * CAL.lean) * smoother(seg(ph, 0, flip));
      for (let i = 0; i < ND - 1; i++) {
        const ti = flip + 0.05 + i * (P - flip - 0.25) / (ND - 1), s = smooth(seg(ph, ti, ti + 0.1));
        if (s <= 0.01) { coches.setMatrixAt(i, Z0); continue; }
        const [x, y] = cell(i);
        M.makeTranslation(x, y, CP.z + 0.002); M.scale(p.set(s, s, 1));
        coches.setMatrixAt(i, M);
      }
      coches.instanceMatrix.needsUpdate = true;

      // --- le dossier : il paraît au poste, reçoit les fiches, se ferme, part, se range dans le bac
      const parti = tau >= T_DEP || tau < T_NEW;
      const sink = parti ? smooth(seg(taur, T_TRAVEL, T_SINK)) : 0;
      pile.position.y = -sink * RG;
      pile.children[0].visible = sink < 0.98;
      if (parti) {
        vol.position.set(LTR * smoother(seg(taur, 0, T_TRAVEL)), YR - sink * RG, 0);
        vol.scale.setScalar(1); vol.open(0);
      } else {
        vol.position.set(0, YR, 0);
        vol.scale.setScalar(Math.max(0.001, smooth(seg(tau, T_NEW, T_NEW + 0.25))));
        vol.open(105 * DEG * (1 - smoother(seg(tau, T_CLOSE[0], T_CLOSE[1]))));
      }

      // --- la mise à jour du mois, chez l'entreprise
      const m = ORDER[kr], aj = seg(taur, T_AJ[0], T_AJ[1]);
      orLogo.forEach((mat, i) => { mat.emissiveIntensity = OR.emissiveIntensity + 0.6 * (i === m ? bump(aj, 0, 1) : 0); });
      // la bibliothèque se soulève, pivote d'un quart de tour, se repose
      const bOn = m === 0 ? aj : 0;
      gBib.rotation.y = bOn > 0 && bOn < 1 ? -90 * DEG * smoother(seg(bOn, 0.15, 0.85)) : 0;
      gBib.position.y = Y0 + 0.07 * Math.sin(Math.PI * bOn) ** 2;
      // l'écran : ses lignes d'or montent d'un cran, une nouvelle entre par le bas
      const sOn = m === 1 ? smoother(seg(aj, 0.15, 0.75)) : 0;
      ecran.emissiveIntensity = 0.32 + 0.35 * (m === 1 ? bump(aj, 0.1, 0.9) : 0);
      for (let i = 0; i < NL; i++) {
        const sl = i - sOn;                           // 0 = ligne du haut ; NL - 1 = celle qui entre, cachée
        const a = sl < 0 ? 1 + sl : sl > NL - 2 ? NL - 1 - sl : 1;
        const j = Math.max(0, sl), j0 = Math.min(NL - 2, Math.floor(j)), wd = LWID[j0] + (LWID[j0 + 1] - LWID[j0]) * (j - j0);
        if (a <= 0.01) { lignes.setMatrixAt(i, Z0); continue; }
        M.compose(p.set(-(0.38 - wd) / 2, 0.11 - sl * DY, 0.018), Q.identity(), a0.set(wd * a, a, 1));
        lignes.setMatrixAt(i, M);
      }
      lignes.instanceMatrix.needsUpdate = true;
      // le classeur : le tiroir du haut s'ouvre, une fiche y tombe, il se referme
      const cOn = m === 2 ? aj : 0, cOut = smoother(seg(cOn, 0, 0.28)) * (1 - smoother(seg(cOn, 0.72, 1)));
      gTi.position.z = CL.d / 2 + 0.005 + 0.3 * cOut;
      const cf = seg(cOn, 0.3, 0.6);
      fiche.visible = cOn > 0.25 && cOn < 1;
      fiche.position.set(0, (CL.dh - 0.04) / 2 + 0.014 + 0.3 * (1 - cf * cf), -0.04);
      fiche.scale.setScalar(Math.max(0.001, smooth(seg(cOn, 0.25, 0.32))));
      // l'armoire : le tiroir du haut sort, un module d'or s'y pose, il rentre
      const vOn = m === 3 ? aj : 0, vOut = smoother(seg(vOn, 0, 0.28)) * (1 - smoother(seg(vOn, 0.72, 1)));
      gRk.position.z = SV.d / 2 - 0.005 + 0.3 * vOut;
      const vf = seg(vOn, 0.3, 0.6);
      module.visible = vOn > 0.25 && vOn < 1;
      module.position.set(0.16, 0.012 + 0.0225 + 0.25 * (1 - vf * vf), -(SV.d - 0.06) / 2);
      module.scale.setScalar(Math.max(0.001, smooth(seg(vOn, 0.25, 0.32))));
    },
  };
}
