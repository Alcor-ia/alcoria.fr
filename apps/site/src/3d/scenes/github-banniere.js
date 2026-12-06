// BANNIÈRE GITHUB — la grande image du haut de la page publique de l'organisation (github.com/Alcor-ia).
// Studio nuit, très large (3,2:1). À droite, le symbole d'or coulé d'un seul tenant flotte au-dessus d'un
// plateau de plâtre et pose sur lui une étoile de lumière chaude : la forme exacte de l'étoile en creux,
// projetée par un projecteur placé dans le symbole. Dans l'étoile, de petits outils réels (bibliothèque de
// classeurs, fichier à fiches, imprimante, armoire serveur, ordinateur) portent chacun le petit symbole
// d'or floqué : ils sont déjà passés à l'IA. Des arcs d'or les relient deux à deux et de petites perles
// de lumière y circulent : les outils se parlent directement, sans boîte noire ni cœur central. Hors de
// la lumière, au bord du plateau et plus loin dans la brume, des objets restent blancs : pas encore formés.
// À gauche, le sol satiné reste calme pour le nom (posé en HTML au montage, voir le dépôt .github).
// Règles suivies : symbole fusionné, une couleur par symbole (or), pas d'humains, pas de boîte noire
// (Tom, 1er et 5 décembre 2026). Boucle parfaite de 8 s (le symbole respire, les perles tournent).
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { palette } from '../core/brand.js';
import { phase, TAU, rng } from '../core/ease.js';
import { starShape } from '../core/logo.js';
import { flocage } from '../core/flocage.js';
import { fusedSolid, meshOf, softboxEnv, castMaps, lightPool, satinFloor, glowWall, exact } from './_fusion-kit.js';
import { finish, blockGeometry } from './_marque-conseil-kit.js';
import { armoire, merge, box } from './_armoire-kit.js';

export const meta = {
  title: 'Bannière GitHub', section: 'page publique de l\'organisation GitHub', duration: 8, loop: true, poster: 2.2,
  stage: {
    background: palette.nuit, fov: 15.5, exposure: 1.0, envIntensity: 0.9, shadows: true,
    fog: { color: '#0b1330', near: 12, far: 26 },
    bloom: { strength: 0.2, radius: 0.5, threshold: 0.9 },
    post: { vignette: 0.32, grain: 0.022 },
  },
};

// le plateau, le symbole, le projecteur
const PX = 2.05, PZ = -0.55, PR = 2.25, PS = 0.6, PH = 0.2;          // centre, rayon, aplatissement (z), hauteur
const SX = 2.0, SY = 1.88, SZ = -0.5, SS = 0.74;                     // symbole : position et échelle
const top = PH;

const orBase = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.25, ...o });
const platre = (c = '#ece8e0', o = {}) => finish.platre(c, { roughness: 0.8, envMapIntensity: 0.07, ...o });
const mesh = (parent, geo, m, cast = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = cast; x.receiveShadow = true; parent.add(x); return x; };

/** plateau : disque épais à bord arrondi, aplati en z */
function plateau(r, h, sz) {
  const pts = [], b = 0.05;
  pts.push(new THREE.Vector2(0, 0), new THREE.Vector2(r - b, 0));
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + b * Math.cos(a), b + b * Math.sin(a))); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + b * Math.cos(a), h - b + b * Math.sin(a))); }
  pts.push(new THREE.Vector2(0, h));
  const g = new THREE.LatheGeometry(pts, 160); g.scale(1, 1, sz); g.computeVertexNormals(); return g;
}

/** la texture du projecteur : l'étoile en creux, bords adoucis, un peu de lumière diffuse autour */
function starGobo() {
  const s = 512, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, s, s);
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,240,210,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
  const pts = starShape(360).getPoints(360); let m = 0; for (const p of pts) m = Math.max(m, Math.abs(p.x), Math.abs(p.y));
  const k = (s * 0.47) / m;
  g.filter = 'blur(2px)'; g.fillStyle = '#fff'; g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, s / 2 + p.x * k, s / 2 - p.y * k)); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ─────────────── les petits outils de plâtre (origine : centre au sol, face vers +z) ───────────────

