// BIG BANG : the world, drawn in ink on the paper of the page (the canvas is transparent: no panel, no frame).
// The land is a field of grey dots. A mind that is not ours assembles itself on it: a gold point appears somewhere,
// then others elsewhere, ink filaments grow out of them from place to place, slowly, then faster and faster, branch,
// meet, and throw arcs over the oceans until the whole world is one network. Thoughts run through it as gold waves,
// along the filaments and through the land around them, quicker at every pass, and at last down the ink line that
// leaves the foot of the globe: the line of the accompaniment (Accompagnement.jsx). No symbol: this is AI in the
// world, not what Alcoria builds. Nothing glows: on paper a light is a gold shape, and depth is an ink shade.
// 12 s loop. It starts on its poster, the world all woven, which fades at once: the first point comes back 3 s
// after the scene is first seen.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth, rng } from '../core/ease.js';

export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (Les machines savent maintenant raisonner)', duration: 12, loop: true, poster: 10,
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier },
};

const T0 = 1, FIN = 10.2, DIST = 6.8, TISSE = 5;
const RAD = Math.PI / 180;
const CENTRE = [8, 40];
// where the mind appears, [longitude, latitude, seconds after the first]: several places, never one centre
const GERMES = [[31, 29, 0], [-4, 40, .7], [77, 21, 1.2], [-47, -14, 1.6], [37, 56, 1.9], [24, -12, 2.2], [-98, 38, 2.3], [114, 31, 2.5], [134, -25, 2.9]];

