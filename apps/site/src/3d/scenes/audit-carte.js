// AUDIT — la carte de qui fait quoi. Sept blocs de plâtre posés par service (trois socles bas) : les
// postes de l'entreprise (des blocs abstraits, aucun humain). Des fils en arc les relient, et des
// documents y circulent dans les deux sens. D'abord la carte telle qu'on la trouve : des échanges
// recopiés qui se croisent d'un bout à l'autre de l'entreprise. Puis les fils se rétractent et, là où
// il y avait le plus d'échanges recopiés, trois petits outils de plâtre clair sortent du sol : une
// bibliothèque de classeurs entre le service de gauche et celui du fond (l'assistant sur vos
// documents), un classeur à fiches entre le fond et la droite (le fichier clients), une petite
// imprimante à devis devant, entre la gauche et la droite. Le symbole Alcoria se floque en or sur
// chacun quand l'IA y est mise en place. Chaque poste n'a plus qu'un fil court vers l'outil qu'il
// utilise, les outils se parlent entre eux, et on voit ce qui se passe : une fiche blanche entre dans
// un outil, elle en ressort remplie (lignes écrites, pastille d'or) et part au bon endroit. La carte
// devient plus simple, avec des outils visibles au lieu d'un centre opaque. Sans texte.
//
// Tom, 5 décembre 2026 : « Vire les humains sur toutes les animations. Fais juste des systèmes
// agentiques, des systèmes avec versus sans l'IA, des systèmes d'anonymisation. Un truc clean, sans
// humains. » Puis : « Je n'aime pas que ce soit tout le temps Alcoria représenté par une boîte noire :
// on dirait qu'on fait un truc mystérieux dans l'entreprise, une boîte noire où tout passe et où vont
// tous les secrets de l'entreprise. Je préfère qu'on voie qu'on met plusieurs petits outils en place,
// et que le logo soit floqué sur des trucs qui existent. Par exemple une bibliothèque avec les
// documents, avec notre petit logo dessus. Des trucs tangibles, pas des boîtes noires. » D'où : plus
// de bloc laqué noir ni de centre unique ; le noir ne reste que sur des détails (fente de l'imprimante,
// un classeur confidentiel).
//
// Boucle parfaite de 10 s. Les documents partent toutes les 2,5 s sur chaque fil (4 périodes par
// boucle) ; tout dépend seulement de t. Finition studio comme marque-conseil-audit : cyclorama papier,
// une clé à ombres douces fixe, plâtre mat. Fils : un TubeGeometry chacun, dessiné en partie par
// drawRange. Documents : trois InstancedMesh (feuille, lignes écrites, pastille d'or).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';