function bibliotheque(parent, { x, z, ry = 0, gold }) {
  const g = new THREE.Group(); g.position.set(x, top, z); g.rotation.y = ry; parent.add(g);
  const W = 0.78, H = 0.62, D = 0.3, T = 0.035;
  mesh(g, merge([box(-W / 2, W / 2, 0, T, -D / 2, D / 2), box(-W / 2, W / 2, H - T, H, -D / 2, D / 2), box(-W / 2, -W / 2 + T, 0, H, -D / 2, D / 2),
    box(W / 2 - T, W / 2, 0, H, -D / 2, D / 2), box(-W / 2, W / 2, 0, H, -D / 2, -D / 2 + 0.02), box(-W / 2, W / 2, H / 2 - T / 2, H / 2 + T / 2, -D / 2, D / 2)]), platre('#efebe3'));
  const R = rng(11), classeurs = [];
  for (const y0 of [T, H / 2 + T / 2]) {
    let xx = -W / 2 + T + 0.012;
    while (xx < W / 2 - T - 0.07) {
      const w = 0.045 + R() * 0.02, h = (H / 2 - T * 1.5) * (0.72 + R() * 0.22);
      classeurs.push(box(xx, xx + w - 0.006, y0, y0 + h, -D / 2 + 0.04, D / 2 - 0.03, 0.006)); xx += w;
    }
  }
  mesh(g, merge(classeurs), platre('#dcd6cb'));
  const f = flocage({ size: 0.09, material: gold }); f.position.set(0, H, 0.02); g.add(f);
  return g;
}

function fichier(parent, { x, z, ry = 0, gold }) {
  const g = new THREE.Group(); g.position.set(x, top, z); g.rotation.y = ry; parent.add(g);
  const W = 0.36, H = 0.22, D = 0.5, T = 0.025;
  mesh(g, merge([box(-W / 2, W / 2, 0, T, -D / 2, D / 2), box(-W / 2, -W / 2 + T, 0, H, -D / 2, D / 2), box(W / 2 - T, W / 2, 0, H, -D / 2, D / 2),
    box(-W / 2, W / 2, 0, H, -D / 2, -D / 2 + T), box(-W / 2, W / 2, 0, H * 0.8, D / 2 - T, D / 2)]), platre('#ebe6dd'));
  const fiches = [];
  for (let i = 0; i < 9; i++) { const zz = -D / 2 + 0.06 + i * 0.045, h = H + 0.04 + (i % 3 === 1 ? 0.04 : 0); fiches.push(box(-W / 2 + 0.04, W / 2 - 0.04, T, h, zz, zz + 0.008, 0.003)); }
  mesh(g, merge(fiches), platre('#f7f5f0'));
  const f = flocage({ size: 0.075, material: gold }); f.rotation.x = Math.PI / 2; f.position.set(0, H * 0.45, D / 2); g.add(f);
  return g;
}

function imprimante(parent, { x, z, ry = 0, gold }) {
  const g = new THREE.Group(); g.position.set(x, top, z); g.rotation.y = ry; parent.add(g);
  const corps = blockGeometry(0.5, 0.2, 0.4, { r: 0.04, joints: [0.55] }); corps.translate(0, 0.1, 0);
  mesh(g, corps, platre('#ece7de'));
  mesh(g, box(-0.19, 0.19, 0.2, 0.235, -0.17, 0.02, 0.012), platre('#ddd7cc'));
  const feuille = new THREE.Group(); feuille.position.set(0, 0.07, 0.2); feuille.rotation.x = 0.22; g.add(feuille);
  mesh(feuille, box(-0.14, 0.14, -0.002, 0.004, 0, 0.3, 0.002), platre('#fbfaf6'));
  const encre = new THREE.MeshStandardMaterial({ color: '#9b978e', roughness: 0.9 });
  mesh(feuille, merge([0, 1, 2, 3].map(i => box(-0.1, i === 3 ? 0.02 : 0.1, 0.004, 0.006, 0.09 + i * 0.045, 0.1 + i * 0.045, 0.001))), encre, false);
  const f = flocage({ size: 0.07, material: gold }); f.position.set(0.12, 0.235, -0.05); g.add(f);
  return g;
}

function ordinateur(parent, { x, z, ry = 0, gold }) {
  const g = new THREE.Group(); g.position.set(x, top, z); g.rotation.y = ry; parent.add(g);
  mesh(g, box(-0.24, 0.24, 0, 0.025, -0.17, 0.17, 0.012), platre('#ebe6dd'));
  mesh(g, box(-0.2, 0.2, 0.025, 0.029, -0.13, 0.03, 0.004), platre('#d9d3c8'), false);
  const ecran = new THREE.Group(); ecran.position.set(0, 0.025, -0.165); ecran.rotation.x = -0.32; g.add(ecran);
  mesh(ecran, box(-0.24, 0.24, 0, 0.32, -0.012, 0.0, 0.01), platre('#ebe6dd'));
  mesh(ecran, box(-0.21, 0.21, 0.025, 0.295, 0, 0.003, 0.003), new THREE.MeshStandardMaterial({ color: '#f3ead2', emissive: '#f6e7bd', emissiveIntensity: 0.55, roughness: 0.5 }), false);
  const f = flocage({ size: 0.055, material: gold }); f.rotation.x = Math.PI / 2; f.position.set(0, 0.16, 0.0045); ecran.add(f);
  return g;
}

