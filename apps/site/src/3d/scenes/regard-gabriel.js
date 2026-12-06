// LE REGARD DE GABRIEL (page /regard-gabriel/) — quatre idées, quatre quarts d'un plateau de plâtre qui
// tourne d'un quart de tour toutes les quatre secondes. Le quart qui arrive devant joue sa petite scène,
// dans l'ordre des quatre blocs de la page (src/app/Regard.jsx, seule source : ce que la page dit déjà) :
//   0. « J'avais tort sur mon propre métier » : un écran et un clavier. Les touches s'enfoncent seules,
//      le code s'écrit ligne après ligne.
//   1. « Louer une IA ou la posséder » : un nuage (l'IA du fournisseur, sans symbole) et une armoire vitrée
//      floquée du symbole d'or. Le modèle sort du nuage, descend dans l'armoire : on le voit derrière la vitre.
//   2. « Apprendre demande encore un effort » : un petit cube monte un escalier. Il rate la dernière marche,
//      retombe, prend son élan et y arrive.
//   3. « À nous de choisir » : une bille d'or arrive à une fourche. L'aiguille hésite d'un côté, de l'autre,
//      se décide ; la bille prend sa voie.
// Demande de Tom, 6 décembre 2026 : « tu peux faire une animation dédiée en 3D bien belle avec fable pour
// illustrer ses propos ? ». Les sujets que la page laisse de côté (la peur, le pouvoir) ne sont pas montrés.
// Règles du site (.claude/rules/site.md) : outils tangibles en plâtre clair, ni boîte noire, ni centre
// unique, ni humain, pas de texte ; le symbole d'or n'est floqué que sur l'IA installée chez soi.
//
// Boucle parfaite de 16 s. Chaque quart ne dépend que de son âge (le temps depuis son passage devant) :
// il joue devant, garde son état sur le côté, puis revient à son départ quand il est derrière.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, inOutCubic, outCubic, lerp, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows } from './_marque-conseil-kit.js';

const BEAT = 4, TURN = 1.25;
export const meta = {
  title: 'Le regard de Gabriel : quatre idées sur un plateau qui tourne',
  section: 'regard-gabriel',
  duration: 16,
  loop: true,
  poster: 2.9,                                        // l'écran devant, quatre lignes de code déjà écrites
  stage: { ...look('papier', { fogNear: 30, fogFar: 80 }), fov: 17, exposure: 0.95, envIntensity: 0.5,
    post: { ao: { radius: 0.45, intensity: 1.0 }, vignette: 0.2, grain: 0.028 } },
};

const R = 2.3, DEHORS = 0.22, Y0 = 0.1;                             // le plateau : rayon, hauteur du dessus
const OR = { color: '#e9ae38', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#fabb3c', emissiveIntensity: 0.22 };
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const merge = gs => mergeGeometries(gs.map(g => { const h = g.index ? g.toNonIndexed() : g; if (h.hasAttribute('uv')) h.deleteAttribute('uv'); return h; }));
/** bloc arrondi entre deux coins */
const bx = (x0, x1, y0, y1, z0, z1, r = 0.012) => at(blockGeometry(x1 - x0, y1 - y0, z1 - z0, { r, seg: 2 }), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** forme à plat (x, z) extrudée vers le haut, posée sur y = 0 */
function relief(pts, h, bevel = 0.008) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h - bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); return g;
}

// --- 0. l'écran : six lignes de code (longueur, retrait)
const LIGNES = [[0.4, 0], [0.54, 0.09], [0.46, 0.09], [0.3, 0.18], [0.5, 0.09], [0.24, 0]];
const TOTAL = LIGNES.reduce((s, l) => s + l[0], 0);
const KX = 11, KZ = 3;
// --- 1. le nuage et l'armoire (repère du quart : +z vers le bord)
const NUAGE = [-0.52, Y0 + 1.4, 0.95], ARM = [0.44, 1.06], AW = 0.56, AD = 0.48, AH = 0.92, AS = 0.3;   // AS : dessus du socle, où le modèle se pose
const MH = 0.2;                                       // hauteur du modèle
// --- 2. l'escalier : (x, hauteur) du sol puis des trois marches ; le cube
const MARCHES = [[-0.95, 0], [-0.41, 0.2], [0.01, 0.4], [0.43, 0.6]], MW = 0.42, EZ = 1.12, CUBE = 0.17;
// --- 3. la fourche
const HC = 0.035, RB = 0.08, DEP = [0, 0.5], FIN = [-0.62, 1.55], PIVOT = [0, 1.2], LW = 0.1;

