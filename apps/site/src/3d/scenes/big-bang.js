// BIG BANG, "l'esprit étrange": a strange attractor drawn in ink on the paper of the page. A gold point appears from
// nowhere and starts to trace, then others elsewhere, quicker and quicker: scattered scribbles, each in its own place
// and its own direction, that never repeat themselves. Then they lock into one form nobody designed (a shell around
// a spindle), a gold wave climbs it, an ink line leaves its foot, and fine lines flood it at full speed while the
// view dives from above to its side. Gold thoughts race along it, it takes a breath, and every line is drawn back
// into the point it came from. Depth is an ink shade: what is far is thinner and greyer. The loop starts on the
// point alone (meta.poster), meta.repos is the woven form shown under reduced motion.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth, rng } from '../core/ease.js';

export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (Les machines savent maintenant raisonner)', duration: 12, loop: true, poster: 0, repos: 9.2,
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier, zoom: .74 },
};

const T0 = .45, DECLIC = 5, FLOT = 1.15, SOUFFLE = 10.05, DEFAIT = 10.8, VIDE = 11.5, FIN = 12;
const DEPARTS = [0, .9, 1.5, 2, 2.4, 2.75, 3.05, 3.3, 3.5, 3.7, 3.85, 4].map(d => T0 + d);
const NP = DEPARTS.length, NF = 16, N1 = 7000, N2 = 4000, H = .012, B = .6;
const FOV = 30, DIST = 5.8, HAUT = .33, BAS = 3.2;
const COULEUR = '\n#include <colorspace_fragment>\n';
// a line of the scattered state: turned around its pivot, shrunk and moved aside, until the click brings it home
const PLACE = `uniform vec4 uAxe[${NP}], uPiv[${NP}]; uniform vec3 uDec[${NP}]; uniform float uT;
  vec3 place(vec3 p, float fk){
    if (fk < -.5) return p;
    int k = int(fk + .5);
    float x = uT - ${DECLIC.toFixed(2)} - fk * .022, w = x <= 0. ? 1. : exp(-9. * x) * cos(10. * x);
    float a = (uAxe[k].w + .09 * min(x, 0.)) * w, c = cos(a), s = sin(a);
    vec3 n = uAxe[k].xyz, q = p - uPiv[k].xyz;
    q = q * c + cross(n, q) * s + n * dot(n, q) * (1. - c);
    return uPiv[k].xyz + q * mix(1., uPiv[k].w, w) + uDec[k] * w; }`;

