// Aides partagées des scènes marque-conseil-* : le symbole debout sur le sol, traité comme un petit
// solide lourd. Tous les appuis sont exacts : quand il penche, il pivote sur le coin qui touche le sol
// (pas de glissement), quand il saute il retombe sur une arête et encaisse (pales qui s'écartent un
// instant, petit roulis amorti). Tout est fonction de t.
import * as THREE from 'three';
import { toCreasedNormals, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bladeFrame } from '../core/logo.js';
import { fusedGeometry } from '../core/fused.js';

export const DEG = Math.PI / 180, Q = Math.PI / 2;
export const FLAT = -14 * DEG;                    // tourné pour qu'une arête droite repose à plat
const clamp01 = x => Math.min(1, Math.max(0, x));
const sg = (t, a, b) => clamp01((t - a) / (b - a));

function outline(n = 40) {
  const pts = [];
  for (let k = 0; k < 4; k++) {
    const f = bladeFrame(k), c = f.corner, R = f.radius;
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = f.a0 + (f.a1 - f.a0) * s;
      pts.push([c.x + R * Math.cos(a), c.y + R * Math.sin(a)]);
      pts.push([c.x + R * s * Math.cos(f.a0), c.y + R * s * Math.sin(f.a0)]);
      pts.push([c.x + R * s * Math.cos(f.a1), c.y + R * s * Math.sin(f.a1)]);
    }
  }
  return pts;
}
const PTS = outline();
/** point le plus bas du symbole tourné de th : hauteur du centre au-dessus du sol + ce point (repère logo) */
export function low(th) {
  const c = Math.cos(th), s = Math.sin(th);
  let y = -1e9, bx = 0, by = 0;
  for (const [px, py] of PTS) { const v = -(s * px + c * py); if (v > y) { y = v; bx = px; by = py; } }
  return { y, px: bx, py: by };
}
export const H0 = low(FLAT).y;
/** penché de a (rad) depuis la pose à plat, en pivotant sur le coin d'appui : décalage x et hauteur du centre */
export function rock(a) {
  const th = FLAT + a, L = low(th);
  const c0 = Math.cos(FLAT), s0 = Math.sin(FLAT), c = Math.cos(th), s = Math.sin(th);
  return { dx: (c0 * L.px - s0 * L.py) - (c * L.px - s * L.py), y: L.y };
}

/**
 * Un personnage-symbole. events (triés par t), en unités monde :
 *   { type:'hop', t, d, dx, h, q }   saut balistique de durée d, q quarts de tour (négatif = sens horaire)
 *   { type:'rock', t, d, fn }        fn(tau) -> angle de penché (rad), en appui
 * at(t) -> { x, y, th, puff }
 */
export function makeActor({ x0 = 0, scale = 1, events = [], ant = 0.28, antDeg = 7 }) {
  return function at(t) {
    let x = x0, qn = 0, a = 0, puff = 0, air = null;
    for (const e of events) {
      if (e.type === 'rock') { if (t >= e.t && t <= e.t + e.d) a += e.fn(t - e.t); continue; }
      const sgn = Math.sign(e.q) || -1, an = e.ant ?? ant;
      if (t < e.t - an) continue;
      if (t < e.t) { const v = (t - (e.t - an)) / an; a += -sgn * (e.antDeg ?? antDeg) * DEG * Math.sin(Math.PI * v) ** 1.5; }
      else if (t < e.t + e.d) air = e;
      else {
        x += e.dx; qn += e.q;
        const tau = t - (e.t + e.d), k = e.land ?? 1;
        a += sgn * k * 5.5 * DEG * Math.exp(-7.5 * tau) * Math.abs(Math.sin(11.5 * tau));
        puff += k * Math.min(1, tau / 0.045) * Math.exp(-6.5 * tau) * (0.62 + 0.38 * Math.cos(17 * tau));
      }
    }
    if (air) {
      const u = (t - air.t) / air.d;
      const th = FLAT + (qn + air.q * sg(u, 0.1, 0.9)) * Q;
      const y = Math.max(H0 + (4 * air.h * u * (1 - u)) / scale, low(th).y);
      return { x: x + air.dx * u, y: y * scale, th, puff: 0.45 * Math.sin(Math.PI * u) ** 3 };
    }
    const r = rock(a);
    return { x: x + r.dx * scale, y: r.y * scale, th: FLAT + qn * Q + a, puff };
  };
}

export function pose(logo, p, scale = 1, z = 0, spread = 0.085) {
  logo.group.position.set(p.x, p.y, z);
  logo.group.rotation.z = p.th;
  logo.group.scale.setScalar(scale);
  for (const b of logo.blades) b.root.position.copy(b.home).addScaledVector(b.radial, spread * p.puff);
}

