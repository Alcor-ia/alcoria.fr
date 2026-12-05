// LA PAGE INTROUVABLE (page 404). Un fichier à fiches de plâtre clair, le symbole d'or floqué sur sa face
// avant : un des petits outils d'Alcoria. Une vague parcourt les fiches, comme un doigt qui les feuillette ;
// elle s'arrête sur une place vide, la fiche qui manque. Les deux voisines se penchent vers le trou, le
// symbole s'allume. Alors toutes les fiches s'envolent en tourbillon au-dessus du bac, cherchent encore,
// tournent, puis retombent une à une à leur place. La place reste vide : la page n'existe pas.
// Règles du site (.claude/rules/site.md) : outils tangibles en plâtre, symbole floqué en or, ni boîte
// noire, ni humain. Tom, 5 décembre 2026 : « sur la 404 fais une animation de fou ».
//
// Boucle parfaite : chaque fiche ne dépend que de t ; au début comme à la fin, toutes sont à leur place.
// Les fiches et leurs onglets sont 2 InstancedMesh.
import * as THREE from 'three';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows } from './_marque-conseil-kit.js';

export const meta = {
  title: 'La page introuvable : le fichier cherche la fiche qui manque',
  section: '404',
  duration: 8,
  loop: true,
  poster: 4.6,                                          // les fiches tournent au-dessus du bac
  stage: { ...look('papier', { fogNear: 30, fogFar: 70 }), fov: 20, exposure: 0.95, envIntensity: 0.5,
    post: { ao: { radius: 0.45, intensity: 1.05 }, vignette: 0.2, grain: 0.028 } },
};

