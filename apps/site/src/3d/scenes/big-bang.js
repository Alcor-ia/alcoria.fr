// BIG BANG : the world, drawn in ink on the paper of the page (the canvas is transparent: no panel, no frame).
// The land is a field of grey dots. An ink ring closes on a point, which bursts into a gold star: ink and gold
// fly out towards the camera, a gold wave runs over the globe and every place it crosses turns to gold, ink links
// rise between them, the wave leaves the planet as a ring, and the light runs down the ink line that leaves the
// foot of the globe: the line of the accompaniment (Accompagnement.jsx). No symbol: this is AI in the world, not
// what Alcoria builds. Nothing glows: on paper a light is a gold shape, and depth is an ink shade.
// 12 s loop. It starts on its poster, the world all gold, which fades at once: the next burst comes 3 s after
// the scene is first seen.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth, rng, TAU } from '../core/ease.js';

export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (L\'IA est là)', duration: 12, loop: true, poster: 10,
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier },
};

const T0 = 1, FIN = 10.2, DIST = 6.8;
const RAD = Math.PI / 180;
const CENTRE = [8, 40];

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

const vers = (lon, lat) => new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD));
// the angle the wave has covered from the point of the burst, s seconds after it
const front = s => (s <= 0 ? 0 : 1.8 * (1 - Math.exp(-0.55 * s)) + 0.1 * s);
const quand = angle => { let a = 0, b = 12; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (front(m) < angle) a = m; else b = m; } return a; };

const COULEUR = '\n#include <colorspace_fragment>\n';
const encre_ = { transparent: true, depthWrite: false, toneMapped: false };
const TAILLE = 'gl_PointSize = taille * projectionMatrix[1][1] * uH * .5 / -mv.z;';
// what flies out of the globe fades before the edge of its slot (uM, half the width and the height of what shows):
// nothing is ever cut by a straight edge
const MARGE = `uniform vec2 uM; float marge(vec4 mv){ vec2 p = abs(mv.xy) * (${DIST.toFixed(1)} / -mv.z); return smoothstep(uM.x, uM.x * .72, p.x) * smoothstep(uM.y, uM.y * .72, p.y); }`;

function etoile(branches, r) {
  const p = [];
  for (let i = 0; i < branches * 2; i++) { const a = i / (branches * 2) * TAU, l = i % 2 ? .2 + .12 * r() : .55 + .45 * r(); p.push(new THREE.Vector2(Math.cos(a) * l, Math.sin(a) * l)); }
  return new THREE.ShapeGeometry(new THREE.Shape(p));
}