/** lumière principale + caméra qui suivent un point (dx) : ombres stables pendant un travelling */
export function followRig({ stage, camera, scene }, { look = [0, 1, 0], camOffset = [0, 3, 12], lightOffset = [-4, 8, 5], intensity = 2.3, area = 7, mapSize = 2048 } = {}) {
  const key = stage.keyLight({ position: lightOffset, intensity, area, mapSize });
  key.shadow.camera.far = 40; key.shadow.camera.updateProjectionMatrix();
  scene.add(key.target);
  const follow = dx => {
    camera.position.set(look[0] + camOffset[0] + dx, look[1] + camOffset[1], look[2] + camOffset[2]);
    camera.lookAt(look[0] + dx, look[1], look[2]);
    key.position.set(look[0] + lightOffset[0] + dx, lightOffset[1], look[2] + lightOffset[2]);
    key.target.position.set(look[0] + dx, 0, look[2]); key.target.updateMatrixWorld();
  };
  follow.key = key;
  return follow;
}

// ---------------------------------------------------------------------------------------------
// Finition « pro » (déc. 2026) : le symbole comme un objet laqué, des blocs dessinés, des ombres douces.
// Rien ici ne change la silhouette du symbole : même union des quatre pales, même extrusion ; seuls
// le congé d'arête (plus rond, lissé) et la matière changent.

const symGeoCache = new Map();
/**
 * Géométrie du symbole d'un seul tenant avec un vrai congé d'arête : les normales sont lissées sur le
 * congé et le long des arcs (reflets continus, sans facettes), les deux faces restent parfaitement planes.
 */
export function symbolGeometry({ depth = 0.17, bevel = 0.034, bevelSegments = 5, steps = 96 } = {}) {
  const key = [depth, bevel, bevelSegments, steps].join(':');
  if (symGeoCache.has(key)) return symGeoCache.get(key);
  const raw = fusedGeometry([0, 1, 2, 3], { depth, bevel, bevelSegments, steps });
  const flat = raw.getAttribute('normal').array.slice();      // normales par facette (géométrie non indexée)
  const g = toCreasedNormals(raw, 38 * DEG);
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i += 3) {
    if (Math.abs(flat[i * 3 + 2]) > 0.9995) for (let k = 0; k < 3; k++) n.setXYZ(i + k, 0, 0, Math.sign(flat[i * 3 + 2]));
  }
  n.needsUpdate = true;
  symGeoCache.set(key, g);
  return g;
}

/** Matières du symbole. Mêmes couleurs de charte, rendu plus riche. */
export const finish = {
  // laque noire : encre de la charte sous un vernis tendu, reflets nets sur les congés
  laque: (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#151514', roughness: 0.45, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.5, ...o }),
  // or poli satiné (sur nuit)
  or: (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#e9c46a', roughness: 0.24, metalness: 1, envMapIntensity: 1.5, ...o }),
  // céramique papier émaillée mate (les petits symboles sur nuit)
  ceramique: (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#efede8', roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.35, sheen: 0.3, sheenRoughness: 0.8, envMapIntensity: 0.9, ...o }),
  // plâtre / céramique mate des objets de décor
  platre: (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.82, metalness: 0, ...o }),
};

/** Habille un symbole créé par createSolidLogo : congé lissé + matière. Renvoie le logo. */
export function dress(logo, material, geoOpts = {}) {
  logo.solid.geometry.dispose();
  logo.solid.geometry = symbolGeometry(geoOpts);
  if (material) logo.solid.material = material;
  return logo;
}

/**
 * Bloc de décor aux vraies dimensions (congé constant). `joints` : hauteurs (0..1) de fines gorges
 * horizontales, comme un objet tourné en deux pièces : un détail discret qui accroche l'ombre.
 * Origine au centre du volume total.
 */
export function blockGeometry(w, h, d, { r = 0.045, joints = [], gap = 0.022, inset = 0.035, seg = 4 } = {}) {
  const rr = Math.min(r, w / 2.4, d / 2.4);
  const cuts = [0, ...joints.map(j => j * h), h], parts = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i] + (i ? gap / 2 : 0), b = cuts[i + 1] - (i < cuts.length - 2 ? gap / 2 : 0);
    const g = new RoundedBoxGeometry(w, b - a, d, seg, Math.min(rr, (b - a) / 2.4));
    g.translate(0, (a + b) / 2 - h / 2, 0); parts.push(g);
  }
  for (const j of joints) { const g = new RoundedBoxGeometry(w - 2 * inset, gap * 3, d - 2 * inset, 1, 0.004); g.translate(0, j * h - h / 2, 0); parts.push(g); }
  return parts.length === 1 ? parts[0] : mergeGeometries(parts);
}

/** Ombres douces (pénombre large, 17 lectures) : à appeler une fois dans setup(). */
export function softShadows(ctx, light, { radius = 3.2, mapSize = 2048 } = {}) {
  const renderer = ctx.renderer ?? ctx.stage?.renderer;
  if (renderer) { renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.needsUpdate = true; }
  light.shadow.mapSize.set(mapSize, mapSize); light.shadow.radius = radius;
  if (light.shadow.map) { light.shadow.map.dispose(); light.shadow.map = null; }
}
