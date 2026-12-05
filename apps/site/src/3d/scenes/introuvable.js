// LA PAGE INTROUVABLE (page 404) — un endroit perdu. Une plaine de papier vide, à perte de vue. Au milieu,
// un seul poteau indicateur de plâtre : ses trois flèches, sans rien d'écrit, tournent lentement chacune de
// son côté et ne montrent jamais la même direction. Autour, un petit classeur de plâtre, floqué du symbole
// d'or sur ses deux faces (un document d'Alcoria sorti de sa bibliothèque), tourne en rond : il avance,
// ralentit, regarde à gauche puis à droite, repart. Derrière lui, sa trace en pointillés fait presque le
// tour du poteau et s'efface avant qu'il ne la rejoigne : il repasse toujours au même endroit.
//
// Demande de Tom, 5 décembre 2026 : « sur la 404 fais une animation de fou », puis, sur la première version
// (un fichier dont les fiches s'envolaient) : « l'animation 3D est bizarre, y'a du clipping entre les
// documents [...] le but de la 404 c'est de montrer un endroit PERDU donc quand l'utilisateur arrive il doit
// voir une frame d'un truc "PERDU" comme lui qui arrive sur cette page. Y'a pas de rangement ni rien vu
// qu'il est perdu ? ». Donc : rien de rangé, peu d'objets, très espacés, et dès la première image on lit
// « perdu » (le poteau aux flèches qui se contredisent, le classeur seul, la trace en rond).
// Règles du site (.claude/rules/site.md) : outil tangible en plâtre clair, symbole floqué en or (l'or ne
// sert qu'à lui), ni boîte noire, ni centre unique, ni humain ; pas de texte.
//
// Rien ne se traverse, par construction :
// - le classeur reste à plus de 0,9 du poteau, et il est plus bas (0,42) que la flèche la plus basse (1,05) ;
// - les trois flèches tournent chacune à sa hauteur, sur sa propre bague, séparées par une entretoise ;
// - un pointillé n'apparaît que loin derrière le classeur (plus de 0,3) et disparaît bien avant son retour ;
// - le chemin est une courbe fermée simple (il ne se croise pas).
//
// Boucle parfaite de 12 s : un tour du classeur, un tour de deux flèches ; tout est fonction de t.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows } from './_marque-conseil-kit.js';

export const meta = {
  title: 'La page introuvable : un classeur perdu tourne en rond',
  section: '404',
  duration: 12,
  loop: true,
  poster: 0,                                            // la toute première image : le classeur à l'arrêt, de face, regarde de côté ; les flèches se contredisent
  stage: { ...look('papier', { fogNear: 20, fogFar: 64 }), fov: 17, exposure: 0.95, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.05 }, vignette: 0.24, grain: 0.028 } },
};

// --- le chemin : une courbe fermée simple autour du poteau, un peu cabossée (il ne marche pas droit)
const R0 = 1.42, OVALE = 0.84, TH0 = 0.95;
export function chemin(s, out = new THREE.Vector3()) {
  const th = TH0 + TAU * s, r = R0 * (1 + 0.12 * Math.sin(2 * th + 0.6) + 0.07 * Math.sin(3 * th - 1.1));
  return out.set(r * Math.cos(th), 0, r * Math.sin(th) * OVALE);
}
// l'avancée du classeur : trois ralentis par tour (presque à l'arrêt), où il regarde autour de lui
const ARRETS = [0, 1 / 3, 2 / 3], REGARD = [0.95, -0.8, 0.85], FENETRE = 0.09;
export const avance = u => u - 0.93 * Math.sin(TAU * 3 * u) / (TAU * 3);
export function regard(u) {
  let a = 0;
  ARRETS.forEach((c, j) => {
    let x = u - c; x -= Math.round(x); x /= FENETRE;
    if (Math.abs(x) < 1) a += REGARD[j] * Math.sin(Math.PI * x) * Math.cos(Math.PI * x / 2) ** 2;
  });
  return a;
}
// la trace : N places de pointillé ; chacune se voit quand le classeur l'a dépassée de AGE[0]..AGE[3] de tour
export const NT = 56, AGE = [0.045, 0.075, 0.72, 0.8];
export const trace = (sCarte, i) => { const a = (((sCarte - i / NT) % 1) + 1) % 1; return smooth(seg(a, AGE[0], AGE[1])) * (1 - smooth(seg(a, AGE[2], AGE[3]))); };