const N = 25, G = 16;                                   // fiches (places : N + 1, la place G est vide)
const PAS = 0.082, W = (N + 1) * PAS + 0.16;            // pas entre fiches, longueur du bac
const D = 0.66, H = 0.3, T = 0.045, Y0 = 0.045;         // bac : profondeur, hauteur des parois, épaisseur, fond
const FT = 0.012, FH = 0.46, FD = D - 2 * T - 0.05;     // fiche : épaisseur, hauteur, largeur
const R = 1.25, YT = 0.95;                               // le tourbillon : rayon, hauteur du bas
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22, ...o });
const bump = (x, c, w) => { const u = (x - c) / w; return Math.abs(u) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * u) : 0; };

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -9, radius: 6, width: 140 }));

  // lumière : clé chaude haute, ciel doux, contre-jour froid, un reflet bas sur l'or
  const key = new THREE.DirectionalLight('#fff1dd', 3.1);
  key.position.set(-5.5, 10, 3.5); key.target.position.set(0, 0.6, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.2, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.38);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.55); rim.position.set(5, 3.5, -6);
  const glint = new THREE.SpotLight('#ffffff', 0.45, 0, 0.5, 1, 0);
  glint.position.set(2.5, 1.2, 6.5); glint.target.position.set(0, 0.2, D / 2);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const at = (g, x, y, z) => { g.translate(x, y, z); return g; };

  // le bac : un fond et quatre parois, et un petit socle
  const platre = finish.platre('#d8d1c5', { roughness: 0.8 });
  add(at(blockGeometry(W, Y0, D, { r: 0.018 }), 0, Y0 / 2, 0), platre);
  add(at(blockGeometry(W, H, T, { r: 0.016 }), 0, H / 2, D / 2 - T / 2), platre);
  add(at(blockGeometry(W, H, T, { r: 0.016 }), 0, H / 2, -D / 2 + T / 2), platre);
  add(at(blockGeometry(T, H, D, { r: 0.016 }), W / 2 - T / 2, H / 2, 0), platre);
  add(at(blockGeometry(T, H, D, { r: 0.016 }), -W / 2 + T / 2, H / 2, 0), platre);
  add(at(blockGeometry(W + 0.5, 0.025, D + 0.5, { r: 0.012 }), 0, -0.0125 + 0.001, 0), finish.platre('#e4e0d8', { roughness: 0.85 }));

  // le symbole d'or floqué sur la face avant
  const orMat = or();
  const logo = flocage({ size: 0.11, material: orMat });
  logo.rotation.x = Math.PI / 2; logo.position.set(0, H * 0.5, D / 2); scene.add(logo);

  // les fiches et leurs onglets
  const papier = new THREE.MeshPhysicalMaterial({ color: '#f5f2eb', roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 });
  const fiches = new THREE.InstancedMesh(blockGeometry(FT, FH, FD, { r: 0.004, seg: 1 }), papier, N);
  const onglets = new THREE.InstancedMesh(blockGeometry(FT * 1.02, 0.06, 0.13, { r: 0.004, seg: 1 }), finish.platre('#cfc7b9', { roughness: 0.74 }), N);
  for (const m of [fiches, onglets]) { m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }

  // chaque fiche : sa place (on saute la place G), son onglet, sa place dans le tourbillon
  const places = [...Array(N + 1).keys()].filter(k => k !== G);
  const cards = places.map((k, i) => ({
    i, k, x: -W / 2 + 0.08 + PAS / 2 + k * PAS,
    tab: [-0.17, 0, 0.17][(k * 2) % 3], h: FH,
    th0: (i / N) * TAU * 1.35, yh: YT + 0.95 * (i / (N - 1)),
    up: 3.05 + 0.025 * i, down: 5.5 + 0.05 * i,
  }));
  const ext = cards.length;

  const M = new THREE.Matrix4(), Mt = new THREE.Matrix4(), P = new THREE.Vector3(), Pr = new THREE.Vector3(), Ph = new THREE.Vector3();
  const Qr = new THREE.Quaternion(), Qh = new THREE.Quaternion(), Qx = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1);
  const TAB = new THREE.Matrix4();
  const Tn = meta.duration;

  return {
    update(time) {
      const t = ((time % Tn) + Tn) % Tn;

      // caméra : trois quarts face, un lent balancement ; elle recule et monte pendant le tourbillon
      const vol = smooth(seg(t, 2.9, 3.8)) * (1 - smooth(seg(t, 5.9, 7.4)));
      const narrow = smooth(seg(16 / 9 - camera.aspect, 0, 0.9));
      const a = 0.34 + 0.1 * Math.sin(TAU * t / Tn), dist = 5.9 + 2.3 * vol + 3.6 * narrow;
      camera.position.set(dist * Math.sin(a), 1.9 + 1.0 * vol + 1.0 * narrow, dist * Math.cos(a));
      camera.lookAt(0, 0.3 + 1.0 * vol, 0);

      // la vague : un front qui parcourt les places de 0 à G, de plus en plus lent, puis s'arrête au trou
      const front = G * (1 - Math.pow(1 - smooth(seg(t, 0.25, 2.35)), 1.6));
      const trouve = smooth(seg(t, 2.2, 2.55)) * (1 - smooth(seg(t, 2.95, 3.2)));
      orMat.emissiveIntensity = 0.22 + 0.9 * bump(t, 2.6, 0.45) + 0.5 * vol * (0.5 + 0.5 * Math.sin(t * 9));

      for (const c of cards) {
        // au repos dans le bac
        let lean = 0;
        if (t < 3.2) {
          lean = -0.85 * bump(c.k, front, 3.2) * (1 - smooth(seg(t, 2.3, 2.6)));              // la vague les couche vers la gauche
          if (c.k === G - 1) lean += 0.34 * trouve + 0.03 * Math.sin(t * 38) * trouve;           // les voisines se penchent vers le trou
          if (c.k === G + 1) lean -= 0.34 * trouve + 0.03 * Math.sin(t * 41) * trouve;
          if (Math.abs(c.k - G) === 2) lean += Math.sign(G - c.k) * 0.12 * trouve;
        }
        // pivot au pied de la fiche : la fiche penche autour de son arête basse
        Pr.set(c.x - Math.sin(lean) * c.h / 2, Y0 + Math.cos(lean) * c.h / 2, 0);
        Qr.setFromEuler(E.set(0, 0, lean));

        // dans le tourbillon
        const u = smoother(seg(t, c.up, c.up + 0.75)), v = smoother(seg(t, c.down, c.down + 0.7));
        const e = u * (1 - v);
        if (e > 0) {
          const tv = t - 3.0;
          const th = c.th0 + 1.9 * tv + 0.35 * tv * tv * (1 - smooth(seg(t, 5.0, 6.5)));
          const r = R * (0.75 + 0.25 * Math.sin(c.i * 1.7 + t * 2.2));
          Ph.set(r * Math.cos(th), c.yh + 0.12 * Math.sin(t * 3.1 + c.i), r * Math.sin(th) * 0.8);
          Qh.setFromEuler(E.set(0.35 * Math.sin(t * 2.6 + c.i), -th + Math.PI / 2, 0.25 * Math.cos(t * 3.3 + c.i * 0.7)));
          Qx.setFromAxisAngle(new THREE.Vector3(0, 0, 1), TAU * smoother(seg(t, c.up + 0.2, c.up + 1.6)));   // un tour sur elle-même
          Qh.multiply(Qx);
          P.lerpVectors(Pr, Ph, e); P.y += 0.55 * Math.sin(Math.PI * e) * (u < 1 ? 1 : 0.4);
          Qr.slerp(Qh, e);
          // en retombant, un petit rebond dans le bac
        } else P.copy(Pr);
        const land = v > 0 && v < 1 ? 0 : bump(t, c.down + 0.74, 0.12);
        S.set(1 + 0.04 * land, 1 - 0.08 * land, 1);
        if (land) P.y -= 0.04 * land * c.h;
        M.compose(P, Qr, S);
        fiches.setMatrixAt(c.i, M);
        TAB.makeTranslation(0, c.h / 2 + 0.03, c.tab);
        Mt.multiplyMatrices(M, TAB);
        onglets.setMatrixAt(c.i, Mt);
      }
      fiches.count = onglets.count = ext;
      fiches.instanceMatrix.needsUpdate = onglets.instanceMatrix.needsUpdate = true;
    },
  };
}
