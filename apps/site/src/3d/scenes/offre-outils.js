// OUTILS SUR MESURE — plusieurs petits outils mis en place, du plus petit au plus gros (page /outils-sur-mesure/).
// Sur un plateau de plâtre, quatre outils reconnaissables arrivent l'un après l'autre : d'abord un skill, une
// petite imprimante qui sort un devis fait ; puis l'assistant sur vos documents, une bibliothèque de
// classeurs ; puis le CRM, un fichier à fiches ; enfin l'ERP, des rayonnages chargés de boîtes. Chacun reçoit
// son petit symbole Alcoria d'or, floqué sur le dessus (sur la face avant pour le fichier à fiches), quand il
// est mis en place ; puis un rail de plâtre le relie au précédent. Une fiche sort de l'imprimante (deux
// lignes) et passe d'un outil à l'autre en se complétant : devant la bibliothèque, un classeur sort et
// rentre, une ligne s'ajoute ; à côté du fichier, une fiche se lève, deux lignes et une pastille d'or
// s'ajoutent ; elle est rangée dans les rayonnages. La première fiche suit la construction (elle attend
// chaque rail), les suivantes coulent sur la chaîne complète. À la fin, tout se défait dans l'ordre inverse.
// Pas de cœur central : les outils se parlent directement.
// Sources : Tom, 4 et 5 décembre 2026 (« ça peut être un skill mais aussi des applications ultra complexes
// jusqu'à la refonte d'un CRM ou ERP »).
//
// Deux décisions de Tom du 5 décembre 2026 :
// 1. « Vire les humains sur toutes les animations. Fais juste des systèmes agentiques, des systèmes avec
//    versus sans l'IA, des systèmes d'anonymisation. Un truc clean, sans humains. »
// 2. « Je n'aime pas que ce soit tout le temps Alcoria représenté par une boîte noire : on dirait qu'on fait
//    un truc mystérieux dans l'entreprise, une boîte noire où tout passe et où vont tous les secrets de
//    l'entreprise. Je préfère qu'on voie qu'on met plusieurs petits outils en place, et que le logo soit
//    floqué sur des trucs qui existent. Par exemple une bibliothèque avec les documents, avec notre petit
//    logo dessus. Des trucs tangibles, pas des boîtes noires. »
// Donc plus de bloc de laque noire au centre ni de personne ; pas de texte.
//
// Boucle parfaite de 12 s : tout est fonction de t ; au début comme à la fin, le plateau est vide. Les
// horaires des fiches sont calculés une fois dans setup (file d'attente à chaque arrêt). Les fiches sont 3
// InstancedMesh (feuille, lignes, pastille d'or). Finition studio : cyclorama papier, clé chaude à ombres
// douces, plâtre mat, or floqué.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