/** objets encore blancs : cartons, piles de feuilles, une petite armoire sans symbole */
function carton(parent, { x, z, y = top, w = 0.3, h = 0.22, d = 0.26, ry = 0, c = '#e8e3da' }) {
  const m = mesh(parent, blockGeometry(w, h, d, { r: 0.02, joints: [0.82] }), platre(c));
  m.position.set(x, y + h / 2, z); m.rotation.y = ry; return m;
}
function pile(parent, { x, z, y = top, n = 6, ry = 0 }) {
  const gs = []; for (let i = 0; i < n; i++) gs.push(box(-0.13 + (i % 2) * 0.006, 0.13, i * 0.014, i * 0.014 + 0.01, -0.09, 0.09 - (i % 3) * 0.004, 0.002));
  const m = mesh(parent, merge(gs), platre('#f4f1ea')); m.position.set(x, y, z); m.rotation.y = ry; return m;
}

/** un arc d'or entre deux points, et ses perles de lumière */
function arc(parent, a, b, { lift = 0.45, gold, beads = 3 }) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const M = A.clone().lerp(B, 0.5); M.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(A, M, B);
  mesh(parent, new THREE.TubeGeometry(curve, 64, 0.006, 8, false), gold, false);
  const bm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe3a3').multiplyScalar(2.2), toneMapped: false });
  const list = [];
  for (let i = 0; i < beads; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 8), bm); parent.add(s); list.push(s); }
  return { update(p) { list.forEach((s, i) => s.position.copy(curve.getPoint((p + i / beads) % 1))); } };
}

