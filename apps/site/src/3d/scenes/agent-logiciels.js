// AGENT ET LOGICIELS — un agent au quotidien, branché sur les logiciels de l'entreprise (page /agent-ia/).
// Au centre, l'agent : un cylindre laqué noir, cerclé d'or, qui porte le symbole Alcoria floqué sur le
// dessus, en or : l'IA, c'est celle d'Alcoria (Tom, 5 décembre 2026). Autour, en étoile régulière, cinq
// logiciels de l'entreprise, chacun sur son socle de plâtre, reconnaissables sans texte : le support (une
// pile d'enveloppes), les commandes (des colis), les fournisseurs (un camion), la prospection (une loupe)
// et le marketing (un porte-voix). Un rail relie chaque logiciel à l'agent. Les tâches de Tom (5 décembre
// 2026) : support, commandes, fournisseurs, prospection, marketing.
//
// Un système, sans personne dans le cadre. Décision de Tom du 5 décembre 2026 : « Vire les humains sur
// toutes les animations. Fais juste des systèmes agentiques, des systèmes avec versus sans l'IA, des
// systèmes d'anonymisation, etc. Un truc clean, sans les humains dans la boucle. » Plus de personnes, de
// tabourets, de table, de tasses ni de jalon.
// Ce qui se passe : tour à tour, un logiciel envoie une fiche (une demande : deux lignes) ; elle roule à
// droite sur son rail jusqu'à l'agent et y entre ; le symbole s'allume ; elle ressort préparée (cinq
// lignes), une pastille d'or se pose dessus (faite avec l'IA), et elle retourne dans son logiciel, qui
// l'accueille d'un petit tassement. Pas de texte.
//
// Boucle parfaite de 9,6 s : dix fiches, une toutes les 0,96 s, d'un logiciel après l'autre ; l'âge de
// chaque fiche est pris modulo la durée, donc le flux ne s'arrête jamais et t = 0 vaut t = 9,6. Finition
// studio, comme modeles-locaux.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';

const N = 5;
export const meta = {
  title: 'Un agent au quotidien — l\'agent et vos logiciels',
  section: 'un agent branché sur vos logiciels',
  duration: 9.6,
  loop: true,
  poster: 2.6,                                        // une demande part, une fiche préparée revient avec son or
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012;                       // dessus du plateau, épaisseur des rails
const DL = 0.42, DW = 0.3, DT = 0.03;                 // fiche : longueur (sens du rail), largeur, épaisseur
const YR = Y0 + TRACK + DT / 2;
const LANE = 0.13, RW = 0.6;                          // décalage de voie (on roule à droite), largeur d'un rail
const AR = 0.5, AH = 0.62, PR = 0.5, PH = 0.16;       // agent : rayon, hauteur ; socle d'un logiciel
const RS = 2.6, R0 = 3.4;                            // rayon des logiciels, du plateau (centré sur l'agent)
// les logiciels, en étoile : angle depuis l'avant (+z), dans le sens horaire vu du dessus ; le haut de
// l'étoile au fond, l'avant libre entre les deux socles de devant (la vue sur l'agent reste dégagée)
const ANGLES = [-36, -108, 180, 108, 36].map(a => a * DEG);
const STATIONS = ANGLES.map(a => [RS * Math.sin(a), RS * Math.cos(a)]);
const ROT = [0.35, 0.5, -0.3, -0.45, -0.35];           // orientation de chaque objet, pour la caméra
const or = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, ...o });

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const line = (a, b) => new THREE.LineCurve3(a, b);
const UP = v3(0, 1, 0);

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

/** plat chanfreiné de largeur w balayé le long de points (dessus à top(p)), extrémités fermées */
function sweep(pts, w, { top = p => p.y, bot = 0, bevel = 0.006 } = {}) {
  const b = Math.min(bevel, w / 4);
  const prof = (h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h - b], [w / 2 - b, h], [-w / 2 + b, h], [-w / 2, h - b]];
  const rings = [], tg = v3(), side = v3();
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    tg.subVectors(c, a); tg.y = 0; tg.normalize();
    side.crossVectors(tg, UP).normalize();
    const h = Math.max(top(p, i) - bot, 2 * b + 1e-4);
    rings.push(prof(h).map(([u, v]) => v3(p.x + side.x * u, bot + v, p.z + side.z * u)));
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

