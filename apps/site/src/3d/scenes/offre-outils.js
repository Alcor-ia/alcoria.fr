// OUTILS SUR MESURE — une construction qui grandit (page /outils-sur-mesure/). Au centre, le cœur d'IA :
// un bloc de laque noire floqué sur sa face avant du symbole d'or (Tom, 5 décembre 2026 : « représenter
// l'IA par le logo Alcoria, incrusté dedans, comme si c'était floqué »). Une petite tuile s'emboîte
// d'abord contre lui : un skill, une seule tâche (une fiche dans un creux). Puis des modules de plâtre de
// plus en plus grands viennent se brancher autour, chacun relié au cœur par un rail fin : une application
// (un petit écran), un fichier à fiches (le CRM), des rayonnages chargés de boîtes (l'ERP). Des fiches
// circulent sur les rails : les outils se parlent par le cœur. Devant, une personne de plâtre debout à un
// pupitre reçoit une fiche, la regarde, la tamponne d'or et la renvoie. La construction se défait dans
// l'ordre inverse, les modules se retirent, et tout recommence.
// Source : Tom, 4 et 5 décembre 2026 (« ça peut être un skill mais aussi des applications ultra
// complexes jusqu'à la refonte d'un CRM ou ERP » ; l'IA comme exécutant central, l'humain superviseur, qui
// juge et porte la responsabilité ; des outils qui s'interfacent entre eux).
//
// Boucle parfaite de 10 s : tout est fonction de t ; au début comme à la fin, seuls le cœur, le pupitre et
// la personne sont sur le plateau. Les fiches sont 4 InstancedMesh (feuille, lignes, lignes préparées,
// marque d'or). Finition studio, comme agent-logiciels : cyclorama papier, une clé chaude à ombres
// douces, plâtre mat aux vraies dimensions, laque pour le cœur.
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
  poster: 5.68,                                        // tout est branché, la personne tamponne une fiche
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012, RW = 0.34;            // dessus du plateau, épaisseur et largeur des rails
const DL = 0.3, DW = 0.22, DT = 0.022, LANE = 0.075;  // fiche : longueur (sens du rail), largeur, épaisseur ; voie
const YR = Y0 + TRACK + DT / 2;
const CW = 0.9, CH = 0.8, CD = 0.9;                   // le cœur
const R0 = 2.72, PZ = -0.3;                          // plateau rond
const LECT = [1.62, 0.55], LH = 0.6;                  // le pupitre : position, hauteur du plateau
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
  { in: 1.45, on: 2.05, off: 8.6, out: 8.85 },
  { in: 2.75, on: 3.35, off: 8.2, out: 8.45 },
  { in: 4.05, on: 4.65, off: 7.8, out: 8.05 },
];
const SKILL = { in: 0.35, out: 9.2 };                 // la tuile glisse contre le cœur, puis se retire
const D_IN = 0.62, D_RAIL = 0.4, D_OUT = 0.45;
const STAMPS = [1.55, 4.3, 6.9];                      // départs d'une fiche vers le pupitre
const T_GO = 0.9, T_REST = 0.75, T_STAMP = 0.42;      // aller, pause sur le pupitre, instant du coup de tampon