// rough outlines of the land, [longitude, latitude] in degrees, drawn by hand for this scene
const TERRES = [
  [[-17,21],[-17,14],[-13,8],[-8,4.5],[4,5.5],[9,4],[9,-1],[13,-6],[12,-17],[15,-27],[18,-34],[26,-34],[33,-26],[35,-20],[40,-15],[39,-6],[42,-1],[51,11],[43,12],[39,16],[35,24],[32,31],[25,32],[20,31],[11,33],[10,37],[-1,35.5],[-6,35.5],[-10,31],[-13,27]],
  [[-9,37],[-9,43],[-1.5,43.5],[-4.5,48.5],[2,51],[8,54],[8.5,57],[10.5,57.5],[11,54],[20,54.5],[22,58],[29,60],[23,60],[21.5,63],[25,65.5],[22,65.8],[17.5,61],[18.5,60],[16,56.5],[13,55.5],[11,59],[6,58],[5,61.5],[13,67],[25,71],[40,67],[44,68],[68,69],[73,72],[87,75],[105,77.5],[113,74],[140,72.5],[160,70],[180,69],[180,65],[178,62],[163,60],[162,57],[156,51.5],[156,57],[155,59],[143,59],[135,54.5],[141,53],[140,48],[131,43],[127.5,39.5],[129.5,35.5],[126.5,34.5],[125,39.5],[121.5,39],[118,38.5],[122,37],[119.5,35],[122,30.5],[119,25],[113,22],[108,21.5],[106,19],[109,12.5],[105,9],[100.5,13.5],[99,9],[103.5,1.5],[101,3],[98,8.5],[98,16],[94,16.5],[91.5,22],[87,21.5],[80.5,15.5],[80,10],[77.5,8],[73,16],[72.5,21],[67,24.5],[57,25.5],[56.5,27],[51,28],[48,30],[51.5,24.5],[56,24.5],[59.5,22.5],[55,17],[45,12.5],[43,13],[39,21],[35,28],[34.5,31.5],[36,36.5],[27.5,37],[26,40],[29,41],[40,41],[41.5,42],[37,45],[33.5,45],[31,46.5],[28,42],[24,41],[23,38],[21.5,37],[19.5,41.5],[13.5,45.5],[18,40.5],[16,38],[12.5,41.5],[8.5,44.5],[3,43],[0,39],[-2,37],[-5.5,36]],
  [[-5.5,50],[1.5,51.2],[0,53.5],[-2,56],[-2,57.6],[-5,58.6],[-6,56.5],[-3,54.5],[-4.5,53.3],[-5,51.7]],
  [[-10,52],[-6,52.2],[-6,55],[-8,55.2],[-10,54]],
  [[-24,65.5],[-22,64],[-14,64.5],[-14.5,66.3],[-22,66.4]],
  [[130,31.5],[131,34],[135.5,33.8],[140.5,35.5],[142,39.5],[141.5,43],[145,43.5],[142,45.3],[140,42],[139.5,38.5],[136,36.5],[132,35.2]],
  [[95.5,5.5],[104,-2],[106,-6],[102,-4.5],[98,1.5]],
  [[109,1.5],[117,7],[119,1],[116,-4],[110.5,-3]],
  [[105.5,-6.5],[114.5,-7.5],[114.5,-8.5],[106,-7.6]],
  [[119.5,-5],[120.5,0.8],[124.5,1],[122,-4.5]],
  [[131,-1],[141,-2.5],[147.5,-6],[150.5,-10.3],[143,-9],[138,-8],[132.5,-4]],
  [[120.5,18.5],[122,17.5],[124,12.5],[126.5,7.5],[122,7],[120,14.5]],
  [[44,-25],[47,-25],[50.5,-15.5],[49,-12],[44,-17]],
  [[114,-22],[114,-34],[118,-35],[124,-33],[131,-31.5],[135.5,-34.5],[138,-33],[140.5,-38],[146.5,-39],[150,-37.5],[153.5,-28],[149,-21],[145.5,-15],[142.5,-10.8],[141,-17],[136,-15],[136.5,-12],[131,-11.5],[129,-15],[122,-17.5]],
  [[173,-34.8],[178.5,-37.7],[175,-41.5],[174,-39.5]],
  [[172.5,-40.6],[174,-42],[171,-46.3],[166.5,-46],[170,-43]],
  [[-168,65.5],[-162,70],[-156,71.3],[-141,69.7],[-128,70.5],[-115,68.5],[-95,68.5],[-94,72],[-81,69],[-85,66],[-94,59],[-93,57],[-82.5,55],[-79.5,51.5],[-78.5,58.5],[-73,62],[-65,60],[-61.5,56.5],[-56,52],[-66,50],[-60,46.5],[-64.5,44],[-70,43.5],[-70.5,41.5],[-74,40.5],[-76,35],[-81,31.5],[-80,26],[-82,26],[-83,30],[-90,30],[-97,28],[-97.5,22],[-95,18.5],[-91,18.5],[-90.5,21],[-87,21.3],[-88.5,16],[-83.5,15],[-83.5,10.5],[-79.5,9.5],[-77.5,8],[-80,7.3],[-85.5,10.5],[-87.5,13],[-94,16],[-105,20],[-106,23.5],[-112.5,31],[-114.5,31],[-110,23.5],[-112,25],[-117,32.5],[-120.5,34.5],[-124,40],[-124,48],[-131,54.5],[-140,59.7],[-152,59],[-158,56.5],[-165,54.5],[-158,58.5],[-162,60],[-166,62]],
  [[-73,78],[-60,76],[-54,70],[-51,64],[-45,60],[-42,62.5],[-22,70],[-19,76],[-18,80],[-30,83.5],[-60,82]],
  [[-80,73],[-68,69.5],[-62,66.5],[-65,62],[-75,64.5],[-78,70]],
  [[-120,72],[-105,69.5],[-100,73],[-85,74],[-80,77],[-65,82],[-90,81],[-110,77]],
  [[-77.5,8],[-72,12],[-62,10.5],[-51,4.5],[-50,0],[-44,-2.5],[-35,-5.5],[-35,-9],[-39,-14],[-41,-22],[-48,-26],[-53.5,-34],[-58,-34.5],[-57,-38],[-62,-39],[-65,-43],[-67.5,-46],[-66,-48],[-69,-52],[-68,-55],[-74,-52],[-75,-46],[-73,-37],[-71.5,-30],[-70,-18],[-76,-14],[-81,-5.5],[-80,-2],[-80,1],[-77.5,4]],
  [[-84.5,22],[-80,23],[-74.5,20.2],[-77.5,19.9]],
  [[-74.3,18.5],[-72,19.9],[-68.5,18.5],[-71.5,17.7]],
].map(p => ({ p, b: [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))] }));