/** le cube sur l'escalier, à l'âge a : x, y (dessous du cube), quarts de tour, écrasement, tour sur lui-même */
export function cube(a) {
  const P = MARCHES, saut = (u, i, j, h) => ({ x: lerp(P[i][0], P[j][0], u), y: lerp(P[i][1], P[j][1], u) + 4 * h * u * (1 - u) });
  const o = { x: P[0][0], y: 0, q: 0, sy: 1, spin: 0 };
  const pose = (i, q) => { o.x = P[i][0]; o.y = P[i][1]; o.q = q; };
  if (a < 0.9) return o;
  if (a < 1.32) { const u = (a - 0.9) / 0.42; Object.assign(o, saut(u, 0, 1, 0.26)); o.q = -smooth(u); return o; }
  if (a < 1.45) { pose(1, -1); o.sy = 1 - 0.1 * Math.sin(Math.PI * (a - 1.32) / 0.13); return o; }
  if (a < 1.87) { const u = (a - 1.45) / 0.42; Object.assign(o, saut(u, 1, 2, 0.26)); o.q = -1 - smooth(u); return o; }
  if (a < 2.0) { pose(2, -2); o.sy = 1 - 0.1 * Math.sin(Math.PI * (a - 1.87) / 0.13); return o; }
  // la marche ratée : il part trop court, bute contre la contremarche, retombe
  const XB = P[3][0] - MW / 2 - CUBE / 2 - 0.004, HB = 0.115;
  if (a < 2.28) { const u = (a - 2.0) / 0.28; pose(2, -2 - 0.3 * u); o.x = lerp(P[2][0], XB, u); o.y = P[2][1] + HB * Math.sin(Math.PI / 2 * u); return o; }
  if (a < 2.62) { const u = (a - 2.28) / 0.34; pose(2, -2 - 0.3 * (1 - smooth(u))); o.x = lerp(XB, P[2][0], outCubic(u)); o.y = P[2][1] + HB * (1 - u * u); return o; }
  if (a < 2.95) { const v = a - 2.62; pose(2, -2); o.sy = 1 - 0.16 * Math.exp(-9 * v) * Math.cos(24 * v); return o; }
  if (a < 3.15) { pose(2, -2); o.sy = 1 - 0.2 * Math.sin(Math.PI / 2 * (a - 2.95) / 0.2); return o; }       // l'élan
  if (a < 3.67) { const u = (a - 3.15) / 0.52; Object.assign(o, saut(u, 2, 3, 0.36)); o.q = -2 - 2 * smooth(u); o.sy = 1 + 0.08 * Math.sin(Math.PI * u); return o; }
  if (a < 3.9) { const v = a - 3.67; pose(3, 0); o.sy = 1 - 0.18 * Math.exp(-10 * v) * Math.cos(20 * v); return o; }
  if (a < 4.34) { const u = (a - 3.9) / 0.44; pose(3, 0); o.y += 4 * 0.13 * u * (1 - u); o.spin = smooth(u); return o; }   // un petit saut content
  if (a < 9.0) { pose(3, 0); return o; }
  // derrière, il redescend
  for (let k = 0; k < 3; k++) {
    const t0 = 9.0 + k * 0.4;
    if (a < t0 + 0.34) { const u = Math.max(0, (a - t0) / 0.34); Object.assign(o, saut(u, 3 - k, 2 - k, 0.13)); o.q = k + smooth(u); return o; }
    if (a < t0 + 0.4) { pose(2 - k, k + 1); return o; }
  }
  return o;
}

