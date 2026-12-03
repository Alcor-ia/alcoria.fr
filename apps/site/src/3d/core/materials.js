// Named materials in the Alcoria palette. mat('encre') returns a new material each call.
// Override anything: mat('verre', { color: '#e9c46a', roughness: .3 }).
import * as THREE from 'three';
import { palette as P } from './brand.js';

const defs = {
  // satin lacquer, like a printed/painted object
  encre:  () => new THREE.MeshPhysicalMaterial({ color: P.encre, roughness: 0.42, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.35 }),
  gris:   () => new THREE.MeshPhysicalMaterial({ color: P.gris, roughness: 0.55, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
  papier: () => new THREE.MeshPhysicalMaterial({ color: P.papier, roughness: 0.7, metalness: 0, sheen: 0.4, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff') }),
  grisInv:() => new THREE.MeshPhysicalMaterial({ color: P.grisInv, roughness: 0.6, metalness: 0 }),
  // metals
  or:     () => new THREE.MeshPhysicalMaterial({ color: P.or, roughness: 0.28, metalness: 1, clearcoat: 0.2 }),
  orBrosse: () => new THREE.MeshPhysicalMaterial({ color: P.or, roughness: 0.48, metalness: 1 }),
  orPale: () => new THREE.MeshPhysicalMaterial({ color: P.orPale, roughness: 0.5, metalness: 0.15, clearcoat: 0.5 }),
  chrome: () => new THREE.MeshPhysicalMaterial({ color: '#d9d8d4', roughness: 0.12, metalness: 1 }),
  // glass (needs an environment map, which the stage provides)
  verre:  () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.06, metalness: 0, transmission: 1, thickness: 0.35, ior: 1.45, attenuationColor: new THREE.Color(P.orPale), attenuationDistance: 1.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
  verreDepoli: () => new THREE.MeshPhysicalMaterial({ color: '#e6e8ef', roughness: 0.38, metalness: 0, transmission: 1, thickness: 0.4, ior: 1.4, attenuationColor: new THREE.Color('#8a93b8'), attenuationDistance: 0.9 }),
  // self-lit, ignores lights (good for the star glow with bloom)
  lumiere: () => new THREE.MeshBasicMaterial({ color: new THREE.Color(P.or).multiplyScalar(3), toneMapped: false }),
};

export const materialNames = Object.keys(defs);

export function mat(name, overrides = {}) {
  const f = defs[name];
  if (!f) throw new Error(`Unknown material "${name}". Known: ${materialNames.join(', ')}`);
  const m = f();
  for (const [k, v] of Object.entries(overrides)) {
    if (m[k] && m[k].isColor) m[k].set(v); else m[k] = v;
  }
  return m;
}

/** Ready-made blade pairs [blade 0 & 2, blade 1 & 3]. */
export const pairs = {
  papier: () => [mat('encre'), mat('gris')],       // logo on light ground (charte main)
  nuit:   () => [mat('papier'), mat('grisInv')],   // inverted logo on night
  or:     () => [mat('or'), mat('orBrosse', { color: '#b8913f' })], // night-and-gold, two golds
  verre:  () => [mat('verre'), mat('verreDepoli')],
  chrome: () => [mat('chrome'), mat('encre')],
};
