// Reusable visual helpers: glows, the central star as a light source, gradient backdrops, guide lines.
import * as THREE from 'three';
import { starShape } from './logo.js';
import { palette } from './brand.js';

function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  r.addColorStop(0, inner); r.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.45)')); r.addColorStop(1, outer);
  g.fillStyle = r; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Soft round glow (additive sprite). glow.material.opacity to animate. */
export function glow({ color = palette.or, size = 3, opacity = 1 } = {}) {
  const m = new THREE.SpriteMaterial({ map: radialTexture(), color: new THREE.Color(color), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); return s;
}

/** The negative-space star of the symbol as a flat self-lit mesh. Place it just behind the blades (z ≈ -0.1). */
export function starLight({ color = palette.or, intensity = 3, scale = 1 } = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(starShape(), 1), m);
  mesh.scale.setScalar(scale);
  mesh.setIntensity = (k, op = 1) => { m.color.set(color).multiplyScalar(k); m.opacity = op; };
  return mesh;
}

/** Big inside-out sphere with a vertical gradient: a backdrop that also feeds glass refraction. */
export function gradientDome({ top = '#1a2450', bottom = palette.nuit, radius = 60, exponent = 0.8 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) }, e: { value: exponent } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; uniform float e; varying vec3 vP; void main(){ float h = pow(clamp(vP.y*.5+.5,0.,1.), e); gl_FragColor = vec4(mix(bottom, top, h), 1.);\n#include <colorspace_fragment>\n}',
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat); m.renderOrder = -1; return m;
}

/** Thin straight segments (guides, construction lines). points: [[x,y,z],[x,y,z]] pairs. */
export function lines(pairs, { color = palette.or, opacity = 0.6 } = {}) {
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pairs.flat(2), 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}
