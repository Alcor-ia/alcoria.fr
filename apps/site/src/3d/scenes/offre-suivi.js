// OFFRE SUIVI — le suivi mensuel (page /suivi-ia/). Sur un plateau de plâtre (l'entreprise), les outils
// déjà installés : quatre modules de plâtre aux détails d'or, chacun relié par un rail à l'IA, un bloc de
// laque noire floqué du symbole d'or au centre. Au fond, le temps : un tapis de douze tuiles (les mois de
// l'année) qui avance d'un cran à chaque période. La tuile qui arrive au milieu se soulève, une feuille
// (la newsletter) s'en détache, passe au-dessus de l'IA et se pose sur la pile, devant les modules. Puis
// l'IA envoie un palet d'or le long d'un rail : le module qui le reçoit se soulève, pivote d'un quart de
// tour et se repose (le petit ajustement). Les tuiles passées gardent une marque.
// Source : Tom (4 et 5 décembre 2026) : l'IA bouge vite ; chaque mois une newsletter et un point sur ce
// qui est en place, les petits ajustements compris. L'IA est le logo d'Alcoria, floqué (Tom, 5 décembre).
//
// Boucle parfaite : une période P par mois, la durée vaut quatre mois (un ajustement par module). Le
// tapis compte douze tuiles identiques et les modules ont une symétrie d'ordre 4 : après un cran ou un
// quart de tour, tout est comme avant. L'état ne dépend que de t modulo la durée.
// Finition studio, comme agent-logiciels : cyclorama papier, une clé chaude à ombres douces, plâtre mat,
// laque, or. Tuiles, marques, feuilles et lignes : 4 InstancedMesh.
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
  poster: 1.42,                                       // la newsletter du mois vole vers le bac, l'IA s'allume
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.1;                                       // dessus du plateau
const PW = 5.0, PD = 3.2, PZ = 0.42;                  // plateau : largeur, profondeur, centre en z
const AI = { x: 0, z: -0.3, w: 0.9, h: 0.66, d: 0.72 };
const MODS = [[-1.8, -0.5], [-1.25, 1.15], [1.25, 1.15], [1.8, -0.5]];
const ORDER = [0, 2, 1, 3];                           // le module ajusté au mois k : ORDER[k]
const SR = 0.34, SH = 0.1;                            // socle d'un module : rayon, hauteur
const TRAY = { x: 0, z: 1.42 };
const SW = 0.56, SL = 0.74, ST = 0.026, K = 3;       // feuille : largeur (z), longueur (x), épaisseur ; feuilles visibles
const WF = Y0 + 0.035;                                // fond du bac
const CB = { z: -2.3, h: 0.4 }, SP = 0.55, NT = 12, NOW = 6;   // tapis : z, hauteur du socle ; pas, tuiles, case du mois
const TS = 0.45, TH = 0.07;                           // tuile : côté, épaisseur
const YT = CB.h + TH / 2;
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (x, a, b) => { const u = seg(x, a, b); return Math.sin(Math.PI * u) ** 2; };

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
/** disque épais à bord arrondi (les socles) ; segments multiples de 4 : le quart de tour ne se voit pas */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 64 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

