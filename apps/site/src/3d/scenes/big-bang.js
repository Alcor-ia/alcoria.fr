// BIG BANG, "l'esprit étrange": the Riemann zeta function drawn in ink on the paper of the page, until it blooms.
// A gold point appears from nowhere and traces ζ(1/2 + it), the curve that keeps coming back through the same point
// (each return is a zero of ζ); then others elsewhere, quicker and quicker, each a later stretch of the same curve:
// scattered scribbles, each in its own place and its own direction. Then every zero lands on the one point, and the
// loops fan out around it into a flower: each petal is the path of ζ between two zeros. A gold wave runs out from
// the heart, fine veins flood the petals (ζ a little off the critical line, where it misses the heart), the view
// dives from above to the side as the corolla opens, gold thoughts run round the petals, it takes a breath, and
// every line is drawn back into the point it came from. Depth is an ink shade: what is far is thinner and greyer.
// The loop starts on the point alone (meta.poster), meta.repos is the open flower shown under reduced motion.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth, rng } from '../core/ease.js';

export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (Les machines savent maintenant raisonner)', duration: 12, loop: true, poster: 0, repos: 9.2,
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier, zoom: .74 },
};

const T0 = .45, DECLIC = 4.4, EVENTAIL = 1.9, FLOT = 1.5, SOUFFLE = 10.05, DEFAIT = 10.8, VIDE = 11.5, FIN = 12;
const DEPARTS = [0, .8, 1.35, 1.8, 2.15, 2.45, 2.7, 2.92, 3.1, 3.27, 3.4, 3.52].map(d => T0 + d);
const NP = DEPARTS.length, M = 260, MV = 150, B = .6;
const SERRE = .3, POINTE = .78, RETOMBE = .5, VEINES = [.6, .74, .95];
const FOV = 30, DIST = 5.8, HAUT = .3;
const COULEUR = '\n#include <colorspace_fragment>\n';
// a point is (radius, angle) twice, on the true curve and in the flower, and how far its petal lifts
const FORME = `uniform float uFleur, uLeve;
  vec3 forme(vec4 p, float e){
    float r = mix(p.x, p.z, uFleur), a = mix(p.y, p.w, uFleur), l = e * uLeve;
    return vec3(r * cos(l) * cos(a), r * sin(l), -r * cos(l) * sin(a)); }`;
// a line of the scattered state: turned around its pivot, shrunk and moved aside, until the click brings it home
const PLACE = `uniform vec4 uAxe[${NP}], uPiv[${NP}]; uniform vec3 uDec[${NP}]; uniform float uT;
  vec3 place(vec3 p, float fk){
    if (fk < -.5) return p;
    int k = int(fk + .5);
    float x = uT - ${DECLIC.toFixed(2)} - fk * .022, w = x <= 0. ? 1. : exp(-9. * x) * cos(10. * x);
    float a = (uAxe[k].w + .09 * min(x, 0.)) * w, c = cos(a), s = sin(a);
    vec3 n = uAxe[k].xyz, q = p;
    q = q * c + cross(n, q) * s + n * dot(n, q) * (1. - c);
    return q * mix(1., uPiv[k].w, w) + uDec[k] * w; }`;

// ζ(σ + it) e^{iθ(t)} by Borwein's alternating series: real on the critical line (Hardy's Z), so a zero is a change of sign
function zeta() {
  const N = 90, poids = [], ln = [];
  let terme = 1 / N, d = 0;
  for (let i = 0; i <= N; i++) { d += N * terme; poids.push(d); terme *= 4 * (N + i) * (N - i) / ((2 * i + 1) * (2 * i + 2)); }
  for (let k = 0; k < N; k++) { poids[k] = (k % 2 ? -1 : 1) * (poids[k] / poids[N] - 1); ln.push(Math.log(k + 1)); }
  const theta = t => t / 2 * Math.log(t / (2 * Math.PI)) - t / 2 - Math.PI / 8 + 1 / (48 * t) + 7 / (5760 * t ** 3);
  const z = (sigma, t, o) => {
    let re = 0, im = 0;
    for (let k = 0; k < N; k++) { const m = poids[k] * Math.exp(-sigma * ln[k]); re -= m * Math.cos(t * ln[k]); im += m * Math.sin(t * ln[k]); }
    const p = 2 ** (1 - sigma), dr = 1 - p * Math.cos(t * ln[1]), di = p * Math.sin(t * ln[1]), q = dr * dr + di * di;
    const zr = (re * dr + im * di) / q, zi = (im * dr - re * di) / q, c = Math.cos(theta(t)), s = Math.sin(theta(t));
    o[0] = zr * c - zi * s; o[1] = zr * s + zi * c; return o;
  };
  return { z, theta };
}

