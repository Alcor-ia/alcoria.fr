// BIG BANG, "l'esprit étrange": the Riemann zeta function drawn in ink on the paper of the page, until it blooms.
// At the click the gold point swells, two thin rings leave it, and twelve stretches of ζ(1/2 + it) are flung out
// at once, each traced by a gold point: the curve that keeps coming back through the same point (each return is a
// zero of ζ), as scattered scribbles, most of them drawn in half a second. Then the picture everyone knows: every
// scribble unrolls onto one vertical line, the critical line Re(s) = 1/2, drawn by hand, which shoots up from the
// foot of the scene, and the zeros fall into place on it one by one, gold dots at their true heights (14.13,
// 21.02, 25.01…). Each zero then leaves the line on a circle around the heart, a hairline arc behind it, those near
// the heart furthest, so the row of dots curls into a spiral. The line does not wait: it blooms at once, from the
// heart outwards. Its zeros wind into one point and each stretch between two zeros snaps open into a petal, the path of ζ between those zeros, a little
// past its place before it settles. The line below the heart stays: it is the stem of the flower, and its foot
// is the very point where the ink line of the page starts (PIED), in the same ink and width, so the page's line
// is the stem going on. A gold wave runs out from the heart, fine veins flood the petals (ζ a little off the
// critical line, where it misses the heart), the view dives from above to the side as the corolla opens, gold
// thoughts run round the petals. Then the big bang (BOUM): the flower is flung out from its heart in a fifth of a
// second, the tips of the petals furthest, and falls back into place, a little short of it before it settles. The
// heart and the stem do not move. When the burst is drawn over the window (ctx.ample: js/eclat.js draws rings and a
// spiral of dots over the page, on phones too) the live scene is drawn over the whole window as well (meta.deborde,
// js/scenes3d.js) and the flower grows many times its size; otherwise, and in the video, it only swells in its frame.
// Then the open flower stays a whole minute (TENUE), every line of it there: it turns once, slowly, breathes, and the
// gold thoughts keep running round its petals. Only then does it take a breath, and every line, the stem last, is
// drawn back into the point.
// Everything is written in the time of the scene (seconds of the first, quicker cut) and played LENT times slower;
// the throw of the big bang alone keeps the time of the page, so it stays a snap. In the video the minute is one
// still image (meta.video.fige): the flower does not turn there, and comes out of it as it went in.
// Depth is an ink shade: what is far is thinner and greyer.
// The loop starts on the point alone (meta.poster), meta.repos is the open flower on its stem, shown under reduced motion.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth, outBack, outCubic, outExpo, rng } from '../core/ease.js';
import { BOUM, RETOUR, COEUR, TENUE, BOUCLE } from './big-bang.temps.js';

const FOV = 30, DIST = 5.8, ZOOM = .74;
const LENT = 1.4, B = BOUM / LENT;
const T0 = .04, ALIGNE = .9, OUVRE = 1.85, EVENTAIL = .7, FLOT = .7, TENU = 4.4, SOUFFLE = 4.8, DEFAIT = 5.2, VIDE = 5.85, FIN = 6.4, POSE = TENU * LENT;
const GRAND = 7, PETIT = 1.3;
export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (Les machines savent maintenant raisonner)', duration: BOUCLE, loop: true, poster: 0, repos: POSE + 1,
  deborde: [BOUM, BOUM + RETOUR],
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier, zoom: ZOOM, fige: [POSE, POSE + TENUE] },
};