// --- les quatre outils, tous d'ordre 4 autour de l'axe vertical. [plâtre, or], origine au dessus du socle
const MODULES = [
  // une tour carrée, un losange d'or au sommet
  () => {
    const g = blockGeometry(0.4, 0.5, 0.4, { r: 0.04, joints: [0.72], gap: 0.016, inset: 0.02 });
    const cap = new THREE.BoxGeometry(0.2, 0.025, 0.2); cap.rotateY(45 * DEG);
    return [at(g, 0, 0.25, 0), at(cap, 0, 0.5 + 0.0125, 0)];
  },
  // un tambour cerclé de quatre nervures d'or
  () => {
    const d = new THREE.CylinderGeometry(0.22, 0.24, 0.36, 64);
    const top = new THREE.CylinderGeometry(0.16, 0.2, 0.07, 64);
    const ribs = [0, 1, 2, 3].map(i => { const b = new THREE.BoxGeometry(0.04, 0.3, 0.04); b.translate(0.235, 0.18, 0); b.rotateY(i * 90 * DEG); return b; });
    return [merge([at(d, 0, 0.18, 0), at(top, 0, 0.395, 0)]), merge(ribs)];
  },
  // une croix basse, un bouton d'or au centre
  () => {
    const a = blockGeometry(0.62, 0.2, 0.17, { r: 0.04 }), b = blockGeometry(0.17, 0.2, 0.62, { r: 0.04 });
    const knob = new THREE.CylinderGeometry(0.075, 0.085, 0.06, 32);
    return [merge([at(a, 0, 0.1, 0), at(b, 0, 0.1, 0)]), at(knob, 0, 0.2 + 0.03, 0)];
  },
  // deux gradins tournés de 45 degrés, une perle d'or au sommet
  () => {
    const a = blockGeometry(0.46, 0.2, 0.46, { r: 0.035 }), b = blockGeometry(0.32, 0.18, 0.32, { r: 0.035 }); b.rotateY(45 * DEG);
    const pearl = new THREE.SphereGeometry(0.065, 32, 16);
    return [merge([at(a, 0, 0.1, 0), at(b, 0, 0.29, 0)]), at(pearl, 0, 0.38 + 0.05, 0)];
  },
];
const TONS = ['#ddd8cf', '#d6d0c5', '#dbd5ca', '#d3cdc2'];