export const meta = {
  title: 'Outils sur mesure — plusieurs petits outils qui se parlent',
  section: 'du skill au CRM et à l\'ERP',
  duration: 12,
  loop: true,
  poster: 7.4,                                         // les quatre outils floqués et reliés ; des fiches en route
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012, RW = 0.32;            // dessus du plateau, épaisseur et largeur des rails
const DL = 0.3, DW = 0.22, DT = 0.02;                 // fiche : longueur (sens de la marche), largeur, épaisseur
const YR = Y0 + TRACK + DT / 2;
const R0 = 2.5, PZ = -0.42, OVAL = 0.72;             // plateau ovale
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

/** disque épais à bord arrondi (le plateau) */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 96 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

// --- les outils, de plâtre (origine : au sol, au centre de l'emprise ; face avant en +z). Chaque outil
// rend { parts: [[géométrie, teinte]...], anim: [géométrie, teinte] | null, logo: { size, pos, face } }
const BUILD = {
  // le skill : une petite imprimante, un bac de feuilles à l'arrière, une fente et un plateau de sortie devant
  skill: () => {
    const corps = at(blockGeometry(0.56, 0.26, 0.42, { r: 0.05, joints: [0.62], gap: 0.012, inset: 0.02 }), 0, 0.13, 0);
    // le bac d'alimentation : trois feuilles couchées vers l'arrière, en éventail, dans une fente du capot
    const feuilles = merge([0, 1, 2].map(i => { const f = new THREE.BoxGeometry(0.36 - 0.02 * i, 0.006, 0.2); f.rotateX((62 - 7 * i) * DEG); return at(f, 0, 0.3 + 0.012 * i, -0.13 - 0.012 * i); }));
    const bac = at(blockGeometry(0.42, 0.03, 0.06, { r: 0.012, seg: 2 }), 0, 0.27, -0.13);
    const plateau = at(blockGeometry(0.42, 0.016, 0.28, { r: 0.008, seg: 2 }), 0, 0.012, 0.32);
    const fente = at(new THREE.BoxGeometry(0.36, 0.018, 0.02), 0, 0.075, 0.205);
    return { parts: [[merge([corps, plateau]), '#dcd6cb'], [feuilles, '#f6f3ec'], [bac, '#cfc8bc'], [fente, '#4f4c47']], logo: { size: 0.12, pos: [0, 0.26, 0.03] } };
  },
  // l'assistant sur vos documents : une bibliothèque basse, deux rayons de classeurs à dos rond
  biblio: () => {
    const W = 1.0, H = 0.86, D = 0.38, T = 0.04;
    const cadre = [at(blockGeometry(T, H, D, { r: 0.012 }), -W / 2 + T / 2, H / 2, 0), at(blockGeometry(T, H, D, { r: 0.012 }), W / 2 - T / 2, H / 2, 0),
      at(new THREE.BoxGeometry(W - 2 * T, H - 0.02, 0.016), 0, H / 2, -D / 2 + 0.008)];
    [0.02, 0.43, H - 0.02].forEach(y => cadre.push(at(blockGeometry(W, 0.04, D, { r: 0.012 }), 0, y, 0)));
    const classeurs = [[], []], dos = [];
    const anim = [];
    [0.04, 0.45].forEach((y0, r) => {
      let x = -W / 2 + T + 0.03;
      for (let i = 0; i < 8; i++) {
        const w = 0.088, h = 0.33 - 0.015 * ((i * 5 + r) % 3), d = D - 0.07;
        const lean = r === 0 && i === 7 ? -10 * DEG : 0;
        const g = blockGeometry(w, h, d, { r: 0.012, seg: 2 });
        const tag = at(new THREE.BoxGeometry(w * 0.6, 0.07, 0.008), 0, h * 0.18, d / 2 + 0.002);
        const ring = new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16); ring.rotateX(Math.PI / 2); at(ring, 0, -h * 0.22, d / 2 + 0.003);
        if (r === 1 && i === 4) { anim.push(at(g, 0, h / 2, 0), at(tag, 0, h / 2, 0), at(ring, 0, h / 2, 0)); anim.at = [x + w / 2, y0 + 0.02, 0.025]; }
        else {
          const k = (i + r) % 3 === 0 ? 1 : 0;
          const parts = [g, tag, ring]; parts.forEach(p => { if (lean) p.rotateZ(lean); at(p, x + w / 2 + (lean ? -0.02 : 0), y0 + 0.02 + h / 2, 0.025); });
          classeurs[k].push(g); dos.push(tag, ring);
        }
        x += w + 0.018;
      }
    });
    const animGeo = merge(anim); const where = anim.at;
    return { parts: [[merge(cadre), '#d6d0c5'], [merge(classeurs[0]), '#e6e1d8'], [merge(classeurs[1]), '#c9c2b5'], [merge(dos), '#f6f3ec']],
      anim: [animGeo, '#bdb4a5', where], logo: { size: 0.13, pos: [0, H, 0] } };
  },
  // le CRM : un fichier à fiches, un bac ouvert et ses fiches debout à onglets
  crm: () => {
    const W = 0.86, D = 0.54, H = 0.28, T = 0.04;
    const bac = [at(blockGeometry(W, 0.04, D, { r: 0.015 }), 0, 0.02, 0),
      at(blockGeometry(W, H, T, { r: 0.015 }), 0, H / 2, D / 2 - T / 2), at(blockGeometry(W, H, T, { r: 0.015 }), 0, H / 2, -D / 2 + T / 2),
      at(blockGeometry(T, H, D, { r: 0.015 }), W / 2 - T / 2, H / 2, 0), at(blockGeometry(T, H, D, { r: 0.015 }), -W / 2 + T / 2, H / 2, 0)];
    const fiches = []; let anim = null;
    for (let i = 0; i < 10; i++) {
      const x = -W / 2 + 0.09 + i * 0.075, h = 0.3 + 0.02 * ((i * 7) % 3), lean = (i === 9 ? -14 : 0) * DEG;
      const f = blockGeometry(0.012, h, D - 2 * T - 0.03, { r: 0.004, seg: 1 });
      const tab = blockGeometry(0.012, 0.06, 0.12, { r: 0.004, seg: 1 });
      at(tab, 0, h / 2 + 0.03, [-0.13, 0, 0.13][i % 3]);
      const g = merge([f, tab]); g.rotateZ(lean);
      if (i === 4) { anim = [at(g, 0, h / 2, 0), '#f6f3ec', [x, 0.04, 0]]; continue; }
      at(g, x, 0.04 + h / 2, 0);
      fiches.push(g);
    }
    return { parts: [[merge(bac), '#d4cdc1'], [merge(fiches), '#f3f0e9']], anim, logo: { size: 0.1, pos: [0, H * 0.5, D / 2], face: true } };
  },
  // l'ERP : des rayonnages, trois étagères chargées de boîtes
  erp: () => {
    const W = 1.3, H = 1.18, D = 0.46, T = 0.05;
    const cadre = [at(blockGeometry(T, H, D, { r: 0.015 }), -W / 2 + T / 2, H / 2, 0), at(blockGeometry(T, H, D, { r: 0.015 }), W / 2 - T / 2, H / 2, 0),
      at(new THREE.BoxGeometry(W - 2 * T, H - 0.02, 0.016), 0, H / 2, -D / 2 + 0.008)];
    const ys = [0.03, 0.41, 0.79, H - 0.02];
    ys.forEach(y => cadre.push(at(blockGeometry(W - 0.02, 0.04, D, { r: 0.012 }), 0, y, 0)));
    const boites = [];
    const rangs = [[0.3, 0.26, 0.22, 0.3], [0.22, 0.32, 0.2, 0.3], [0.34, 0.2, 0.28, 0.24]];
    rangs.forEach((ws, r) => {
      let x = -W / 2 + T + 0.04;
      ws.forEach((w, k) => {
        if (r === 0 && k === 0) { x += w + 0.035; return; }   // la place libre où l'on range les fiches
        const h = [0.28, 0.22, 0.3, 0.25][(k + r) % 4], d = D - 0.1;
        boites.push(at(blockGeometry(w, h, d, { r: 0.02 }), x + w / 2, ys[r] + 0.02 + h / 2, 0.01));
        x += w + 0.035;
      });
    });
    // une pile de fiches déjà rangées dans la place libre
    const pile = at(blockGeometry(0.3, 0.06, 0.22, { r: 0.006, seg: 2 }), -W / 2 + T + 0.04 + 0.16, 0.08, 0.02);
    return { parts: [[merge(cadre), '#d1cbbf'], [merge(boites), '#e2ddd3'], [pile, '#f6f3ec']], logo: { size: 0.16, pos: [0, H, 0] } };
  },
};