/** la bille à la fourche, à l'âge a : x, z, enfoncement (1 = dans le puits), et l'angle de l'aiguille */
export function bille(a) {
  const A = [0, 0.78], C = [-0.03, 0.98], B = [-0.3, 1.266];
  const o = { x: DEP[0], z: DEP[1], bas: 1 };
  if (a < 0.9 || a >= 4.05) { if (a >= 4.05 && a < 12) { o.x = FIN[0]; o.z = FIN[1]; } return o; }
  if (a < 1.3) { o.bas = 1 - smooth((a - 0.9) / 0.4); return o; }
  o.bas = 0;
  if (a < 1.75) { o.z = lerp(DEP[1], A[1], smooth((a - 1.3) / 0.45)); return o; }
  if (a < 2.75) { o.z = A[1]; return o; }
  const u = inOutCubic(seg(a, 2.75, 3.75)), k = 0.42;      // k : part du trajet faite sur le virage
  if (u < k) { const s = u / k; o.x = (1 - s) ** 2 * A[0] + 2 * s * (1 - s) * C[0] + s * s * B[0]; o.z = (1 - s) ** 2 * A[1] + 2 * s * (1 - s) * C[1] + s * s * B[1]; }
  else { const s = (u - k) / (1 - k); o.x = lerp(B[0], FIN[0], s); o.z = lerp(B[1], FIN[1], s); }
  o.bas = smooth(seg(a, 3.72, 4.05));
  return o;
}
export function aiguille(a) {
  const G = -0.4, D = 0.42;   // elle ferme la voie de gauche, puis celle de droite : la bille part à gauche
  return G * smooth(seg(a, 1.6, 1.9)) + (D - G) * smooth(seg(a, 2.15, 2.6)) + 0.07 * Math.exp(-8 * Math.max(0, a - 2.6)) * Math.sin(26 * Math.max(0, a - 2.6)) - D * smooth(seg(a, 9, 9.6));
}