function surTerre(lon, lat) {
  for (const { p, b } of TERRES) {
    if (lon < b[0] || lon > b[1] || lat < b[2] || lat > b[3]) continue;
    let dedans = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > lat) !== (p[j][1] > lat) && lon < (p[j][0] - p[i][0]) * (lat - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) dedans = !dedans;
    }
    if (dedans) return true;
  }
  return false;
}

const COS_ECART = Math.cos(.085);

function surTerre(lon, lat) {
  for (const { p, b } of TERRES) {
    if (lon < b[0] || lon > b[1] || lat < b[2] || lat > b[3]) continue;
    let dedans = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > lat) !== (p[j][1] > lat) && lon < (p[j][0] - p[i][0]) * (lat - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) dedans = !dedans;
    }
    if (dedans) return true;
  }
  return false;
}

const vers = (lon, lat) => new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD));

const COULEUR = '\n#include <colorspace_fragment>\n';
const encre_ = { transparent: true, depthWrite: false, toneMapped: false };
const TAILLE = 'gl_PointSize = taille * projectionMatrix[1][1] * uH * .5 / -mv.z;';
// everything is placed on one scale, aL: how far a place is from the first point along the filaments. A place
// exists once the growth (uFront) has passed its aL, and a thought (uTau) lights it each time it passes it:
// the filaments, the places and the land around them all pulse together
const ONDE = `uniform float uFront, uTau, uLam, uK;
  float ne(float l){ return smoothstep(0., .05, uFront - l) * uK; }
  float pensee(float l){ return exp(-fract((uTau - l) / uLam) * 11.) * step(l, uFront) * step(l, uTau) * uK; }
  float pointe(float l){ return exp(-max(uFront - l, 0.) / (.02 + .05 * uFront)); }`;