/** disque épais à bord arrondi (le plateau, les socles) */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 96 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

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
    const h = new THREE.CylinderGeometry(0.03, 0.035, 0.26, 18); h.rotateZ(0.0);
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

// les fiches : une toutes les 0,64 s, d'un logiciel après l'autre (âge pris modulo la durée)
const NF = 15, STEP = 0.64, T0 = 0.15;
const DEPARTS = Array.from({ length: NF }, (_, k) => ({ t0: T0 + STEP * k, m: k % N }));
// âge d'une fiche : aller jusqu'au cœur de l'agent, traitement, retour au logiciel
const T_IN = 1.2, T_A1 = 1.6, T_OUT = 1.2, T_END = T_A1 + T_OUT;

const CAM = { look: [0.02, 0.25, 0.42], off: [0.55, 12.6, 12.8] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude de modeles-locaux, ciel doux, contre-jour froid, un reflet bas sur la laque
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.3, 0, 0.5, 1, 0);
  glint.position.set(4.5, 0.9, 7.5); glint.target.position.set(0, 0.4, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  add(disc(R0, Y0), finish.platre('#e4e0d8'));

  // --- l'agent : cylindre laqué aux arêtes arrondies, un filet d'or et le symbole floqué qui s'allument
  const prof = [v3(0, 0, 0)];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; prof.push(v3(AR - 0.03 + 0.03 * Math.cos(a), 0.03 + 0.03 * Math.sin(a), 0)); }
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; prof.push(v3(AR - 0.07 + 0.07 * Math.cos(a), AH - 0.07 + 0.07 * Math.sin(a), 0)); }
  prof.push(v3(0, AH, 0));
  const agent = add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x, p.y)), 96), finish.laque({ roughness: 0.38 }));
  agent.position.y = Y0;
  const glow = or({ emissive: '#e9c46a', emissiveIntensity: 0 });
  const band = new THREE.TorusGeometry(AR + 0.004, 0.011, 12, 128); band.rotateX(Math.PI / 2);
  add(at(band, 0, Y0 + AH * 0.74, 0), glow, { cast: false });
  const logo = flocage({ size: 0.31, material: glow, turn: Math.atan2(CAM.off[0], CAM.off[2]) });
  logo.position.y = Y0 + AH - 0.001; scene.add(logo);

  // --- les rails et les chemins des fiches : de chaque logiciel jusqu'au cœur de l'agent
  const railMat = finish.platre('#d1ccc2');
  const IN = STATIONS.map(([x, z]) => {
    const d = v3(x, 0, z).normalize(), S = v3(x, YR, z);
    return path([line(S.clone().addScaledVector(d, -(PR - 0.06)), v3(0, YR, 0).addScaledVector(d, 0.18))]);
  });
  STATIONS.forEach(([x, z]) => {
    const d = v3(x, 0, z).normalize();
    const a = v3(0, Y0, 0).addScaledVector(d, AR - 0.02), b = v3(x, Y0, z).addScaledVector(d, -(PR - 0.08));
    const pts = []; for (let i = 0; i <= 20; i++) pts.push(a.clone().lerp(b, i / 20));
    add(sweep(pts, RW, { top: () => Y0 + TRACK, bot: 0, bevel: 0.004 }), railMat, { cast: false });
  });

  // --- les socles et leurs objets
  const objs = STATIONS.map(([x, z], m) => {
    add(at(disc(PR, PH, 0.025), x, Y0, z), finish.platre('#cfc9be'));
    const g = new THREE.Group(); g.position.set(x, Y0 + PH, z); g.rotation.y = ROT[m];
    [OBJETS[m]()].flat().forEach((geo, j) => add(geo, finish.platre(j ? '#8f897f' : TONS[m], { roughness: 0.78 }), { parent: g }));
    scene.add(g); return g;
  });

  // --- les fiches : 4 InstancedMesh (feuille, deux lignes de demande, cinq lignes préparées, pastille d'or)
  const lineSet = (xs, w0) => mergeGeometries(xs.map((x, k) => { const w = k === xs.length - 1 ? w0 * 0.6 : w0 - 0.025 * (k % 2); const g = new THREE.BoxGeometry(0.016, 0.005, w); return at(g, x, DT / 2 + 0.002, -(w0 - w) / 2 + 0.02); }));
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, NF); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const cards = inst(blockGeometry(DL, DT, DW, { r: 0.008, seg: 2 }), finish.platre('#ffffff', { roughness: 0.74, sheen: 0.25, sheenRoughness: 0.9 }), true);
  const ask = inst(lineSet([0.09, 0.05], 0.15), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const done = inst(lineSet([0.1, 0.065, 0.03, -0.005, -0.04], 0.15), finish.platre('#4f4c47', { roughness: 0.9 }), false);
  const MX = -0.095, MZ = -0.055;                     // la pastille, sur la feuille
  const mark = inst(at(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 32), MX, DT / 2 + 0.003, MZ), or({ emissive: '#e9c46a', emissiveIntensity: 0.25 }), false);
  const ALL = [cards, ask, done, mark];

  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), MK = new THREE.Matrix4(), MS = new THREE.Matrix4(), MB = new THREE.Matrix4();
  const Xa = v3(), Za = v3(), Ya = v3(), S3 = v3(), o = { p: v3(), t: v3() };
  const T = meta.duration;

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.06 * Math.sin(2 * w);
      // cadre étroit (colonne de droite de l'en-tête) : le lecteur dézoome déjà ; la caméra s'approche un peu
      // pour que le plateau rond remplisse la largeur
      const f = camera.aspect < 16 / 9 ? Math.pow(camera.aspect / (16 / 9), 0.12) : 1;
      camera.position.set(CAM.look[0] + CAM.off[0] * f + cx, CAM.look[1] + CAM.off[1] * f + cy, CAM.look[2] + CAM.off[2] * f);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;
      const sq = new Array(N).fill(0);
      DEPARTS.forEach(({ t0, m }, i) => {
        const a = (((t - t0) % T) + T) % T;
        if (a >= T_END) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        pulse += bump(a, (T_IN + T_A1) / 2, 0.35);
        sq[m] = Math.max(sq[m], bump(a, 0.05, 0.22), bump(a, T_END - 0.05, 0.22));
        let s = 0, scale = 1, dir = 1;
        const pa = IN[m];
        if (a < T_IN) { s = pa.L * smoother(seg(a, 0, T_IN)); scale = smooth(seg(a, 0, 0.22)); }
        else if (a < T_A1) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        else { s = pa.L * (1 - smoother(seg(a, T_A1, T_END))); dir = -1; scale = 1 - smooth(seg(a, T_END - 0.22, T_END)); }
        if (scale <= 0.001) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        pa.at(s, o);
        Xa.copy(o.t).multiplyScalar(dir); Za.crossVectors(Xa, UP).normalize(); Ya.crossVectors(Za, Xa);
        o.p.addScaledVector(Za, LANE);                  // on roule à droite sur les rails
        M.makeBasis(Xa, Ya, Za); M.scale(S3.set(scale, scale, scale)); M.setPosition(o.p);
        const prepared = a >= T_A1;
        cards.setMatrixAt(i, M);
        ask.setMatrixAt(i, prepared ? Z0 : M);
        done.setMatrixAt(i, prepared ? M : Z0);
        // la pastille d'or grandit sur place dès que la fiche sort de l'agent
        const gold = prepared ? smooth(seg(a, T_A1 + 0.22, T_A1 + 0.5)) : 0;
        if (gold > 0.001) { const g = outBack(gold, 1.6); MK.makeTranslation(MX, 0, MZ).multiply(MS.makeScale(g, 1, g)).multiply(MB.makeTranslation(-MX, 0, -MZ)); mark.setMatrixAt(i, MK.premultiply(M)); }
        else mark.setMatrixAt(i, Z0);
      });
      for (const im of ALL) im.instanceMatrix.needsUpdate = true;
      glow.emissiveIntensity = 0.14 + 0.85 * Math.min(1, pulse);
      objs.forEach((g, m) => { g.scale.set(1 + 0.03 * sq[m], 1 + 0.08 * sq[m], 1 + 0.03 * sq[m]); });
    },
  };
}
