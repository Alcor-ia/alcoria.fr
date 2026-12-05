// OFFRE SUIVI — le suivi mensuel (page /suivi-ia/). Sur un plateau de plâtre (l'entreprise), les outils
// déjà installés chez le client, quatre objets reconnaissables, chacun floqué du petit symbole d'or
// d'Alcoria : une bibliothèque tournante pleine de classeurs (l'assistant sur vos documents), un poste avec
// son écran, un classeur à fiches (le fichier clients), une armoire serveur claire à grilles (le modèle
// installé chez vous). Des rails les relient : de temps en temps une fiche passe de l'un à l'autre (les
// outils se parlent). Au fond, le temps : un tapis de douze tuiles (les mois) qui avance d'un cran par mois.
// Chaque mois, la tuile du milieu se soulève et la newsletter s'en détache (une feuille pliée, le petit
// symbole d'or dessus) ; elle vole jusqu'au bac à courrier, devant. Puis un outil reçoit son petit
// ajustement, chacun à son tour : la bibliothèque pivote d'un cran, le classeur ouvre un tiroir et une
// fiche y tombe, l'écran affiche une ligne de plus, l'armoire sort un tiroir et un module d'or s'y pose.
// Sources : Tom (4 et 5 décembre 2026) : l'IA bouge vite ; chaque mois une newsletter et un point sur ce
// qui est en place, les petits ajustements compris. Et, Tom, 5 décembre 2026 (deux messages) :
//   « Vire les humains sur toutes les animations. Fais juste des systèmes agentiques, des systèmes avec
//   versus sans l'IA, des systèmes d'anonymisation. Un truc clean, sans humains. »
//   « Je n'aime pas que ce soit tout le temps Alcoria représenté par une boîte noire […]. Je préfère qu'on
//   voie qu'on met plusieurs petits outils en place, et que le logo soit floqué sur des trucs qui existent.
//   Par exemple une bibliothèque avec les documents, avec notre petit logo dessus. »
// Donc plus de bloc de laque noire au centre ni de rails vers lui : des outils tangibles, reliés entre eux.
// Pas de personne, pas de texte.
//
// Boucle parfaite : une période P par mois, la durée vaut quatre mois (un ajustement par outil). Le tapis
// compte douze tuiles identiques ; la bibliothèque a quatre faces pareilles (un quart de tour la remet
// dans le même état) ; ce qui tombe dans un tiroir y reste caché une fois refermé ; les lignes de l'écran
// défilent d'un cran. L'état ne dépend que de t modulo la durée. Finition studio : cyclorama papier, une
// clé chaude à ombres douces, plâtre mat, or. Tuiles, marques et lignes d'écran : InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