const T = 10, PD = 2.5;                                   // boucle, période d'un document sur un fil
// fenêtres : carte d'aujourd'hui, passage, carte avec l'IA, retour
const A_OUT = [4.1, 5.0], TOOLS_UP = [4.55, 5.45], LOGO_ON = [5.25, 6.0], B_IN = [5.75, 6.55];
const B_OUT = [8.9, 9.45], TOOLS_DOWN = [9.05, 9.75], A_IN = [9.35, 10.0];
export const meta = {
  video: { zoom: 1.1 },
  title: 'Audit — la carte de qui fait quoi',
  section: "l'état des lieux : la carte d'aujourd'hui, puis la même avec l'IA",
  duration: T,
  loop: true,
  poster: 7.4,                                            // les outils floqués, documents en route
  stage: { ...look('papier', { fogNear: 30, fogFar: 72 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

// les postes : [x, z, hauteur, service]
const NODES = [
  [-2.55, -0.35, 0.62, 0], [-1.85, 0.75, 0.48, 0],
  [-0.75, -1.75, 0.74, 1], [0.55, -2.05, 0.56, 1], [1.8, -1.6, 0.66, 1],
  [2.45, 0.4, 0.52, 2], [1.15, 1.35, 0.7, 2],
];
const SERVICES = [[0, 1], [2, 3, 4], [5, 6]];
const TONES = ['#d9d4ca', '#cbc5ba', '#e1ddd5'];
// aujourd'hui : des échanges qui traversent toute l'entreprise
const EDGES_A = [[0, 1], [0, 3], [0, 5], [1, 4], [1, 6], [2, 6], [2, 5], [3, 6], [4, 0], [4, 5], [1, 2], [3, 5]];
// avec l'IA : trois outils, chacun là où les échanges recopiés se croisaient le plus
//   kind, x, z, rotation y, postes qui s'en servent
const TOOLS = [
  { kind: 'biblio', x: -0.62, z: -0.42, ry: 0.06, users: [0, 2, 3] },
  { kind: 'fiches', x: 1.38, z: -0.5, ry: -0.22, users: [4, 5] },
  { kind: 'devis', x: -0.32, z: 1.22, ry: 0.08, users: [1, 6] },
];
const LINKS = [[0, 1], [1, 2]];                           // les outils se parlent
const NW = 0.46;                                          // côté d'un bloc-poste
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const CAM = { look: [0.0, 0.45, -0.2], off: [0.45, 8.6, 12.6], haut: [0.3, 12.2, 8.4] };
const OR = () => finish.or({ color: '#e9ae38', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#fabb3c', emissiveIntensity: 0.22 });

/** arc d'un point à un autre, plus haut quand il va plus loin */
function arc(a, b, lift) {
  const d = v3().subVectors(b, a); d.y = 0;
  const L = d.length(), h = lift(L);
  d.normalize();
  return new THREE.CubicBezierCurve3(a.clone(), v3(a.x + d.x * L * 0.22, a.y + h, a.z + d.z * L * 0.22),
    v3(b.x - d.x * L * 0.22, b.y + h, b.z - d.z * L * 0.22), b.clone());
}

/** colore une géométrie (attribut color) avant fusion */
function tint(g, hex) {
  const c = new THREE.Color(hex), n = g.getAttribute('position').count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const box = (w, h, d, x, y, z, hex, o = {}) => { const g = blockGeometry(w, h, d, { r: 0.012, seg: 2, ...o }); g.translate(x, y, z); return tint(g, hex); };

/**
 * Les outils, en plâtre clair. Chaque fonction renvoie { geo (couleurs par sommet), h (hauteur),
 * half: [demi-largeur, demi-profondeur] du dessus, logo: { size, pos, front } }. Repère : sol en y = 0,
 * face avant vers +z.
 */
const BUILD = {
  // une bibliothèque basse à deux rayons, garnie de classeurs ; le logo sur le dessus
  biblio() {
    const W = 0.98, H = 0.8, D = 0.36, th = 0.036, P = '#ece8e1', parts = [];
    parts.push(box(th, H, D, -W / 2 + th / 2, H / 2, 0, P), box(th, H, D, W / 2 - th / 2, H / 2, 0, P));
    parts.push(box(W, th, D, 0, H - th / 2, 0, P), box(W - 2 * th, 0.05, D, 0, 0.025, 0, P));
    parts.push(box(W - 2 * th, th * 0.8, D - 0.02, 0, H * 0.5, -0.01, P), box(W - 2 * th, H - 0.05, 0.02, 0, H / 2, -D / 2 + 0.012, '#e3dfd7'));
    // classeurs : dos de couleurs plâtre, un seul noir (le dossier confidentiel)
    const shades = ['#d8d2c6', '#c9c1b2', '#e6e2da', '#bdb4a4', '#d1cabd'];
    const shelf = (y0, hh, seed, dark) => {
      let x = -W / 2 + th + 0.012, i = 0;
      while (x < W / 2 - th - 0.1) {
        const w = 0.07 + ((seed * (i + 3) * 7) % 5) * 0.006, h = hh - ((seed + i * 3) % 4) * 0.018;
        parts.push(box(w, h, D - 0.07, x + w / 2, y0 + h / 2, 0.005, i === dark ? '#2b2926' : shades[(seed + i) % shades.length], { r: 0.008 }));
        parts.push(box(w * 0.5, 0.05, 0.004, x + w / 2, y0 + h * 0.7, (D - 0.07) / 2 + 0.007, '#f6f4ef', { r: 0.002, seg: 1 }));
        x += w + 0.008; i++;
      }
    };
    shelf(0.05, H * 0.5 - 0.07, 1, 3);
    shelf(H * 0.5 + th * 0.4, H * 0.5 - th - 0.06, 2, -1);
    return { geo: mergeGeometries(parts), h: H, half: [W / 2 - 0.08, D / 2 - 0.06], logo: { size: 0.13, pos: [0, H, 0.01], front: false } };
  },
  // un classeur à fiches : un caisson à tiroir, les fiches qui dépassent du haut ; le logo sur la façade
  fiches() {
    const W = 0.58, H = 0.4, D = 0.62, P = '#ece8e1', parts = [];
    parts.push(box(W, H, D, 0, H / 2, 0, P, { r: 0.03, seg: 3 }));
    parts.push(box(W - 0.06, 0.02, D - 0.06, 0, H + 0.004, 0, '#d6d0c4', { r: 0.006 }));
    // poignée de tiroir et porte-étiquette
    parts.push(box(0.16, 0.026, 0.03, 0, H - 0.075, D / 2 + 0.012, '#d3ccbf', { r: 0.01 }));
    // les fiches debout, de hauteurs inégales, avec un onglet sur certaines
    for (let i = 0; i < 11; i++) {
      const z = -D / 2 + 0.07 + i * (D - 0.14) / 10, h = 0.11 + ((i * 5) % 3) * 0.025;
      const g = box(W - 0.1, h, 0.008, 0, H + h / 2 - 0.02, z, i % 4 === 2 ? '#fbfaf7' : '#f3f0ea', { r: 0.003, seg: 1 });
      parts.push(g);
      if (i % 3 === 1) parts.push(box(0.09, 0.035, 0.009, -0.16 + (i % 2) * 0.3, H + h - 0.003, z, '#cfc7b8', { r: 0.003, seg: 1 }));
    }
    return { geo: mergeGeometries(parts), h: H + 0.15, half: [W / 2 - 0.1, D / 2 - 0.1], logo: { size: 0.1, pos: [0, H * 0.42, D / 2], front: true } };
  },
  // une petite imprimante : bac d'entrée derrière, fente noire, bac de sortie avec la pile de devis
  devis() {
    const W = 0.66, H = 0.28, D = 0.5, P = '#ece8e1', parts = [];
    parts.push(box(W, H, D, 0, H / 2, 0, P, { r: 0.04, seg: 3 }));
    parts.push(box(W - 0.1, 0.012, 0.02, 0, H * 0.62, D / 2 + 0.002, '#262422', { r: 0.004, seg: 1 }));
    // bac d'entrée incliné derrière
    const inT = box(W - 0.14, 0.018, 0.3, 0, 0, 0, '#e2ddd4', { r: 0.006 });
    inT.rotateX(-0.62); inT.translate(0, H + 0.07, -D / 2 + 0.03); parts.push(inT);
    // bac de sortie devant, la pile de feuilles
    parts.push(box(W - 0.16, 0.016, 0.26, 0, 0.06, D / 2 + 0.12, '#e2ddd4', { r: 0.006 }));
    for (let i = 0; i < 4; i++) parts.push(box(0.36, 0.008, 0.24, (i % 2) * 0.008 - 0.004, 0.074 + i * 0.009, D / 2 + 0.13 + (i % 3) * 0.004, '#fbfaf7', { r: 0.003, seg: 1 }));
    return { geo: mergeGeometries(parts), h: H, half: [W / 2 - 0.1, D / 2 - 0.12], logo: { size: 0.1, pos: [0.04, H, 0.04], front: false } };
  },
};

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé de marque-conseil-audit (chaude, douce, fixe), ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -6.0); key.target.position.set(0, 0, -0.3);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const fill = new THREE.DirectionalLight('#fff6ea', 0.55); fill.position.set(1.5, 4, 9);   // éclaire les façades des outils
  scene.add(key, key.target, sky, rim, fill);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- les services : un socle bas sous chaque groupe, les postes dessus
  const Y0 = 0.05;
  SERVICES.forEach((ids, s) => {
    const xs = ids.map(i => NODES[i][0]), zs = ids.map(i => NODES[i][1]);
    const x0 = Math.min(...xs) - 0.5, x1 = Math.max(...xs) + 0.5, z0 = Math.min(...zs) - 0.5, z1 = Math.max(...zs) + 0.5;
    const g = blockGeometry(x1 - x0, Y0, z1 - z0, { r: 0.022 }); g.translate((x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2);
    add(g, finish.platre('#e4e0d8'), { cast: false });
  });
  const tops = NODES.map(([x, z, h, s]) => {
    const g = blockGeometry(NW, h, NW, { r: 0.04, joints: h > 0.6 ? [0.78] : [], gap: 0.012, inset: 0.022 });
    add(g, finish.platre(TONES[s])).position.set(x, Y0 + h / 2, z);
    return v3(x, Y0 + h, z);
  });

  // --- les outils : plâtre clair, chacun avec son logo d'or (matière propre, pour qu'il s'allume seul)
  const toolMat = finish.platre('#ffffff', { vertexColors: true, roughness: 0.8 });
  const tools = TOOLS.map(def => {
    const b = BUILD[def.kind]();
    const g = new THREE.Group(); g.position.set(def.x, 0, def.z); g.rotation.y = def.ry; scene.add(g);
    const body = add(b.geo, toolMat, { parent: g });
    const mat = OR();
    const logo = flocage({ size: b.logo.size, material: mat });
    const holder = new THREE.Group(); holder.position.set(...b.logo.pos); body.add(holder);
    if (b.logo.front) logo.rotation.x = Math.PI / 2;
    holder.add(logo);
    // dessus (repère monde) : point d'arrivée des fils, décalé vers la source pour laisser le logo libre
    const top = v3(def.x, b.h, def.z);
    const port = toward => {
      const d = v3().subVectors(toward, top); d.y = 0;
      d.applyAxisAngle(v3(0, 1, 0), -def.ry);
      const k = Math.min(b.half[0] / Math.max(1e-6, Math.abs(d.x)), b.half[1] / Math.max(1e-6, Math.abs(d.z)));
      d.multiplyScalar(k).applyAxisAngle(v3(0, 1, 0), def.ry);
      return top.clone().add(d);
    };
    return { def, g, h: b.h, holder, mat, top, port };
  });

  // --- les fils
  const wireMat = finish.platre('#aaa397', { roughness: 0.7 });
  const TS = 72, RS = 8;
  const wire = curve => {
    const m = add(new THREE.TubeGeometry(curve, TS, 0.013, RS, false), wireMat, { cast: true });
    m.geometry.setDrawRange(0, 0); m.curve = curve; return m;
  };
  // le départ de chaque fil se décale un peu vers sa cible : les fils d'un même bloc s'ouvrent en éventail
  const from = (i, toward) => { const p = tops[i].clone(), d = v3().subVectors(toward, p); d.y = 0; d.setLength(Math.min(0.13, d.length())); return p.add(d); };
  const wiresA = EDGES_A.map(([a, b]) => wire(arc(from(a, tops[b]), from(b, tops[a]), L => 0.2 + 0.15 * L)));
  // avec l'IA : chaque poste vers son outil (fil court), puis les outils entre eux
  const wiresB = [];
  tools.forEach((tl, ti) => tl.def.users.forEach(i => {
    const w = wire(arc(from(i, tl.top), tl.port(tops[i]), L => 0.16 + 0.1 * L));
    w.tools = [ti]; w.kind = 'poste'; wiresB.push(w);
  }));
  LINKS.forEach(([a, b]) => {
    const A = tools[a], B = tools[b];
    const w = wire(arc(A.port(B.top), B.port(A.top), L => 0.22 + 0.12 * L));
    w.tools = [a, b]; w.kind = 'outils'; wiresB.push(w);
  });
  /** montre la partie [u0, u1] du fil */
  const show = (m, u0, u1) => {
    const a = Math.round(Math.max(0, u0) * TS), b = Math.round(Math.min(1, u1) * TS);
    m.geometry.setDrawRange(a * RS * 6, Math.max(0, b - a) * RS * 6);
    m.visible = b > a;
  };

  // --- les documents. Aujourd'hui : deux feuilles blanches par fil, une dans chaque sens (recopiées).
  // Avec l'IA : sur un fil poste → outil, la feuille blanche entre, elle ressort remplie (lignes,
  // pastille d'or) ; entre deux outils, elles passent remplies dans les deux sens.
  const lanes = [
    ...wiresA.flatMap((w, k) => [{ w, k, A: true, dir: 1, off: 0, done: false }, { w, k, A: true, dir: -1, off: 0.5, done: false }]),
    ...wiresB.flatMap((w, k) => w.kind === 'poste'
      ? [{ w, k, A: false, dir: 1, off: 0, done: false }, { w, k, A: false, dir: -1, off: 0.5, done: true }]
      : [{ w, k, A: false, dir: 1, off: 0.25, done: true }, { w, k, A: false, dir: -1, off: 0.75, done: true }]),
  ];
  lanes.forEach(l => { l.off += (l.k * 0.137) % 1; });  // les départs ne tombent pas tous ensemble
  const inst = (geo, mat) => {
    const m = new THREE.InstancedMesh(geo, mat, lanes.length);
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m;
  };
  const docs = inst(blockGeometry(0.24, 0.018, 0.18, { r: 0.006, seg: 2 }), finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 }));
  const lineGeo = mergeGeometries([0, 1, 2, 3].map(j => { const g = new THREE.BoxGeometry(j === 3 ? 0.09 : 0.15, 0.004, 0.014); g.translate(-0.03 - (j === 3 ? 0.03 : 0), 0.011, -0.05 + j * 0.032); return g; }));
  const lines = inst(lineGeo, finish.platre('#8d857a', { roughness: 0.85 }));
  lines.castShadow = false;
  const dotGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.006, 20); dotGeo.translate(0.075, 0.012, 0.045);
  const dots = inst(dotGeo, OR());
  dots.castShadow = false;

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = v3(), Tg = v3(), S = v3(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const up = v3(0, 1, 0), X = v3(1, 0, 0), side = v3(), flat = v3(), pitch = new THREE.Quaternion();

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      // présence de chaque carte (0..1) et dessin des fils
      const aOut = smoother(seg(t, ...A_OUT)), aIn = smoother(seg(t, ...A_IN));
      const bIn = smoother(seg(t, ...B_IN)), bOut = smoother(seg(t, ...B_OUT));
      wiresA.forEach((w, k) => {
        const lag = (k % 4) * 0.035;                      // les fils partent l'un après l'autre
        const o = smooth(seg(aOut, lag, lag + 0.86)), n = smooth(seg(aIn, lag, lag + 0.86));
        if (t < A_IN[0]) show(w, o, 1); else show(w, 0, n);
      });
      wiresB.forEach((w, k) => {
        const lag = k * 0.025;
        const g = smooth(seg(bIn, lag, lag + 0.8)), r = smooth(seg(bOut, lag, lag + 0.8));
        if (t < B_OUT[0]) show(w, 0, g); else show(w, r, 1);
      });

      // les outils sortent du sol l'un après l'autre, puis le logo se floque et s'allume un instant
      tools.forEach((tl, i) => {
        const d = i * 0.22;
        const rise = smoother(seg(t, TOOLS_UP[0] + d, TOOLS_UP[1] + d - 0.44)) * (1 - smoother(seg(t, TOOLS_DOWN[0] + d * 0.6, TOOLS_DOWN[1] + d * 0.6 - 0.26)));
        tl.g.position.y = -(tl.h + 0.12) * (1 - rise);
        tl.g.visible = rise > 0.001;
        const lw = seg(t, LOGO_ON[0] + d, LOGO_ON[0] + d + 0.45);
        const s = Math.max(0, outBack(lw, 2.2)) * (1 - smooth(seg(t, B_OUT[0] + d * 0.6, B_OUT[0] + d * 0.6 + 0.3)));
        tl.holder.scale.setScalar(Math.max(1e-4, s));
        tl.holder.visible = s > 0.002;
        const flash = lw > 0 ? Math.exp(-3.2 * (t - LOGO_ON[0] - d)) : 0;
        tl.mat.emissiveIntensity = 0.22 + 1.1 * flash;
      });

      const presA = (1 - smooth(seg(t, A_OUT[0] - 0.3, A_OUT[0] + 0.1))) + smooth(seg(t, A_IN[1] - 0.3, A_IN[1]));
      const presB = smooth(seg(t, B_IN[1] - 0.2, B_IN[1] + 0.2)) * (1 - smooth(seg(t, B_OUT[0] - 0.3, B_OUT[0])));
      lanes.forEach((l, i) => {
        const pres = l.A ? presA : presB;
        let u = ((t / PD + l.off) % 1 + 1) % 1;
        const s = pres <= 0.001 ? 0 : pres * smooth(seg(u, 0.03, 0.12)) * (1 - smooth(seg(u, 0.88, 0.97)));
        if (s <= 0.001) { docs.setMatrixAt(i, Z0); lines.setMatrixAt(i, Z0); dots.setMatrixAt(i, Z0); return; }
        u = smooth(u) * 0.7 + u * 0.3;                    // ralentit au départ et à l'arrivée
        if (l.dir < 0) u = 1 - u;
        l.w.curve.getPointAt(u, P); l.w.curve.getTangentAt(u, Tg);
        if (l.dir < 0) Tg.negate();
        // la feuille reste à plat, tournée dans le sens de la marche, posée juste au-dessus du fil
        flat.set(Tg.x, 0, Tg.z).normalize();
        Q.setFromUnitVectors(X, flat);
        side.crossVectors(flat, up).normalize();
        pitch.setFromAxisAngle(side, Math.asin(Math.max(-1, Math.min(1, Tg.y))) * 0.6);
        Q.premultiply(pitch);
        P.y += 0.03;
        M.compose(P, Q, S.set(s, s, s));
        docs.setMatrixAt(i, M);
        if (l.done) { lines.setMatrixAt(i, M); dots.setMatrixAt(i, M); } else { lines.setMatrixAt(i, Z0); dots.setMatrixAt(i, Z0); }
      });
      docs.instanceMatrix.needsUpdate = true; lines.instanceMatrix.needsUpdate = true; dots.instanceMatrix.needsUpdate = true;

      // la caméra respire à peine (boucle) ; en colonne étroite elle monte pour que la carte remplisse la hauteur
      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.85)), off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * k);
      const sway = Math.sin(TAU * t / T) * 0.35;
      camera.position.set(CAM.look[0] + off[0] + sway, CAM.look[1] + off[1], CAM.look[2] + off[2]);
      camera.lookAt(CAM.look[0], CAM.look[1], CAM.look[2]);
    },
  };
}