export function setup({ stage, camera, scene }) {
  const R = stage.renderer;
  R.shadowMap.type = THREE.PCFSoftShadowMap;

  // le plâtre ne voit presque pas le studio (scene.environmentIntensity) ; l'or garde ses reflets (envMap propre)
  const env = softboxEnv(R, {
    room: '#0b1230', roomPower: 0.45,
    panels: [
      { pos: [-3, 9, 4], size: [12, 6], color: '#fff3dc', power: 5, edge: 0.6 },
      { pos: [-9, 2.5, 5], size: [2.2, 11], color: '#fff6e6', power: 8, edge: 0.3 },
      { pos: [9, 1, 2], size: [1.6, 10], color: '#ffe2b0', power: 6, edge: 0.3 },
      { pos: [-3, 3.5, 11], size: [20, 12], color: '#fff0d4', power: 2, edge: 1 },
      { pos: [0, -6, 6], size: [10, 3], color: '#ffd9a0', power: 1.2, edge: 0.6 },
      { pos: [5, 4, -9], size: [3, 9], color: '#ffe9c4', power: 7, edge: 0.3 },
    ],
  });
  scene.environment = env; scene.environmentIntensity = 0.22;
  const reflets = m => { m.envMap = env; return m; };

  // fond : mur de nuit avec une nappe plus claire derrière le symbole, sol satiné qui reflète
  scene.add(glowWall({ z: -16, width: 140, height: 60, core: exact('#18244f'), edge: exact('#0b1330'), center: [SX + 1.5, 5.5], radius: [12, 4.5], power: 1.6 }));
  const floor = satinFloor({ y: 0, size: 90, color: exact('#0a1129'), far: exact('#0b1330'), strength: 0.75, blur: 0.01, res: 1024, fadeNear: 8, fadeFar: 20 });
  scene.add(floor);

  // lumières : une lune froide en haut à gauche, un contre-jour, presque pas de remplissage
  scene.add(new THREE.HemisphereLight('#7280b0', '#05081a', 0.55));
  const lune = new THREE.DirectionalLight('#c3cdf0', 0.95); lune.position.set(-6, 9, 5); lune.target.position.set(PX, 0, PZ);
  lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048); lune.shadow.radius = 5; lune.shadow.bias = -0.0004; lune.shadow.normalBias = 0.02;
  Object.assign(lune.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); scene.add(lune, lune.target);
  const rim = new THREE.DirectionalLight('#c9b48a', 0.5); rim.position.set(4, 3, -8); scene.add(rim);

  const or = (o = {}) => reflets(orBase(o));
  // le plateau
  const world = new THREE.Group(); scene.add(world);
  const p = mesh(world, plateau(PR, PH, PS), platre('#dcd7cd', { roughness: 0.9 })); p.position.set(PX, 0, PZ);
  const anneau = mesh(world, new THREE.TorusGeometry(PR - 0.16, 0.006, 6, 200), or({ emissiveIntensity: 0.15 }), false);
  anneau.rotation.x = -Math.PI / 2; anneau.scale.set(1, 1 * PS, 1); anneau.position.set(PX, top + 0.002, PZ);
  // (le tore est aplati sur l'axe local y, qui devient z une fois couché)
  anneau.scale.set(1, PS, 1);

  // les outils passés à l'IA, dans l'étoile
  const gold = or();
  const T = {
    biblio: bibliotheque(world, { x: PX - 1.2, z: PZ - 0.3, ry: 0.4, gold }),
    fichier: fichier(world, { x: PX - 0.1, z: PZ - 0.82, ry: 0.05, gold }),
    imprimante: imprimante(world, { x: PX - 0.95, z: PZ + 0.6, ry: 0.45, gold }),
    ordinateur: ordinateur(world, { x: PX + 1.08, z: PZ + 0.5, ry: -0.55, gold }),
  };
  const serv = armoire(world, { x: PX + 0.95, z: PZ - 0.62, y0: top, w: 0.42, d: 0.4, h: 0.95, yIn: top + 0.24, pitch: 0.13, lv: 4, slotW: 0.2, logo: 0.07, gold });
  serv.group.rotation.y = -0.38; serv.group.position.set(0, 0, 0);
  // (armoire place ses pièces en coordonnées absolues : on la tourne autour de son propre pied)
  const pivot = new THREE.Group(); pivot.position.set(PX + 0.95, 0, PZ - 0.62); world.add(pivot);
  serv.group.position.set(-(PX + 0.95), 0, -(PZ - 0.62)); pivot.add(serv.group); pivot.rotation.y = -0.38;
  serv.update(0.35, 0.6);

  // encore blancs : au bord du plateau, hors de l'étoile
  carton(world, { x: PX - 1.85, z: PZ + 0.2, ry: 0.3 });
  carton(world, { x: PX - 1.82, z: PZ + 0.2, y: top + 0.22, w: 0.26, h: 0.16, d: 0.22, ry: 0.15, c: '#efeae2' });
  pile(world, { x: PX + 1.75, z: PZ - 0.05, ry: -0.3 });
  
  // plus loin, dans la brume, d'autres plateaux encore blancs
  const loin = [[-10.5, -16, 1.6], [-2.2, -13.5, 1.2], [5.8, -7.2, 1.3]];   // à gauche, loin derrière : le nom reste sur un fond calme
  const R2 = rng(5);
  for (const [x, z, r] of loin) {
    const q = mesh(world, plateau(r, 0.14, PS), platre('#cfcac0', { roughness: 0.9 })); q.position.set(x, 0, z);
    for (let i = 0; i < 3; i++) {
      const a = R2() * TAU, d = R2() * r * 0.55;
      carton(world, { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d * PS, y: 0.14, w: 0.25 + R2() * 0.25, h: 0.15 + R2() * 0.4, d: 0.25 + R2() * 0.2, ry: R2() * 2 });
    }
  }

  // les arcs d'or : les outils se parlent deux à deux
  const P = (o, dx, y, dz) => { const v = new THREE.Vector3(dx, y, dz).applyEuler(o.rotation).add(o.position); return [v.x, v.y, v.z]; };
  const arcs = [
    arc(world, P(T.imprimante, 0.2, 0.2, 0), P(T.fichier, -0.18, 0.22, 0), { lift: 0.32, gold }),
    arc(world, P(T.biblio, 0.39, 0.5, 0), P(T.imprimante, -0.15, 0.2, -0.1), { lift: 0.25, gold }),
    arc(world, P(T.biblio, 0.35, 0.3, 0.1), P(T.fichier, -0.18, 0.2, 0), { lift: 0.28, gold }),
    arc(world, P(T.fichier, 0.18, 0.22, 0), P(T.ordinateur, -0.2, 0.12, 0), { lift: 0.3, gold }),
    arc(world, [PX + 0.82, top + 0.82, PZ - 0.5], P(T.ordinateur, 0.0, 0.33, -0.2), { lift: 0.2, gold }),
  ];

  // le symbole d'or, et la lumière derrière son étoile
  const rig = new THREE.Group(); rig.position.set(SX, SY, SZ); scene.add(rig);
  const sym = new THREE.Group(); sym.scale.setScalar(SS); rig.add(sym);
  const orCoule = reflets(mat('or', { color: '#e6bd5c', roughness: 0.34, clearcoat: 0, roughnessMap: castMaps({ soft: 0.42, grain: 0 }) }));
  const solid = meshOf(fusedSolid({ depth: 0.3, bevel: 0.05, bevelSegments: 12, pillow: 0.16 }), orCoule, { cast: false }); solid.receiveShadow = false;
  sym.add(solid);
  const pool = lightPool({ color: palette.orPale, size: 1.25, power: 1.5 }); pool.position.z = -0.9; sym.add(pool);
  // clé et balayage en projecteurs serrés : ils n'éclairent que le symbole, pas le plateau
  const key = new THREE.SpotLight('#fff1d6', 1.3, 0, 0.13, 0.5, 0); key.position.set(SX - 3.5, SY + 4, SZ + 5); key.target = rig; scene.add(key);
  const sweep = new THREE.SpotLight('#fff6e0', 0, 0, 0.16, 0.5, 0); sweep.target = rig; scene.add(sweep);

  // le projecteur : l'étoile de lumière posée sur le plateau
  const spot = new THREE.SpotLight('#ffe0a6', 30, 0, 0.72, 0.15, 1.6);
  spot.map = starGobo();
  spot.position.set(SX, SY - 0.15, SZ + 0.1); spot.target.position.set(PX - 0.02, top, PZ - 0.05);
  spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.radius = 3; spot.shadow.bias = -0.0003; spot.shadow.normalBias = 0.015;
  spot.shadow.camera.near = 0.3; spot.shadow.camera.far = 8;
  scene.add(spot, spot.target);
  // le faisceau, à peine visible dans l'air : un cône ouvert, additif, plus dense au cœur, qui s'éteint en haut et en bas
  const H = SY - 0.15 - top, beamMat = new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color('#ffd998') }, k: { value: 0.12 } },
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 w = modelMatrix * vec4(position,1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); vY = uv.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform vec3 col; uniform float k; varying vec3 vN, vV; varying float vY; void main(){ float d = pow(abs(dot(normalize(vN), normalize(vV))), 2.); float f = smoothstep(0., .3, vY) * smoothstep(1., .8, vY); gl_FragColor = vec4(col * d * f * k, 1.); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1.05, H, 64, 1, true), beamMat);
  beam.position.set(SX, top + H / 2, SZ - 0.05); scene.add(beam);
  // la même lumière rebondit sur le plâtre : une lueur chaude douce sous le symbole
  const rebond = new THREE.PointLight('#ffd894', 0.8, 3.5, 2); rebond.position.set(PX, top + 0.5, PZ + 0.4); scene.add(rebond);

  camera.position.set(0.3, 3.4, 12.5);
  const vise = new THREE.Vector3(0.45, 0.95, -0.7);

  return {
    update(t) {
      const ph = phase(t, meta.duration), a = ph * TAU;
      rig.rotation.set(-0.12 + 0.03 * Math.sin(a + 0.4), -0.26 + 0.1 * Math.sin(a), 0.03 * Math.sin(2 * a));
      rig.position.y = SY + 0.035 * Math.sin(a + 1);
      scene.environmentRotation.y = 0.35 * Math.sin(a - 0.9);
      sweep.position.set(SX + 5 * Math.cos(a + 2.2), SY + 2.2 + 1.2 * Math.sin(a), SZ + 5 * Math.sin(a + 2.2));
      sweep.intensity = 0.55 + 0.45 * Math.sin(a + 0.6);
      pool.material.opacity = 0.9 + 0.1 * Math.sin(2 * a + 1);
      spot.intensity = 30 * (0.94 + 0.06 * Math.sin(a + 1));
      spot.position.set(SX, rig.position.y - 0.15, SZ + 0.1);
      arcs.forEach((r, i) => r.update((ph * (i % 2 ? 1 : 2) + i * 0.17) % 1));
      serv.update(0.35, 0.5 + 0.5 * Math.sin(a * 2) ** 2);
      camera.position.set(0.3 + 0.12 * Math.sin(a), 3.4 + 0.04 * Math.cos(a), 12.5);
      camera.lookAt(vise);
    },
  };
}