const P = 2.4, N = 4;
export const meta = {
  title: 'Le suivi mensuel — les mois, la newsletter, les ajustements',
  section: 'chaque mois, un point sur vos outils',
  duration: P * N,
  loop: true,
  poster: 1.4,                                        // la newsletter du mois vole vers le bac, au-dessus des outils
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.45, intensity: 1.0 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.1;                                       // dessus du plateau
// deux dispositions : en large, les quatre outils en arc et le bac devant ; en colonne étroite, en U (les
// deux grands au fond) et le bac devant. Plateau : [largeur, profondeur, centre en z]
const LARGE = { tools: [[-1.85, 0.05], [-0.66, -0.3], [0.66, -0.3], [1.85, 0.05]], tray: [0, 0.88], plateau: [5.1, 2.45, 0.22] };
const ETROIT = { tools: [[-0.8, -0.45], [-0.8, 0.8], [0.8, 0.8], [0.8, -0.45]], tray: [0, 1.75], plateau: [3.15, 3.45, 0.62] };
const LINKS = [[0, 1], [1, 2], [2, 3]];               // les rails, d'un outil au suivant
const HOPS = [[1, 0], [1, 2], [3, 2], [2, 1]];        // la fiche du mois k : d'un outil à l'autre
const ORDER = [0, 2, 1, 3];                           // l'outil ajusté au mois k : bibliothèque, classeur, poste, armoire
const LW = 0.42, LD = 0.3, LT = 0.007, LG = 0.016;   // la newsletter pliée : largeur, profondeur, épaisseur d'un feuillet, d'une lettre
const K = 3;                                          // lettres dans le bac
const CB = { z: -2.2, h: 0.4 }, SP = 0.55, NT = 12, NOW = 6;   // tapis : z, hauteur du socle ; pas, tuiles, case du mois
const TS = 0.45, TH = 0.07;                           // tuile : côté, épaisseur
const YT = CB.h + TH / 2;
const OR = { color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22 };
const or = (o = {}) => finish.or({ ...OR, ...o });

// en colonne étroite, la caméra monte et s'approche ; le tapis se resserre pour tenir dans la largeur
const CAM = { look: [0, 0.4, -0.25], off: [0, 6.5, 11.6], haut: [0, 8.0, 7.6] };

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

/** la newsletter : deux feuillets pliés, le symbole d'or sur celui du dessus. open : angle du dessus */
function lettre(papier, encre, orL) {
  const g = new THREE.Group();
  const bas = new THREE.Mesh(at(box(LW, LT, LD, 0.003), 0, LT / 2, 0), papier); bas.castShadow = bas.receiveShadow = true;
  const haut = new THREE.Group(); haut.position.set(0, LT, -LD / 2);
  const f = new THREE.Mesh(at(box(LW, LT, LD, 0.003), 0, LT / 2 + 0.0005, LD / 2), papier); f.castShadow = f.receiveShadow = true;
  const fl = flocage({ size: 0.055, material: orL }); fl.position.set(-0.09, LT + 0.001, LD / 2 + 0.02);
  const ln = new THREE.Mesh(merge([0.02, 0.05, 0.08].map((z, i) => at(new THREE.BoxGeometry(0.15 - 0.04 * (i % 2), 0.003, 0.014), 0.06, LT + 0.0015, LD / 2 - 0.05 + z))), encre);
  haut.add(f, fl, ln); g.add(bas, haut);
  g.open = a => { haut.rotation.x = -a; };
  return g;
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude des scènes studio, haute à gauche ; ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.0);
  key.position.set(-6.0, 10.5, 2.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.4);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.55); rim.position.set(6, 3.5, 8);
  scene.add(key, key.target, sky, rim);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const platre = finish.platre('#efebe4', { roughness: 0.78 });
  const platre2 = finish.platre('#e2ddd4', { roughness: 0.8 });
  const papier = finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 });
  const encre = finish.platre('#4f4c47', { roughness: 0.9 });
  const orLogo = [0, 1, 2, 3].map(() => or());
  const floque = (i, size, parent, { x = 0, y, z = 0, face = false }) => {
    const f = flocage({ size, material: orLogo[i] });
    if (face) f.rotation.x = Math.PI / 2;
    f.position.set(x, y, z); parent.add(f); return f;
  };

  // --- le plateau, et les rails entre les outils
  const sol = finish.platre('#e4e0d8'), railMat = finish.platre('#d2ccc1');
  const decor = [LARGE, ETROIT].map(D => {
    const [pw, pd, pz] = D.plateau;
    const plateau = add(at(slab(pw, pd, Y0, 0.45), 0, 0, pz), sol);
    const rails = add(merge(LINKS.map(([a, b]) => {
      const [ax, az] = D.tools[a], [bx, bz] = D.tools[b], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      const g = new THREE.BoxGeometry(0.13, 0.012, L); g.rotateY(Math.atan2(dx, dz));
      return at(g, (ax + bx) / 2, Y0 + 0.006, (az + bz) / 2);
    })), railMat, { cast: false });
    return [plateau, rails];
  });

  // --- la bibliothèque tournante (pivote d'un quart de tour), le symbole sur le dessus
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
  const lignes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.018, 0.002), or({ emissiveIntensity: 0.45 }), NL);
  lignes.frustumCulled = false; scr.add(lignes);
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

  // --- l'armoire serveur : grilles, le symbole sur le bandeau du haut ; son tiroir sort
  const gSv = new THREE.Group(); scene.add(gSv);
  const outils = [gBib, gPo, gCl, gSv];
  const [svG, svGr] = armoire();
  add(svG, platre, { parent: gSv }); add(svGr, platre2, { parent: gSv });
  floque(3, 0.13, gSv, { y: SV.h + 0.0005 });
  const gRk = new THREE.Group(); gRk.position.set(0, SV.h - 0.1 - SV.uh + 0.008, SV.d / 2 - 0.005); gSv.add(gRk);
  const [rkG, rkM] = rack();
  add(rkG, platre, { parent: gRk }); add(rkM, platre2, { parent: gRk });
  const module = add(box(0.09, 0.045, SV.d - 0.16, 0.008), or(), { parent: gRk });

  // --- le bac à courrier, devant : un fond épais et quatre bords
  const gTray = new THREE.Group(); scene.add(gTray);
  const BW = LW + 0.1, BD = LD + 0.1, FL = 0.05, RIMH = FL + (K - 0.4) * LG, WALL = 0.035;
  const WF = Y0 + FL;
  add(merge([
    at(box(BW, FL, BD, 0.012), 0, FL / 2, 0),
    at(box(BW, RIMH, WALL, 0.012), 0, RIMH / 2, -BD / 2 + WALL / 2), at(box(BW, RIMH, WALL, 0.012), 0, RIMH / 2, BD / 2 - WALL / 2),
    at(box(WALL, RIMH, BD, 0.012), -BW / 2 + WALL / 2, RIMH / 2, 0), at(box(WALL, RIMH, BD, 0.012), BW / 2 - WALL / 2, RIMH / 2, 0),
  ]).translate(0, Y0, 0), platre2, { parent: gTray });
  const orL = or();
  const pile = new THREE.Group(); gTray.add(pile);
  for (let j = 0; j < K; j++) { const l = lettre(papier, encre, orL); l.open(1.5 * DEG); l.position.set(0, WF + j * LG, 0); pile.add(l); }
  const vol = lettre(papier, encre, orL); scene.add(vol);

  // --- la fiche qui passe d'un outil à l'autre, sur les rails
  const hop = new THREE.Group(); scene.add(hop);
  add(at(box(0.2, 0.008, 0.26, 0.003), 0, 0.004, 0), papier, { parent: hop });
  add(merge([0, 0.04, 0.08].map((z, i) => at(new THREE.BoxGeometry(0.13 - 0.04 * (i % 2), 0.003, 0.012), -0.015, 0.0095, -0.07 + z))), encre, { parent: hop, cast: false });
  add(at(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 24), 0.05, 0.01, 0.08), or(), { parent: hop, cast: false });

  // --- le tapis des mois : un socle long, les tuiles s'y enfoncent aux deux bouts
  const CW = NT * SP + TS + 0.1;                     // le socle couvre la course entière : une tuile ne dépasse jamais
  const tapis = add(at(blockGeometry(CW, CB.h, TS + 0.22, { r: 0.04, joints: [0.78], gap: 0.014, inset: 0.02 }), 0, CB.h / 2, CB.z), finish.platre('#d3cdc2'));
  const inst = (geo, mat, n, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const tiles = inst(blockGeometry(TS, TH, TS, { r: 0.02, seg: 3 }), finish.platre('#f7f5f0', { roughness: 0.75, sheen: 0.25, sheenRoughness: 0.9 }), NT);
  const ticks = inst(at(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 24), 0, TH / 2 + 0.002, 0), finish.platre('#5a5650', { roughness: 0.9 }), NT, false);

  // la course de la newsletter : de la tuile du mois jusqu'au bac, en passant entre le poste et le classeur
  const SRC = v3(0, YT + TH / 2 + 0.01, CB.z);
  const FLY = [LARGE, ETROIT].map(D => { const DST = v3(D.tray[0], WF + K * LG, D.tray[1]); return new THREE.CubicBezierCurve3(SRC, v3(0, SRC.y + 1.5, CB.z + 0.5), v3(0, DST.y + 1.2, DST.z - 0.9), DST); });

  // un mois : le tapis avance (une fiche passe d'un outil à l'autre), la tuile se lève, la newsletter vole
  // et se pose, la pile descend d'une lettre, puis l'outil du mois reçoit son ajustement
  const T_MOVE = 0.75, T_FLY0 = 0.9, T_FLY1 = 1.6, T_SINK = 1.8, T_HOP = [0.1, 0.85], T_AJ = [1.65, 2.4];

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = v3(1, 1, 1), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), p = v3(), tg = v3();

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const k = Math.floor(t / P), tau = t - k * P;

      // caméra : une respiration très lente, périodique ; plus haute et plus près en colonne étroite
      const e = smooth(seg(16 / 9 - camera.aspect, 0, 0.9)), off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * e);
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + off[0] + cx, CAM.look[1] + off[1] + cy, CAM.look[2] + off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);
      const sp = SP * (1 - 0.3 * e); tapis.scale.x = 1 - 0.3 * e;
      // la disposition suit le cadre
      const et = camera.aspect < 1.25, D = et ? ETROIT : LARGE, TOOLS = D.tools.map(([x, z]) => ({ x, z }));
      decor.forEach(([pl, ra], j) => { pl.visible = ra.visible = (j === 1) === et; });
      outils.forEach((g, i) => g.position.set(TOOLS[i].x, Y0, TOOLS[i].z));
      gTray.position.set(D.tray[0], 0, D.tray[1]);

      // --- le tapis : u, la place de chaque tuile (0 = sous le socle à gauche, NOW = au milieu)
      const adv = smoother(seg(tau, 0, T_MOVE)), lift = 0.09 * bump(tau, T_MOVE - 0.1, T_FLY0 + 0.45);
      for (let i = 0; i < NT; i++) {
        const u = (((i + k + adv) % NT) + NT) % NT;
        const out = smooth(seg(u, 0, 0.7)) * (1 - smooth(seg(u, NT - 0.7, NT)));   // s'enfonce aux deux bouts
        if (out <= 0.001) { tiles.setMatrixAt(i, Z0); ticks.setMatrixAt(i, Z0); continue; }
        const x = (u - NOW) * sp, here = Math.abs(u - NOW) < 0.5;
        const y = YT - (1 - out) * (TH + 0.02) + (here ? lift : 0);
        M.makeTranslation(x, y, CB.z); M.scale(S3.set(1 - 0.3 * e, 1, 1 - 0.3 * e)); S3.set(1, 1, 1);
        tiles.setMatrixAt(i, M);
        const done = u > NOW + 0.02 || (here && tau >= T_FLY0 + 0.05);
        ticks.setMatrixAt(i, done && out > 0.97 ? M : Z0);
      }

      // --- la newsletter : en vol (elle s'entrouvre), puis posée ; la pile descend d'une lettre
      const sink = smooth(seg(tau, T_FLY1, T_SINK));
      pile.position.y = -sink * LG;
      pile.children[0].visible = sink < 0.98;
      if (tau >= T_FLY0 && tau < T_SINK) {
        const f = smoother(seg(tau, T_FLY0, T_FLY1));
        FLY[et ? 1 : 0].getPoint(f, p); FLY[et ? 1 : 0].getTangent(f, tg);
        const s = Math.sin(Math.PI * f), pitch = Math.atan2(tg.y, Math.hypot(tg.x, tg.z)) * 0.3 * s, roll = 7 * DEG * Math.sin(TAU * f) * s;
        vol.position.copy(p); vol.position.y -= sink * LG;
        vol.rotation.set(-pitch, 0, roll);
        vol.open((1.5 + 38 * s) * DEG);
        vol.scale.setScalar(Math.max(0.001, smooth(seg(tau, T_FLY0, T_FLY0 + 0.12))));
        vol.visible = true;
      } else vol.visible = false;

      // --- la fiche du mois : d'un outil à l'autre, sur le rail
      const [ha, hb] = HOPS[k], A = TOOLS[ha], B = TOOLS[hb];
      if (tau >= T_HOP[0] && tau < T_HOP[1]) {
        const f = smoother(seg(tau, T_HOP[0], T_HOP[1])), r0 = 0.36, L = Math.hypot(B.x - A.x, B.z - A.z);
        const s = (r0 + (L - 2 * r0) * f) / L;
        hop.position.set(A.x + (B.x - A.x) * s, Y0 + 0.012, A.z + (B.z - A.z) * s);
        hop.rotation.y = Math.atan2(B.x - A.x, B.z - A.z);
        hop.scale.setScalar(Math.max(0.001, 1.25 * smooth(seg(f, 0, 0.12)) * (1 - smooth(seg(f, 0.88, 1)))));
        hop.visible = true;
      } else hop.visible = false;

      // --- l'ajustement du mois
      const m = ORDER[k], aj = seg(tau, T_AJ[0], T_AJ[1]);
      orLogo.forEach((mat, i) => { mat.emissiveIntensity = OR.emissiveIntensity + 0.6 * (i === m ? bump(aj, 0, 1) : 0) + 0.4 * (i === ha || i === hb ? bump(tau, T_HOP[0], T_HOP[1] + 0.1) * 0.5 : 0); });
      // la bibliothèque se soulève, pivote d'un quart de tour, se repose
      const bOn = m === 0 ? aj : 0;
      gBib.rotation.y = bOn > 0 && bOn < 1 ? -90 * DEG * smoother(seg(bOn, 0.15, 0.85)) : 0;
      gBib.position.y = Y0 + 0.07 * Math.sin(Math.PI * bOn) ** 2;
      // le classeur : le tiroir du haut s'ouvre, une fiche y tombe, il se referme
      const cOn = m === 2 ? aj : 0, cOut = smoother(seg(cOn, 0, 0.28)) * (1 - smoother(seg(cOn, 0.72, 1)));
      gTi.position.z = CL.d / 2 + 0.005 + 0.3 * cOut;
      const cf = seg(cOn, 0.3, 0.6);
      fiche.visible = cOn > 0.25 && cOn < 1;
      fiche.position.set(0, (CL.dh - 0.04) / 2 + 0.014 + 0.3 * (1 - cf * cf), -0.04 + 0.0 * cf);
      fiche.scale.setScalar(Math.max(0.001, smooth(seg(cOn, 0.25, 0.32))));
      // l'écran : ses lignes d'or montent d'un cran, une nouvelle entre par le bas
      const sOn = m === 1 ? smoother(seg(aj, 0.15, 0.75)) : 0;
      ecran.emissiveIntensity = 0.32 + 0.35 * (m === 1 ? bump(aj, 0.1, 0.9) : 0);
      for (let i = 0; i < NL; i++) {
        const slot = i - sOn;                         // 0 = ligne du haut ; NL - 1 = celle qui entre, cachée
        const a = slot < 0 ? 1 + slot : slot > NL - 2 ? NL - 1 - slot : 1;
        const j = Math.max(0, slot), j0 = Math.min(NL - 2, Math.floor(j)), wd = LWID[j0] + (LWID[j0 + 1] - LWID[j0]) * (j - j0);
        if (a <= 0.01) { lignes.setMatrixAt(i, Z0); continue; }
        M.compose(p.set(-(0.38 - wd) / 2, 0.11 - slot * DY, 0.018), Q.identity(), S3.set(wd * a, a, 1));
        lignes.setMatrixAt(i, M);
      }
      S3.set(1, 1, 1);
      lignes.instanceMatrix.needsUpdate = true;
      // l'armoire : le tiroir du haut sort, un module d'or s'y pose, il rentre
      const vOn = m === 3 ? aj : 0, vOut = smoother(seg(vOn, 0, 0.28)) * (1 - smoother(seg(vOn, 0.72, 1)));
      gRk.position.z = SV.d / 2 - 0.005 + 0.3 * vOut;
      const vf = seg(vOn, 0.3, 0.6);
      module.visible = vOn > 0.25 && vOn < 1;
      module.position.set(0.16, 0.012 + 0.0225 + 0.25 * (1 - vf * vf), -(SV.d - 0.06) / 2);
      module.scale.setScalar(Math.max(0.001, smooth(seg(vOn, 0.25, 0.32))));

      for (const im of [tiles, ticks]) im.instanceMatrix.needsUpdate = true;
    },
  };
}