const CAM = { look: [0.05, 0.62, -0.3], off: [0.45, 8.4, 9.3] };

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

  // --- les rails : du cœur à chaque module (et au pupitre), un plat de plâtre qui s'allonge depuis le cœur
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

  // --- le pupitre et la personne, tournés vers le cœur (repère local : -z regarde le cœur)
  const dL = v3(LECT[0], 0, LECT[1]).normalize(), thL = Math.atan2(dL.x, dL.z);
  const lect = new THREE.Group(); lect.position.set(LECT[0], Y0, LECT[1]); lect.rotation.y = thL; scene.add(lect);
  add(merge([at(blockGeometry(0.36, 0.03, 0.3, { r: 0.012, seg: 2 }), 0, 0.015, 0), at(blockGeometry(0.12, LH - 0.06, 0.12, { r: 0.03 }), 0, (LH - 0.06) / 2 + 0.03, 0)]), finish.platre('#cfc9be'), { parent: lect });
  add(at(blockGeometry(0.5, 0.04, 0.34, { r: 0.012, seg: 2 }), 0, LH - 0.02, 0), finish.platre('#d8d2c7'), { parent: lect });
  const peau = finish.platre('#e8e3da', { roughness: 0.7, sheen: 0.3, sheenRoughness: 0.8 });
  const habit = finish.platre('#bfb7aa', { roughness: 0.8 });
  const PZL = 0.4, SH = 0.94;                          // la personne : recul derrière le pupitre, hauteur des épaules
  add(at(new THREE.CapsuleGeometry(0.17, 0.68, 8, 24), 0, 0.51, PZL), habit, { parent: lect });
  const tete = new THREE.Group(); tete.position.set(0, 1.06, PZL); lect.add(tete);
  add(at(new THREE.SphereGeometry(0.13, 40, 28), 0, 0.12, 0), peau, { parent: tete });
  const ARM = 0.38;
  const bras = [-1, 1].map(sx => {
    const y = new THREE.Group(); y.position.set(sx * 0.2, SH, PZL - 0.02); y.rotation.y = sx * 0.37; lect.add(y);   // les bras rentrent vers le milieu du pupitre
    const b = new THREE.Group(); y.add(b);
    add(at(new THREE.CapsuleGeometry(0.045, ARM - 0.09, 6, 16), 0, -ARM / 2 + 0.02, 0), habit, { parent: b });
    add(at(new THREE.SphereGeometry(0.052, 20, 14), 0, -ARM, 0), peau, { parent: b });
    return b;
  });
  // le tampon, tenu droit dans la main droite : un manche de plâtre, une semelle d'or
  const tampon = new THREE.Group(); tampon.position.set(0, -ARM, 0); bras[1].add(tampon);
  add(at(new THREE.CylinderGeometry(0.022, 0.03, 0.1, 20), 0, -0.06, 0), finish.platre('#8f897f'), { parent: tampon });
  add(at(new THREE.CylinderGeometry(0.048, 0.048, 0.024, 32), 0, -0.122, 0), or(), { parent: tampon });
  const A_UP = 1.62, A_PRESS = 1.12;                  // angle du bras droit : levé, posé (le tampon reste droit)

  // le chemin vers le pupitre : sur le rail jusqu'au pied, puis une courbe qui monte sur le plateau du pupitre
  const rL = exitR(dL), distL = Math.hypot(LECT[0], LECT[1]);
  const E = v3(0, YR, 0).addScaledVector(dL, distL - 0.5);
  const TOPY = Y0 + LH + DT / 2;
  const REST = v3(LECT[0], TOPY, LECT[1]).addScaledVector(dL, -0.03);
  const TOLECT = path([new THREE.LineCurve3(v3(0, YR, 0).addScaledVector(dL, rL + 0.02), E),
    new THREE.CubicBezierCurve3(E, E.clone().addScaledVector(dL, 0.2), REST.clone().addScaledVector(dL, -0.32).setY(TOPY + 0.1), REST.clone().addScaledVector(dL, -0.1)),
    new THREE.LineCurve3(REST.clone().addScaledVector(dL, -0.1), REST)]);
  rail(dL, distL - 0.42);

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

  const M4 = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3(), o = { p: v3(), t: v3() };
  let slot = 0;
  const put = (p, tan, scale, { done: isDone = false, stamped = false, lane = 0 } = {}) => {
    if (slot >= NI || scale <= 0.001) return;
    Xa.copy(tan); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
    const q = p.clone().addScaledVector(Za, lane);
    M4.makeBasis(Xa, Ya, Za); M4.scale(S3.set(scale, scale, scale)); M4.setPosition(q);
    cards.setMatrixAt(slot, M4); ask.setMatrixAt(slot, isDone ? Z0 : M4); done.setMatrixAt(slot, isDone ? M4 : Z0); mark.setMatrixAt(slot, stamped ? M4 : Z0);
    slot++;
  };

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.14 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;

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
        const u = (t - tr.t0) / tr.d;
        if (u < 0 || u > 1) continue;
        const { m } = tr, f = smoother(u);
        const r = tr.out ? m.r0 + 0.08 + (m.r1 - m.r0 - 0.16) * f : m.r1 - 0.08 - (m.r1 - m.r0 - 0.16) * f;
        const sc = smooth(seg(u, 0, 0.14)) * (1 - smooth(seg(u, 0.86, 1)));
        const tan = m.dir.clone().multiplyScalar(tr.out ? 1 : -1);
        put(v3(m.dir.x * r, YR, m.dir.z * r), tan, sc, { done: tr.out, lane: LANE });
        pulse += 0.5 * (tr.out ? bump(u, 0, 0.15) : bump(u, 1, 0.15));
      }
      // vers le pupitre : la fiche préparée monte, attend, reçoit le tampon, redescend vers le cœur
      let stamp = 0, nod = 0;
      for (const s0 of STAMPS) {
        const a = t - s0, total = 2 * T_GO + T_REST;
        if (a < 0 || a > total) continue;
        let s, dir = 1, sc = 1;
        if (a < T_GO) { s = TOLECT.L * smoother(a / T_GO); sc = smooth(seg(a, 0, 0.14)); }
        else if (a < T_GO + T_REST) s = TOLECT.L;
        else { s = TOLECT.L * (1 - smoother((a - T_GO - T_REST) / T_GO)); dir = -1; sc = 1 - smooth(seg(a, total - 0.14, total)); }
        TOLECT.at(s, o);
        const lane = LANE * (1 - smooth(seg(s, TOLECT.L - 0.8, TOLECT.L - 0.3)));
        const ts = T_GO + T_STAMP;
        put(o.p, o.t.clone().multiplyScalar(dir), sc, { done: true, stamped: a >= ts, lane: lane * dir });
        stamp = Math.max(stamp, smooth(seg(a, ts - 0.28, ts)) * (1 - smooth(seg(a, ts + 0.06, ts + 0.36))));
        nod = Math.max(nod, bump(a, ts - 0.05, 0.45));
        pulse += 0.5 * bump(a, 0, 0.15) + 0.5 * bump(a, total, 0.15);
      }
      for (let i = slot; i < NI; i++) ALL.forEach(im => im.setMatrixAt(i, Z0));
      ALL.forEach(im => { im.instanceMatrix.needsUpdate = true; });

      // la personne : elle baisse la tête vers la fiche et tamponne ; le tampon reste droit
      tete.rotation.x = -0.34 * nod;
      const ar = A_UP + (A_PRESS - A_UP) * stamp;
      bras[1].rotation.x = ar; tampon.rotation.x = -ar;
      bras[0].rotation.x = 0.85;
      orFloc.emissiveIntensity = 0.22 + 0.5 * Math.min(1, pulse);
    },
  };
}
