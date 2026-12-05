// OUTILS SUR MESURE — une construction qui grandit autour de l'IA (page /outils-sur-mesure/).
// Au centre, le cœur d'IA : un bloc de laque noire floqué sur sa face avant du symbole d'or (Tom,
// 5 décembre 2026 : « représenter l'IA par le logo Alcoria, incrusté dedans, comme si c'était floqué »).
// Le cœur s'allume ; une petite tuile s'emboîte d'abord contre lui : un skill, une seule tâche (une fiche
// dans un creux). Puis des modules de plâtre de plus en plus grands viennent se brancher autour, chacun
// relié au cœur par un rail fin : une application (un petit écran), un fichier à fiches (le CRM), des
// rayonnages chargés de boîtes (l'ERP). Des fiches circulent sur les rails, dans les deux sens : une
// demande (deux lignes) va au cœur, une fiche préparée (cinq lignes, une pastille d'or : faite avec l'IA)
// en revient ; les outils se parlent par le cœur. À la fin, la construction se défait dans l'ordre inverse.
// Source : Tom, 4 et 5 décembre 2026 (« ça peut être un skill mais aussi des applications ultra
// complexes jusqu'à la refonte d'un CRM ou ERP »).
//
// Un système, sans personne dans le cadre. Décision de Tom du 5 décembre 2026 : « Vire les humains sur
// toutes les animations. Fais juste des systèmes agentiques, des systèmes avec versus sans l'IA, des
// systèmes d'anonymisation, etc. Un truc clean, sans les humains dans la boucle. » Plus de personnes, de
// table haute, de tasses, de table de pilotage ni de jalon ; le cadrage est recentré sur la construction.
// Pas de texte.
//
// Boucle parfaite de 10 s : tout est fonction de t ; au début comme à la fin, seul le cœur, éteint, est
// sur le plateau. Les fiches sont 4 InstancedMesh (feuille, lignes, lignes préparées, pastille d'or).
// Finition studio, comme agent-logiciels : cyclorama papier, une clé chaude à ombres douces, plâtre mat,
// laque pour le cœur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

export const meta = {
  title: 'Outils sur mesure — une construction qui grandit',
  section: 'du skill au CRM, autour de l\'IA',
  duration: 10,
  loop: true,
  poster: 5.8,                                         // tout est branché ; une demande va au cœur, une fiche préparée part vers l'ERP
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012, RW = 0.34;            // dessus du plateau, épaisseur et largeur des rails
const DL = 0.3, DW = 0.22, DT = 0.022, LANE = 0.075;  // fiche : longueur (sens du rail), largeur, épaisseur ; voie
const YR = Y0 + TRACK + DT / 2;
const CW = 0.9, CH = 0.8, CD = 0.9;                   // le cœur
const R0 = 2.45, PZ = -0.55;                         // plateau rond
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
  { k: 'app', x: -1.72, z: 0.22, ry: 0.62, end: 0.34, tons: ['#d9d3c9', '#5a554d', '#e9e5dd'] },
  { k: 'crm', x: -0.82, z: -1.58, ry: 0.22, end: 0.42, tons: ['#d4cdc1', '#f3f0e9'] },
  { k: 'erp', x: 1.62, z: -0.95, ry: -0.62, end: 0.34, tons: ['#d1cbbf', '#e2ddd3'] },
];
// les temps : arrivée du module, rail branché, rail débranché, départ du module
const TIMES = [
  { in: 1.95, on: 2.55, off: 8.6, out: 8.85 },
  { in: 3.0, on: 3.6, off: 8.2, out: 8.45 },
  { in: 4.05, on: 4.65, off: 7.8, out: 8.05 },
];
const SKILL = { in: 1.3, out: 9.2 };
const T_ON = 0.45, T_OFF = 9.3;                       // le cœur s'allume, s'éteint                  // la tuile glisse contre le cœur, puis se retire
const D_IN = 0.62, D_RAIL = 0.4, D_OUT = 0.45;
// cadre étroit (colonne de droite de l'en-tête) : la caméra monte, le plateau vu plus d'en haut remplit la hauteur
const CAM = { look: [0.0, 0.5, -0.27], off: [0.45, 8.9, 9.65], haut: [0.4, 9.9, 7.4] };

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

  // --- les fiches
  const NI = 14;
  const lineSet = (xs, w0) => mergeGeometries(xs.map((x, k) => { const w = k === xs.length - 1 ? w0 * 0.6 : w0 - 0.02 * (k % 2); return at(new THREE.BoxGeometry(0.013, 0.004, w), x, DT / 2 + 0.002, -(w0 - w) / 2 + 0.015); }));
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, NI); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const cards = inst(blockGeometry(DL, DT, DW, { r: 0.006, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), true);
  const ask = inst(lineSet([0.06, 0.025], 0.11), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const done = inst(lineSet([0.075, 0.045, 0.015, -0.015, -0.045], 0.11), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const mark = inst(at(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 28), 0.05, DT / 2 + 0.003, -0.07), or(), false);
  const ALL = [cards, ask, done, mark];

  // les allers-retours sur les rails des modules : une fiche part toutes les 0,7 s, un sens puis l'autre ;
  // vers le module, une fiche préparée (pastille d'or) ; vers le cœur, une demande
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
    // la pastille grandit sur place (autour de son centre) quand la fiche préparée sort du cœur
    if (gold > 0.001) { const g = outBack(gold, 1.6); MK.makeTranslation(0.05, 0, -0.07).multiply(new THREE.Matrix4().makeScale(g, 1, g)).multiply(new THREE.Matrix4().makeTranslation(-0.05, 0, 0.07)); mark.setMatrixAt(slot, M4.clone().multiply(MK)); }
    else mark.setMatrixAt(slot, Z0);
    slot++;
  };

  const T = meta.duration;

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.14 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.85)), off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * k);
      camera.position.set(CAM.look[0] + off[0] + cx, CAM.look[1] + off[1] + cy, CAM.look[2] + off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;

      // le cœur s'allume, la construction démarre ; il s'éteint quand elle s'est défaite
      const actif = smooth(seg(t, T_ON, T_ON + 0.5)) * (1 - smooth(seg(t, T_OFF, T_OFF + 0.5)));
      pulse += 1.2 * bump(t, T_ON + 0.35, 0.3);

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
        put(v3(m.dir.x * r, YR, m.dir.z * r), tan, sc, { done: tr.out, gold: tr.out ? smooth(seg(uu, 0.08, 0.3)) : 0, lane: LANE });
        pulse += 0.5 * (tr.out ? bump(uu, 0, 0.15) : bump(uu, 1, 0.15));
      }
      for (let i = slot; i < NI; i++) ALL.forEach(im => im.setMatrixAt(i, Z0));
      ALL.forEach(im => { im.instanceMatrix.needsUpdate = true; });

      orFloc.emissiveIntensity = 0.08 + 0.16 * actif + 0.5 * Math.min(1, pulse);
    },
  };
}
