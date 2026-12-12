// BIG BANG : the world at night, seen from space. A point of light gathers on it, then bursts: sparks fly out
// towards the camera, a wave of light runs over the globe and every place it crosses lights up in gold, links
// rise between them, the wave leaves the planet as a ring, and the light runs down out of the frame, where the
// line of the accompaniment starts (Accompagnement.jsx). No symbol: this is AI in the world, not what Alcoria builds.
// 12 s loop: the world dims at the end and the point gathers again.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { glow } from '../core/fx.js';
import { seg, smooth, rng, TAU } from '../core/ease.js';

export const meta = {
  title: 'Big bang', section: 'schéma de l\'accompagnement, première étape (L\'IA est là)', duration: 12, loop: true, poster: 2.15,
  stage: { background: palette.nuit, fov: 30, shadows: false, bloom: { strength: 0.5, radius: 0.7, threshold: 0.55 }, post: { vignette: 0.25, grain: 0, samples: 0 } },
};

const T0 = 1.3, FIN = 10.3;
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

const COULEUR = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const lumiere = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };
const TAILLE = 'gl_PointSize = taille * projectionMatrix[1][1] * uH * .5 / -mv.z;';

export function setup({ scene, camera, renderer }) {
  scene.environment = null;
  const r = rng(7), O = vers(...CENTRE);
  const u = { uO: { value: O }, uW: { value: 0 }, uS: { value: 0 }, uK: { value: 1 }, uH: { value: 720 }, uT: { value: 0 }, uE: { value: 0 } };
  const or = new THREE.Color(palette.or), pale = new THREE.Color(palette.orPale);

  const monde = new THREE.Group(); scene.add(monde);

  monde.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({
    uniforms: { ...u, uFond: { value: new THREE.Color('#060b1d') }, uBord: { value: new THREE.Color('#3b4f9c') }, uOr: { value: or }, uPale: { value: pale } },
    vertexShader: 'varying vec3 vN, vP, vV; void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uO, uFond, uBord, uOr, uPale; uniform float uW, uK, uE; varying vec3 vN, vP, vV;
      void main(){ float f = pow(1. - max(dot(normalize(vN), normalize(vV)), 0.), 2.6);
        float d = acos(clamp(dot(normalize(vP), uO), -1., 1.));
        float vif = uK * smoothstep(2.6, 1.2, uW);
        float trait = exp(-pow((d - uW) / .022, 2.)) * step(.001, uW);
        float sillage = step(d, uW) * exp(-(uW - d) * 3.2);
        vec3 c = uFond + uBord * f * .55 + uOr * (f * uE * .55 + sillage * vif * .16) + uPale * trait * vif * 1.5;
        gl_FragColor = vec4(c, 1.);${COULEUR}}`,
  })));

  // the land, as dots: dim before the wave, gold after it, the largest places brighter
  const pos = [], poids = [], graine = [], villes = [];
  const N = 46000, PHI = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), a = i * PHI;
    const lat = Math.asin(y) / RAD, lon = Math.atan2(Math.cos(a) * rr, Math.sin(a) * rr) / RAD;
    const g = r(), w = r() ** 5;
    if (!surTerre(lon, lat)) continue;
    const v = vers(lon, lat);
    pos.push(v.x, v.y, v.z); poids.push(w); graine.push(g);
    if (w > .45) villes.push(v);
  }
  const terres = new THREE.BufferGeometry();
  terres.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  terres.setAttribute('aPoids', new THREE.Float32BufferAttribute(poids, 1));
  terres.setAttribute('aGraine', new THREE.Float32BufferAttribute(graine, 1));
  monde.add(new THREE.Points(terres, new THREE.ShaderMaterial({
    ...lumiere, uniforms: { ...u, uOr: { value: or }, uPale: { value: pale }, uNuit: { value: new THREE.Color('#5266b3') } },
    vertexShader: `attribute float aPoids, aGraine; uniform vec3 uO; uniform float uW, uK, uH, uT; varying float vLit, vVif, vP;
      void main(){ float d = acos(clamp(dot(position, uO), -1., 1.)); float depuis = uW - d;
        vLit = smoothstep(0., .04, depuis) * uK; vVif = vLit * exp(-depuis * 4.5); vP = aPoids;
        float scint = .8 + .2 * sin(uT * (1.5 + aGraine * 3.) + aGraine * 40.);
        float taille = (.011 + .03 * aPoids * vLit) * (1. + 1.6 * vVif) * scint;
        vec4 mv = modelViewMatrix * vec4(position * 1.002, 1.); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uOr, uPale, uNuit; varying float vLit, vVif, vP;
      void main(){ float a = smoothstep(.5, .12, length(gl_PointCoord - .5));
        vec3 c = mix(uNuit * .34, mix(uOr, uPale, vP * .5) * (.42 + 1.5 * vP), vLit) + uPale * vVif * 1.1;
        gl_FragColor = vec4(c * a, 1.);${COULEUR}}`,
  })));

  // the links that rise between places once the wave has reached them
  const lp = [], ls = [], lt = [], lg = [];
  const SEG = 40, proches = villes.filter(v => v.angleTo(O) < 1.75);
  for (let n = 0, essais = 0; n < 90 && essais < 4000; essais++) {
    const a = proches[Math.floor(r() * proches.length)], b = villes[Math.floor(r() * villes.length)], angle = a.angleTo(b);
    if (angle < .22 || angle > 1.25) continue;
    n++;
    const t0 = quand(a.angleTo(O)) + .25 + r() * 1.6, g = r(), h = .05 + angle * .2;
    const pt = s => a.clone().lerp(b, s).normalize().multiplyScalar(1.004 + h * Math.sin(Math.PI * s));
    for (let i = 0; i < SEG; i++) for (const s of [i / SEG, (i + 1) / SEG]) { const p = pt(s); lp.push(p.x, p.y, p.z); ls.push(s); lt.push(t0); lg.push(g); }
  }
  const liens = new THREE.BufferGeometry();
  liens.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  liens.setAttribute('aS', new THREE.Float32BufferAttribute(ls, 1));
  liens.setAttribute('aT0', new THREE.Float32BufferAttribute(lt, 1));
  liens.setAttribute('aGraine', new THREE.Float32BufferAttribute(lg, 1));
  monde.add(new THREE.LineSegments(liens, new THREE.ShaderMaterial({
    ...lumiere, uniforms: { ...u, uOr: { value: or }, uPale: { value: pale } },
    vertexShader: `attribute float aS, aT0, aGraine; uniform float uS, uK; varying float vA, vTete;
      void main(){ float p = clamp((uS - aT0) / .9, 0., 1.); p = p * p * (3. - 2. * p);
        float passe = exp(-pow((aS - fract(uS * .16 + aGraine)) / .07, 2.));
        vTete = exp(-pow((aS - p) / .06, 2.)) * (1. - p) * 2. + passe * step(1., p);
        vA = step(aS, p) * step(.001, p) * uK * (.3 + vTete);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uOr, uPale; varying float vA, vTete; void main(){ gl_FragColor = vec4(mix(uOr, uPale, clamp(vTete, 0., 1.)) * vA, 1.);${COULEUR}}`,
  })));

  // the sparks of the burst: each one a streak, thrown out of the point towards the camera
  const ed = [], ev = [], eq = [], eg = [];
  for (let i = 0; i < 2600; i++) {
    const z = 2 * r() - 1, a = TAU * r(), s = Math.sqrt(1 - z * z);
    const d = new THREE.Vector3(s * Math.cos(a), s * Math.sin(a), z).multiplyScalar(.2 + 1.5 * r()).add(O).normalize();
    const v = .35 + 4.2 * r() ** 2.2, g = r();
    for (const q of [0, 1]) { ed.push(d.x, d.y, d.z); ev.push(v); eq.push(q); eg.push(g); }
  }
  const eclats = new THREE.BufferGeometry();
  eclats.setAttribute('position', new THREE.Float32BufferAttribute(ed, 3));
  eclats.setAttribute('aV', new THREE.Float32BufferAttribute(ev, 1));
  eclats.setAttribute('aQ', new THREE.Float32BufferAttribute(eq, 1));
  eclats.setAttribute('aGraine', new THREE.Float32BufferAttribute(eg, 1));
  eclats.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
  const jet = `attribute float aV, aQ, aGraine; uniform vec3 uO; uniform float uS, uK, uH; varying float vA;
    vec3 lieu(float s){ return uO * 1.01 + position * aV * (1. - exp(-1.5 * s)) / 1.5; }`;
  const vie = 'smoothstep(0., .04, uS) * exp(-uS * (.55 + aGraine * 1.1)) * step(.0001, uS) * uK';
  const braise = `uniform vec3 uOr, uPale; varying float vA; void main(){ gl_FragColor = vec4(mix(uOr, uPale, clamp(vA, 0., 1.)) * vA, 1.);${COULEUR}}`;
  monde.add(new THREE.LineSegments(eclats, new THREE.ShaderMaterial({
    ...lumiere, uniforms: { ...u, uOr: { value: or }, uPale: { value: pale } },
    vertexShader: `${jet} void main(){ float s = max(0., uS - aQ * (.05 + .1 * aGraine)); vA = ${vie} * (1. - aQ) * 1.5;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(lieu(s), 1.); }`,
    fragmentShader: braise,
  })));
  const tetes = new THREE.BufferGeometry();
  for (const k of ['position', 'aV', 'aQ', 'aGraine']) tetes.setAttribute(k, eclats.getAttribute(k));
  tetes.setDrawRange(0, 2600); tetes.boundingSphere = eclats.boundingSphere;
  monde.add(new THREE.Points(tetes, new THREE.ShaderMaterial({
    ...lumiere, uniforms: { ...u, uOr: { value: or }, uPale: { value: pale } },
    vertexShader: `${jet} void main(){ vA = ${vie} * aQ * 1.4; float taille = .016 + .03 * aGraine;
      vec4 mv = modelViewMatrix * vec4(lieu(uS), 1.); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uOr, uPale; varying float vA; void main(){ float a = smoothstep(.5, .1, length(gl_PointCoord - .5)); gl_FragColor = vec4(mix(uOr, uPale, .6) * vA * a, 1.);${COULEUR}}`,
  })));

  // the wave once it has left the planet: a ring that opens around it
  const anneau = new THREE.Mesh(new THREE.RingGeometry(.988, 1, 200, 1), new THREE.ShaderMaterial({
    ...lumiere, side: THREE.DoubleSide, uniforms: { uC: { value: pale }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uA; void main(){ gl_FragColor = vec4(uC * uA, 1.);${COULEUR}}`,
  }));
  anneau.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), O); monde.add(anneau);

  const ciel = new THREE.BufferGeometry(), cp = [], cg = [];
  for (let i = 0; i < 700; i++) { const z = 2 * r() - 1, a = TAU * r(), s = Math.sqrt(1 - z * z); cp.push(40 * s * Math.cos(a), 40 * s * Math.sin(a), 40 * z); cg.push(r()); }
  ciel.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
  ciel.setAttribute('aGraine', new THREE.Float32BufferAttribute(cg, 1));
  scene.add(new THREE.Points(ciel, new THREE.ShaderMaterial({
    ...lumiere, uniforms: { ...u, uC: { value: new THREE.Color(palette.papier) } },
    vertexShader: `attribute float aGraine; uniform float uH, uT; varying float vA;
      void main(){ vA = (.12 + .5 * aGraine * aGraine) * (.75 + .25 * sin(uT * (1. + aGraine * 2.) + aGraine * 30.)); float taille = .07 + .12 * aGraine;
        vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; ${TAILLE} }`,
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float a = smoothstep(.5, .1, length(gl_PointCoord - .5)); gl_FragColor = vec4(uC * vA * a, 1.);${COULEUR}}`,
  })));

  const aura = glow({ color: palette.or, size: 3.5, opacity: 0 }); aura.position.z = -.2; scene.add(aura);
  const coeur = glow({ color: palette.orPale, size: 1, opacity: 0 }), chaud = glow({ color: palette.or, size: 1, opacity: 0 }), trait = glow({ color: palette.orPale, size: 1, opacity: 0 });
  for (const s of [chaud, coeur, trait]) { s.material.depthTest = false; s.renderOrder = 4; monde.add(s); s.position.copy(O).multiplyScalar(1.02); }

  // the light that runs down from the planet and out of the frame
  const coulee = new THREE.Mesh(new THREE.PlaneGeometry(.7, 2.4), new THREE.ShaderMaterial({
    ...lumiere, uniforms: { uC: { value: pale }, uOr: { value: or }, uP: { value: 0 }, uA: { value: 0 }, uT: u.uT },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uC, uOr; uniform float uP, uA, uT; varying vec2 vUv;
      void main(){ float x = abs(vUv.x - .5) * 2., y = 1. - vUv.y;
        float fil = exp(-pow(x / .012, 2.)), halo = exp(-pow(x / .16, 2.)) * .05;
        float trace = smoothstep(uP, uP - .08, y) * smoothstep(0., .12, y);
        float passe = .7 + .5 * exp(-pow((fract(y * .9 - uT * .45) - .5) / .12, 2.));
        float tete = exp(-pow((y - uP) / .05, 2.)) * step(uP, .999);
        gl_FragColor = vec4((uC * fil * passe + uOr * halo + uC * tete * exp(-pow(x / .1, 2.))) * trace * uA + uC * tete * exp(-pow(x / .1, 2.)) * uA, 1.);${COULEUR}}`,
  }));
  coulee.position.set(0, -2.17, 0); scene.add(coulee);

  const taille = new THREE.Vector2();
  return {
    update(t) {
      const s = t - T0, K = 1 - smooth(seg(t, FIN, FIN + 1.3)), p = t / meta.duration * TAU;
      u.uT.value = t; u.uS.value = s; u.uW.value = front(s); u.uK.value = K;
      u.uH.value = renderer.getDrawingBufferSize(taille).y;
      const sorti = seg(s, 2.1, 3.1);
      u.uE.value = K * (smooth(sorti) * .65 + .5 * Math.exp(-Math.max(0, s - 2.4) * 1.2) * step01(s - 2.2));

      monde.rotation.set(CENTRE[1] * RAD - .1, -CENTRE[0] * RAD + .16 * Math.sin(p - .6), 0);
      const recul = s > 0 ? .5 * Math.exp(-s * 1.1) : 0;
      camera.position.set(0, .05 * Math.sin(p), 7.7 - .45 * Math.sin(p / 2) ** 2 + recul * .5);
      camera.lookAt(0, 0, 0);

      // the point gathers, holds its breath, bursts, then stays as a small star
      const avant = s < 0 ? smooth(seg(t, .15, T0 - .12)) * (1 - smooth(seg(t, T0 - .12, T0))) : 0;
      const eclair = s > 0 ? Math.exp(-s * 2.4) : 0, reste = s > 0 ? K * (.2 + .04 * Math.sin(t * 3)) : 0;
      coeur.scale.setScalar(.12 + .5 * avant + 2.6 * eclair + .2 * reste); coeur.material.opacity = Math.min(1, avant * .9 + eclair * 1.6 + reste * 4);
      chaud.scale.setScalar(.3 + .9 * avant + 4.6 * eclair + .55 * reste); chaud.material.opacity = Math.min(1, avant * .5 + eclair * .9 + reste * .6);
      trait.scale.set(.6 * avant + 11 * Math.exp(-Math.max(0, s) * 1.7) * step01(s) + 1.6 * reste, .05 + .1 * eclair, 1); trait.material.opacity = Math.min(1, avant + eclair * 1.4 + reste * 1.5);

      const a = seg(s, 2.2, 6.2);
      anneau.scale.setScalar(1 + 2.9 * (1 - Math.exp(-3 * a)));
      anneau.material.uniforms.uA.value = K * smooth(seg(s, 2.2, 2.5)) * (1 - smooth(a)) * .9;
      aura.material.opacity = u.uE.value * .2;

      coulee.material.uniforms.uP.value = seg(s, 2.5, 3.5) ** .8;
      coulee.material.uniforms.uA.value = K * step01(s - 2.5);
    },
  };
}

const step01 = x => (x > 0 ? 1 : 0);