const NP = 12, ECART = .028, M = 260, MV = 150, S = 7;
const SERRE = .3, POINTE = .78, RETOMBE = .5, VEINES = [.6, .74, .95];
const EPARS = .95, ECH = .84;
// The foot of the stem is where the ink line of the page starts (.acc-descente in style.css): the middle of the
// slot, 74 % down. The frame is as high as the slot, and the plane z = 0 keeps its size whatever the lens does.
const DEMI = DIST * Math.tan(FOV * Math.PI / 360) / ZOOM, PIED = (1 - 2 * .74) * DEMI, HAUT = (1 - 2 * COEUR) * DEMI, QUEUE = .15;
// the critical line on the page: t = 0 at the foot, the height of one unit of t, and where the line fades out,
// before the top of the frame: it goes on for ever, the zeros with it
const BAS = PIED, PAS_T = .038, HAUTEUR = 90 * PAS_T, VOILE = [1.3, 1.85], LONG = 1.9;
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
    float x = uT - ${ALIGNE.toFixed(2)} - fk * .018, w = x <= 0. ? 1. : exp(-11. * x) * cos(12. * x);
    float j = max(uT - ${T0.toFixed(2)} - fk * ${ECART}, 0.), jet = 1. - exp(-4.5 * j) * cos(8.5 * j);
    float a = (uAxe[k].w + .09 * min(x, 0.) + 2.2 * (1. - jet)) * w, c = cos(a), s = sin(a);
    vec3 n = uAxe[k].xyz, q = p;
    q = q * c + cross(n, q) * s + n * dot(n, q) * (1. - c);
    return q * mix(1., uPiv[k].w * mix(.25, 1., jet), w) + uDec[k] * w * jet; }`;
// where a point is seen: on its curve, or at its height on the critical line, which stands still facing the reader.
// The line fills from the foot up. It opens into the flower from the heart outwards, and each stretch snaps past
// its place in the flower before it settles. At the big bang the flower is thrown out from its heart, the tips furthest.
// how firmly a point of height y is held on the critical line: 0 on its curve, 1 on the line, past 1 as it lets go
const TIENT = `uniform float uOuvre; float monte, eclos;
  float tient(float y){
    monte = uT - ${ALIGNE.toFixed(2)} - .4 * (y - (${BAS.toFixed(3)})) / ${HAUTEUR.toFixed(3)};
    eclos = clamp(uOuvre * 1.5 - .5 * abs(y - ${HAUT.toFixed(3)}) / ${LONG.toFixed(2)}, 0., 1.);
    float b = eclos - 1.;
    return smoothstep(0., .35, monte) * -(3.2 * b * b * b + 2.2 * b * b); }
  // the angle a zero has swept around the heart since it landed: those near the heart turn furthest, so the row of
  // zeros curls into a spiral, and winds on as the line lets go
  float balaie(float y, float tenu){
    float d = monte - .38, pres = 1. - min(1., abs(y - ${HAUT.toFixed(3)}) / 1.3);
    return (1. - exp(-3.4 * max(d, 0.))) * (1.05 + 2.7 * pres * sqrt(pres)) + 2.2 * (1. - tenu) * smoothstep(0., .1, d); }
  vec2 tourne(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, c * p.y - s * p.x); }`;
const VUE = `${TIENT} uniform float uBoum; float range, voile;
  vec4 vue(vec4 p, float e, float k, vec2 d){
    float sur = tient(d.y);
    range = clamp(sur, 0., 1.);
    voile = 1. - range * smoothstep(${VOILE[0].toFixed(2)}, ${VOILE[1].toFixed(2)}, d.y);
    vec4 m = mix(modelViewMatrix * vec4(place(forme(p, e), k), 1.), viewMatrix * vec4(d, 0., 1.), sur);
    vec2 c = (viewMatrix * vec4(0., ${HAUT.toFixed(3)}, 0., 1.)).xy;
    m.xy = c + (m.xy - c) * (1. + (uBoum - 1.) * (.4 + .6 * min(1., mix(p.x, p.z, uFleur) / 1.5)));
    return m; }`;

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
    const a = zeros[j], b = zeros[j + 1], tm = (a + b) / 2, signe = Math.sign(Z(tm)), r = [], angle = [], ts = [];
    let psi = 0, milieu = 0;
    for (let i = 0; i <= n; i++) {
      const t = a + (b - a) * (.5 - .5 * Math.cos(Math.PI * i / n));
      z(sigma, t, w); ts.push(t);
      const brut = Math.atan2(w[1] * signe, w[0] * signe);
      psi = i ? psi + pres(brut - psi) : brut;
      if (i === n >> 1) milieu = tour * Math.round(psi / tour);
      r.push(sigma === .5 ? Math.abs(w[0]) : Math.hypot(w[0], w[1])); angle.push(psi - (theta(t) - theta(tm)));
    }
    return { r, ts, angle: angle.map(x => x - milieu), max: Math.max(...r), face: pres(-theta(tm) + (signe < 0 ? Math.PI : 0)) };
  };
  // a line drawn by hand: it sways a little, and stands straight where it meets the line of the page
  const main = y => [(.007 * Math.sin(y * 4.3 + .6) + .003 * Math.sin(y * 11)) * smooth(seg(y, PIED, PIED + .35)), y];
  const droite = t => main(BAS + t * PAS_T);
  const alea = rng(7);
  const petales = [];
  for (let k = 0; k < NP; k++) {
    const dedans = k < 7 ? { vers: (k + .5) * tour / 7, taille: .9, leve: .66 } : { vers: (k - 7 + .3) * tour / 5, taille: .52, leve: 1.08 };
    for (const p of [{ vers: k * tour / NP, taille: 1.5, leve: .3 }, dedans]) {
      const j = petales.length, trait = boucle(j, .5, M);
      petales.push({ ...p, j, trait, vers: trait.face + pres(p.vers + (alea() - .5) * .12 - trait.face), taille: p.taille * (.94 + .12 * alea()) });
    }
  }
  // seven numbers a point: radius and angle on the true curve, radius and angle in the flower, lift of the petal, place on the critical line
  const pose = (o, { r, angle, ts }, { trait, vers, taille, leve }, echelle, envers) => {
    for (let i = 0; i < r.length; i++) {
      const q = envers ? r.length - 1 - i : i, rel = (r[q] / trait.max) ** POINTE;
      o.push(r[q] * echelle, trait.face + angle[q], rel * taille, vers + SERRE * angle[q], leve * (1 - RETOMBE * Math.min(1, rel) ** 2), ...droite(ts[q]));
    }
  };

  const fils = [];
  for (let k = 0; k < NP * 2; k++) {
    const fin = k >= NP, o = [], sauts = [], phases = [], deux = [petales[(k % NP) * 2], petales[(k % NP) * 2 + 1]];
    const echelle = 1.3 / Math.max(deux[0].trait.max, deux[1].trait.max);
    deux.forEach((p, b) => {
      if (!fin) { pose(o, p.trait, p, echelle); for (let i = 0; i <= M; i++) phases.push(k * .37 + b * .5 + i / M); return; }
      VEINES.forEach((sigma, v) => { if (o.length) sauts.push(o.length / S - 1); pose(o, boucle(p.j, sigma, MV), p, echelle, v % 2); });
    });
    const pts = new Float32Array(o), n = pts.length / S - 1;
    // every scribble is flung out at the click: most of it is drawn in the first half second
    const depart = fin ? OUVRE + .35 + (k - NP) * .03 : T0 + k * ECART, duree = fin ? FLOT : ALIGNE - depart, elan = fin ? 2 : .42;
    fils.push({ pts, n, fin, depart, duree, sauts, phases,
      ne: q => depart + duree * q ** (1 / elan),
      part: t => seg(t, depart, depart + duree) ** elan });
  }

  const axes = [], pivots = [], decals = [];
  for (let k = 0; k < NP; k++) {
    const u = alea() * 2 - 1, v = alea() * Math.PI * 2, r = Math.sqrt(1 - u * u), echelle = k ? .58 + .24 * alea() : .8;
    axes.push(new THREE.Vector4(r * Math.cos(v), u, r * Math.sin(v), (1.1 + 1.5 * alea()) * (alea() < .5 ? -1 : 1)));
    pivots.push(new THREE.Vector4(0, 0, 0, echelle));
    const g = alea() * Math.PI * 2, l = k ? (.5 + .45 * alea()) * (1 - echelle) * 1.5 : 0;
    // seen from above, +z is down the page: the scatter leans away from the top of the frame
    decals.push(new THREE.Vector3(l * Math.cos(g), (alea() - .5) * .5 * (k ? 1 : 0), l * Math.sin(g) * .9 + (k ? .28 : 0)));
  }

  const total = fils.reduce((s, { n }) => s + n, 0);
  const p0 = new Float32Array(total * 4), p1 = new Float32Array(total * 4), leve = new Float32Array(total * 2), don = new Float32Array(total * 4), lieu = new Float32Array(total * 4);
  let o = 0;
  fils.forEach(({ pts, n, fin, ne, sauts, phases }, k) => {
    for (let i = 0; i < n; i++, o++) {
      const a = i * S, b = sauts.includes(i) ? a : a + S;
      p0.set(pts.subarray(a, a + 4), o * 4); p1.set(pts.subarray(b, b + 4), o * 4); leve[o * 2] = pts[a + 4]; leve[o * 2 + 1] = pts[b + 4];
      lieu.set(pts.subarray(a + 5, a + 7), o * 4); lieu.set(pts.subarray(b + 5, b + 7), o * 4 + 2);
      don[o * 4] = ne(i / n); don[o * 4 + 1] = fin ? 0 : phases[i]; don[o * 4 + 2] = fin ? -1 : k; don[o * 4 + 3] = i / n;
    }
  });

  const u = { uT: { value: 0 }, uTau: { value: 0 }, uD: { value: DIST }, uPense: { value: 0 }, uFin: { value: 0 }, uEp: { value: 1 }, uOnde: { value: -9 },
    uFleur: { value: 0 }, uLeve: { value: 0 }, uOuvre: { value: 0 }, uBoum: { value: 1 }, uAxe: { value: axes }, uPiv: { value: pivots }, uDec: { value: decals } };
  const teintes = { uOr: { value: new THREE.Color(palette.or) }, uEncre: { value: new THREE.Color(palette.encre) }, uGris: { value: new THREE.Color(palette.gris) } };
  const monde = new THREE.Group(); scene.add(monde);

  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aP0', new THREE.InstancedBufferAttribute(p0, 4));
  g.setAttribute('aP1', new THREE.InstancedBufferAttribute(p1, 4));
  g.setAttribute('aL', new THREE.InstancedBufferAttribute(leve, 2));
  g.setAttribute('aD', new THREE.InstancedBufferAttribute(don, 4));
  g.setAttribute('aH', new THREE.InstancedBufferAttribute(lieu, 4));
  g.instanceCount = total;
  // two passes over the same lines: the ink, then the gold on top of it, opaque, so that gold never mixes with ink
  const passe = or => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...u, ...teintes, uPasse: { value: or } },
    vertexShader: `attribute vec4 aP0, aP1, aD, aH; attribute vec2 aL; uniform float uTau, uD, uPense, uFin, uEp, uOnde, uPasse; varying float vA, vLoin;
      ${FORME}
      ${PLACE}
      ${VUE}
      void main(){ float ne = step(aD.x, uT) * step(aD.w, .9999 - uFin), fin = step(aD.z, -.5);
        vec3 q0 = forme(aP0, aL.x), q1 = forme(aP1, aL.y);
        vec4 m0 = vue(aP0, aL.x, aD.z, aH.xy), m1 = vue(aP1, aL.y, aD.z, aH.zw), mv = mix(m0, m1, position.x);
        float pointe = exp(-max(uT - aD.x, 0.) / .022), pensee = exp(-fract(uTau - aD.y) * 12.) * uPense * (1. - fin);
        float onde = exp(-pow((mix(length(q0), length(q1), position.x) - uOnde) / .13, 2.)) * (1. - fin);
        float o = smoothstep(.3, .5, max(max(pointe, pensee * 1.4), onde));
        vLoin = smoothstep(uD - 1.5, uD + 1.5, -mv.z) * (1. - .8 * range);
        vA = ne * voile * mix(mix(1., .62, fin) * mix(.84, .38, vLoin), o, uPasse);
        vec2 t = normalize(m1.xy - m0.xy + 1e-6);
        mv.xy += vec2(-t.y, t.x) * position.y * mix(.0044, .0028, vLoin) * mix(mix(1., .55, fin) * (uEp + range), 1.6 * o, uPasse) * ne;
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
  tg.setAttribute('aH', new THREE.Float32BufferAttribute(new Float32Array(fils.length * 2), 2));
  tg.setAttribute('aK', new THREE.Float32BufferAttribute(fils.map(({ fin }, k) => fin ? -1 : k), 1));
  const points = new THREE.Points(tg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { ...u, ...teintes, uH: { value: 720 } },
    vertexShader: `attribute vec4 aP; attribute vec2 aV, aH; attribute float aK; uniform float uH; varying float vV; ${FORME} ${PLACE} ${VUE}
      void main(){ vV = aV.x; vec4 mv = vue(aP, aV.y, aK, aH); gl_Position = projectionMatrix * mv; gl_PointSize = .068 * aV.x * projectionMatrix[1][1] * uH * .5 / -mv.z; }`,
    fragmentShader: `uniform vec3 uOr; varying float vV; void main(){ gl_FragColor = vec4(uOr, step(.001, vV) * smoothstep(1., .82, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  points.frustumCulled = false; points.renderOrder = 3; monde.add(points);

  // the zeros: a gold dot where each scribble crosses itself, that rides its scribble onto the critical line,
  // lands at its height, and goes back into the heart when the line blooms
  const zg = new THREE.BufferGeometry(), nz = NP * 2 + 1;
  zg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nz * 3), 3));
  zg.setAttribute('aH', new THREE.Float32BufferAttribute(zeros.slice(0, nz).flatMap(t => droite(t)), 2));
  zg.setAttribute('aK', new THREE.Float32BufferAttribute(zeros.slice(0, nz).map((_, j) => Math.min(NP - 1, j >> 1)), 1));
  const pastilles = new THREE.Points(zg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: points.material.uniforms,
    vertexShader: `attribute vec2 aH; attribute float aK; uniform float uH; varying float vV; ${FORME} ${PLACE} ${VUE}
      void main(){ vec4 mv = vue(vec4(0.), 0., aK, aH);
        vec2 c = (viewMatrix * vec4(0., ${HAUT.toFixed(3)}, 0., 1.)).xy;
        mv.xy = c + tourne(mv.xy - c, balaie(aH.y, range));
        float h = (aH.y - (${BAS.toFixed(3)})) / ${HAUTEUR.toFixed(3)};
        vV = smoothstep(-.3, -.12, monte) * (1. + 1.1 * exp(-pow((monte - .35) / .07, 2.))) * (1. - smoothstep(.55, .9, eclos)) * mix(1., .6, h) * sqrt(voile);
        gl_Position = projectionMatrix * mv; gl_PointSize = .066 * vV * projectionMatrix[1][1] * uH * .5 / -mv.z; }`,
    fragmentShader: points.material.fragmentShader,
  }));
  pastilles.frustumCulled = false; pastilles.renderOrder = 4; monde.add(pastilles);

  // the fan: each zero leaves the line on a circle around the heart and draws a hairline arc behind it; between two
  // zeros, finer arcs fill the fan. It is wound back into the heart as the line blooms.
  const SEGS = 30, ENTRE = 3, eventail = [];
  for (let j = 0; j + 1 < nz; j++) for (let e = 0; e <= ENTRE; e++) {
    const y = droite(zeros[j] + (zeros[j + 1] - zeros[j]) * e / (ENTRE + 1))[1];
    if (y > VOILE[1]) continue;
    for (let i = 0; i < SEGS; i++) eventail.push(y, i / SEGS, (i + 1) / SEGS, e ? .45 : 1);
  }
  const ag = new THREE.InstancedBufferGeometry();
  ag.setAttribute('position', g.attributes.position); ag.setIndex(g.index);
  ag.setAttribute('aE', new THREE.InstancedBufferAttribute(new Float32Array(eventail), 4));
  ag.instanceCount = eventail.length / 4;
  const arcs = new THREE.Mesh(ag, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...u, ...teintes },
    vertexShader: `attribute vec4 aE; uniform float uT; varying float vA; ${TIENT}
      vec2 lieu(float f, float r, float a){ return tourne(vec2(0., r), a * f); }
      void main(){ float r = aE.x - (${HAUT.toFixed(3)}), s = tient(aE.x), tenu = clamp(s, 0., 1.), a = balaie(aE.x, tenu), f = mix(aE.y, aE.z, position.x);
        vec2 c = vec2(0., ${HAUT.toFixed(3)}), p0 = lieu(aE.y, r * s, a), p1 = lieu(aE.z, r * s, a), t = normalize(p1 - p0 + 1e-6);
        vA = step(.38, monte) * (.08 + .62 * f * f) * aE.w * tenu * (1. - smoothstep(${VOILE[0].toFixed(2)}, ${VOILE[1].toFixed(2)}, aE.x));
        gl_Position = projectionMatrix * viewMatrix * vec4(c + mix(p0, p1, position.x) + vec2(-t.y, t.x) * position.y * .0032, 0., 1.); }`,
    fragmentShader: `uniform vec3 uEncre; varying float vA; void main(){ gl_FragColor = vec4(uEncre, vA);${COULEUR}}`,
  }));
  arcs.frustumCulled = false; arcs.renderOrder = 0; scene.add(arcs);

  // the stem: the critical line from the foot of the scene up to the heart, in the ink and the width of the line
  // of the page at its foot, thinner towards the flower. It stays when the line blooms. Below the foot a short
  // tail fades out over the first pixels of the page's line.
  const NT = 56, q0 = QUEUE / (HAUT - PIED), tige = [];
  for (let i = 0; i < NT; i++) {
    const a = -q0 + (1 + q0) * i / NT, b = -q0 + (1 + q0) * (i + 1) / NT;
    tige.push(...main(PIED + (HAUT - PIED) * a), ...main(PIED + (HAUT - PIED) * b), a, b);
  }
  const dg = new THREE.InstancedBufferGeometry();
  dg.setAttribute('position', g.attributes.position); dg.setIndex(g.index);
  const tr = new THREE.InstancedInterleavedBuffer(new Float32Array(tige), 6);
  dg.setAttribute('aA', new THREE.InterleavedBufferAttribute(tr, 4, 0));
  dg.setAttribute('aB', new THREE.InterleavedBufferAttribute(tr, 2, 4));
  dg.instanceCount = NT;
  const ut = { uMonte: { value: -1 }, uRentre: { value: -1 }, uPx: { value: .009 } };
  const tigeM = new THREE.Mesh(dg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...ut, ...teintes },
    vertexShader: `attribute vec4 aA; attribute vec2 aB; uniform float uMonte, uRentre, uPx; varying float vA;
      void main(){ vec4 m0 = viewMatrix * vec4(aA.xy, 0., 1.), m1 = viewMatrix * vec4(aA.zw, 0., 1.), mv = mix(m0, m1, position.x);
        float s = mix(aB.x, aB.y, position.x);
        vA = step(aB.y, uMonte) * step(uRentre, aB.x) * mix(1., .86, clamp(s, 0., 1.)) * smoothstep(${(-q0).toFixed(4)}, 0., s);
        vec2 t = normalize(m1.xy - m0.xy + 1e-6); mv.xy += vec2(-t.y, t.x) * position.y * mix(uPx, min(uPx, .008), smoothstep(.1, .9, s));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uEncre; varying float vA; void main(){ gl_FragColor = vec4(uEncre, vA);${COULEUR}}`,
  }));
  tigeM.frustumCulled = false; tigeM.renderOrder = 0; scene.add(tigeM);
  // 2 px of the page at the foot of the stem. The video is rendered 720 px high and shown in a slot about 350 px high on a phone.
  const rendu = !!document.querySelector('[data-render]');

  // the click: two thin rings leave the point, gold then ink, and thin out to nothing (they never fade: gold stays gold)
  const RAYON = 2.7, LOIN = 3;
  const anneaux = [palette.or, palette.encre].map((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * LOIN, 2 * LOIN), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { uC: { value: new THREE.Color(c) }, uR: { value: 0 }, uL: { value: 0 } },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(position.xy + vec2(0., ${HAUT.toFixed(3)}), 0., 1.); }`,
      fragmentShader: `uniform vec3 uC; uniform float uR, uL; varying vec2 vP;
        void main(){ float d = abs(length(vP) - uR), f = fwidth(d); gl_FragColor = vec4(uC, ${i ? '.8' : '1.'} * smoothstep(uL + f, uL - f, d) * step(.0001, uL));${COULEUR}}`,
    }));
    m.frustumCulled = false; m.renderOrder = 5 - 5 * i; scene.add(m);
    return m.material.uniforms;
  });

  // how far the form has turned: slow at first, quicker as the scribbles pile up, slow again once the flower is open.
  // A whole number of turns over the loop, and one more during the minute the flower stays, so the point is at the same place when the loop starts again.
  const vitesse = t => .24 + (t > T0 ? 2.4 * Math.exp(-(t - T0) / .4) : 0) + 1.1 * smooth(seg(t, OUVRE - .2, OUVRE + .3)) * (1 - smooth(seg(t, OUVRE + .5, OUVRE + 1.3))) + (t > B ? 1.5 * Math.exp(-(t - B) / .3) : 0) + 1.2 * smooth(seg(t, DEFAIT, VIDE)) * (1 - smooth(seg(t, VIDE, FIN)));
  const PAS = 1 / 60, tours = [0];
  for (let i = 1; i <= FIN / PAS; i++) tours.push(tours[i - 1] + vitesse((i - .5) * PAS) * PAS);
  const rythme = Math.PI * 2 * Math.max(1, Math.round(tours.at(-1) / (Math.PI * 2))) / tours.at(-1);
  const tourne = t => { const x = Math.min(FIN, Math.max(0, t)) / PAS, i = Math.min(tours.length - 2, Math.floor(x)); return (tours[i] + (tours[i + 1] - tours[i]) * (x - i)) * rythme; };

  const taille = new THREE.Vector2();
  return {
    update(reel, ctx) {
      const tenu = rendu ? 0 : Math.min(TENUE, Math.max(0, reel - POSE)), respire = Math.sin(tenu * Math.PI * 2 / 7.5);
      const t = reel < POSE ? reel / LENT : TENU + Math.max(0, reel - POSE - TENUE) / LENT;
      const defait = smooth(seg(t, DEFAIT, VIDE)), retour = smooth(seg(t, VIDE - .2, FIN));
      const souffle = smooth(seg(t, SOUFFLE, DEFAIT)) * (1 - defait);
      // the lines take the shape of the flower while they are still held on the critical line, where it does not show
      const fleur = t < OUVRE - .02 ? 0 : 1 - retour;
      const enLigne = smooth(seg(t, ALIGNE, ALIGNE + .4)) * (1 - smooth(seg(t, OUVRE + .1, OUVRE + .6)));
      u.uT.value = t; u.uFin.value = defait;
      u.uFleur.value = fleur; u.uOuvre.value = seg(t, OUVRE, OUVRE + EVENTAIL);
      // the big bang: out in a fifth of a second, held a moment, back in under a second, a little short of its place before it settles
      const jet = outExpo(seg(reel, BOUM, BOUM + .2)) * (1 - smooth(seg(reel, BOUM + .26, BOUM + RETOUR))) ** 2, creux = seg(reel, BOUM + RETOUR - .1, BOUM + RETOUR + .4);
      u.uBoum.value = 1 + ((ctx?.ample ? GRAND : PETIT) - 1) * jet - .06 * Math.sin(Math.PI * creux) * (1 - creux);
      // a bud first, the petals held up, then the corolla snaps open, a little too far, and comes back; a breath lifts them again
      u.uLeve.value = fleur * (1.55 - .55 * outBack(seg(t, OUVRE + .35, OUVRE + 1.2), 2.6) + .16 * souffle + .05 * respire - .3 * jet);
      u.uPense.value = smooth(seg(t, OUVRE + .7, OUVRE + 1.1)) * (1 - smooth(seg(t, TENU, SOUFFLE + .2)));
      const sp = Math.max(0, t - OUVRE - .7); u.uTau.value = .62 * sp + .03 * sp * sp + .35 * tenu;
      // a gold wave runs out from the heart as the flower opens, and once more at the big bang
      const onde = [OUVRE + .3, B].map(d => seg(t, d, d + .7)).find(x => x > 0 && x < 1);
      u.uOnde.value = onde ? -.2 + outCubic(onde) * 2.1 : -9;
      u.uEp.value = 1 + .3 * souffle + .5 * jet;
      points.material.uniforms.uH.value = renderer.getDrawingBufferSize(taille).y;
      // the frame is as high as the slot, also when the canvas is larger than it (meta.deborde)
      ut.uPx.value = 2 * DEMI / (rendu ? 350 : camera.view?.enabled ? camera.view.fullHeight : renderer.getSize(taille).y);
      ut.uMonte.value = -q0 + (1 + q0) * seg(t, ALIGNE, ALIGNE + .28) * 1.001 - (t < ALIGNE ? 1 : 0); ut.uRentre.value = defait ? -q0 + (1 + q0) * seg(t, DEFAIT, VIDE - .1) * 1.01 : -1;
      anneaux.forEach((a, i) => {
        const x = seg(t, T0 + .05 * i, T0 + .75 + .25 * i);
        a.uR.value = RAYON * (.92 - .2 * i) * outExpo(x); a.uL.value = x > 0 && x < 1 ? (.016 - .011 * i) * (1 - x) ** 1.5 : 0;
      });

      fils.forEach(({ pts, n, depart, fin, part }, k) => {
        const q = part(t), x = Math.min(q, 1 - defait) * n, i = Math.min(n - 1, Math.floor(x)) * S, r = x - i / S, e = j => pts[i + j] + (pts[i + S + j] - pts[i + j]) * r;
        tg.attributes.aP.setXYZW(k, e(0), e(1), e(2), e(3)); tg.attributes.aH.setXY(k, e(5), e(6));
        const trace = (k ? smooth(seg(t, depart, depart + .08)) : 1) * (1 - smooth(seg(q, fin ? .92 : .9, 1)));
        const rentre = smooth(seg(defait, 0, .12)) * (k ? 1 - smooth(seg(defait, .6, 1)) : 1);
        // the heart swells at the click, and at the big bang
        tg.attributes.aV.setXY(k, k ? Math.max(trace, rentre) : 1.25 - .55 * enLigne + (t > B ? 1.3 * Math.exp(-(t - B) / .14) : t > T0 ? 1.3 * Math.exp(-(t - T0) / .14) : 0), e(4));
      });
      tg.attributes.aP.needsUpdate = true; tg.attributes.aV.needsUpdate = true; tg.attributes.aH.needsUpdate = true;

      // the dive: seen from above while it scatters, the view drops to the side of the flower as it opens, a little
      // too far, and the lens opens as the camera comes closer (the plane of the stem keeps its size, the depth grows)
      const plonge = outBack(seg(t, OUVRE, OUVRE + 1.1), 1.5) * (1 - retour);
      const vertige = smooth(seg(t, OUVRE, OUVRE + .6)) * (1 - .6 * smooth(seg(t, OUVRE + .9, OUVRE + 2.4))) * (1 - retour);
      camera.fov = FOV + 10 * vertige;
      const dist = DIST * Math.tan(FOV * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360);
      u.uD.value = dist;
      monde.position.y = HAUT; monde.scale.setScalar((t < OUVRE - .02 ? EPARS : ECH) * (1 + .04 * souffle + .012 * respire));
      monde.rotation.set(1.3 - .08 * seg(t, 0, ALIGNE) * (1 - retour) - .42 * plonge + .07 * Math.sin(tenu * Math.PI / 10), .5 + tourne(t) + Math.PI * 2 * tenu / TENUE, 0);
      camera.position.set(0, 0, dist); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    },
  };
}