export function setup({ scene, camera, renderer }) {
  scene.environment = null;
  const r = rng(11);
  const u = { uFront: { value: 0 }, uTau: { value: 0 }, uLam: { value: 1 }, uK: { value: 1 }, uH: { value: 720 } };
  const teintes = { uOr: { value: new THREE.Color(palette.or) }, uPale: { value: new THREE.Color(palette.orPale) }, uEncre: { value: new THREE.Color(palette.encre) }, uGris: { value: new THREE.Color(palette.gris) } };

  const monde = new THREE.Group(); scene.add(monde);

  // the globe has no colour of its own: the paper of the page shows through it, a light from the upper left and
  // a shade towards its edge give it its volume. It writes depth, so the far side stays hidden.
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({
    transparent: true, toneMapped: false, uniforms: { ...teintes, uE: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uEncre, uPale; uniform float uE; varying vec3 vN, vV;
      void sur(inout vec4 f, vec3 c, float a){ float t = a + f.a * (1. - a); f.rgb = (c * a + f.rgb * f.a * (1. - a)) / max(t, 1e-5); f.a = t; }
      void main(){ vec3 n = normalize(vN); float nv = max(dot(n, normalize(vV)), 0.), jour = dot(n, normalize(vec3(-.55, .7, .45)));
        vec4 f = vec4(1., 1., 1., .6 * smoothstep(-.1, 1., jour));
        sur(f, uPale, uE);
        sur(f, uEncre, .03 + .2 * pow(1. - nv, 2.4) + .1 * smoothstep(.25, -.8, jour) + .3 * smoothstep(.13, .0, nv));
        gl_FragColor = f;${COULEUR}}`,
  }));
  monde.add(globe);

  const terre = [], lieux = [];
  const N = 46000, PHI = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), a = i * PHI;
    const lat = Math.asin(y) / RAD, lon = Math.atan2(Math.cos(a) * rr, Math.sin(a) * rr) / RAD;
    const w = r();
    if (!surTerre(lon, lat)) continue;
    const v = vers(lon, lat);
    terre.push(v);
    if (w > .8 && lieux.every(l => l.dot(v) < COS_ECART)) lieux.push(v);
  }

  // the filaments: from each germ, the cheapest way to every place, a long hop costing far more than several
  // short ones, so the ways wander from place to place and branch like dendrites instead of running straight
  const n = lieux.length, cout = a => a + 6 * a * a;
  const L = new Float32Array(n).fill(Infinity), parent = new Int32Array(n).fill(-1), fait = new Uint8Array(n), enfants = new Uint8Array(n), ordre = [];
  const germes = GERMES.map(([lon, lat, s]) => { const g = vers(lon, lat); let m = 0; for (let i = 1; i < n; i++) if (lieux[i].dot(g) > lieux[m].dot(g)) m = i; return [m, s]; });
  // the growth covers aL = a (e^(b s) - 1) in s seconds: it creeps, then runs. A first pass with a = 1 gives the
  // length of the longest way, from which a is set so that the world is woven in TISSE seconds.
  const B = 1.05;
  const tisser = a => {
    L.fill(Infinity); parent.fill(-1); fait.fill(0); enfants.fill(0); ordre.length = 0;
    for (const [m, s] of germes) L[m] = Math.min(L[m], a * (Math.exp(B * s) - 1));
    while (ordre.length < n) {
      let m = -1; for (let i = 0; i < n; i++) if (!fait[i] && (m < 0 || L[i] < L[m])) m = i;
      // a place sends out two filaments, a germ three: a way that wanted a full place looks for another
      if (parent[m] >= 0 && enfants[parent[m]] >= (L[parent[m]] < a * 20 && parent[parent[m]] < 0 ? 3 : 2)) {
        L[m] = Infinity;
        for (const j of ordre) { if (enfants[j] >= 2) continue; const d = L[j] + cout(lieux[j].angleTo(lieux[m])); if (d < L[m]) { L[m] = d; parent[m] = j; } }
        continue;
      }
      if (parent[m] >= 0) enfants[parent[m]]++;
      fait[m] = 1; ordre.push(m);
      for (let i = 0; i < n; i++) { if (fait[i]) continue; const d = L[m] + cout(lieux[m].angleTo(lieux[i])); if (d < L[i]) { L[i] = d; parent[i] = m; } }
    }
    return L[ordre[n - 1]];
  };
  let A = .02; for (let i = 0; i < 6; i++) A = tisser(A) / (Math.exp(B * TISSE) - 1);
  const LMAX = tisser(A), LAM = LMAX / 1.9;
  u.uLam.value = LAM;
  const front = s => (s <= 0 ? -1 : Math.min(A * (Math.exp(B * s) - 1), LMAX * 3));
  const poids = new Float32Array(n).fill(1);
  for (let k = n - 1; k >= 0; k--) { const m = ordre[k]; if (parent[m] >= 0) poids[parent[m]] += poids[m]; }

  // each filament is a ribbon that faces the camera, a trunk wider than a twig
  const fp = [], ft = [], fc = [], fl = [], fw = [], fh = [];
  const filament = (a, b, la, lb, haut, large, lointain) => {
    const SEG = Math.max(4, Math.ceil(a.angleTo(b) / .03)), pt = s => a.clone().lerp(b, s).normalize().multiplyScalar(1.004 + haut * Math.sin(Math.PI * s));
    for (let i = 0; i < SEG; i++) {
      const s0 = i / SEG, s1 = (i + 1) / SEG, p0 = pt(s0), p1 = pt(s1), t = p1.clone().sub(p0).normalize();
      for (const [p, s, c] of [[p0, s0, -1], [p0, s0, 1], [p1, s1, 1], [p0, s0, -1], [p1, s1, 1], [p1, s1, -1]]) {
        fp.push(p.x, p.y, p.z); ft.push(t.x, t.y, t.z); fc.push(c); fl.push(la + (lb - la) * s); fw.push(large); fh.push(lointain);
      }
    }
  };
  for (let i = 0; i < n; i++) {
    if (parent[i] < 0) continue;
    const a = lieux[parent[i]], b = lieux[i], angle = a.angleTo(b);
    filament(a, b, L[parent[i]], L[i], .006 + .1 * angle, .003 + .0075 * Math.log(poids[i]) / Math.log(n), 0);
  }
  // once two branches exist, they meet: short links close the tree into a net, long arcs cross the oceans
  const lies = new Set();
  const lier = (min, max, combien, haut, large, retard) => {
    for (let k = 0, essais = 0; k < combien && essais < 60000; essais++) {
      const i = Math.floor(r() * n), j = Math.floor(r() * n), angle = lieux[i].angleTo(lieux[j]), cle = Math.min(i, j) * n + Math.max(i, j);
      if (i === j || angle < min || angle > max || parent[i] === j || parent[j] === i || lies.has(cle)) continue;
      lies.add(cle); k++;
      const [a, b] = L[i] > L[j] ? [i, j] : [j, i], l = L[a] + retard * LAM;
      filament(lieux[a], lieux[b], l, l + cout(Math.min(angle, .35)), haut(angle), large, max > .5 ? 1 : 0);
    }
  };
  lier(.1, .24, Math.round(n * .45), a => .006 + .1 * a, .0026, .15);
  lier(.55, 1.3, 24, a => Math.min(.2, .03 + .15 * a), .0034, .3);

  const fils = new THREE.BufferGeometry();
  fils.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  fils.setAttribute('aTan', new THREE.Float32BufferAttribute(ft, 3));
  fils.setAttribute('aCote', new THREE.Float32BufferAttribute(fc, 1));
  fils.setAttribute('aL', new THREE.Float32BufferAttribute(fl, 1));
  fils.setAttribute('aLarge', new THREE.Float32BufferAttribute(fw, 1));
  fils.setAttribute('aLoin', new THREE.Float32BufferAttribute(fh, 1));
  const reseau = new THREE.Mesh(fils, new THREE.ShaderMaterial({
    ...encre_, side: THREE.DoubleSide, uniforms: { ...u, ...teintes },
    vertexShader: `attribute vec3 aTan; attribute float aCote, aL, aLarge, aLoin; varying float vA, vOr; ${ONDE}
      void main(){ float p = pensee(aL), bout = pointe(aL);
        vOr = clamp(max(p * 1.5, bout * 1.2), 0., 1.); vA = ne(aL) * mix(.78, .5, aLoin) + vOr * .5;
        vec4 mv = modelViewMatrix * vec4(position, 1.); vec2 t = normalize((modelViewMatrix * vec4(aTan, 0.)).xy + 1e-5);
        mv.xy += vec2(-t.y, t.x) * aCote * aLarge * (1. + 1.1 * p + .9 * bout) * step(aL, uFront);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uOr, uEncre; varying float vA, vOr; void main(){ gl_FragColor = vec4(mix(uEncre, uOr, vOr), min(vA, 1.));${COULEUR}}`,
  }));
  reseau.renderOrder = 2; monde.add(reseau);

  // the land, as dots: grey until the nearest filament reaches it, then ink, and gold each time a thought passes
  const pos = [], dl = [];
  for (const v of terre) {
    let m = 0, c = -1; for (let i = 0; i < n; i++) { const d = lieux[i].dot(v); if (d > c) { c = d; m = i; } }
    pos.push(v.x, v.y, v.z); dl.push(L[m] + cout(Math.acos(Math.min(1, c))) * 1.6);
  }
  const terres = new THREE.BufferGeometry();
  terres.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  terres.setAttribute('aL', new THREE.Float32BufferAttribute(dl, 1));
  const points = new THREE.Points(terres, new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes },
    vertexShader: `attribute float aL; uniform float uH; varying float vNe, vOr; ${ONDE}
      void main(){ vNe = ne(aL); vOr = clamp(pensee(aL) * 1.5, 0., 1.); vOr *= vOr;
        float taille = mix(.0125, .0135, vNe) + .013 * vOr;
        vec4 mv = modelViewMatrix * vec4(position * 1.002, 1.); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uOr, uEncre, uGris; varying float vNe, vOr;
      void main(){ vec3 c = mix(mix(uGris, mix(uGris, uEncre, .4), vNe), uOr, vOr);
        gl_FragColor = vec4(c, smoothstep(1., .7, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  points.renderOrder = 1; monde.add(points);

  // the places the filaments join: an ink point, which swells and turns gold when it is born and each time a thought crosses it
  const np = [], nl = [], ng = [];
  for (let i = 0; i < n; i++) { const v = lieux[i]; np.push(v.x * 1.005, v.y * 1.005, v.z * 1.005); nl.push(L[i]); ng.push(Math.log(poids[i]) / Math.log(n)); }
  const noeuds = new THREE.BufferGeometry();
  noeuds.setAttribute('position', new THREE.Float32BufferAttribute(np, 3));
  noeuds.setAttribute('aL', new THREE.Float32BufferAttribute(nl, 1));
  noeuds.setAttribute('aGros', new THREE.Float32BufferAttribute(ng, 1));
  const places = new THREE.Points(noeuds, new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes },
    vertexShader: `attribute float aL, aGros; uniform float uH; varying float vA, vOr; ${ONDE}
      void main(){ float p = pensee(aL), venue = pointe(aL) * step(aL, uFront);
        vA = ne(aL) + venue * uK; vOr = clamp(max(p * 1.8, venue), 0., 1.);
        float taille = (.014 + .034 * aGros * aGros) * (1. + 1.5 * vOr) * step(aL, uFront);
        vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uOr, uEncre; varying float vA, vOr;
      void main(){ gl_FragColor = vec4(mix(uEncre, uOr, vOr), min(vA, 1.) * smoothstep(1., .8, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  places.renderOrder = 3; monde.add(places);

  // the line of the schema, in ink, from the foot of the globe down out of the frame: once the world is woven,
  // the thoughts run down it too
  const LPIED = LMAX * .8;
  const fil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes, uL: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uOr, uEncre; uniform float uL; varying vec2 vUv; ${ONDE}
      void main(){ float x = abs(vUv.x - .5) * 12., passe = pensee(${LPIED.toFixed(3)} + (1. - vUv.y) * uLam * 1.3);
        float l = uL * (1. + 1.3 * passe);
        gl_FragColor = vec4(mix(uEncre, uOr, clamp(passe * 1.6, 0., 1.)), smoothstep(l + .4, l - .4, x));${COULEUR}}`,
  }));
  const BAS = 2.2; fil.renderOrder = 4; scene.add(fil);
  const rendu = typeof document !== 'undefined' && !!document.querySelector('[data-render]');

  // how far the thoughts have run, s seconds after the first point: each pass is quicker than the one before
  const V0 = .09 * LMAX, ACC = .24, pensees = s => (s <= 0 ? 0 : V0 * (Math.exp(ACC * s) - 1) / ACC);

  const taille = new THREE.Vector2();
  return {
    update(t) {
      const s = t - T0, K = 1 - smooth(seg(t, FIN, FIN + .8)), p = t / meta.duration * Math.PI * 2;
      u.uFront.value = front(s); u.uTau.value = pensees(s); u.uK.value = K;
      const hauteur = renderer.getDrawingBufferSize(taille).y;
      u.uH.value = hauteur;
      globe.material.uniforms.uE.value = .3 * K * smooth(seg(s, 2.5, TISSE + .5));

      monde.rotation.set(CENTRE[1] * RAD - .1, -CENTRE[0] * RAD + .16 * Math.sin(p - .6), 0);
      camera.position.set(0, 0, DIST);
      camera.lookAt(0, 0, 0);

      // 2 pixels of the page wide, like the line it becomes under the scene (3 in a video, which a phone shows smaller)
      const css = camera.view?.enabled ? camera.view.fullHeight : hauteur / renderer.getPixelRatio();
      const px = 2 * Math.tan(camera.fov * RAD / 2) * DIST / (camera.zoom * css);
      fil.scale.set(12 * px, BAS - 1.008, 1); fil.position.set(0, -(BAS + 1.008) / 2, 0);
      fil.material.uniforms.uL.value = rendu ? 1.5 : 1;
    },
  };
}