// les outils : position, rotation, arrêt de la fiche (repère local), temps d'arrivée
const TOOLS = [
  { k: 'skill', x: -2.02, z: 0.22, ry: 0.36, stop: [0, 0.66], t: 0.3 },
  { k: 'biblio', x: -0.8, z: -1.12, ry: 0.12, stop: [0.02, 0.56], t: 1.3 },
  { k: 'crm', x: 0.5, z: 0.42, ry: -0.14, stop: [-0.04, -0.6], t: 2.3 },
  { k: 'erp', x: 1.66, z: -0.98, ry: -0.42, stop: [-0.36, 0.62], t: 3.3 },
];
const D_IN = 0.55, LOGO = 0.6, RAIL = 0.4;             // un outil grandit, puis son symbole se pose, puis le rail
const T_DIS = 10.45;                                   // tout se défait dans l'ordre inverse
const DIS = i => T_DIS + 0.34 * (3 - i);              // départ de l'outil i (rail et symbole juste avant)
// cadre étroit (colonne de droite de l'en-tête) : la caméra monte, le plateau vu plus d'en haut remplit la hauteur
const CAM = { look: [-0.02, 0.4, -0.26], off: [0.36, 7.3, 7.9], lookHaut: [0.0, 0.35, -0.4], haut: [0.38, 10.1, 5.5] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : clé chaude, ciel doux, contre-jour froid, un reflet bas sur l'or
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.36);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.35, 0, 0.5, 1, 0);
  glint.position.set(4.0, 1.6, 7.5); glint.target.position.set(0, 0.45, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  { const g = disc(R0, Y0); g.scale(1, 1, OVAL); add(at(g, 0, 0, PZ), finish.platre('#e4e0d8')); }

  // --- les outils, chacun avec son symbole d'or floqué (sa propre matière, pour s'allumer seul)
  const tools = TOOLS.map((D, i) => {
    const b = BUILD[D.k]();
    const g = new THREE.Group(); g.position.set(D.x, Y0, D.z); g.rotation.y = D.ry; scene.add(g);
    b.parts.forEach(([geo, c], j) => add(geo, finish.platre(c, { roughness: j ? 0.74 : 0.8 }), { parent: g }));
    let anim = null;
    if (b.anim) { anim = add(b.anim[0], finish.platre(b.anim[1], { roughness: 0.76 }), { parent: g }); anim.position.set(...b.anim[2]); anim.userData.home = anim.position.clone(); }
    const mat = or();
    const logo = flocage({ size: b.logo.size, material: mat });
    if (b.logo.face) logo.rotation.x = Math.PI / 2;
    logo.position.set(...b.logo.pos); logo.userData.home = logo.position.clone(); g.add(logo);
    const loc = (x, z) => v3(x, 0, z).applyAxisAngle(UP, D.ry).add(v3(D.x, YR, D.z));
    return { D, g, anim, logo, mat, stop: loc(...D.stop), loc, i,
      inT: D.t, logoT: D.t + D_IN + 0.05, ready: D.t + D_IN + LOGO, railT: D.t + D_IN + LOGO + RAIL };
  });
  // la sortie de l'imprimante (dans la fente), la place libre des rayonnages
  const SLOT = tools[0].loc(0, 0.17), SHELF = tools[3].loc(-0.43, 0.02).setY(Y0 + 0.13);

  // --- les rails : un plat de plâtre de l'arrêt d'un outil à l'arrêt du suivant, qui s'allonge
  const railMat = finish.platre('#d1ccc2');
  const railGeo = at(new THREE.BoxGeometry(1, TRACK, RW), 0.5, TRACK / 2, 0);
  const cap = new THREE.CylinderGeometry(RW / 2, RW / 2, TRACK, 40); at(cap, 0, TRACK / 2, 0);
  const rails = tools.slice(1).map((T1, j) => {
    const a = tools[j].stop, b = T1.stop, d = b.clone().sub(a).setY(0);
    const m = add(railGeo, railMat, { cast: false }); m.position.set(a.x, Y0 - 0.001, a.z);
    m.rotation.y = Math.atan2(-d.z, d.x);
    const c0 = add(cap, railMat, { cast: false }); c0.position.set(a.x, Y0 - 0.001, a.z);
    const c1 = add(cap, railMat, { cast: false });
    return { m, c0, c1, a, b, len: d.length(), on: T1.ready, off: DIS(j + 1) - 0.05 };
  });
  // le plateau de sortie de l'imprimante prolongé jusqu'à son arrêt
  { const a = SLOT, b = tools[0].stop, d = b.clone().sub(a).setY(0); const m = add(railGeo, railMat, { cast: false }); m.position.set(a.x, Y0 - 0.001, a.z); m.rotation.y = Math.atan2(-d.z, d.x); m.scale.x = d.length(); tools[0].tray = m; }

  // --- l'horaire des fiches : file d'attente à chaque arrêt (une fiche à la fois), calculé une fois
  const move = (a, b) => Math.max(0.45, a.distanceTo(b) / 2.3);
  const PRINT = 0.5, WORK = [0, 0.55, 0.6], FILE = 0.45, GAP = 0.22;
  const cards = [];
  {
    let prev = null;
    for (let k = 0; k < 20; k++) {
      const ev = [];                                   // déplacements { t0, t1, a, b, s0, s1 }
      const work = [];                                 // traitements { i, t0, t1 }
      let t = Math.max(tools[0].ready + 0.05, prev ? prev.leave[0] + 0.15 : 0);
      ev.push({ t0: t, t1: t + PRINT, a: SLOT, b: tools[0].stop, s0: 0.35, s1: 1 }); t += PRINT;
      const leave = [], arrive = [t];
      for (let j = 1; j < 4; j++) {
        const a = tools[j - 1].stop, b = tools[j].stop, d = move(a, b);
        let dep = Math.max(t + 0.12, rails[j - 1].on);
        if (prev) dep = Math.max(dep, prev.leave[j] + GAP - d, prev.leave[j - 1] + GAP);
        leave[j - 1] = dep;
        ev.push({ t0: dep, t1: dep + d, a, b, s0: 1, s1: 1 }); t = dep + d; arrive[j] = t;
        if (j < 3) { work.push({ i: j, t0: t + 0.04, t1: t + 0.04 + WORK[j] }); t += 0.04 + WORK[j]; }
      }
      const f0 = t + 0.12;
      ev.push({ t0: f0, t1: f0 + FILE, a: tools[3].stop, b: SHELF, s0: 1, s1: 0.0 });
      leave[3] = f0; work.push({ i: 3, t0: f0 + FILE * 0.6, t1: f0 + FILE + 0.25 });
      if (f0 + FILE > T_DIS - 0.15) break;
      prev = { ev, work, leave, arrive };
      cards.push(prev);
    }
  }

  // --- les fiches : 3 InstancedMesh (feuille, lignes, pastille d'or)
  const NI = 9, NL = 5;
  const LX = [0.095, 0.06, 0.025, -0.01, -0.045], LW = [0.13, 0.105, 0.13, 0.095, 0.065], LZ = -0.075;
  const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const sheet = inst(blockGeometry(DL, DT, DW, { r: 0.006, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), NI, true);
  const lines = inst(at(new THREE.BoxGeometry(0.014, 0.004, 1), 0, 0, 0.5), finish.platre('#4f4c47', { roughness: 0.9 }), NI * NL, false);
  const MX = -0.098, MZ = 0.06;
  const mark = inst(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 28), or({ emissiveIntensity: 0.3 }), NI, false);

  const M4 = new THREE.Matrix4(), L4 = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3(), P = v3(), Q = v3();
  const heading = (e) => Math.atan2(-(e.b.z - e.a.z), e.b.x - e.a.x);
  const lerpAng = (a, b, f) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * f; };

  const T = meta.duration;

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.14 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.85)), off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * k);
      const L = [0, 1, 2].map(j => CAM.look[j] + (CAM.lookHaut[j] - CAM.look[j]) * k);
      camera.position.set(L[0] + off[0] + cx, L[1] + off[1] + cy, L[2] + off[2]);
      camera.lookAt(L[0] + cx * 0.4, L[1], L[2]);

      const pulse = [0, 0, 0, 0], react = [0, 0, 0, 0];

      // les outils : ils arrivent et grandissent, puis leur symbole se pose ; à la fin, l'inverse
      tools.forEach((o, i) => {
        const a = seg(t, o.inT, o.inT + D_IN), b = seg(t, DIS(i) + 0.12, DIS(i) + 0.45);
        const s = a < 1 ? outBack(smooth(a), 1.2) * (a > 0 ? 1 : 0) : 1 - smooth(b);
        const land = bump(t, o.inT + D_IN + 0.02, 0.16);
        o.g.scale.set(Math.max(1e-4, s) * (1 + 0.03 * land), Math.max(1e-4, s) * (1 - 0.06 * land), Math.max(1e-4, s) * (1 + 0.03 * land));
        o.g.position.y = Y0 + 0.25 * (1 - smoother(a)) * (a > 0 ? 1 : 0);
        o.g.visible = s > 0.001;
        // le symbole : il descend, se pose (floqué), brille un instant ; il se retire juste avant l'outil
        const l = smoother(seg(t, o.logoT, o.logoT + 0.35)) * (1 - smooth(seg(t, DIS(i) - 0.05, DIS(i) + 0.15)));
        const lift = 0.3 * (1 - l);
        o.logo.visible = l > 0.01;
        o.logo.scale.setScalar(Math.max(1e-4, 0.4 + 0.6 * l));
        if (o.D.k === 'crm') o.logo.position.copy(o.logo.userData.home).add(Q.set(0, 0, lift));
        else o.logo.position.copy(o.logo.userData.home).add(Q.set(0, lift, 0));
        pulse[i] += 1.1 * bump(t, o.logoT + 0.42, 0.28);
        if (o.tray) { o.tray.scale.x = Math.max(1e-4, SLOT.distanceTo(o.stop) * s); o.tray.visible = s > 0.01; }
      });

      // les rails : ils s'allongent de l'arrêt du précédent vers l'arrêt du suivant
      rails.forEach(r => {
        const f = smoother(seg(t, r.on - RAIL, r.on)) * (1 - smoother(seg(t, r.off - 0.3, r.off)));
        r.m.scale.x = Math.max(1e-4, r.len * f); r.m.visible = f > 0.001; r.c0.visible = f > 0.001;
        r.c1.position.set(r.a.x + (r.b.x - r.a.x) * f, Y0 - 0.001, r.a.z + (r.b.z - r.a.z) * f); r.c1.visible = f > 0.001;
      });

      // les fiches
      let n = 0;
      for (const c of cards) {
        const first = c.ev[0], last = c.ev[c.ev.length - 1];
        if (t < first.t0 || t > last.t1 || n >= NI) continue;
        // où est la fiche : dans un déplacement, ou arrêtée (elle tourne doucement vers le prochain rail)
        let sc = 1, ang = heading(c.ev[1]);
        let e = c.ev.find(e => t >= e.t0 && t <= e.t1);
        if (e) {
          const f = smoother(seg(t, e.t0, e.t1));
          P.lerpVectors(e.a, e.b, f); sc = e.s0 + (e.s1 - e.s0) * smooth(seg(t, e.t0, e.t1));
          ang = heading(e);
        } else {
          const j = c.ev.findIndex(e => e.t0 > t), e0 = c.ev[j - 1], e1 = c.ev[j];
          P.copy(e0.b);
          const r0 = e0.t1 + 0.05, r1 = Math.min(e1.t0, r0 + 0.35);
          ang = lerpAng(heading(e0), heading(e1), smooth(seg(t, r0, r1)));
        }
        if (sc <= 0.01) continue;
        Xa.set(Math.cos(ang), 0, -Math.sin(ang)); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
        M4.makeBasis(Xa, Ya, Za); M4.scale(S3.set(sc, sc, sc)); M4.setPosition(P);
        sheet.setMatrixAt(n, M4);
        // les lignes : deux à la sortie de l'imprimante, une devant la bibliothèque, deux au fichier
        const gw = [1, 1, ...[1, 2, 2].map((wi, q) => { const W = c.work[wi - 1]; const d = (W.t1 - W.t0); return smooth(seg(t, W.t0 + d * (0.25 + 0.3 * (q === 2)), W.t0 + d * (0.55 + 0.3 * (q === 2)))); })];
        for (let q = 0; q < NL; q++) {
          const g = gw[q];
          if (g < 0.01) { lines.setMatrixAt(n * NL + q, Z0); continue; }
          L4.makeTranslation(LX[q], DT / 2 + 0.002, LZ).multiply(new THREE.Matrix4().makeScale(1, 1, LW[q] * g));
          lines.setMatrixAt(n * NL + q, M4.clone().multiply(L4));
        }
        const W2 = c.work[1], gold = smooth(seg(t, W2.t1 - 0.25, W2.t1 + 0.05));
        if (gold > 0.01) { const g = outBack(gold, 1.8); L4.makeTranslation(MX, DT / 2 + 0.003, MZ).multiply(new THREE.Matrix4().makeScale(g, 1, g)); mark.setMatrixAt(n, M4.clone().multiply(L4)); }
        else mark.setMatrixAt(n, Z0);
        // les outils réagissent pendant le traitement
        c.work.forEach(W => { if (t >= W.t0 - 0.1 && t <= W.t1 + 0.1) { const u = seg(t, W.t0, W.t1); react[W.i] = Math.max(react[W.i], Math.sin(Math.PI * u)); pulse[W.i] += 0.7 * Math.sin(Math.PI * u); } });
        if (t >= first.t0 && t <= first.t1) pulse[0] += 0.7 * Math.sin(Math.PI * seg(t, first.t0, first.t1));
        n++;
      }
      for (let i = n; i < NI; i++) { sheet.setMatrixAt(i, Z0); mark.setMatrixAt(i, Z0); for (let q = 0; q < NL; q++) lines.setMatrixAt(i * NL + q, Z0); }
      [sheet, lines, mark].forEach(im => { im.instanceMatrix.needsUpdate = true; });

      // la bibliothèque : un classeur sort et rentre ; le fichier : une fiche se lève ; les rayonnages : un tassement
      const bib = tools[1].anim; bib.position.copy(bib.userData.home).add(Q.set(0, 0, 0.13 * smooth(react[1])));
      const crm = tools[2].anim; crm.position.copy(crm.userData.home).add(Q.set(0, 0.16 * smooth(react[2]), 0));
      tools.forEach((o, i) => { o.mat.emissiveIntensity = 0.22 + 0.55 * Math.min(1, pulse[i]); });
    },
  };
}