export function setup({ scene, camera, renderer }) {
  scene.environment = null;
  const r = rng(7), O = vers(...CENTRE);
  const u = { uO: { value: O }, uW: { value: 0 }, uS: { value: 0 }, uK: { value: 1 }, uH: { value: 720 }, uT: { value: 0 }, uE: { value: 0 }, uF: { value: 0 }, uM: { value: new THREE.Vector2(1.8, 1.5) } };
  const or = new THREE.Color(palette.or), pale = new THREE.Color(palette.orPale), encre = new THREE.Color(palette.encre), gris = new THREE.Color(palette.gris);
  const teintes = { uOr: { value: or }, uPale: { value: pale }, uEncre: { value: encre }, uGris: { value: gris } };

  const monde = new THREE.Group(); scene.add(monde);

  // the globe has no colour of its own: the paper of the page shows through it, a light from the upper left and
  // a shade towards its edge give it its volume. It writes depth, so the far side stays hidden.
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({
    transparent: true, toneMapped: false, uniforms: { ...u, ...teintes },
    vertexShader: 'varying vec3 vN, vP, vV; void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uO, uEncre, uOr, uPale; uniform float uW, uK, uE, uF; varying vec3 vN, vP, vV;
      void sur(inout vec4 f, vec3 c, float a){ float t = a + f.a * (1. - a); f.rgb = (c * a + f.rgb * f.a * (1. - a)) / max(t, 1e-5); f.a = t; }
      void main(){ vec3 n = normalize(vN); float nv = max(dot(n, normalize(vV)), 0.), jour = dot(n, normalize(vec3(-.55, .7, .45)));
        float d = acos(clamp(dot(normalize(vP), uO), -1., 1.));
        float vif = uK * smoothstep(2.9, 1.5, uW) * step(.001, uW);
        float sillage = step(d, uW) * exp(-(uW - d) * 2.4) * vif;
        vec4 f = vec4(1., 1., 1., .6 * smoothstep(-.1, 1., jour));
        sur(f, uPale, clamp(uE * .62 + sillage * .5 + uF, 0., 1.));
        sur(f, uEncre, .03 + .2 * pow(1. - nv, 2.4) + .1 * smoothstep(.25, -.8, jour) + .3 * smoothstep(.13, .0, nv));
        sur(f, uOr, exp(-pow((d - uW) / .02, 2.)) * vif);
        sur(f, uEncre, .55 * exp(-pow((d - uW - .026) / .005, 2.)) * vif);
        gl_FragColor = f;${COULEUR}}`,
  }));
  monde.add(globe);

  // the land, as dots: grey before the wave, gold after it, the largest places an ink dot ringed with gold
  const pos = [], poids = [], villes = [];
  const N = 46000, PHI = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), a = i * PHI;
    const lat = Math.asin(y) / RAD, lon = Math.atan2(Math.cos(a) * rr, Math.sin(a) * rr) / RAD;
    r(); const w = r() ** 5;
    if (!surTerre(lon, lat)) continue;
    const v = vers(lon, lat);
    pos.push(v.x, v.y, v.z); poids.push(w);
    if (w > .45) villes.push(v);
  }
  const terres = new THREE.BufferGeometry();
  terres.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  terres.setAttribute('aPoids', new THREE.Float32BufferAttribute(poids, 1));
  const points = new THREE.Points(terres, new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes },
    vertexShader: `attribute float aPoids; uniform vec3 uO; uniform float uW, uK, uH; varying float vLit, vVille;
      void main(){ float depuis = uW - acos(clamp(dot(position, uO), -1., 1.));
        vLit = smoothstep(0., .04, depuis) * uK; vVille = step(.8, aPoids);
        float taille = mix(.0125, .0185 + .024 * vVille, vLit) * (1. + 1.3 * vLit * exp(-depuis * 4.5));
        vec4 mv = modelViewMatrix * vec4(position * 1.002, 1.); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uOr, uEncre, uGris; varying float vLit, vVille;
      void main(){ float q = length(gl_PointCoord - .5) * 2.;
        vec3 c = mix(mix(uGris, uOr, vLit), uEncre, vVille * vLit * smoothstep(.62, .46, q));
        gl_FragColor = vec4(c, smoothstep(1., .7, q));${COULEUR}}`,
  }));
  points.renderOrder = 1; monde.add(points);

  // the links that rise between places once the wave has reached them: ink lines, a gold light running along each
  const lp = [], ls = [], lt = [], lg = [];
  const SEG = 40, proches = villes.filter(v => v.angleTo(O) < 1.75);
  for (let n = 0, essais = 0; n < 46 && essais < 4000; essais++) {
    const a = proches[Math.floor(r() * proches.length)], b = villes[Math.floor(r() * villes.length)], angle = a.angleTo(b);
    if (angle < .22 || angle > 1.05) continue;
    n++;
    const t0 = quand(a.angleTo(O)) + .25 + r() * 1.6, g = r(), h = .02 + angle * .11;
    const pt = s => a.clone().lerp(b, s).normalize().multiplyScalar(1.004 + h * Math.sin(Math.PI * s));
    for (let i = 0; i < SEG; i++) for (const s of [i / SEG, (i + 1) / SEG]) { const p = pt(s); lp.push(p.x, p.y, p.z); ls.push(s); lt.push(t0); lg.push(g); }
  }
  const liens = new THREE.BufferGeometry();
  liens.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  liens.setAttribute('aS', new THREE.Float32BufferAttribute(ls, 1));
  liens.setAttribute('aT0', new THREE.Float32BufferAttribute(lt, 1));
  liens.setAttribute('aGraine', new THREE.Float32BufferAttribute(lg, 1));
  const arcs = new THREE.LineSegments(liens, new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes },
    vertexShader: `attribute float aS, aT0, aGraine; uniform float uS, uK; varying float vA, vTete;
      void main(){ float p = clamp((uS - aT0) / .9, 0., 1.); p = p * p * (3. - 2. * p);
        vTete = clamp(exp(-pow((aS - p) / .08, 2.)) * (1. - p) + exp(-pow((aS - fract(uS * .16 + aGraine)) / .09, 2.)) * step(1., p), 0., 1.);
        vA = step(aS, p) * step(.001, p) * uK * (.42 + .58 * vTete);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uOr, uEncre; varying float vA, vTete; void main(){ gl_FragColor = vec4(mix(uEncre, uOr, vTete), vA);${COULEUR}}`,
  }));
  arcs.renderOrder = 2; monde.add(arcs);

  // what the burst throws out of the point, towards the camera: ink and gold, each a streak and its head
  const ed = [], ev = [], eq = [], eg = [], NE = 1900;
  for (let i = 0; i < NE; i++) {
    const z = 2 * r() - 1, a = TAU * r(), s = Math.sqrt(1 - z * z);
    const d = new THREE.Vector3(s * Math.cos(a), s * Math.sin(a), z).multiplyScalar(.2 + 1.5 * r()).add(O).normalize();
    const v = .3 + 4 * r() ** 2, g = r();
    for (const q of [0, 1]) { ed.push(d.x, d.y, d.z); ev.push(v); eq.push(q); eg.push(g); }
  }
  const eclats = new THREE.BufferGeometry();
  eclats.setAttribute('position', new THREE.Float32BufferAttribute(ed, 3));
  eclats.setAttribute('aV', new THREE.Float32BufferAttribute(ev, 1));
  eclats.setAttribute('aQ', new THREE.Float32BufferAttribute(eq, 1));
  eclats.setAttribute('aGraine', new THREE.Float32BufferAttribute(eg, 1));
  eclats.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
  const jet = `attribute float aV, aQ, aGraine; uniform vec3 uO; uniform float uS, uK, uH; varying float vA, vG; ${MARGE}
    vec3 lieu(float s){ return uO * 1.01 + position * aV * (1. - exp(-1.5 * s)) / 1.5; }`;
  const vie = 'smoothstep(0., .04, uS) * exp(-uS * (.5 + aGraine * 1.1)) * step(.0001, uS) * uK';
  const teinte = 'mix(uEncre, uOr, step(.4, fract(vG * 7.)))';
  const jets = new THREE.LineSegments(eclats, new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes },
    vertexShader: `${jet} void main(){ float s = max(0., uS - aQ * (.06 + .12 * aGraine)); vG = aGraine;
      vec4 mv = modelViewMatrix * vec4(lieu(s), 1.); vA = clamp(${vie} * (1. - .8 * aQ) * 2.4, 0., 1.) * marge(mv); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uOr, uEncre; varying float vA, vG; void main(){ gl_FragColor = vec4(${teinte}, vA);${COULEUR}}`,
  }));
  const tetes = new THREE.BufferGeometry();
  for (const k of ['position', 'aV', 'aQ', 'aGraine']) tetes.setAttribute(k, eclats.getAttribute(k));
  tetes.setDrawRange(0, NE * 2); tetes.boundingSphere = eclats.boundingSphere;
  const grains = new THREE.Points(tetes, new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...u, ...teintes },
    vertexShader: `${jet} void main(){ vG = aGraine; float v = ${vie}; float taille = (.012 + .034 * aGraine * aGraine) * aQ * sqrt(clamp(v * 1.6, 0., 1.));
      vec4 mv = modelViewMatrix * vec4(lieu(uS), 1.); vA = clamp(v * 9., 0., 1.) * marge(mv); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uOr, uEncre; varying float vA, vG; void main(){ gl_FragColor = vec4(${teinte}, vA * smoothstep(1., .7, length(gl_PointCoord - .5) * 2.));${COULEUR}}`,
  }));
  for (const o of [jets, grains]) { o.renderOrder = 3; o.material.depthTest = false; monde.add(o); }

  // the wave once it has left the planet: a gold ring that opens around it and fades
  const anneau = new THREE.Mesh(new THREE.RingGeometry(.982, 1, 220, 1), new THREE.MeshBasicMaterial({ ...encre_, color: or, opacity: 0, side: THREE.DoubleSide }));
  anneau.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), O); anneau.renderOrder = 3; monde.add(anneau);

  // the point of the burst, flat and facing the camera: an ink ring closes on it, a gold star bursts out of it,
  // and it stays as the point of the schema (ink ringed with gold), from which a ring leaves now and then
  const plat = (g, c) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ ...encre_, color: c, opacity: 0, depthTest: false })); m.renderOrder = 5; scene.add(m); return m; };
  const eclatPale = plat(etoile(26, r), pale), eclat = plat(etoile(19, r), or);
  const cercle = plat(new THREE.RingGeometry(.955, 1, 96, 1), encre), onde = plat(new THREE.RingGeometry(.93, 1, 96, 1), or);
  const halo = plat(new THREE.CircleGeometry(1, 48), or), coeur = plat(new THREE.CircleGeometry(1, 32), encre);
  const plats = [eclatPale, eclat, cercle, onde, halo, coeur];

  // the line of the schema, in ink, from the foot of the globe down out of the frame: the light of the burst runs down it
  const fil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    ...encre_, uniforms: { ...teintes, uP: { value: -1 }, uA: { value: 0 }, uL: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uOr, uEncre; uniform float uP, uA, uL; varying vec2 vUv;
      void main(){ float x = abs(vUv.x - .5) * 12., y = 1. - vUv.y, passe = exp(-pow((y - uP) / .13, 2.)) * uA;
        float l = uL * (1. + 1.4 * passe);
        gl_FragColor = vec4(mix(uEncre, uOr, clamp(passe * 1.3, 0., 1.)), smoothstep(l + .4, l - .4, x));${COULEUR}}`,
  }));
  const BAS = 2.2; fil.renderOrder = 4; scene.add(fil);
  const rendu = typeof document !== 'undefined' && !!document.querySelector('[data-render]');

  const taille = new THREE.Vector2(), ici = new THREE.Vector3();
  return {
    update(t) {
      const s = t - T0, K = 1 - smooth(seg(t, FIN, FIN + .8)), p = t / meta.duration * TAU;
      u.uT.value = t; u.uS.value = s; u.uW.value = front(s); u.uK.value = K;
      const hauteur = renderer.getDrawingBufferSize(taille).y;
      u.uH.value = hauteur;
      u.uE.value = K * smooth(seg(s, .9, 2.6)); u.uF.value = s > 0 ? .8 * Math.exp(-s * 2.6) : 0;

      monde.rotation.set(CENTRE[1] * RAD - .1, -CENTRE[0] * RAD + .16 * Math.sin(p - .6), 0);
      camera.position.set(0, 0, DIST + (s > 0 ? .22 * Math.exp(-s * 1.3) : 0));
      camera.lookAt(0, 0, 0);

      ici.copy(O).multiplyScalar(1.02).applyEuler(monde.rotation);
      for (const m of plats) { m.position.copy(ici); m.quaternion.copy(camera.quaternion); }
      // the point gathers (the loop wraps: it starts before the end of the turn), bursts, then stays
      const g = t > meta.duration - .9 ? t - meta.duration : t;
      const avant = s < 0 ? smooth(seg(g, -.9, T0 - .1)) : 0, tenu = s < 0 ? 1 - seg(g, T0 - .1, T0) : 0;
      const reste = s > 0 ? K : 0, ouvre = 1 - Math.exp(-Math.max(0, s) * 5.5);
      cercle.scale.setScalar(.62 - .58 * avant); cercle.material.opacity = avant * tenu * .9;
      halo.scale.setScalar(s < 0 ? .012 + .04 * avant * (1 + .12 * Math.sin(t * 22) * avant) : .034); halo.material.opacity = s < 0 ? avant : reste;
      coeur.scale.setScalar(.014); coeur.material.opacity = reste * smooth(seg(s, .5, .9));
      eclat.scale.setScalar(.08 + 1.2 * ouvre); eclat.material.opacity = s > 0 ? Math.exp(-s * 3.4) : 0;
      eclatPale.scale.setScalar(.1 + 1.36 * ouvre); eclatPale.material.opacity = s > 0 ? .95 * Math.exp(-s * 2.2) : 0;
      const tour = s > 2.6 ? ((s - 2.6) % 2.4) / 2.4 : 1;
      onde.scale.setScalar(.035 + .2 * tour); onde.material.opacity = reste * (1 - tour) ** 1.5 * .9;

      const a = seg(s, 2.15, 5.4);
      anneau.scale.setScalar(1 + .44 * (1 - Math.exp(-2.4 * a)));
      anneau.material.opacity = K * smooth(seg(s, 2.15, 2.4)) * (1 - a) ** 1.3;

      // 2 pixels of the page wide, like the line it becomes under the scene (3 in a video, which a phone shows smaller)
      const css = camera.view?.enabled ? camera.view.fullHeight : hauteur / renderer.getPixelRatio();
      const px = 2 * Math.tan(camera.fov * RAD / 2) * DIST / (camera.zoom * css);
      // a video is cut to a square on a phone and to a wide strip on a computer: it keeps to what both show
      if (!rendu) u.uM.value.set(taille.x / renderer.getPixelRatio() / 2 * px - .1, taille.y / renderer.getPixelRatio() / 2 * px - .06);
      fil.scale.set(12 * px, BAS - 1.008, 1); fil.position.set(0, -(BAS + 1.008) / 2, 0);
      fil.material.uniforms.uL.value = rendu ? 1.5 : 1;
      const q = (s - 2.2) / 3;
      fil.material.uniforms.uP.value = q > 0 ? (q % 1) * 1.7 - .15 : -1;
      fil.material.uniforms.uA.value = q > 0 ? K * (q < 1 ? 1 : .7) : 0;
    },
  };
}