// le classeur : épaisseur, hauteur, longueur (il avance le dos en avant)
export const CW = 0.12, CH = 0.42, CD = 0.32;
// le poteau : hauteurs des trois bagues tournantes, longueur de chaque flèche
const PR = 0.045, HUB = 0.24, BAGUES = [1.05, 1.34, 1.63], LONG = [0.8, 0.66, 0.74], FH = 0.19, FT = 0.036;
const or = (o = {}) => finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.24, ...o });

const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const merge = gs => mergeGeometries(gs.map(g => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h; }));

/** une flèche de poteau indicateur (pointe en +x, queue fendue), avec sa bague ; origine au bas de la bague */
function fleche(L) {
  const h = FH / 2, s = new THREE.Shape();
  s.moveTo(-0.2, -h); s.lineTo(L - 0.2, -h); s.lineTo(L, 0); s.lineTo(L - 0.2, h); s.lineTo(-0.2, h); s.lineTo(-0.13, 0); s.closePath();
  const b = 0.008, g = new THREE.ExtrudeGeometry(s, { depth: FT - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2 });
  at(g, 0, HUB / 2, -(FT - 2 * b) / 2);
  const bague = at(new THREE.CylinderGeometry(PR + 0.018, PR + 0.018, HUB, 40), 0, HUB / 2, 0);
  return merge([g, bague]);
}

