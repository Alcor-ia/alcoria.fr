// AGENT ET LOGICIELS — un agent au quotidien, qui fait la navette entre les logiciels de l'entreprise (page /agent-ia/).
// Sur un plateau de plâtre, cinq logiciels de l'entreprise, chacun sur son socle, reconnaissables sans texte :
// le support (une pile d'enveloppes), les commandes (des colis), les fournisseurs (un camion), la prospection
// (une loupe) et le marketing (un porte-voix). Les tâches de Tom (5 décembre 2026) : support, commandes,
// fournisseurs, prospection, marketing. Un anneau de rails passe au pied des cinq socles. L'agent est une
// petite navette de plâtre, le symbole Alcoria d'or floqué sur sa cabine, qui fait le tour : à chaque
// logiciel, elle dépose la fiche qu'elle apporte (le logiciel l'avale d'un petit tassement), en prend une
// nouvelle (une demande : deux lignes), et repart ; en route, sous nos yeux, la fiche se complète (trois
// lignes de plus) et reçoit sa pastille d'or (faite avec l'IA) ; elle est déposée au logiciel suivant. Le
// support passe la demande aux commandes, les commandes aux fournisseurs, et ainsi de suite : les logiciels
// se parlent par la navette, il n'y a pas de centre. Sur chaque socle, un petit symbole floqué marque la prise
// de l'agent sur ce logiciel ; il s'allume quand la navette est à quai.
//
// Deux décisions de Tom du 5 décembre 2026 :
// 1. « Vire les humains sur toutes les animations. Fais juste des systèmes agentiques, des systèmes avec
//    versus sans l'IA, des systèmes d'anonymisation. Un truc clean, sans humains. »
// 2. « Je n'aime pas que ce soit tout le temps Alcoria représenté par une boîte noire : on dirait qu'on fait
//    un truc mystérieux dans l'entreprise, une boîte noire où tout passe et où vont tous les secrets de
//    l'entreprise. Je préfère qu'on voie qu'on met plusieurs petits outils en place, et que le logo soit
//    floqué sur des trucs qui existent. Par exemple une bibliothèque avec les documents, avec notre petit
//    logo dessus. Des trucs tangibles, pas des boîtes noires. »
// Donc plus de cylindre laqué noir au centre ni de rails qui y convergent ; pas de personne ; pas de texte.
//
// Boucle parfaite de 12 s : un tour complet de la navette, 2,4 s par logiciel (arrêt puis trajet) ; la
// fiche apportée au support à t = 0 est celle prise au marketing à la fin du tour. Tout est fonction de t
// modulo la durée. Les fiches sont 3 InstancedMesh (feuille, lignes, pastille d'or). Finition studio :
// cyclorama papier, clé chaude à ombres douces, plâtre mat, or floqué.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';

const N = 5;
export const meta = {
  title: 'Un agent au quotidien — la navette entre vos logiciels',
  section: 'un agent qui relie vos logiciels',
  duration: 12,
  loop: true,
  poster: 9.8,                                        // la navette dépose au marketing une fiche complétée, pastille d'or
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.014;                       // dessus du plateau, épaisseur de l'anneau
const RR = 1.12, RW = 0.5;                            // anneau : rayon, largeur
const PR = 0.62;                                      // socle d'un logiciel : rayon
const SH = { L: 0.86, W: 0.46, H: 0.13, CAB: 0.27, DECK: -0.14 };   // navette : longueur, largeur, châssis, cabine, centre du plateau
const YD = Y0 + TRACK + 0.016 + SH.H;                 // dessus du plateau de la navette = dessus des socles
const PH = YD - Y0;
const RS = RR + RW / 2 + 0.03 + PR;                   // rayon des logiciels
const R0 = RS + PR + 0.24;                            // plateau
const DL = 0.38, DW = 0.28, DT = 0.024;               // fiche : longueur (radiale), largeur, épaisseur
const SPOT = 0.27;                                   // place de la fiche sur le socle, point où le logiciel l'avale (depuis le bord intérieur)
// les logiciels : angle depuis l'avant (+z), sens horaire vu du dessus ; la navette les visite dans cet ordre
const ANGLES = [-36, -108, 180, 108, 36].map(a => a * DEG);
const ROT = [0.35, 0.5, -0.3, -0.45, -0.35];           // orientation de chaque objet, pour la caméra
const OBJ = 1.3;                                      // échelle des objets
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };
const radial = (a, r, y) => v3(r * Math.sin(a), y, r * Math.cos(a));

