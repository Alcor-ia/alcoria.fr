// PROPOSAL B, "la structure vertigineuse": a lattice that builds itself out of nothing. One node, close up; it
// throws a strut, a node, then three, in the twelve directions of an icosahedron (a quasi-crystal: an order no
// human draws). It grows faster and faster while the camera falls back, until the single node of the first second
// is lost inside a huge faceted architecture, crossed by gold signals. Solid ink volumes, lit, the far side
// fading into the paper.
import * as THREE from 'three';
import { palette } from '../core/brand.js';
import { seg, smooth, rng } from '../core/ease.js';

export const meta = {
  title: 'IA, variante B : la structure vertigineuse', duration: 12, loop: true, poster: 10,
  stage: { transparent: true, fov: 30, shadows: false },
  video: { fond: palette.papier, w: 1280, h: 1280 },
};

const T0 = .4, TISSE = 7.2, FIN = 11.1, B = .62, RAYON = 5.6, ECART = .86, D0 = 2.3, D1 = 21.5;
const COULEUR = '\n#include <colorspace_fragment>\n';

export function setup({ scene, camera }) {
  scene.environment = null;
  const r = rng(5), PHI = (1 + Math.sqrt(5)) / 2;
  const DIRS = [];
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) { const v = [0, s1, s2 * PHI]; DIRS.push(new THREE.Vector3(v[k], v[(k + 1) % 3], v[(k + 2) % 3]).normalize()); }
  const dedans = p => DIRS.every(d => d.dot(p) < RAYON);

  // growth: each node tries a few of the twelve directions; a place too close to an existing node is refused
  const noeuds = [{ p: new THREE.Vector3(), g: 0, parent: -1 }], aretes = [], grille = new Map();
  const cle = p => `${Math.floor(p.x)},${Math.floor(p.y)},${Math.floor(p.z)}`;
  const voisins = p => { const o = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { const c = grille.get(`${Math.floor(p.x) + x},${Math.floor(p.y) + y},${Math.floor(p.z) + z}`); if (c) o.push(...c); } return o; };
  const poser = i => { const k = cle(noeuds[i].p); if (!grille.has(k)) grille.set(k, []); grille.get(k).push(i); };
  poser(0);
  for (let i = 0; i < noeuds.length; i++) {
    const n = noeuds[i], essais = DIRS.map(d => [r(), d]).sort((a, b) => a[0] - b[0]);
    let faits = 0; const max = i === 0 ? 3 : r() < .45 ? 3 : 2;
    for (const [, d] of essais) {
      if (faits >= max) break;
      const q = n.p.clone().add(d);
      if (!dedans(q) || voisins(q).some(j => noeuds[j].p.distanceTo(q) < ECART)) continue;
      noeuds.push({ p: q, g: n.g + .75 + .5 * r(), parent: i }); poser(noeuds.length - 1); aretes.push([i, noeuds.length - 1, 0]); faits++;
    }
  }
  // nodes one strut apart that are not linked yet close the tree into a lattice
  const liees = new Set(aretes.map(([a, b]) => a * 100000 + b));
  for (let i = 0; i < noeuds.length; i++) for (const j of voisins(noeuds[i].p)) {
    if (j <= i || liees.has(i * 100000 + j) || liees.has(j * 100000 + i) || Math.abs(noeuds[i].p.distanceTo(noeuds[j].p) - 1) > .02) continue;
    aretes.push([i, j, 1]);
  }
  const G = Math.max(...noeuds.map(n => n.g)), E = Math.exp(B * TISSE) - 1;
  const ne = g => Math.log(1 + g / G * E) / B;
  for (const n of noeuds) n.t = ne(n.g);

  // three places on the rim, from which the signals leave: how many struts away each node is from each
  const adj = noeuds.map(() => []); for (const [a, b] of aretes) { adj[a].push(b); adj[b].push(a); }
  const loin = v => noeuds.reduce((m, n, i) => (n.p.dot(v) > noeuds[m].p.dot(v) ? i : m), 0);
  const sauts = [new THREE.Vector3(1, .6, .3), new THREE.Vector3(-.7, -.2, .8), new THREE.Vector3(-.2, .5, -1)].map(v => {
    const d = new Float32Array(noeuds.length).fill(-1), file = [loin(v)]; d[file[0]] = 0;
    for (let k = 0; k < file.length; k++) for (const j of adj[file[k]]) if (d[j] < 0) { d[j] = d[file[k]] + 1; file.push(j); }
    return d;
  });
  const dist = i => [sauts[0][i], sauts[1][i], sauts[2][i]];

  const u = { uT: { value: 0 }, uK: { value: 1 }, uCam: { value: D0 }, uR: { value: 1 }, uTau: { value: new THREE.Vector3() }, uPense: { value: 0 },
    uOr: { value: new THREE.Color(palette.or) }, uEncre: { value: new THREE.Color(palette.encre) }, uGris: { value: new THREE.Color(palette.gris) }, uPapier: { value: new THREE.Color(palette.papier) } };
  const COMMUN = `uniform float uT, uK, uCam, uR, uPense; uniform vec3 uTau;
    float pensee(vec3 d){ vec3 f = fract((uTau - d) / vec3(30., 37., 33.)); vec3 e = exp(-f * 13.) * step(d, uTau); return max(e.x, max(e.y, e.z)) * uPense; }`;
  const FRAG = `uniform vec3 uOr, uEncre, uGris, uPapier; uniform float uK, uCam, uR; varying vec3 vN, vV; varying float vOr, vZ;
    void main(){ vec3 n = normalize(vN); float d = dot(n, normalize(vec3(-.5, .75, .45))) * .5 + .5, nv = max(dot(n, normalize(vV)), 0.);
      vec3 c = mix(uEncre, uGris, d * d * .5 + .2 * pow(1. - nv, 3.));
      c = mix(c, uOr * (.86 + .14 * d), vOr);
      float brume = smoothstep(uCam - uR * .35, uCam + uR * 1.3, vZ) * .62;
      gl_FragColor = vec4(mix(c, uPapier, brume), uK);${COULEUR}}`;
  const matiere = vertex => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: FRAG, transparent: true, toneMapped: false });
  const monde = new THREE.Group(); scene.add(monde);

  const tige = new THREE.InstancedBufferGeometry().copy(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, .5, 0));
  const A = [], Bb = [], tn = [], td = [], da = [], db = [];
  for (const [a, b, ferme] of aretes) {
    const na = noeuds[a], nb = noeuds[b];
    A.push(...na.p); Bb.push(...nb.p); da.push(...dist(a)); db.push(...dist(b));
    if (ferme) { const t = Math.max(na.t, nb.t) + .15; tn.push(t); td.push(.3); } else { tn.push(na.t); td.push(Math.max(nb.t - na.t, .02)); }
  }
  tige.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(A), 3));
  tige.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(Bb), 3));
  tige.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(tn), 1));
  tige.setAttribute('aDur', new THREE.InstancedBufferAttribute(new Float32Array(td), 1));
  tige.setAttribute('aDa', new THREE.InstancedBufferAttribute(new Float32Array(da), 3));
  tige.setAttribute('aDb', new THREE.InstancedBufferAttribute(new Float32Array(db), 3));
  tige.instanceCount = aretes.length;
  const tiges = new THREE.Mesh(tige, matiere(`attribute vec3 aA, aB, aDa, aDb; attribute float aT, aDur; varying vec3 vN, vV; varying float vOr, vZ; ${COMMUN}
    void main(){ vec3 axe = aB - aA; float l = length(axe); vec3 y = axe / l, x = normalize(cross(y, abs(y.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), z = cross(x, y);
      float g = clamp((uT - aT) / aDur, 0., 1.), p = pensee(mix(aDa, aDb, position.y)), bout = (1. - g) * step(.001, g) * smoothstep(.6, 1., position.y);
      float ray = .05 * (1. + .9 * p) * step(.0001, g);
      vec3 pos = aA + (x * position.x + z * position.z) * ray + y * position.y * l * g;
      vOr = clamp(max(smoothstep(.42, .58, p), bout * 2.), 0., 1.);
      vec4 mv = modelViewMatrix * vec4(pos, 1.); vN = normalMatrix * (x * normal.x + z * normal.z); vV = -mv.xyz; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`));
  tiges.frustumCulled = false; monde.add(tiges);

  const boule = new THREE.InstancedBufferGeometry().copy(new THREE.SphereGeometry(1, 20, 14));
  boule.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(noeuds.flatMap(n => [...n.p])), 3));
  boule.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(noeuds.map(n => n.t)), 1));
  boule.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(noeuds.flatMap((n, i) => dist(i))), 3));
  boule.instanceCount = noeuds.length;
  const boules = new THREE.Mesh(boule, matiere(`attribute vec3 aP, aD; attribute float aT; varying vec3 vN, vV; varying float vOr, vZ; ${COMMUN}
    void main(){ float age = uT - aT, ne = step(0., age), p = pensee(aD);
      float venue = ne * exp(-max(age, 0.) * 9.), pop = ne * (1. - exp(-max(age, 0.) * 14.) * cos(max(age, 0.) * 16.));
      vOr = clamp(max(smoothstep(.42, .58, p), venue * 1.6), 0., 1.);
      vec4 mv = modelViewMatrix * vec4(aP + position * .13 * pop * (1. + .5 * venue + .75 * p), 1.);
      vN = normalMatrix * normal; vV = -mv.xyz; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`));
  boules.frustumCulled = false; monde.add(boules);

  // a vertex of the crystal points down: the ink line of the schema leaves from it
  monde.quaternion.setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, -1, 0));
  const pose = monde.quaternion.clone(), tour = new THREE.Quaternion(), HAUT = new THREE.Vector3(0, 1, 0);
  const pied = Math.min(...noeuds.map(n => n.p.clone().applyQuaternion(pose).y));
  const fil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { ...u, uL: { value: 1.5 }, uVu: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uOr, uEncre; uniform float uL, uK, uVu, uPense; uniform vec3 uTau; varying vec2 vUv;
      void main(){ float x = abs(vUv.x - .5) * 12., passe = exp(-fract(uTau.x / 30. - (1. - vUv.y) * 1.2) * 9.) * uPense;
        float l = uL * (1. + 1.2 * passe);
        gl_FragColor = vec4(mix(uEncre, uOr, clamp(passe * 1.6, 0., 1.)), uK * step(1. - vUv.y, uVu) * smoothstep(l + .4, l - .4, x));${COULEUR}}`,
  }));
  scene.add(fil);

  return {
    update(t, ctx) {
      const s = t - T0, K = 1 - smooth(seg(t, FIN, FIN + .8));
      const q = Math.min(1, Math.max(0, Math.exp(B * s) - 1) / E), vu = Math.pow(q, .62);
      const cam = D0 + (D1 - D0) * vu + 1.4 * smooth(seg(s, TISSE, 12));
      u.uT.value = s; u.uK.value = K; u.uCam.value = cam; u.uR.value = Math.max(1.2, RAYON * 1.25 * Math.min(1, q * 1.05 + .02));
      u.uPense.value = smooth(seg(s, TISSE - .5, TISSE + .2));
      const sp = Math.max(0, s - TISSE + .5), tau = 7 * sp + 2.2 * sp * sp;
      u.uTau.value.set(tau, tau * .93 - 6, tau * 1.07 - 11);

      monde.quaternion.copy(tour.setFromAxisAngle(HAUT, .3 + .16 * t)).multiply(pose);
      monde.position.y = .75 * vu;
      camera.position.set(0, 0, cam); camera.lookAt(0, 0, 0);

      const h = ctx.stage.height || 720, px = 2 * Math.tan(camera.fov * Math.PI / 360) * cam / (camera.zoom * h), bas = -cam * Math.tan(camera.fov * Math.PI / 360) / camera.zoom - 1, haut = pied + monde.position.y + .5;
      fil.scale.set(12 * px, haut - bas, 1); fil.position.set(0, (haut + bas) / 2, 0);
      fil.material.uniforms.uVu.value = smooth(seg(s, TISSE - .6, TISSE + .5));
    },
  };
}
