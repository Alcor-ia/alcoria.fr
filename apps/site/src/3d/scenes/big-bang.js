// BIG BANG, "l'esprit étrange": a strange attractor drawn in ink on the paper of the page. A point appears from
// nowhere and starts to trace, then others elsewhere; each line never repeats itself, they speed up until they have
// woven a form nobody designed (a shell around a spindle), then gold thoughts run along it, quicker at every pass,
// and down the ink line that leaves its foot. Depth is an ink shade: what is far is thinner and greyer.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth } from '../core/ease.js';

export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (Les machines savent maintenant raisonner)', duration: 12, loop: true, poster: 10,
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier, zoom: .74 },
};

const T0 = .5, TISSE = 6.4, FIN = 11.1, DIST = 5.5, B = .8, HAUT = .32;
const DEPARTS = [0, 1, 1.7, 2.3, 2.8, 3.2, 3.5, 3.8, 4, 4.2, 4.4];
const N = 12000, H = .012;
const COULEUR = '\n#include <colorspace_fragment>\n';

export function setup({ scene, camera, renderer }) {
  scene.environment = null;
  const a = .95, b = .7, c = .6, d = 3.5, e = .25, f = .1;
  const F = ([x, y, z]) => [(z - b) * x - d * y, d * x + (z - b) * y, c + a * z - z * z * z / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x];
  const plus = (p, k, h) => [p[0] + k[0] * h, p[1] + k[1] * h, p[2] + k[2] * h];
  const pas = p => { const k1 = F(p), k2 = F(plus(p, k1, H / 2)), k3 = F(plus(p, k2, H / 2)), k4 = F(plus(p, k3, H)); return [0, 1, 2].map(i => p[i] + H / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); };

  const fp = [], ft = [], fc = [], fl = [], fi = [], tetes = [];
  let bas = 0;
  DEPARTS.forEach((depart, k) => {
    let p = [.1 + .07 * k, 0, .2];
    for (let i = 0; i < 600 + k * 2333; i++) p = pas(p);
    const pts = [], duree = TISSE - depart, E = Math.exp(B * duree) - 1;
    for (let i = 0; i <= N; i++) { pts.push(new THREE.Vector3(p[0], p[2] - .72, p[1])); p = pas(p); bas = Math.min(bas, p[2] - .72); }
    const ne = q => depart + Math.log(1 + q * E) / B;
    tetes.push({ pts, depart, E });
    for (let i = 0; i < N; i++) {
      const p0 = pts[i], p1 = pts[i + 1], t = p1.clone().sub(p0).normalize();
      for (const [q, j, cote] of [[p0, i, -1], [p0, i, 1], [p1, i + 1, 1], [p0, i, -1], [p1, i + 1, 1], [p1, i + 1, -1]]) {
        fp.push(q.x, q.y, q.z); ft.push(t.x, t.y, t.z); fc.push(cote); fl.push(ne(j / N)); fi.push(k * .37 + j / N);
      }
    }
  });

  const u = { uT: { value: 0 }, uTau: { value: 0 }, uK: { value: 1 }, uD: { value: DIST }, uPense: { value: 0 } };
  const teintes = { uOr: { value: new THREE.Color(palette.or) }, uEncre: { value: new THREE.Color(palette.encre) }, uGris: { value: new THREE.Color(palette.gris) } };
  const monde = new THREE.Group(); scene.add(monde);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  g.setAttribute('aTan', new THREE.Float32BufferAttribute(ft, 3));
  g.setAttribute('aCote', new THREE.Float32BufferAttribute(fc, 1));
  g.setAttribute('aL', new THREE.Float32BufferAttribute(fl, 1));
  g.setAttribute('aI', new THREE.Float32BufferAttribute(fi, 1));
  const fils = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...u, ...teintes },
    vertexShader: `attribute vec3 aTan; attribute float aCote, aL, aI; uniform float uT, uTau, uK, uD, uPense; varying float vA, vOr, vLoin;
      void main(){ float ne = step(aL, uT), age = max(uT - aL, 0.);
        float pointe = exp(-age / .05) * ne, p = exp(-fract(uTau - aI * 3.) * 20.) * uPense * ne;
        vOr = clamp(max(pointe * 1.3, p * 1.5), 0., 1.);
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vLoin = smoothstep(uD - 1.5, uD + 1.5, -mv.z);
        vA = ne * uK * (mix(.82, .3, vLoin) + vOr * .5);
        vec2 t = normalize((modelViewMatrix * vec4(aTan, 0.)).xy + 1e-5);
        mv.xy += vec2(-t.y, t.x) * aCote * mix(.0052, .0036, vLoin) * (1. + 1.6 * p + 1.4 * pointe) * ne;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uOr, uEncre, uGris; varying float vA, vOr, vLoin;
      void main(){ gl_FragColor = vec4(mix(mix(uEncre, uGris, vLoin * .85), uOr, vOr), min(vA, 1.));${COULEUR}}`,
  }));
  monde.add(fils);

  // the point that traces each line: a gold dot, gone once the form is woven
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(DEPARTS.length * 3), 3));
  tg.setAttribute('aV', new THREE.Float32BufferAttribute(new Float32Array(DEPARTS.length), 1));
  const points = new THREE.Points(tg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { ...teintes, uH: { value: 720 } },
    vertexShader: 'attribute float aV; uniform float uH; varying float vV; void main(){ vV = aV; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = .075 * aV * projectionMatrix[1][1] * uH * .5 / -mv.z; }',
    fragmentShader: `uniform vec3 uOr; varying float vV; void main(){ gl_FragColor = vec4(uOr, step(.001, vV) * smoothstep(1., .82, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  points.renderOrder = 3; monde.add(points);

  const fil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { ...u, ...teintes, uL: { value: 1.5 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uOr, uEncre; uniform float uL, uTau, uK, uT, uPense; varying vec2 vUv;
      void main(){ float x = abs(vUv.x - .5) * 12., passe = exp(-fract(uTau * .5 - (1. - vUv.y) * 1.6) * 9.) * uPense;
        float l = uL * (1. + 1.2 * passe), trace = smoothstep(${(TISSE - 1.2).toFixed(2)}, ${TISSE.toFixed(2)}, uT - (1. - vUv.y) * .8 + .8);
        gl_FragColor = vec4(mix(uEncre, uOr, clamp(passe * 1.6, 0., 1.)), uK * step(1. - vUv.y, trace) * smoothstep(l + .4, l - .4, x));${COULEUR}}`,
  }));
  fil.renderOrder = 4; scene.add(fil);

  const taille = new THREE.Vector2(), pied = new THREE.Vector3(), BAS = 2.9;
  return {
    update(t) {
      const s = t - T0, K = 1 - smooth(seg(t, FIN, FIN + .8));
      u.uT.value = s; u.uK.value = K;
      u.uPense.value = smooth(seg(s, TISSE - 1.5, TISSE + .3));
      const sp = Math.max(0, s - TISSE + 1.5); u.uTau.value = .5 * sp + .11 * sp * sp;
      const hauteur = renderer.getDrawingBufferSize(taille).y;
      points.material.uniforms.uH.value = hauteur;

      tetes.forEach(({ pts, depart, E }, k) => {
        const q = (Math.exp(B * Math.max(0, s - depart)) - 1) / E, x = Math.min(q, 1) * N, i = Math.min(N - 1, Math.floor(x));
        const p = pts[i].clone().lerp(pts[i + 1], x - i);
        tg.attributes.position.setXYZ(k, p.x, p.y, p.z);
        tg.attributes.aV.setX(k, s < depart ? 0 : smooth(seg(s, depart, depart + .35)) * (1 - smooth(seg(q, .8, 1))) * K);
      });
      tg.attributes.position.needsUpdate = true; tg.attributes.aV.needsUpdate = true;

      monde.position.y = HAUT;
      monde.rotation.set(.42, .5 + .2 * t, 0);
      camera.position.set(0, 0, DIST); camera.lookAt(0, 0, 0);

      pied.set(0, bas + .04, 0).applyEuler(monde.rotation); pied.y += HAUT;
      const px = 2 * Math.tan(camera.fov * Math.PI / 360) * (DIST - pied.z) / (camera.zoom * hauteur / renderer.getPixelRatio());
      fil.scale.set(12 * px, BAS + pied.y, 1); fil.position.set(pied.x, (pied.y - BAS) / 2, pied.z);
    },
  };
}