/** disque épais à bord arrondi (le plateau, les socles) ; avec hole, un anneau */
function disc(r, h, bevel = 0.02, hole = 0) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  if (hole) { const p = new THREE.Path(); p.absarc(0, 0, hole, 0, TAU, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 128 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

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
    const h = new THREE.CylinderGeometry(0.03, 0.035, 0.26, 18);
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

// la navette : en plâtre clair, un châssis sur quatre galets, un plateau pour la fiche, une cabine à l'avant
// (origine : au sol, au centre ; marche vers +x)
function navette() {
  const { L, W, H, CAB } = SH, y0 = TRACK + 0.016;
  const chassis = at(blockGeometry(L, H, W, { r: 0.04, joints: [0.42], gap: 0.01, inset: 0.016 }), 0, y0 + H / 2, 0);
  const cab = at(blockGeometry(CAB, 0.17, W - 0.02, { r: 0.05 }), L / 2 - CAB / 2 - 0.01, y0 + H + 0.085, 0);
  const bord = at(blockGeometry(0.03, 0.04, W - 0.08, { r: 0.012, seg: 2 }), -L / 2 + 0.03, y0 + H + 0.02, 0);
  const galets = [[-0.22, 1], [-0.22, -1], [0.22, 1], [0.22, -1]].map(([x, s]) => { const g = new THREE.CylinderGeometry(0.035, 0.035, 0.04, 20); g.rotateX(Math.PI / 2); return at(g, x, y0 + 0.012, s * (W / 2 - 0.035)); });
  const vitre = new THREE.BoxGeometry(0.012, 0.07, W - 0.1); at(vitre, L / 2 - 0.005, y0 + H + 0.09, 0);
  return { corps: merge([chassis, bord]), cab, sombre: merge([...galets, vitre]), logoY: y0 + H + 0.17, logoX: L / 2 - CAB / 2 - 0.01 };
}

// le tour : 2,4 s par logiciel ; arrêt (déposer, avaler, sortir une demande, la prendre), puis trajet
const P = 2.4, D0 = 0.05, D1 = 0.38, A1 = 0.6, E0 = 0.6, E1 = 0.84, K1 = 1.16, GO = 1.22;
const W0 = GO + 0.3, W1 = P - 0.25;                  // la fiche se complète pendant le trajet

const CAM = { look: [0.02, 0.25, 0.4], off: [0.42, 10.3, 10.5] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : clé chaude, ciel doux, contre-jour froid, un reflet bas sur l'or
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.34);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.35, 0, 0.5, 1, 0);
  glint.position.set(4.5, 1.6, 7.5); glint.target.position.set(0, 0.3, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau, l'anneau de rails
  add(disc(R0, Y0), finish.platre('#e4e0d8'));
  add(at(disc(RR + RW / 2, TRACK, 0.005, RR - RW / 2), 0, Y0 - 0.001, 0), finish.platre('#d1ccc2'), { cast: false });
  const joint = new THREE.TorusGeometry(RR, 0.006, 6, 160); joint.rotateX(Math.PI / 2);
  add(at(joint, 0, Y0 + TRACK, 0), finish.platre('#c2bcb0'), { cast: false });

  // --- les socles et leurs objets (l'objet un peu vers l'extérieur ; la place de la fiche côté anneau)
  const objs = ANGLES.map((a, m) => {
    const c = radial(a, RS, Y0);
    add(at(disc(PR, PH, 0.025), c.x, c.y, c.z), finish.platre('#cfc9be'));
    const g = new THREE.Group(); g.position.copy(radial(a, RS + 0.15, Y0 + PH)); g.rotation.y = ROT[m]; g.scale.setScalar(OBJ);
    [OBJETS[m]()].flat().forEach((geo, j) => add(geo, finish.platre(j ? '#8f897f' : TONS[m], { roughness: 0.78 }), { parent: g }));
    scene.add(g);
    // la prise de l'agent sur ce logiciel : un petit symbole floqué au bord du socle, à côté de la place de la fiche
    const mat = or(), prise = flocage({ size: 0.065, material: mat, turn: a });
    prise.position.copy(radial(a, RS - PR + 0.2, Y0 + PH)).add(radial(a + Math.PI / 2, 0.33, 0)); scene.add(prise);
    return { g, mat };
  });

  // --- la navette, le symbole floqué sur sa cabine
  const nav = navette(), ship = new THREE.Group(); scene.add(ship);
  add(nav.corps, finish.platre('#c8bfb0', { roughness: 0.72 }), { parent: ship });
  add(nav.cab, finish.platre('#f2eee7', { roughness: 0.66, sheen: 0.2, sheenRoughness: 0.8 }), { parent: ship });
  add(nav.sombre, finish.platre('#5a554d', { roughness: 0.6 }), { parent: ship });
  const glow = or();
  const logo = flocage({ size: 0.115, material: glow, turn: -Math.PI / 2 });
  logo.position.set(nav.logoX, nav.logoY, 0); ship.add(logo);

  // --- les fiches : 3 InstancedMesh (feuille, lignes, pastille d'or)
  const NI = 3, NL = 5;
  const LX = [0.115, 0.07, 0.025, -0.02, -0.065], LW = [0.17, 0.135, 0.17, 0.12, 0.085], LZ = -0.095;
  const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const sheet = inst(blockGeometry(DL, DT, DW, { r: 0.007, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), NI, true);
  const lines = inst(at(new THREE.BoxGeometry(0.016, 0.005, 1), 0, 0, 0.5), finish.platre('#4f4c47', { roughness: 0.9 }), NI * NL, false);
  const MX = -0.125, MZ = 0.08;
  const mark = inst(new THREE.CylinderGeometry(0.038, 0.038, 0.006, 30), or({ emissiveIntensity: 0.3 }), NI, false);

  const M4 = new THREE.Matrix4(), L4 = new THREE.Matrix4(), S4 = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3(), Q = v3();
  const T = meta.duration;

  // l'angle du plateau de la navette au temps t (tour complet en T, arrêt de GO à chaque logiciel)
  const deckAngle = t => {
    const i = Math.floor(t / P), u = t - i * P;
    return ANGLES[0] - (i + smoother(seg(u, GO, P))) * 72 * DEG;
  };

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      // cadre étroit (colonne de droite de l'en-tête) : le lecteur dézoome déjà ; la caméra s'approche un peu
      const f = camera.aspect < 16 / 9 ? Math.pow(camera.aspect / (16 / 9), 0.12) : 1;
      camera.position.set(CAM.look[0] + CAM.off[0] * f + cx, CAM.look[1] + CAM.off[1] * f + cy, CAM.look[2] + CAM.off[2] * f);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      // --- la navette
      const i = Math.floor(t / P), u = t - i * P;
      const phi = deckAngle(t), ca = phi + SH.DECK / RR;   // le centre de la navette, devant son plateau
      const fwd = v3(-Math.cos(ca), 0, Math.sin(ca));      // vers les angles décroissants
      ship.position.copy(radial(ca, RR, Y0));
      ship.rotation.y = Math.atan2(-fwd.z, fwd.x);
      const v = u > GO ? Math.sin(Math.PI * seg(u, GO, P)) : 0;
      const halte = bump(u, 0.06, 0.2) + bump(u, P + 0.06, 0.2);
      ship.rotation.z = -0.035 * halte + 0.02 * v * (1 - seg(u, GO, P) * 2);   // elle se cabre un peu en freinant, pique en partant
      ship.position.y = Y0 - 0.008 * halte;
      const deck = radial(phi, RR, YD + DT / 2);

      // --- les fiches : celle qu'on dépose (prise au logiciel précédent), celle qu'on prend ici
      let n = 0, pulse = 0;
      const sq = new Array(N).fill(0), dock = new Array(N).fill(0);
      dock[i % N] = smooth(seg(u, 0, 0.2)) * (1 - smooth(seg(u, GO - 0.1, GO + 0.3)));
      const put = (p, sc, k, done, gold) => {
        // la fiche, longueur radiale vers l'extérieur
        const a = Math.atan2(p.x, p.z);
        Xa.set(Math.sin(a), 0, Math.cos(a)); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
        M4.makeBasis(Xa, Ya, Za); M4.scale(S3.set(sc, sc, sc)); M4.setPosition(p);
        sheet.setMatrixAt(k, M4);
        for (let q = 0; q < NL; q++) {
          const g = q < 2 ? 1 : done[q - 2];
          if (g < 0.01) { lines.setMatrixAt(k * NL + q, Z0); continue; }
          L4.makeTranslation(LX[q], DT / 2 + 0.002, LZ).multiply(S4.makeScale(1, 1, LW[q] * g));
          lines.setMatrixAt(k * NL + q, M4.clone().multiply(L4));
        }
        if (gold > 0.01) { const g = outBack(gold, 1.8); L4.makeTranslation(MX, DT / 2 + 0.003, MZ).multiply(S4.makeScale(g, 1, g)); mark.setMatrixAt(k, M4.clone().multiply(L4)); }
        else mark.setMatrixAt(k, Z0);
      };
      const st = m => ANGLES[((m % N) + N) % N];
      // 1. la fiche apportée : posée sur le plateau pendant le trajet précédent, elle est déposée puis avalée ici
      if (u < A1) {
        const a = st(i), spot = radial(a, RS - PR + SPOT, YD + DT / 2), into = radial(a, RS - PR + SPOT + 0.3, YD + DT / 2 + 0.04);
        const p = u < D1 ? deck.clone().lerp(spot, smoother(seg(u, D0, D1))) : spot.clone().lerp(into, smooth(seg(u, D1, A1)));
        const sc = 1 - smooth(seg(u, D1 + 0.04, A1));
        put(p, sc, n++, [1, 1, 1], 1);
        sq[i % N] = Math.max(sq[i % N], bump(u, A1 - 0.04, 0.16));
      }
      // 2. la nouvelle demande : elle sort du logiciel, glisse sur le plateau de la navette, se complète en route
      if (u >= E0) {
        const a = st(i), spot = radial(a, RS - PR + SPOT, YD + DT / 2), from = radial(a, RS - PR + SPOT + 0.26, YD + DT / 2 + 0.03);
        let p, sc = 1;
        if (u < E1) { p = from.clone().lerp(spot, smooth(seg(u, E0, E1))); sc = smooth(seg(u, E0, E1 - 0.04)); }
        else if (u < K1) p = spot.clone().lerp(radial(a, RR, YD + DT / 2), smoother(seg(u, E1, K1)));
        else p = deck.clone();
        const done = [0, 1, 2].map(q => smooth(seg(u, W0 + q * 0.16, W0 + q * 0.16 + 0.3)));
        const gold = smooth(seg(u, W1 - 0.2, W1));
        put(p, sc, n++, done, gold);
        sq[i % N] = Math.max(sq[i % N], bump(u, E0 + 0.02, 0.16));
        pulse += bump(u, (W0 + W1) / 2, (W1 - W0) / 2 + 0.05);
      }
      for (let k = n; k < NI; k++) { sheet.setMatrixAt(k, Z0); mark.setMatrixAt(k, Z0); for (let q = 0; q < NL; q++) lines.setMatrixAt(k * NL + q, Z0); }
      [sheet, lines, mark].forEach(im => { im.instanceMatrix.needsUpdate = true; });

      glow.emissiveIntensity = 0.22 + 0.7 * Math.min(1, pulse);
      objs.forEach(({ g, mat }, m) => { mat.emissiveIntensity = 0.22 + 0.6 * dock[m]; g.scale.set(OBJ * (1 + 0.03 * sq[m]), OBJ * (1 - 0.07 * sq[m]), OBJ * (1 + 0.03 * sq[m])); });
    },
  };
}
