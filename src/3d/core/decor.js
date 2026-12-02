// "Pro" studio decor: a seamless photo-studio cyclorama (floor curving into the wall), a soft
// three-light rig, rounded matte objects, and the post settings that make it look finished
// (ambient occlusion, vignette, fine grain, fog that melts the set into the background).
//
// Quick use, in meta:   stage: { ...look('papier') }       (or look('nuit'))
// and in setup():       const set = studio(ctx, { tone: 'papier', floorY: 0 });
//                       box(w, h, d, { tone: 'papier', shade: 1 })  -> rounded matte block
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { palette } from './brand.js';

/** World tones. Objects are slightly darker (papier) or lighter (nuit) than the ground so they read. */
export const tones = {
  papier: { bg: palette.papier, floor: '#e9e6df', objects: ['#e2ded6', '#d6d2c9', '#c9c5bb', '#b9b5ab'], hemiSky: '#ffffff', hemiGround: '#cfc9bd', key: '#fff6ea', rim: '#ffffff' },
  nuit:   { bg: palette.nuit,   floor: '#10172e', objects: ['#1a2140', '#20284a', '#283154', '#323b60'], hemiSky: '#5d6584', hemiGround: '#0a0f24', key: '#fff1d6', rim: '#b8c2e6' },
};

/** stage options for meta.stage (merge with your own: { ...look('papier'), fov: 20 }) */
export function look(tone = 'papier', { ao = true, fogNear = 14, fogFar = 46 } = {}) {
  const T = tones[tone];
  return {
    background: T.bg, exposure: tone === 'nuit' ? 1.0 : 0.95, envIntensity: tone === 'nuit' ? 0.7 : 0.5,
    fog: { color: T.bg, near: fogNear, far: fogFar },
    post: { ao: ao ? { radius: 0.6, intensity: tone === 'nuit' ? 0.8 : 1 } : false, vignette: tone === 'nuit' ? 0.38 : 0.22, grain: 0.03 },
  };
}

/** Seamless cyclorama: floor at floorY, curving up into a back wall at z = wallZ. Receives shadows. */
export function cyclorama({ tone = 'papier', color, floorY = 0, wallZ = -8, front = 30, width = 120, height = 30, radius = 5, segments = 48 } = {}) {
  const prof = []; // [y, z] from the front of the floor to the top of the wall
  prof.push([floorY, front]);
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI / 2;
    prof.push([floorY + radius - radius * Math.cos(a), wallZ + radius - radius * Math.sin(a)]);
  }
  prof.push([floorY + height, wallZ]);
  const pos = [], idx = [];
  prof.forEach(([y, z]) => { pos.push(-width / 2, y, z, width / 2, y, z); });
  for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: color ?? tones[tone].floor, roughness: 0.96, metalness: 0 }));
  m.receiveShadow = true; m.name = 'cyclorama';
  return m;
}

/** Soft three-light rig: key (soft shadows), hemisphere fill, rim from behind. Returns the lights.
 *  withKey: false when the scene already has its own moving key light (keeps only fill + rim). */
export function rig(scene, { tone = 'papier', withKey = true, key = [-4, 9, 6], target = [0, 0, 0], keyIntensity, area = 8, mapSize = 2048, rim = [5, 4, -8] } = {}) {
  const T = tones[tone];
  const k = new THREE.DirectionalLight(T.key, keyIntensity ?? (tone === 'nuit' ? 2.4 : 2.1));
  k.position.set(...key); k.target.position.set(...target);
  k.castShadow = true; k.shadow.mapSize.set(mapSize, mapSize); k.shadow.radius = 8; k.shadow.blurSamples = 16;
  k.shadow.bias = -0.0004; k.shadow.normalBias = 0.02;
  Object.assign(k.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.5, far: 60 });
  const h = new THREE.HemisphereLight(T.hemiSky, T.hemiGround, tone === 'nuit' ? 0.5 : 0.65);
  const r = new THREE.DirectionalLight(T.rim, tone === 'nuit' ? 1.6 : 0.8); r.position.set(...rim);
  if (withKey) scene.add(k, k.target);
  scene.add(h, r);
  return { key: withKey ? k : null, fill: h, rim: r };
}

/** Everything at once: cyclorama + light rig. ctx is the scene ctx. */
export function studio(ctx, opts = {}) {
  const cyc = cyclorama(opts); ctx.scene.add(cyc);
  const lights = rig(ctx.scene, opts);
  return { cyc, ...lights };
}

const boxGeoCache = new Map();
/** Unit rounded box (scale it), radius relative to the unit size. */
export function roundedBoxGeometry(r = 0.06, seg = 4) {
  const k = r + ':' + seg;
  if (!boxGeoCache.has(k)) boxGeoCache.set(k, new RoundedBoxGeometry(1, 1, 1, seg, r));
  return boxGeoCache.get(k);
}
/** Matte "object" material in the world tone. shade 0..3 = light..dark (papier) or dark..light (nuit). */
export function objectMaterial(tone = 'papier', shade = 1, overrides = {}) {
  return new THREE.MeshPhysicalMaterial({ color: tones[tone].objects[shade], roughness: 0.78, metalness: 0, clearcoat: 0.08, clearcoatRoughness: 0.6, sheen: 0.25, sheenRoughness: 0.9, ...overrides });
}
/** A rounded matte block with real dimensions (bevel stays even). */
export function box(w, h, d, { tone = 'papier', shade = 1, r = 0.035, material } = {}) {
  const g = new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
  const m = new THREE.Mesh(g, material ?? objectMaterial(tone, shade));
  m.castShadow = m.receiveShadow = true; return m;
}

/**
 * Retrofit an existing scene after its setup(): swaps sharp unit BoxGeometry for rounded ones
 * (radius `r`, kept small so non-uniform scales still look right), and turns flat
 * MeshStandard/Physical "paper" materials of objects into the matte object material.
 * Leaves the symbol (anything under a group named alcoria-symbol*) untouched.
 */
export function polish(scene, { r = 0.05, skip = () => false } = {}) {
  const symbolParts = new Set();
  scene.traverse(o => { if (/^alcoria-symbol/.test(o.name)) o.traverse(c => symbolParts.add(c)); });
  scene.traverse(o => {
    if (!o.isMesh || symbolParts.has(o) || skip(o)) return;
    const g = o.geometry;
    if (g?.type === 'BoxGeometry') {
      const p = g.parameters;
      if (Math.abs(p.width - 1) < 1e-6 && Math.abs(p.height - 1) < 1e-6 && Math.abs(p.depth - 1) < 1e-6) o.geometry = roundedBoxGeometry(r);
      else o.geometry = new RoundedBoxGeometry(p.width, p.height, p.depth, 4, Math.min(r, p.width / 2.2, p.height / 2.2, p.depth / 2.2));
    }
    const m = o.material;
    if (m && !Array.isArray(m) && (m.isMeshStandardMaterial) && m.metalness < 0.5 && !(m.transmission > 0)) {
      m.roughness = Math.max(m.roughness, 0.72);
      if (m.isMeshPhysicalMaterial) { m.sheen = Math.max(m.sheen || 0, 0.2); m.sheenRoughness = 0.9; }
    }
    if (o.isInstancedMesh === false) o.castShadow = o.castShadow || true;
  });
}