const CAM = { look: [0, 0.32, -0.1], off: [0, 6.7, 11.9] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude des scènes studio, ciel doux, contre-jour froid, un reflet bas sur la laque
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -4.5); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.34);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.35, 0, 0.5, 1, 0);
  glint.position.set(3.5, 1.2, 8); glint.target.position.set(AI.x, Y0 + 0.4, AI.z);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  add(at(slab(PW, PD, Y0, 0.45), 0, 0, PZ), finish.platre('#e4e0d8'));

  // --- l'IA : un bloc de laque noire, le symbole d'or floqué sur sa face avant
  add(at(blockGeometry(AI.w, AI.h, AI.d, { r: 0.07, seg: 5 }), AI.x, Y0 + AI.h / 2, AI.z), finish.laque({ roughness: 0.38 }));
  const orAI = or();
  const flo = flocage({ size: 0.27, material: orAI });
  flo.rotation.x = Math.PI / 2; flo.position.set(AI.x, Y0 + AI.h * 0.53, AI.z + AI.d / 2);
  scene.add(flo);

  // --- les rails : de l'IA à chaque socle, une bande de plâtre à peine saillante
  const railMat = finish.platre('#d3cec4');
  const RAILS = MODS.map(([x, z]) => {
    const a = v3(AI.x, 0, AI.z), b = v3(x, 0, z), d = b.clone().sub(a);
    const L = d.length(), u = d.clone().normalize();
    const s0 = Math.min(AI.w, AI.d) / 2 * 0.98, s1 = L - SR - 0.03;   // du bord du bloc au pied du socle
    return { a, u, s0, s1, ang: Math.atan2(u.x, u.z) };
  });
  add(merge(RAILS.map(r => {
    const e = r.s1 + 0.07;                         // le rail entre un peu sous le socle
    const g = new THREE.BoxGeometry(0.13, 0.014, e - r.s0); g.rotateY(r.ang);
    const m = r.a.clone().addScaledVector(r.u, (r.s0 + e) / 2);
    return at(g, m.x, Y0 + 0.007, m.z);
  })), railMat, { cast: false });

  // --- les modules : un socle fixe, la partie haute qui pivote
  const mods = MODS.map(([x, z], m) => {
    add(at(disc(SR, SH, 0.022), x, Y0, z), finish.platre('#cfc9be'));
    const g = new THREE.Group(); g.position.set(x, Y0 + SH, z); scene.add(g);
    const [body, gold] = MODULES[m]();
    add(body, finish.platre(TONS[m], { roughness: 0.78 }), { parent: g });
    add(gold, or(), { parent: g });
    return g;
  });
  const palet = add(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 32), or({ emissiveIntensity: 0.35 }), { cast: true });

  // --- le bac à newsletters, devant les modules : un fond et quatre bords
  const BW = SL + 0.12, BD = SW + 0.12, RIMH = WF - Y0 + (K - 0.6) * ST, WALL = 0.05;
  add(merge([
    at(blockGeometry(BW, WF - Y0, BD, { r: 0.012, seg: 2 }), 0, (WF - Y0) / 2, 0),
    at(blockGeometry(BW, RIMH, WALL, { r: 0.015, seg: 2 }), 0, RIMH / 2, -BD / 2 + WALL / 2),
    at(blockGeometry(BW, RIMH, WALL, { r: 0.015, seg: 2 }), 0, RIMH / 2, BD / 2 - WALL / 2),
    at(blockGeometry(WALL, RIMH, BD, { r: 0.015, seg: 2 }), -BW / 2 + WALL / 2, RIMH / 2, 0),
    at(blockGeometry(WALL, RIMH, BD, { r: 0.015, seg: 2 }), BW / 2 - WALL / 2, RIMH / 2, 0),
  ]).translate(TRAY.x, Y0, TRAY.z), finish.platre('#d8d2c7'));

  // --- le tapis des mois : un socle long, les tuiles s'y enfoncent aux deux bouts
  const CW = (NT - 2) * SP + TS + 0.24;
  add(at(blockGeometry(CW, CB.h, TS + 0.22, { r: 0.04, joints: [0.78], gap: 0.014, inset: 0.02 }), 0, CB.h / 2, CB.z), finish.platre('#d9d4ca'));

  const inst = (geo, mat, n, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const tiles = inst(blockGeometry(TS, TH, TS, { r: 0.02, seg: 3 }), finish.platre('#f1eee8', { roughness: 0.75, sheen: 0.25, sheenRoughness: 0.9 }), NT);
  const ticks = inst(at(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 24), 0, TH / 2 + 0.002, 0), finish.platre('#5a5650', { roughness: 0.9 }), NT, false);

  // --- les feuilles : K dans le bac, une qui arrive, une qui disparaît sous le fond
  const NS = K + 2;
  const lines = mergeGeometries([[0.17, 0.42, 0.024], [0.06, 0.56, 0.014], [-0.02, 0.56, 0.014], [-0.1, 0.38, 0.014]].map(([z, w, d]) =>
    at(new THREE.BoxGeometry(w, 0.004, d), -(0.56 - w) / 2, ST / 2 + 0.002, z)));
  const sheets = inst(blockGeometry(SL, ST, SW, { r: 0.008, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), NS);
  const ink = inst(lines, finish.platre('#4f4c47', { roughness: 0.9 }), NS, false);

  // la course de la feuille : de la tuile du mois jusqu'au bac, en contournant l'IA par la droite (le symbole reste visible)
  const SRC = v3(0, YT + TH / 2 + ST / 2, CB.z), DST = v3(TRAY.x, WF + K * ST + ST / 2, TRAY.z);
  const FLY = new THREE.CubicBezierCurve3(SRC, v3(0.6, SRC.y + 1.2, CB.z + 0.4), v3(2.45, DST.y + 0.9, DST.z - 1.0), DST);

  // une période : le tapis avance, la tuile se lève, la feuille vole et se pose, le palet part, le module pivote
  const T_MOVE = 0.75, T_LIFT = 0.95, T_FLY0 = 0.95, T_FLY1 = 1.75, T_SINK = 1.95, T_P0 = 1.6, T_P1 = 1.95, T_TW0 = 1.9, T_TW1 = 2.4;

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = v3(1, 1, 1), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), p = v3(), tg = v3();

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const k = Math.floor(t / P), tau = t - k * P;

      // caméra : une respiration très lente, périodique
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      // --- le tapis : u, la place de chaque tuile (0 = sous le socle à gauche, NOW = au milieu)
      const adv = smoother(seg(tau, 0, T_MOVE)), lift = 0.09 * bump(tau, T_MOVE - 0.1, T_FLY0 + 0.45);
      for (let i = 0; i < NT; i++) {
        const u = (((i + k + adv) % NT) + NT) % NT;
        const out = smooth(seg(u, 0, 0.85)) * (1 - smooth(seg(u, NT - 0.85, NT)));   // s'enfonce aux deux bouts
        if (out <= 0.001) { tiles.setMatrixAt(i, Z0); ticks.setMatrixAt(i, Z0); continue; }
        const x = (u - NOW) * SP, here = Math.abs(u - NOW) < 0.5;
        const y = YT - (1 - out) * (TH + 0.02) + (here ? lift : 0);
        M.makeTranslation(x, y, CB.z);
        tiles.setMatrixAt(i, M);
        const done = u > NOW + 0.02 || (here && tau >= T_FLY0 + 0.05);
        ticks.setMatrixAt(i, done ? M : Z0);
      }

      // --- les feuilles : celle du mois en vol, puis la pile qui descend d'une épaisseur
      const sink = smooth(seg(tau, T_FLY1, T_SINK));
      for (let j = 0; j < NS; j++) { sheets.setMatrixAt(j, Z0); ink.setMatrixAt(j, Z0); }
      const put = (j, m) => { sheets.setMatrixAt(j, m); ink.setMatrixAt(j, m); };
      for (let j = 0; j < K + 1; j++) {           // j = 0 : la feuille du fond ; j = K : celle qui vient d'arriver
        if (j === K && tau < T_FLY1) continue;
        if (j === 0 && sink >= 1) continue;
        M.makeTranslation(TRAY.x, WF + ST / 2 + j * ST - sink * ST, TRAY.z);
        put(j, M);
      }
      if (tau >= T_FLY0 && tau < T_FLY1) {
        const f = smoother(seg(tau, T_FLY0, T_FLY1));
        FLY.getPoint(f, p); FLY.getTangent(f, tg);
        const pitch = Math.atan2(tg.y, tg.z) * 0.35 * Math.sin(Math.PI * f), roll = 6 * DEG * Math.sin(TAU * f) * Math.sin(Math.PI * f);
        Q.setFromEuler(E.set(-pitch, 0, roll));
        M.compose(p, Q, S3);
        put(K + 1, M);
      }

      // --- l'IA s'allume quand la feuille passe au-dessus et quand le palet part
      const glow = Math.max(bump(tau, T_FLY0 + 0.1, T_FLY0 + 0.75), bump(tau, T_P0 - 0.2, T_P0 + 0.25));
      orAI.emissiveIntensity = 0.22 + 0.5 * glow;

      // --- le palet : de l'IA au socle du module du mois, sur son rail
      const m = ORDER[k], r = RAILS[MODS.indexOf(MODS[m])];
      if (tau >= T_P0 && tau < T_P1) {
        const f = smoother(seg(tau, T_P0, T_P1));
        const s = r.s0 + (r.s1 - r.s0) * f, sc = smooth(seg(tau, T_P0, T_P0 + 0.08)) * (1 - smooth(seg(tau, T_P1 - 0.14, T_P1)));
        palet.position.copy(r.a).addScaledVector(r.u, s); palet.position.y = Y0 + 0.014 + 0.015;
        palet.scale.setScalar(Math.max(0.001, sc)); palet.visible = true;
      } else palet.visible = false;

      // --- l'ajustement : le module se soulève, pivote d'un quart de tour, se repose
      mods.forEach((g, i) => {
        const on = i === m ? seg(tau, T_TW0, T_TW1) : 0;
        g.rotation.y = on > 0 && on < 1 ? -90 * DEG * smoother(seg(on, 0.15, 0.85)) : 0;
        g.position.y = Y0 + SH + 0.08 * Math.sin(Math.PI * on) ** 2;
      });

      for (const im of [tiles, ticks, sheets, ink]) im.instanceMatrix.needsUpdate = true;
    },
  };
}