// cadre large (vidéo 16:9 du téléphone) ; cadre étroit (colonne de droite de l'en-tête) : la caméra monte
const CAM = { look: [0, 0.6, 0.2], off: [1.9, 6.1, 11.4], lookHaut: [0, 0.3, 0.1], haut: [1.2, 8.1, 7.4] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -50, front: 40, radius: 20, width: 240, height: 50 }));

  const key = new THREE.DirectionalLight('#fff1dd', 3.0);
  key.position.set(-6.5, 8.5, 5.2); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 30 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.2, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.45);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.55); rim.position.set(6, 4, -7);
  scene.add(key, key.target, sky, rim);

  const add = (geo, mat, parent, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const blanc = finish.platre('#f4f1eb', { roughness: 0.74 }), clair = finish.platre('#e9e5dd'), moyen = finish.platre('#d8d2c7'), creux = finish.platre('#c2bbaf', { roughness: 0.9 });
  const encre = new THREE.MeshPhysicalMaterial({ color: '#1b1a19', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const orMat = () => finish.or(OR);

  // --- le plateau : un disque au bord arrondi sur une semelle, deux fines rainures qui font quatre quarts
  const plateau = new THREE.Group(); scene.add(plateau);
  { const p = [[0, 0], [R + 0.07, 0], [R + 0.07, 0.022], [R + 0.055, 0.034], [R, 0.034], [R, Y0 - 0.022], [R - 0.022, Y0], [0, Y0]].map(([x, y]) => new THREE.Vector2(x, y));
    add(toCreasedNormals(new THREE.LatheGeometry(p, 128), 0.5), clair, plateau);
    const rainure = a => { const g = new THREE.BoxGeometry(2 * R - 0.34, 0.004, 0.014); g.rotateY(a); return at(g, 0, Y0 + 0.001, 0); };
    add(merge([rainure(Math.PI / 4), rainure(-Math.PI / 4)]), creux, plateau, false); }
  const quart = i => { const a = new THREE.Group(), g = new THREE.Group(); a.rotation.y = i * Math.PI / 2; g.position.set(0, Y0, DEHORS); a.add(g); plateau.add(a); return g; };   // chaque quart, un peu vers le bord : le milieu reste dégagé

  // --- 0. l'écran et le clavier
  const q0 = quart(0);
  const ecran = new THREE.Group(); ecran.position.set(0, 0.2, 0.82); ecran.rotation.x = -0.14; q0.add(ecran);
  add(bx(-0.47, 0.47, 0, 0.6, -0.028, 0.028, 0.02), blanc, ecran);
  add(at(new THREE.BoxGeometry(0.86, 0.52, 0.006), 0, 0.3, 0.029), encre, ecran, false);
  add(merge([bx(-0.045, 0.045, 0, 0.26, 0.74, 0.78), bx(-0.19, 0.19, 0, 0.022, 0.66, 0.86, 0.01)]), blanc, q0);
  const codeMat = new THREE.MeshStandardMaterial({ color: '#f2b63a', emissive: '#fabb3c', emissiveIntensity: 0.55, roughness: 0.5 });
  const LX = -0.36, LY = 0.47, LP = 0.068;
  const lignes = LIGNES.map(([L, ind], j) => { const m = add(at(new THREE.BoxGeometry(L, 0.028, 0.004), L / 2, 0, 0), codeMat, ecran, false); m.position.set(LX + ind, LY - j * LP, 0.034); return m; });
  const curseur = add(new THREE.BoxGeometry(0.02, 0.034, 0.004), new THREE.MeshStandardMaterial({ color: '#f4f1eb', emissive: '#ffffff', emissiveIntensity: 0.5 }), ecran, false);
  add(bx(-0.39, 0.39, 0, 0.026, 1.24, 1.5, 0.012), blanc, q0);
  const touches = new THREE.InstancedMesh(blockGeometry(0.05, 0.02, 0.05, { r: 0.008, seg: 1 }), moyen, KX * KZ);
  touches.castShadow = false; touches.receiveShadow = true; touches.frustumCulled = false; touches.instanceMatrix.setUsage(THREE.DynamicDrawUsage); q0.add(touches);

  // --- 1. le nuage, l'armoire vitrée, le modèle
  const q1 = quart(1);
  const nuage = add(merge([[0, 0, 0, 0.27], [-0.27, -0.05, 0.02, 0.2], [0.28, -0.04, 0, 0.21], [-0.11, 0.1, -0.05, 0.2], [0.14, 0.12, 0.03, 0.19], [0.02, -0.06, 0.15, 0.2], [-0.42, -0.09, 0, 0.13], [0.43, -0.09, 0, 0.13]]
    .map(([x, y, z, r]) => at(new THREE.SphereGeometry(r, 28, 18), x, y, z))), finish.platre('#f8f6f2', { roughness: 0.9 }), q1);
  const arm = new THREE.Group(); arm.position.set(ARM[0], 0, ARM[1]); q1.add(arm);
  { const w = AW / 2, d = AD / 2, t = 0.04, yt = AH - 0.08;
    add(merge([bx(-w, w, 0, AS, -d, d, 0.02),                                              // le socle
      bx(-w, w, AS - 0.01, yt + 0.01, -d, -d + t), bx(-w, -w + t, AS - 0.01, yt + 0.01, -d, d), bx(w - t, w, AS - 0.01, yt + 0.01, -d, d),
      bx(-w, w, yt, AH, d - 0.07, d), bx(-w, w, yt, AH, -d, -d + 0.07), bx(-w, -w + 0.07, yt, AH, -d, d), bx(w - 0.07, w, yt, AH, -d, d)]), blanc, arm);   // le chapeau, ouvert au milieu
    add(merge([0, 1, 2].map(i => bx(0.0, w - 0.09, 0.07 + i * 0.05, 0.088 + i * 0.05, d - 0.004, d + 0.004, 0.004))), creux, arm, false);                 // aération
    const vitre = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.06, transparent: true, opacity: 0.14, envMapIntensity: 1.4, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.05 });
    add(at(new THREE.BoxGeometry(AW - 2 * t + 0.01, yt - AS + 0.01, 0.006), 0, (AS + yt) / 2, d - 0.012), vitre, arm, false).receiveShadow = false;
    add(bx(-w + 0.06, w - 0.06, yt - 0.012, yt, d - 0.1, d - 0.075, 0.003), new THREE.MeshStandardMaterial({ color: '#fff8ea', emissive: '#fff3dc', emissiveIntensity: 1.2 }), arm, false); }
  const lampe = new THREE.PointLight('#fff2dc', 0.5, 0.9, 2); lampe.position.set(0, AH - 0.2, 0.08); arm.add(lampe);
  const orArm = orMat();
  { const f = flocage({ size: 0.085, material: orArm }); f.rotation.x = Math.PI / 2; f.position.set(-0.13, 0.15, AD / 2); arm.add(f); }
  const diode = new THREE.MeshStandardMaterial({ color: '#e7c675', emissive: '#f0c860', emissiveIntensity: 0.15, roughness: 0.4 });
  add(merge([0, 1, 2].map(i => bx(AW / 2 - 0.06, AW / 2 - 0.034, 0.2 + i * 0.03, 0.214 + i * 0.03, AD / 2, AD / 2 + 0.008, 0.004))), diode, arm, false);
  const modele = new THREE.Group(); q1.add(modele);
  add(blockGeometry(0.26, MH, 0.24, { r: 0.03, seg: 3 }), finish.platre('#fbf9f5', { roughness: 0.7 }), modele);
  add(blockGeometry(0.266, 0.036, 0.246, { r: 0.012, seg: 2 }), orMat(), modele);

  // --- 2. l'escalier et le cube
  const q2 = quart(2);
  add(merge(MARCHES.slice(1).map(([x, h]) => bx(x - MW / 2, x + MW / 2 + 0.004, 0, h, EZ - 0.3, EZ + 0.3, 0.016))), blanc, q2);
  const pied = new THREE.Group(); q2.add(pied);
  const de = add(blockGeometry(CUBE, CUBE, CUBE, { r: 0.022, seg: 3 }), finish.platre('#8d8679', { roughness: 0.7, clearcoat: 0.25, clearcoatRoughness: 0.5 }), pied);

  // --- 3. la fourche : une chaussée en Y, trois puits, l'aiguille, la bille d'or
  const q3 = quart(3);
  { const dx = Math.abs(FIN[0]), dz = FIN[1] - 1.0, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const ext = [dx + LW * uz, FIN[1] - LW * ux], int = [dx - LW * uz, FIN[1] + LW * ux];
    const zs = 1.0 + (LW * (1 - uz) / ux) * uz - LW * ux, zc = 1.0 + (LW * uz / ux) * uz + LW * ux;
    const pts = [[LW, DEP[1]], [LW, zs], ext, int, [0, zc], [-int[0], int[1]], [-ext[0], ext[1]], [-LW, zs], [-LW, DEP[1]]];
    const puits = (x, z) => at(new THREE.CylinderGeometry(0.17, 0.18, HC + 0.012, 48), x, (HC + 0.012) / 2, z);
    add(merge([relief(pts, HC), puits(...DEP), puits(...FIN), puits(-FIN[0], FIN[1])]), moyen, q3);
    const trou = (x, z) => at(new THREE.CylinderGeometry(0.108, 0.108, 0.003, 40), x, HC + 0.0135, z);
    add(merge([trou(...DEP), trou(...FIN), trou(-FIN[0], FIN[1])]), new THREE.MeshStandardMaterial({ color: '#4a443c', roughness: 1 }), q3, false); }
  const lame = new THREE.Group(); lame.position.set(PIVOT[0], HC, PIVOT[1]); q3.add(lame);
  add(merge([relief([[-0.07, 0.03], [0.07, 0.03], [0.012, -0.34], [-0.012, -0.34]], 0.06, 0.006), at(new THREE.CylinderGeometry(0.03, 0.03, 0.085, 24), 0, 0.0425, 0)]), blanc, lame);
  const boule = add(new THREE.SphereGeometry(RB, 40, 24), orMat(), q3);

  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1);
  const hash = n => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
  const T = meta.duration;

  return {
    update(time) {
      const t = ((time % T) + T) % T, b = Math.floor(t / BEAT), tau = t - b * BEAT;
      const age = i => (((t - i * BEAT) % T) + T) % T;
      plateau.rotation.y = -(Math.PI / 2) * (b - 1 + inOutCubic(seg(tau, 0, TURN)));

      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.85));
      const off = [0, 1, 2].map(j => lerp(CAM.off[j], CAM.haut[j], k)), L = [0, 1, 2].map(j => lerp(CAM.look[j], CAM.lookHaut[j], k));
      camera.position.set(L[0] + off[0], L[1] + off[1] + 0.1 * Math.sin(TAU * t / T), L[2] + off[2]);
      camera.lookAt(L[0], L[1], L[2]);

      // 0. le code s'écrit ; derrière, l'écran se vide
      { const a = age(0), p = seg(a, 1.0, 3.75), vide = 1 - smooth(seg(a, 9, 9.5));
        let acc = 0, cx = LX, cy = LY;
        LIGNES.forEach(([Ln, ind], j) => {
          const f = Math.min(1, Math.max(0, (p * TOTAL - acc) / Ln)) * vide; acc += Ln;
          lignes[j].visible = f > 0.002; lignes[j].scale.x = Math.max(0.002, f);
          if (f > 0 || j === 0) { cx = LX + ind + Ln * f + 0.02; cy = LY - j * LP; }
        });
        curseur.position.set(cx, cy, 0.034);
        curseur.visible = (p > 0 && p < 1) || Math.sin(TAU * a / 0.9) > 0;
        const frappe = p * 30, n = Math.floor(frappe), enf = p > 0 && p < 1 ? Math.sin(Math.PI * (frappe - n)) : 0, qui = Math.floor(hash(n) * KX * KZ);
        for (let i = 0; i < KX * KZ; i++) {
          M.compose(V.set((i % KX - (KX - 1) / 2) * 0.064, 0.036 - (i === qui ? 0.011 * enf : 0), 1.37 + (Math.floor(i / KX) - 1) * 0.07), Q, S);
          touches.setMatrixAt(i, M);
        }
        touches.instanceMatrix.needsUpdate = true; }

      // 1. le modèle sort du nuage et descend dans l'armoire
      { const a = age(1), [nx, ny, nz] = NUAGE;
        nuage.position.set(nx, ny + 0.03 * Math.sin(TAU * t / 8), nz);
        const e = smooth(seg(a, 0.9, 1.4)), v = inOutCubic(seg(a, 1.4, 2.3)), d = outCubic(seg(a, 2.3, 3.05));
        const haut = ny - 0.34, repos = AS + MH / 2 + 0.002;
        modele.position.set(lerp(nx, ARM[0], v), lerp(lerp(ny - 0.05, haut, e) - 0.06 * Math.sin(Math.PI * v), repos, d), lerp(nz, ARM[1], v));
        modele.rotation.y = 0.5 * (1 - v);
        const s = lerp(0.25, 1, e) * (1 - smooth(seg(a, 9.6, 10.2)));
        modele.visible = a >= 0.9 && s > 0.01; modele.scale.setScalar(Math.max(0.01, s));
        const pose = smooth(seg(a, 2.95, 3.2)) * (1 - smooth(seg(a, 9.6, 10.2)));
        diode.emissiveIntensity = 0.15 + 1.3 * pose; lampe.intensity = 0.35 + 0.5 * pose;
        orArm.emissiveIntensity = 0.22 + 0.5 * Math.sin(Math.PI * seg(a, 3.0, 3.9)); }

      // 2. le cube monte l'escalier
      { const c = cube(age(2));
        pied.position.set(c.x, c.y, EZ); pied.scale.set(1 + (1 - c.sy) * 0.5, c.sy, 1 + (1 - c.sy) * 0.5);
        de.position.y = CUBE / 2; de.rotation.set(0, c.spin * Math.PI / 2, c.q * Math.PI / 2); }

      // 3. la bille à la fourche
      { const a = age(3), o = bille(a);
        boule.position.set(o.x, HC + RB - o.bas * (2 * RB + HC + 0.02), o.z);
        boule.visible = o.bas < 0.999;
        lame.rotation.y = -aiguille(a); }
    },
  };
}