export function setup({ scene, camera, renderer }) {
  scene.environment = null;
  const { z, theta } = zeta(), w = [0, 0], Z = t => z(.5, t, w)[0];
  const zeros = [];
  for (let t = 13, pas = .1; zeros.length <= NP * 2; t += pas) {
    if (Z(t) * Z(t + pas) > 0) continue;
    let a = t, b = t + pas;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Z(a) * Z(m) <= 0) b = m; else a = m; }
    zeros.push((a + b) / 2);
  }
  const tour = Math.PI * 2, pres = x => x - tour * Math.round(x / tour);
  // the stretch of ζ(σ + it) between two zeros: its radius and its angle around the middle of the loop
  const boucle = (j, sigma, n) => {
    const a = zeros[j], b = zeros[j + 1], tm = (a + b) / 2, signe = Math.sign(Z(tm)), r = [], angle = [];
    let psi = 0, milieu = 0;
    for (let i = 0; i <= n; i++) {
      const t = a + (b - a) * (.5 - .5 * Math.cos(Math.PI * i / n));
      z(sigma, t, w);
      const brut = Math.atan2(w[1] * signe, w[0] * signe);
      psi = i ? psi + pres(brut - psi) : brut;
      if (i === n >> 1) milieu = tour * Math.round(psi / tour);
      r.push(sigma === .5 ? Math.abs(w[0]) : Math.hypot(w[0], w[1])); angle.push(psi - (theta(t) - theta(tm)));
    }
    return { r, angle: angle.map(x => x - milieu), max: Math.max(...r), face: pres(-theta(tm) + (signe < 0 ? Math.PI : 0)) };
  };
  const alea = rng(7);
  const petales = [];
  for (let k = 0; k < NP; k++) {
    const dedans = k < 7 ? { vers: (k + .5) * tour / 7, taille: .9, leve: .66 } : { vers: (k - 7 + .3) * tour / 5, taille: .52, leve: 1.08 };
    for (const p of [{ vers: k * tour / NP, taille: 1.5, leve: .3 }, dedans]) {
      const j = petales.length, trait = boucle(j, .5, M);
      petales.push({ ...p, j, trait, vers: trait.face + pres(p.vers + (alea() - .5) * .12 - trait.face), taille: p.taille * (.94 + .12 * alea()) });
    }
  }
  // five numbers a point: radius and angle on the true curve, radius and angle in the flower, lift of the petal
  const pose = (o, { r, angle }, { trait, vers, taille, leve }, echelle, envers) => {
    for (let i = 0; i < r.length; i++) {
      const q = envers ? r.length - 1 - i : i, rel = (r[q] / trait.max) ** POINTE;
      o.push(r[q] * echelle, trait.face + angle[q], rel * taille, vers + SERRE * angle[q], leve * (1 - RETOMBE * Math.min(1, rel) ** 2));
    }
  };

  const fils = [];
  for (let k = 0; k < NP * 2; k++) {
    const fin = k >= NP, o = [], sauts = [], phases = [], deux = [petales[(k % NP) * 2], petales[(k % NP) * 2 + 1]];
    const echelle = 1.3 / Math.max(deux[0].trait.max, deux[1].trait.max);
    deux.forEach((p, b) => {
      if (!fin) { pose(o, p.trait, p, echelle); for (let i = 0; i <= M; i++) phases.push(k * .37 + b * .5 + i / M); return; }
      VEINES.forEach((sigma, v) => { if (o.length) sauts.push(o.length / 5 - 1); pose(o, boucle(p.j, sigma, MV), p, echelle, v % 2); });
    });
    const pts = new Float32Array(o), n = pts.length / 5 - 1;
    const depart = fin ? DECLIC + .5 + (k - NP) * .05 : DEPARTS[k], duree = fin ? FLOT : DECLIC - depart, E = Math.exp(B * duree) - 1;
    fils.push({ pts, n, fin, depart, duree, sauts, phases,
      ne: q => depart + (fin ? duree * Math.sqrt(q) : Math.log(1 + q * E) / B),
      part: t => Math.min(1, Math.max(0, fin ? ((t - depart) / duree) ** 2 : (Math.exp(B * (t - depart)) - 1) / E)) });
  }

  const axes = [], pivots = [], decals = [];
  for (let k = 0; k < NP; k++) {
    const u = alea() * 2 - 1, v = alea() * Math.PI * 2, r = Math.sqrt(1 - u * u), echelle = k ? .58 + .24 * alea() : .8;
    axes.push(new THREE.Vector4(r * Math.cos(v), u, r * Math.sin(v), (1.1 + 1.5 * alea()) * (alea() < .5 ? -1 : 1)));
    pivots.push(new THREE.Vector4(0, 0, 0, echelle));
    const g = alea() * Math.PI * 2, l = k ? (.5 + .45 * alea()) * (1 - echelle) * 1.5 : 0;
    decals.push(new THREE.Vector3(l * Math.cos(g), (alea() - .5) * .5 * (k ? 1 : 0), l * Math.sin(g) * .9));
  }

  const total = fils.reduce((s, { n }) => s + n, 0);
  const p0 = new Float32Array(total * 4), p1 = new Float32Array(total * 4), leve = new Float32Array(total * 2), don = new Float32Array(total * 4);
  let o = 0;
  fils.forEach(({ pts, n, fin, ne, sauts, phases }, k) => {
    for (let i = 0; i < n; i++, o++) {
      const a = i * 5, b = sauts.includes(i) ? a : a + 5;
      p0.set(pts.subarray(a, a + 4), o * 4); p1.set(pts.subarray(b, b + 4), o * 4); leve[o * 2] = pts[a + 4]; leve[o * 2 + 1] = pts[b + 4];
      don[o * 4] = ne(i / n); don[o * 4 + 1] = fin ? 0 : phases[i]; don[o * 4 + 2] = fin ? -1 : k; don[o * 4 + 3] = i / n;
    }
  });

  const u = { uT: { value: 0 }, uTau: { value: 0 }, uD: { value: DIST }, uPense: { value: 0 }, uFin: { value: 0 }, uEp: { value: 1 }, uOnde: { value: -9 },
    uFleur: { value: 0 }, uLeve: { value: 0 }, uAxe: { value: axes }, uPiv: { value: pivots }, uDec: { value: decals } };
  const teintes = { uOr: { value: new THREE.Color(palette.or) }, uEncre: { value: new THREE.Color(palette.encre) }, uGris: { value: new THREE.Color(palette.gris) } };
  const monde = new THREE.Group(); scene.add(monde);

  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aP0', new THREE.InstancedBufferAttribute(p0, 4));
  g.setAttribute('aP1', new THREE.InstancedBufferAttribute(p1, 4));
  g.setAttribute('aL', new THREE.InstancedBufferAttribute(leve, 2));
  g.setAttribute('aD', new THREE.InstancedBufferAttribute(don, 4));
  g.instanceCount = total;
  // two passes over the same lines: the ink, then the gold on top of it, opaque, so that gold never mixes with ink
  const passe = or => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...u, ...teintes, uPasse: { value: or } },
    vertexShader: `attribute vec4 aP0, aP1, aD; attribute vec2 aL; uniform float uTau, uD, uPense, uFin, uEp, uOnde, uPasse; varying float vA, vLoin;
      ${FORME}
      ${PLACE}
      void main(){ float ne = step(aD.x, uT) * step(aD.w, .9999 - uFin), fin = step(aD.z, -.5);
        vec3 q0 = place(forme(aP0, aL.x), aD.z), q1 = place(forme(aP1, aL.y), aD.z);
        vec4 m0 = modelViewMatrix * vec4(q0, 1.), m1 = modelViewMatrix * vec4(q1, 1.), mv = mix(m0, m1, position.x);
        float pointe = exp(-max(uT - aD.x, 0.) / .022), pensee = exp(-fract(uTau - aD.y) * 12.) * uPense * (1. - fin);
        float onde = exp(-pow((mix(length(q0), length(q1), position.x) - uOnde) / .13, 2.)) * (1. - fin);
        float o = smoothstep(.3, .5, max(max(pointe, pensee * 1.4), onde));
        vLoin = smoothstep(uD - 1.5, uD + 1.5, -mv.z);
        vA = ne * mix(mix(1., .62, fin) * mix(.84, .38, vLoin), o, uPasse);
        vec2 t = normalize(m1.xy - m0.xy + 1e-6);
        mv.xy += vec2(-t.y, t.x) * position.y * mix(.0044, .0028, vLoin) * mix(mix(1., .55, fin) * uEp, 1.6 * o, uPasse) * ne;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uOr, uEncre, uGris; uniform float uPasse; varying float vA, vLoin;
      void main(){ gl_FragColor = vec4(mix(mix(uEncre, uGris, vLoin * .85), uOr, uPasse), vA);${COULEUR}}`,
  });
  for (const or of [0, 1]) { const m = new THREE.Mesh(g, passe(or)); m.frustumCulled = false; m.renderOrder = 1 + or; monde.add(m); }

  // the point that traces each line: a gold dot, gone once its line is drawn, back when the line is undone.
  // The first one stays: every petal starts and ends on it, it is the heart of the flower.
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(fils.length * 3), 3));
  tg.setAttribute('aP', new THREE.Float32BufferAttribute(new Float32Array(fils.length * 4), 4));
  tg.setAttribute('aV', new THREE.Float32BufferAttribute(new Float32Array(fils.length * 2), 2));
  tg.setAttribute('aK', new THREE.Float32BufferAttribute(fils.map(({ fin }, k) => fin ? -1 : k), 1));
  const points = new THREE.Points(tg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { ...u, ...teintes, uH: { value: 720 } },
    vertexShader: `attribute vec4 aP; attribute vec2 aV; attribute float aK; uniform float uH; varying float vV; ${FORME} ${PLACE}
      void main(){ vV = aV.x; vec4 mv = modelViewMatrix * vec4(place(forme(aP, aV.y), aK), 1.); gl_Position = projectionMatrix * mv; gl_PointSize = .068 * aV.x * projectionMatrix[1][1] * uH * .5 / -mv.z; }`,
    fragmentShader: `uniform vec3 uOr; varying float vV; void main(){ gl_FragColor = vec4(uOr, step(.001, vV) * smoothstep(1., .82, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  points.frustumCulled = false; points.renderOrder = 3; monde.add(points);

  // how far the form has turned: slow at first, quicker towards the click, slow again once the flower is open.
  // A whole number of turns over the loop, so the point is at the same place when the loop starts again.
  const vitesse = t => .22 + .4 * seg(t, T0, DECLIC) ** 2 * (1 - smooth(seg(t, DECLIC + .8, DECLIC + 2.6))) + .5 * smooth(seg(t, DECLIC - .3, DECLIC + .4)) * (1 - smooth(seg(t, DECLIC + 1, DECLIC + 2.8)));
  const PAS = 1 / 60, tours = [0];
  for (let i = 1; i <= FIN / PAS; i++) tours.push(tours[i - 1] + vitesse((i - .5) * PAS) * PAS);
  const rythme = Math.PI * 2 * Math.max(1, Math.round(tours.at(-1) / (Math.PI * 2))) / tours.at(-1);
  const tourne = t => { const x = Math.min(FIN, Math.max(0, t)) / PAS, i = Math.min(tours.length - 2, Math.floor(x)); return (tours[i] + (tours[i + 1] - tours[i]) * (x - i)) * rythme; };

  const taille = new THREE.Vector2();
  return {
    update(t) {
      const defait = smooth(seg(t, DEFAIT, VIDE)), retour = smooth(seg(t, VIDE - .2, FIN));
      const eventail = smooth(seg(t, DECLIC + .12, DECLIC + EVENTAIL)), souffle = smooth(seg(t, SOUFFLE, DEFAIT)) * (1 - defait);
      u.uT.value = t; u.uFin.value = defait;
      u.uFleur.value = eventail * (1 - retour);
      // a bud first, the petals held up, then the corolla opens; a breath lifts them again
      u.uLeve.value = eventail * (1.5 - .5 * smooth(seg(t, DECLIC + 1.3, DECLIC + 4.4)) + .16 * souffle);
      u.uPense.value = smooth(seg(t, DECLIC + 1.7, DECLIC + 2.8)) * (1 - smooth(seg(t, SOUFFLE - .5, SOUFFLE + .2)));
      const sp = Math.max(0, t - DECLIC - 1.7); u.uTau.value = .3 * sp + .035 * sp * sp;
      const onde = seg(t, DECLIC + .3, DECLIC + EVENTAIL + .2); u.uOnde.value = onde > 0 && onde < 1 ? -.2 + onde * 2.1 : -9;
      u.uEp.value = 1 + .3 * souffle;
      const hauteur = renderer.getDrawingBufferSize(taille).y;
      points.material.uniforms.uH.value = hauteur;

      fils.forEach(({ pts, n, depart, fin, part }, k) => {
        const q = part(t), x = Math.min(q, 1 - defait) * n, i = Math.min(n - 1, Math.floor(x)) * 5, r = x - i / 5, e = j => pts[i + j] + (pts[i + 5 + j] - pts[i + j]) * r;
        tg.attributes.aP.setXYZW(k, e(0), e(1), e(2), e(3));
        const trace = (k ? smooth(seg(t, depart, depart + (fin ? .08 : .3))) : 1) * (1 - smooth(seg(q, fin ? .92 : .86, 1)));
        const rentre = smooth(seg(defait, 0, .12)) * (k ? 1 - smooth(seg(defait, .6, 1)) : 1);
        tg.attributes.aV.setXY(k, k ? Math.max(trace, rentre) : 1.25, e(4));
      });
      tg.attributes.aP.needsUpdate = true; tg.attributes.aV.needsUpdate = true;

      // the dive: seen from above while it scatters, the view comes down to the side of the flower as it opens,
      // and the lens opens a little as the camera comes closer (the form keeps its size, its depth grows)
      const plonge = smooth(seg(t, DECLIC - .1, DECLIC + 3)) * (1 - retour);
      const vertige = smooth(seg(t, DECLIC, DECLIC + 1.2)) * (1 - .6 * smooth(seg(t, DECLIC + 1.6, DECLIC + 4.6))) * (1 - retour);
      camera.fov = FOV + 9 * vertige;
      const dist = DIST * Math.tan(FOV * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360) * (1 + .06 * vertige);
      u.uD.value = dist;
      monde.position.y = HAUT; monde.scale.setScalar(1 + .04 * souffle);
      monde.rotation.set(1.3 - .08 * seg(t, 0, DECLIC) * (1 - retour) - .42 * plonge + .07 * Math.sin((t - DECLIC - 3) * .9) * smooth(seg(t, DECLIC + 3, DECLIC + 4)) * (1 - retour), .5 + tourne(t), 0);
      camera.position.set(0, 0, dist); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    },
  };
}