// cadre large (vidéo 16:9 du téléphone) ; cadre étroit (colonne de droite) : la caméra monte et recule
const CAM = { look: [0.12, 0.62, 0.0], off: [2.9, 3.7, 11.4], lookHaut: [0.05, 0.55, -0.1], haut: [2.6, 7.6, 13.6] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  // la plaine : un sol qui file très loin et se fond dans le fond (pas de mur visible)
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -70, front: 40, radius: 24, width: 320, height: 60 }));

  // lumière : une clé chaude assez basse (les ombres s'allongent sur la plaine), ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-8.5, 6.2, 3.4); key.target.position.set(0.4, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.4);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, -7);
  const glint = new THREE.SpotLight('#ffffff', 0.4, 0, 0.5, 1, 0);
  glint.position.set(3.5, 1.4, 8); glint.target.position.set(0, 0.25, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // --- le poteau : un socle, un fût, puis trois bagues tournantes séparées par des entretoises, un chapeau
  const platre = finish.platre('#d9d3c8', { roughness: 0.8 });
  const JEU = 0.004;
  const fut = [at(new THREE.CylinderGeometry(0.2, 0.23, 0.05, 56), 0, 0.025, 0),
    at(new THREE.CylinderGeometry(PR, PR, BAGUES[0] - JEU - 0.05, 32), 0, (BAGUES[0] - JEU + 0.05) / 2, 0)];
  for (let i = 0; i < 2; i++) { const a = BAGUES[i] + HUB + JEU, b = BAGUES[i + 1] - JEU; fut.push(at(new THREE.CylinderGeometry(PR, PR, b - a, 32), 0, (a + b) / 2, 0)); }
  { const a = BAGUES[2] + HUB + JEU; fut.push(at(new THREE.CylinderGeometry(PR + 0.012, PR + 0.012, 0.05, 32), 0, a + 0.025, 0), at(new THREE.SphereGeometry(0.05, 28, 14), 0, a + 0.05 + 0.05, 0)); }
  add(merge(fut), platre);
  const fleches = BAGUES.map((y, i) => { const m = add(fleche(LONG[i]), finish.platre(['#e6e1d8', '#dcd6cb', '#e2ddd3'][i], { roughness: 0.78 })); m.position.y = y; return m; });

  // --- le classeur : dos rond à l'avant (étiquette, œillet), le symbole d'or floqué sur ses deux faces
  const carte = new THREE.Group(); scene.add(carte);
  add(at(blockGeometry(CW, CH, CD, { r: 0.016, seg: 3 }), 0, CH / 2, 0), finish.platre('#e4dfd5', { roughness: 0.76 }), carte);
  { const tag = at(new THREE.BoxGeometry(CW * 0.6, 0.085, 0.008), 0, CH * 0.68, CD / 2 + 0.004);
    const oeil = new THREE.CylinderGeometry(0.02, 0.02, 0.01, 20); oeil.rotateX(Math.PI / 2); at(oeil, 0, CH * 0.3, CD / 2 + 0.005);
    add(merge([tag, oeil]), finish.platre('#f7f4ee', { roughness: 0.7 }), carte).castShadow = false; }
  const orMat = or();
  [1, -1].forEach(c => { const f = flocage({ size: 0.085, material: orMat }); f.rotation.z = -c * Math.PI / 2; f.position.set(c * CW / 2, CH * 0.52, 0); carte.add(f); });

  // --- la trace : des pointillés posés sur le sol, le long du chemin
  const pt = new THREE.InstancedMesh(at(blockGeometry(0.1, 0.008, 0.044, { r: 0.004, seg: 1 }), 0, 0.0045, 0), finish.platre('#aaa293', { roughness: 0.9 }), NT);
  pt.castShadow = false; pt.receiveShadow = true; pt.frustumCulled = false; pt.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(pt);
  const P = new THREE.Vector3(), P2 = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
  const cap = s => { chemin(s - 0.002, P); chemin(s + 0.002, P2); return Math.atan2(P2.x - P.x, P2.z - P.z); };   // angle y qui met +z dans le sens de la marche
  const places = [...Array(NT).keys()].map(i => ({ p: chemin(i / NT).clone(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, cap(i / NT) - Math.PI / 2, 0)) }));

  // la boucle commence une demi-seconde après un ralenti : l'image 0 (celle de l'affiche) est déjà le classeur qui cherche
  const T = meta.duration, PHASE = 0.5;

  return {
    update(time) {
      const t = (((time + PHASE) % T) + T) % T, u = t / T, w = TAU * u;

      // caméra : un lent balancement autour de la plaine
      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.85));
      const off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * k), L = [0, 1, 2].map(j => CAM.look[j] + (CAM.lookHaut[j] - CAM.look[j]) * k);
      const a = 0.07 * Math.sin(w), ca = Math.cos(a), sa = Math.sin(a);
      camera.position.set(L[0] + off[0] * ca + off[2] * sa, L[1] + off[1] + 0.12 * Math.sin(2 * w), L[2] - off[0] * sa + off[2] * ca);
      camera.lookAt(L[0], L[1], L[2]);

      // les flèches : deux font un tour en sens contraires, la troisième hésite
      fleches[0].rotation.y = 0.55 + w + 0.25 * Math.sin(2 * w);
      fleches[1].rotation.y = 2.75 - w + 0.3 * Math.sin(3 * w + 1);
      fleches[2].rotation.y = -1.95 + 0.95 * Math.sin(2 * w + 0.8);

      // le classeur : il suit le chemin, ralentit, regarde autour de lui
      const s = avance(u);
      chemin(s, P);
      carte.position.set(P.x, 0.002, P.z);
      carte.rotation.y = cap(s) + regard(u);
      orMat.emissiveIntensity = 0.24 + 0.2 * Math.abs(regard(u));

      // la trace
      for (let i = 0; i < NT; i++) {
        const v = trace(s, i);
        M.compose(places[i].p, places[i].q, S.set(Math.max(1e-4, v), 1, Math.max(1e-4, v)));
        pt.setMatrixAt(i, M);
      }
      pt.instanceMatrix.needsUpdate = true;
    },
  };
}