export function setup({ scene, camera, renderer }) {
  scene.environment = null;
  const a = .95, b = .7, c = .6, d = 3.5, e = .25, f = .1;
  const p = [.1, 0, .2], k1 = [0, 0, 0], k2 = [0, 0, 0], k3 = [0, 0, 0], k4 = [0, 0, 0];
  const F = (x, y, z, o) => { o[0] = (z - b) * x - d * y; o[1] = d * x + (z - b) * y; o[2] = c + a * z - z * z * z / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x; };
  const pas = () => {
    F(p[0], p[1], p[2], k1);
    F(p[0] + k1[0] * H / 2, p[1] + k1[1] * H / 2, p[2] + k1[2] * H / 2, k2);
    F(p[0] + k2[0] * H / 2, p[1] + k2[1] * H / 2, p[2] + k2[2] * H / 2, k3);
    F(p[0] + k3[0] * H, p[1] + k3[1] * H, p[2] + k3[2] * H, k4);
    for (let i = 0; i < 3; i++) p[i] += H / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  };
  for (let i = 0; i < 1500; i++) pas();
  // the first point is born in the middle of the form, inside the spindle
  while (Math.hypot(p[0], p[1]) > .13 || Math.abs(p[2] - .72) > .08) pas();

  const fils = [];
  for (let k = 0; k < NP + NF; k++) {
    const fin = k >= NP, n = fin ? N2 : N1, depart = fin ? DECLIC + .12 + (k - NP) * .045 : DEPARTS[k], duree = fin ? FLOT : DECLIC - depart;
    const pts = new Float32Array((n + 1) * 3);
    for (let i = 0; i <= n; i++) { pts[i * 3] = p[0]; pts[i * 3 + 1] = p[2] - .72; pts[i * 3 + 2] = p[1]; pas(); }
    for (let i = 0; i < 400; i++) pas();
    const E = Math.exp(B * duree) - 1;
    fils.push({ pts, n, fin, depart, duree, E,
      ne: q => depart + (fin ? duree * Math.sqrt(q) : Math.log(1 + q * E) / B),
      part: t => Math.min(1, Math.max(0, fin ? ((t - depart) / duree) ** 2 : (Math.exp(B * (t - depart)) - 1) / E)) });
  }
  let bas = 0;
  for (const { pts } of fils) for (let i = 1; i < pts.length; i += 3) bas = Math.min(bas, pts[i]);

  const alea = rng(7), axes = [], pivots = [], decals = [];
  for (let k = 0; k < NP; k++) {
    const u = alea() * 2 - 1, v = alea() * Math.PI * 2, r = Math.sqrt(1 - u * u), echelle = k ? .46 + .2 * alea() : .72;
    axes.push(new THREE.Vector4(r * Math.cos(v), u, r * Math.sin(v), (1.1 + 1.5 * alea()) * (alea() < .5 ? -1 : 1)));
    const pv = fils[k].pts;
    pivots.push(k ? new THREE.Vector4(0, 0, 0, echelle) : new THREE.Vector4(pv[0], pv[1], pv[2], echelle));
    const g = alea() * Math.PI * 2, l = k ? (.5 + .45 * alea()) * (1 - echelle) * 1.5 : 0;
    decals.push(new THREE.Vector3(l * Math.cos(g), l * Math.sin(g) * .9, (alea() - .5) * .5 * (k ? 1 : 0)));
  }

  const total = fils.reduce((s, { n }) => s + n, 0);
  const p0 = new Float32Array(total * 3), p1 = new Float32Array(total * 3), don = new Float32Array(total * 4);
  let o = 0;
  fils.forEach(({ pts, n, fin, ne }, k) => {
    for (let i = 0; i < n; i++, o++) {
      p0.set(pts.subarray(i * 3, i * 3 + 3), o * 3); p1.set(pts.subarray(i * 3 + 3, i * 3 + 6), o * 3);
      don[o * 4] = ne(i / n); don[o * 4 + 1] = k * .37 + (fin ? 1 : 2) * i / n; don[o * 4 + 2] = fin ? -1 : k; don[o * 4 + 3] = i / n;
    }
  });

  const u = { uT: { value: 0 }, uTau: { value: 0 }, uD: { value: DIST }, uPense: { value: 0 }, uFin: { value: 0 }, uEp: { value: 1 }, uOnde: { value: -9 },
    uAxe: { value: axes }, uPiv: { value: pivots }, uDec: { value: decals } };
  const teintes = { uOr: { value: new THREE.Color(palette.or) }, uEncre: { value: new THREE.Color(palette.encre) }, uGris: { value: new THREE.Color(palette.gris) } };
  const monde = new THREE.Group(); scene.add(monde);

  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aP0', new THREE.InstancedBufferAttribute(p0, 3));
  g.setAttribute('aP1', new THREE.InstancedBufferAttribute(p1, 3));
  g.setAttribute('aD', new THREE.InstancedBufferAttribute(don, 4));
  g.instanceCount = total;
  // two passes over the same lines: the ink, then the gold on top of it, opaque, so that gold never mixes with ink
  const passe = or => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...u, ...teintes, uPasse: { value: or } },
    vertexShader: `attribute vec3 aP0, aP1; attribute vec4 aD; uniform float uTau, uD, uPense, uFin, uEp, uOnde, uPasse; varying float vA, vLoin;
      ${PLACE}
      void main(){ float ne = step(aD.x, uT) * step(aD.w, .9999 - uFin), fin = step(aD.z, -.5);
        vec3 q0 = place(aP0, aD.z), q1 = place(aP1, aD.z);
        vec4 m0 = modelViewMatrix * vec4(q0, 1.), m1 = modelViewMatrix * vec4(q1, 1.), mv = mix(m0, m1, position.x);
        float pointe = exp(-max(uT - aD.x, 0.) / .022), pensee = exp(-fract(uTau - aD.y) * 40.) * uPense;
        float onde = exp(-pow((mix(q0.y, q1.y, position.x) - uOnde) / .1, 2.)) * (1. - fin);
        float o = smoothstep(.3, .5, max(max(pointe, pensee * 1.4), onde));
        vLoin = smoothstep(uD - 1.5, uD + 1.5, -mv.z);
        vA = ne * mix(mix(1., .55, fin) * mix(.8, .26, vLoin), o, uPasse);
        vec2 t = normalize(m1.xy - m0.xy + 1e-6);
        mv.xy += vec2(-t.y, t.x) * position.y * mix(.0044, .0028, vLoin) * mix(mix(1., .55, fin) * uEp, 1.6 * o, uPasse) * ne;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uOr, uEncre, uGris; uniform float uPasse; varying float vA, vLoin;
      void main(){ gl_FragColor = vec4(mix(mix(uEncre, uGris, vLoin * .85), uOr, uPasse), vA);${COULEUR}}`,
  });
  for (const or of [0, 1]) { const m = new THREE.Mesh(g, passe(or)); m.frustumCulled = false; m.renderOrder = 1 + or; monde.add(m); }

  // the point that traces each line: a gold dot, gone once its line is drawn, back when the line is undone
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(fils.length * 3), 3));
  tg.setAttribute('aV', new THREE.Float32BufferAttribute(new Float32Array(fils.length), 1));
  tg.setAttribute('aK', new THREE.Float32BufferAttribute(fils.map(({ fin }, k) => fin ? -1 : k), 1));
  const points = new THREE.Points(tg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { ...u, ...teintes, uH: { value: 720 } },
    vertexShader: `attribute float aV, aK; uniform float uH; varying float vV; ${PLACE}
      void main(){ vV = aV; vec4 mv = modelViewMatrix * vec4(place(position, aK), 1.); gl_Position = projectionMatrix * mv; gl_PointSize = .08 * aV * projectionMatrix[1][1] * uH * .5 / -mv.z; }`,
    fragmentShader: `uniform vec3 uOr; varying float vV; void main(){ gl_FragColor = vec4(uOr, step(.001, vV) * smoothstep(1., .82, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  points.frustumCulled = false; points.renderOrder = 3; monde.add(points);

  // the ink line that leaves the foot of the form: drawn downwards after the click, drained downwards at the end
  const fil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { ...u, ...teintes, uTrace: { value: 0 }, uVide: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uOr, uEncre; uniform float uTau, uPense, uTrace, uVide; varying vec2 vUv;
      void main(){ float x = abs(vUv.x - .5) * 12., y = 1. - vUv.y, passe = exp(-fract(uTau * .5 - y * 1.6) * 9.) * uPense;
        float l = 1. + .8 * passe;
        gl_FragColor = vec4(mix(uEncre, uOr, smoothstep(.2, .6, passe)), step(y, uTrace) * step(uVide, y) * smoothstep(l + .4, l - .4, x));${COULEUR}}`,
  }));
  fil.renderOrder = 4; scene.add(fil);

  // how far the form has turned: slow at first, quicker towards the click, fastest while the fine lines flood it.
  // A whole number of turns over the loop, so the point is at the same place when the loop starts again.
  const vitesse = t => .3 + .5 * seg(t, T0, DECLIC) ** 2 * (1 - smooth(seg(t, DECLIC + 1.6, DECLIC + 3.8))) + 1.25 * smooth(seg(t, DECLIC - .3, DECLIC + .4)) * (1 - smooth(seg(t, DECLIC + 1.3, DECLIC + 3.6)));
  const PAS = 1 / 60, tours = [0];
  for (let i = 1; i <= FIN / PAS; i++) tours.push(tours[i - 1] + vitesse((i - .5) * PAS) * PAS);
  const rythme = Math.PI * 2 * Math.max(1, Math.round(tours.at(-1) / (Math.PI * 2))) / tours.at(-1);
  const tour = t => { const x = Math.min(FIN, Math.max(0, t)) / PAS, i = Math.min(tours.length - 2, Math.floor(x)); return (tours[i] + (tours[i + 1] - tours[i]) * (x - i)) * rythme; };

  const taille = new THREE.Vector2(), pied = new THREE.Vector3();
  return {
    update(t) {
      const defait = smooth(seg(t, DEFAIT, VIDE)), retour = smooth(seg(t, VIDE - .2, FIN));
      u.uT.value = t; u.uFin.value = defait;
      u.uPense.value = smooth(seg(t, DECLIC + .9, DECLIC + 2)) * (1 - smooth(seg(t, SOUFFLE - .5, SOUFFLE + .2)));
      const sp = Math.max(0, t - DECLIC - .9); u.uTau.value = .45 * sp + .1 * sp * sp;
      const onde = seg(t, DECLIC + .04, DECLIC + .62); u.uOnde.value = onde > 0 && onde < 1 ? bas - .4 + onde * 3.2 : -9;
      const souffle = smooth(seg(t, SOUFFLE, DEFAIT)) * (1 - defait);
      u.uEp.value = 1 + .3 * souffle;
      const hauteur = renderer.getDrawingBufferSize(taille).y;
      points.material.uniforms.uH.value = hauteur;

      fils.forEach(({ pts, n, depart, fin, part }, k) => {
        const q = part(t), x = Math.min(q, 1 - defait) * n, i = Math.min(n - 1, Math.floor(x)), r = x - i;
        tg.attributes.position.setXYZ(k, pts[i * 3] + (pts[i * 3 + 3] - pts[i * 3]) * r, pts[i * 3 + 1] + (pts[i * 3 + 4] - pts[i * 3 + 1]) * r, pts[i * 3 + 2] + (pts[i * 3 + 5] - pts[i * 3 + 2]) * r);
        const trace = (k ? smooth(seg(t, depart, depart + (fin ? .08 : .3))) : 1) * (1 - smooth(seg(q, fin ? .92 : .86, 1)));
        const rentre = smooth(seg(defait, 0, .12)) * (k ? 1 - smooth(seg(defait, .6, 1)) : 1);
        tg.attributes.aV.setX(k, Math.max(trace, rentre) * (k ? 1 : 1.25));
      });
      tg.attributes.position.needsUpdate = true; tg.attributes.aV.needsUpdate = true;

      // the dive: seen from above while it scatters, the view swings to the side at the click and the lens opens
      // as the camera comes closer (the form keeps its size, its depth grows)
      const plonge = smooth(seg(t, DECLIC - .1, DECLIC + 2.7)) * (1 - retour);
      const vertige = smooth(seg(t, DECLIC, DECLIC + .9)) * (1 - .6 * smooth(seg(t, DECLIC + 1.6, DECLIC + 4.6))) * (1 - retour);
      camera.fov = FOV + 17 * vertige;
      const dist = DIST * Math.tan(FOV * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360) * (1 + .1 * vertige);
      u.uD.value = dist;
      monde.position.y = HAUT; monde.scale.setScalar((1 + .1 * plonge) * (1 + .045 * souffle));
      monde.rotation.set(1.02 - .1 * seg(t, 0, DECLIC) * (1 - retour) - .58 * plonge + .13 * Math.sin((t - DECLIC - 2.7) * 1.05) * smooth(seg(t, DECLIC + 2.7, DECLIC + 3.7)) * (1 - retour), .5 + tour(t), 0);
      camera.position.set(0, 0, dist); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();

      pied.set(0, (bas + .04) * monde.scale.y, 0).applyEuler(monde.rotation); pied.y += HAUT;
      // 12 units wide, a unit being 1/480 of the frame's height: the line is 2 px wide in a slot 480 px high
      const unite = 2 * Math.tan(camera.fov * Math.PI / 360) * (dist - pied.z) / (camera.zoom * 480);
      fil.scale.set(12 * unite, BAS + pied.y, 1); fil.position.set(pied.x, (pied.y - BAS) / 2, pied.z);
      fil.material.uniforms.uTrace.value = seg(t, DECLIC + .25, DECLIC + 1.05);
      fil.material.uniforms.uVide.value = seg(t, DEFAIT + .1, VIDE - .1);
    },
  };
}
