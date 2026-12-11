// Deux outils tangibles des scènes « vos données » (offre-donnees, modeles-locaux), floqués du petit
// symbole d'or. Tom, 5 décembre 2026 : « Je n'aime pas que ce soit tout le temps Alcoria représenté par
// une boîte noire […] Je préfère qu'on voie qu'on met plusieurs petits outils en place, et que le logo
// soit floqué sur des trucs qui existent. »
//   armoire()    l'IA installée chez vous : une armoire serveur en plâtre clair, grilles d'aération,
//                diodes, porte vitrée. Les dossiers entrent par une fente sur le côté, se posent sur une
//                étagère et le rayonnage monte d'un cran : on les voit se ranger derrière la vitre.
//   effaceuse()  l'anonymisation : deux joues de plâtre, un capot, un rouleau qui passe sur le dossier
//                et efface ses lignes.
// Tout est fonction de l'état passé à update() : les scènes restent des boucles parfaites.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finish, blockGeometry } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';

export const or = (o = {}) => finish.or({ color: '#e9ae38', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#fabb3c', emissiveIntensity: 0.22, ...o });

export function merge(gs) {
  return mergeGeometries(gs.map(g => { const h = g.index ? g.toNonIndexed() : g; if (h.hasAttribute('uv')) h.deleteAttribute('uv'); return h; }));
}
/** bloc arrondi entre deux coins */
export const box = (x0, x1, y0, y1, z0, z1, r = 0.01) => {
  const g = blockGeometry(x1 - x0, y1 - y0, z1 - z0, { r, seg: 2 }); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g;
};
/**
 * Un document rigide (long × épais) posé sur le lit d'un chemin échantillonné ({ L, n, pts, at }), dont le
 * dessus est le centre du chemin abaissé de épais / 2. Ses deux bouts suivent la corde, il se relève là où le
 * lit bombe sous lui : il ne traverse jamais une pente. Au-delà des extrémités, le lit continue tout droit.
 * Renvoie (s, out) -> out.p (centre), out.t (axe du document).
 */
export function poseSurLit({ L, n, pts, at }, long, epais) {
  const tmp = { p: null, t: new THREE.Vector3() }, q0 = new THREE.Vector3(), q1 = new THREE.Vector3(), q = new THREE.Vector3(), nr = new THREE.Vector3();
  const bed = (s, out) => {
    const e = s < 0 ? 0 : s > L ? n : -1;
    if (e < 0) { tmp.p = out; at(s, tmp); }
    else { const a = pts[e ? n - 1 : 0], b = pts[e ? n : 1]; out.subVectors(b, a).multiplyScalar((s - e / n * L) * n / L).add(pts[e]); }
    out.y -= epais / 2;
    return out;
  };
  return (s, out) => {
    bed(s - long / 2, q0); bed(s + long / 2, q1);
    out.t.subVectors(q1, q0).normalize();
    nr.set(0, 1, 0).addScaledVector(out.t, -out.t.y).normalize();
    let h = 0;
    for (let k = 1; k < 28; k++) h = Math.max(h, bed(s - long / 2 + long * k / 28, q).sub(q0).dot(nr));
    out.p.addVectors(q0, q1).multiplyScalar(0.5).addScaledVector(nr, h + epais / 2);
    return out;
  };
}

const mesh = (parent, geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

/**
 * L'armoire serveur, face vitrée vers +z, fente d'entrée sur la face -x.
 *   x, z : centre au sol ; y0 : sol ; w, d, h : dimensions ; yIn : dessus de l'étagère d'entrée (= dessous
 *   du dossier qui arrive) ; pitch : pas du rayonnage ; lv : niveaux visibles derrière la vitre ;
 *   slotW : largeur de la fente ; logo : demi-largeur du symbole floqué sur la porte.
 * update(fr, act) : fr = avancée (0..1) de la montée du rayonnage en cours, act = activité (0..1) des diodes.
 */
export function armoire(scene, { x, z, y0 = 0, w, d, h, yIn, pitch, lv = 3, slotW, slotH = 0.1, winBot, logo = 0.13, gold = or() }) {
  const T = 0.05, TD = 0.045, ST = 0.075;
  const X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2, ZD = Z1 - TD, YH = y0 + h;
  const winTop = yIn + pitch * lv, yFloor = yIn - 0.014, yCeil = winTop + 0.04;
  winBot = winBot ?? Math.max(y0 + 0.03, yFloor - 0.05);
  const g = new THREE.Group(); scene.add(g);

  // la caisse : socle, chapeau, flancs (la fente à gauche), fond plus sombre
  const caisse = [box(X0, X1, yCeil, YH, Z0, ZD, 0.03), box(X1 - T, X1, yFloor - 0.01, yCeil + 0.01, Z0, ZD),
    box(X0, X0 + T, yIn + slotH, yCeil + 0.01, Z0, ZD), box(X0, X0 + T, yFloor - 0.01, yIn + slotH + 0.01, Z0, z - slotW / 2),
    box(X0, X0 + T, yFloor - 0.01, yIn + slotH + 0.01, z + slotW / 2, ZD)];
  if (yFloor - y0 > 0.02) caisse.push(box(X0, X1, y0, yFloor, Z0, ZD, 0.03));
  // grilles d'aération : des fentes sur le flanc gauche, en haut, et sur le socle quand il est assez haut
  const vents = [];
  const nv = Math.max(3, Math.floor((YH - 0.08 - (yCeil + 0.06)) / 0.05));
  for (let i = 0; i < nv; i++) { const y = yCeil + 0.06 + i * 0.05; vents.push(box(X0 - 0.004, X0 + 0.01, y, y + 0.018, Z0 + 0.1, ZD - 0.1, 0.004)); }
  const platre = finish.platre('#efece6'), fond = finish.platre('#d3cdc2'), fente = finish.platre('#c2bbaf', { roughness: 0.9 });
  mesh(g, merge(caisse), platre);
  mesh(g, merge([box(X0 + 0.02, X1 - 0.02, yFloor - 0.01, yCeil + 0.01, Z0, Z0 + T, 0.004),
    // montants du rayonnage, juste derrière la vitre
    box(X0 + T, X0 + T + 0.022, yFloor, yCeil, ZD - 0.035, ZD - 0.012, 0.004), box(X1 - T - 0.022, X1 - T, yFloor, yCeil, ZD - 0.035, ZD - 0.012, 0.004)]), fond);

  // la porte : un cadre, une vitre, une poignée ; en haut, le symbole floqué, des fentes et des diodes
  const porte = [box(X0, X1, winTop, YH, ZD, Z1, 0.03), box(X0, X0 + ST, winBot, winTop + 0.01, ZD, Z1), box(X1 - ST, X1, winBot, winTop + 0.01, ZD, Z1)];
  if (winBot - y0 > 0.02) porte.push(box(X0, X1, y0, winBot + 0.01, ZD, Z1, 0.02));
  const yb = y0 + 0.05;
  const nb = Math.min(5, Math.floor((winBot - yb - 0.04) / 0.045)), yb0 = (yb + winBot) / 2 - (nb - 1) * 0.045 / 2 - 0.008;
  if (winBot - yb > 0.12) for (let i = 0; i < nb; i++) {
    const y = yb0 + i * 0.045; vents.push(box(X0 + 0.14, X1 - 0.14, y, y + 0.016, Z1 - 0.004, Z1 + 0.004, 0.004));
  }
  mesh(g, merge(porte), finish.platre('#f6f4ef', { roughness: 0.7 }));
  mesh(g, merge(vents), fente, false);
  const yl = (winTop + YH) / 2;
  mesh(g, box(X1 - ST * 0.5 - 0.012, X1 - ST * 0.5 + 0.012, (winBot + winTop) / 2 - 0.09, (winBot + winTop) / 2 + 0.09, Z1, Z1 + 0.025, 0.008), finish.platre('#d8d2c7'));
  const vitre = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.14, envMapIntensity: 1.4, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.05 });
  const pane = mesh(g, new THREE.BoxGeometry(w - 2 * ST + 0.01, winTop - winBot + 0.01, 0.006), vitre, false);
  pane.position.set(x, (winBot + winTop) / 2, ZD + 0.012); pane.receiveShadow = false;
  const fl = flocage({ size: logo, material: gold });
  fl.rotation.x = Math.PI / 2; fl.position.set(x - w * 0.08, yl, Z1); g.add(fl);
  // diodes : une verte (en marche), trois d'or qui s'allument quand un dossier se range
  const dx = X1 - ST - 0.03, dy = yl - 0.06;
  const vert = new THREE.MeshStandardMaterial({ color: '#7fc58e', emissive: '#5fd07a', emissiveIntensity: 0.9, roughness: 0.4 });
  const diode = new THREE.MeshStandardMaterial({ color: '#e7c675', emissive: '#f0c860', emissiveIntensity: 0.2, roughness: 0.4 });
  mesh(g, box(dx - 0.014, dx + 0.014, dy + 0.15, dy + 0.168, Z1, Z1 + 0.008, 0.004), vert, false);
  mesh(g, merge([0, 1, 2].map(i => box(dx - 0.014, dx + 0.014, dy + 0.1 - i * 0.04, dy + 0.118 - i * 0.04, Z1, Z1 + 0.008, 0.004))), diode, false);

  // une réglette de lumière sous le chapeau éclaire le rayonnage
  mesh(g, box(X0 + T + 0.03, X1 - T - 0.03, yCeil - 0.012, yCeil, ZD - 0.06, ZD - 0.035, 0.003),
    new THREE.MeshStandardMaterial({ color: '#fff8ea', emissive: '#fff3dc', emissiveIntensity: 1.2 }), false);
  const lamp = new THREE.PointLight('#fff2dc', 0.9, Math.max(w, h) * 0.9, 2);
  lamp.position.set(x, yCeil - 0.1, ZD - 0.12); g.add(lamp);

  // les étagères : un pas au-dessous de l'entrée (caché dans le socle) jusqu'à un pas au-dessus de la vitre
  const NS = lv + 2, iw = w - 2 * T - 0.016, id = ZD - (Z0 + T) - 0.012;
  const shelfGeo = merge([box(-iw / 2, iw / 2, -0.014, 0, -id / 2, id / 2, 0.004), box(-iw / 2, iw / 2, 0, 0.018, id / 2 - 0.016, id / 2, 0.004)]);
  const shelves = new THREE.InstancedMesh(shelfGeo, finish.platre('#e9e5dd'), NS);
  shelves.castShadow = true; shelves.receiveShadow = true; shelves.frustumCulled = false; g.add(shelves);
  const zc = (Z0 + T + ZD) / 2, M = new THREE.Matrix4();

  return {
    group: g, winTop, yFloor, yCeil, X0, X1, Z1, zc, gold,
    update(fr, act) {
      for (let j = 0; j < NS; j++) { M.makeTranslation(x, yIn + pitch * (j - 1 + fr), zc); shelves.setMatrixAt(j, M); }
      shelves.instanceMatrix.needsUpdate = true;
      diode.emissiveIntensity = 0.2 + 1.6 * act;
      gold.emissiveIntensity = 0.22 + 0.35 * act;
    },
  };
}

/**
 * La machine à effacer, posée sur un chemin de dossiers. Repère local : le dossier avance vers +x, la
 * machine est centrée sur x = 0 (la ligne de contact du rouleau). turn : rotation y du repère (le chemin
 * va vers -z : turn = PI/2). y : dessous des dossiers ; wd : largeur des dossiers ; top : dessus de leurs lignes.
 * update(angle, act) : angle du rouleau, activité (0..1) du symbole.
 */
export function effaceuse(scene, { x, z, y, turn = 0, wd, top, camTurn = 0, r = 0.068, gold = or() }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = turn; scene.add(g);
  const ya = top + r - 0.004, half = wd / 2 + 0.06, CT = 0.085, yt = ya + r + 0.11;
  const joues = [-1, 1].map(s => box(-0.19, 0.24, y - 0.012, ya + 0.012, s * half - (s > 0 ? 0 : CT), s * half + (s > 0 ? CT : 0), 0.025));
  // le capot couvre la moitié aval du rouleau : on voit le rouleau toucher le dossier qui arrive
  const capot = box(-0.02, 0.24, ya + 0.004, yt, -half - CT, half + CT, 0.035);
  mesh(g, merge([...joues, capot]), finish.platre('#e3dfd7'));
  const L = 2 * half - 0.01, ribs = [];
  const cyl = new THREE.CylinderGeometry(r, r, L, 40); cyl.rotateX(Math.PI / 2); ribs.push(cyl);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = new THREE.BoxGeometry(0.014, 0.014, L - 0.04); b.translate(Math.cos(a) * r, Math.sin(a) * r, 0); b.rotateZ(0); ribs.push(b); }
  const axe = new THREE.CylinderGeometry(0.022, 0.022, L + 2 * CT + 0.02, 16); axe.rotateX(Math.PI / 2); ribs.push(axe);
  const roller = mesh(g, merge(ribs), finish.platre('#c9c2b6', { roughness: 0.6 }));
  roller.position.set(0, ya, 0);
  const fl = flocage({ size: 0.1, material: gold, turn: camTurn - turn });
  fl.position.set(0.11, yt, 0); g.add(fl);
  return {
    group: g, gold, RIB: Math.PI / 4, r,
    update(angle, act) { roller.rotation.z = angle; gold.emissiveIntensity = 0.22 + 0.35 * act; },
  };
}
