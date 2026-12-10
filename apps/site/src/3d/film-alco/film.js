// Le film d'Alco : le symbole devenu personnage, sur le serveur d'une entreprise. Deux demandes : une
// complexe (les données confidentielles sont anonymisées sur place avant qu'un grand modèle, dans le cloud,
// écrive les brouillons) et une simple (il la traite seul). Tout dépend du temps, en secondes : le rendu
// image par image est exact. Les scènes sont écrites sur un temps de scène (t) que temps.js cale sur la voix
// (T, le temps du film). Les textes et les sous-titres sont dans une couche HTML posée sur le canevas (ui).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSolidLogo } from '../core/solid.js';
import { mat } from '../core/materials.js';
import { glow } from '../core/fx.js';
import { palette as P } from '../core/brand.js';
import { seg, smooth, smoother, outCubic, inOutCubic, outBack, spring, clamp, lerp, rng, noise3, TAU } from '../core/ease.js';
import { surTerre, VILLES, AVIGNON } from './terre.js';
import { DUREE, scene as versScene, calage } from './temps.js';

export const meta = {
  title: 'Le film d\'Alco',
  duration: DUREE,
  stage: { background: '#0b1230', fov: 26, far: 400, exposure: 1.0, envIntensity: 0.55, fog: { color: '#0b1230', near: 22, far: 95 },
    bloom: { strength: 0.34, radius: 0.55, threshold: 0.97 }, post: { vignette: 0.34, grain: 0.012, samples: 4 } },
};

const DEG = Math.PI / 180;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const NUIT = '#0b1230';
const CUT = 12, FIN = 92.3, LOIN = 60;

const HOME = v3(0, 0.62, 0), ANNEAU = v3(2.3, 0.86, -1.2), COFFRE = v3(4.5, 0, -1.2), ECRAN = v3(-4.2, 1.02, 0.8);
const ETAGERE = v3(-2.7, 0, -2.3), PORTE = v3(-0.8, 0, -4), NUAGE = v3(3, 7.5, -17);

const BULLES = [
  [19.8, 27.4, 'Prépare une réponse aux 10 derniers tickets du support.', false],
  [75.0, 77.2, '10 brouillons, prêts à relire', true],
  [77.5, 81.0, 'Réécris ce mail.', false],
  [81.3, 85.2, 'Mail réécrit', true],
];
const BESOINS = ['Tickets', 'Clients', 'Commandes', 'Factures'];
const TICKETS = [
  ['Ticket n° 4821', 'Claire Aubrun', 'Cliente n° 20 318', 'Commande n° 7741', '« J\'ai été facturée deux fois. »', 'Cliente A'],
  ['Ticket n° 4822', 'Hugo Serrat', 'Client n° 18 094', 'Commande n° 7752', '« Mon colis n\'est pas arrivé. »', 'Client B'],
  ['Ticket n° 4823', 'Inès Vidalenc', 'Cliente n° 21 660', 'Commande n° 7760', '« L\'article est arrivé abîmé. »', 'Cliente C'],
  ['Ticket n° 4824', 'Paul Marsac', 'Client n° 9 412', 'Commande n° 7768', '« L\'adresse de livraison est fausse. »', 'Client D'],
];

const CSS = `
.fa { position: absolute; inset: 0; overflow: hidden; font-family: "Red Hat Text", Arial, sans-serif; color: ${P.papier}; -webkit-font-smoothing: antialiased; }
.fa * { position: absolute; margin: 0; }
.fa b { position: static; font-weight: inherit; color: ${P.or}; }
.fa br { position: static; }
.fa-st { left: 0; right: 0; bottom: 88px; height: 60px; font: 500 48px/60px "Sora", sans-serif; letter-spacing: -.02em; text-shadow: 0 2px 26px rgba(8,13,36,.95), 0 0 5px rgba(8,13,36,.75); }
.fa-st div { left: 50%; top: 0; margin-left: -50%; width: 100%; text-align: center; white-space: nowrap; }
.fa-st p { position: static; display: inline-block; padding: 0 26px; border-radius: 30px; background: rgba(8,13,36,.46); box-shadow: 0 0 34px 20px rgba(8,13,36,.46); }
.fa-st.clair p { background: none; box-shadow: none; }
.fa-st span, .fa-titre span { position: static; }
.fa-titre { left: 130px; top: 50%; width: 1300px; font: 500 66px/1.14 "Sora", sans-serif; letter-spacing: -.03em; text-shadow: 0 2px 30px rgba(8,13,36,.9); }
.fa-titre div { position: static; white-space: nowrap; }
.fa-bulle { left: 0; top: 0; padding: 22px 30px; border-radius: 26px 26px 26px 6px; background: ${P.papier}; color: ${P.encre}; font: 500 36px/1.3 "Red Hat Text", sans-serif; white-space: nowrap; transform-origin: 0 100%; box-shadow: 0 18px 50px rgba(4,8,26,.45); }
.fa-bulle i { position: relative; display: inline-block; width: 30px; height: 30px; margin: -4px 12px -6px 0; border-radius: 50%; background: ${P.encre}; vertical-align: baseline; }
.fa-bulle i::after { content: ""; position: absolute; left: 10px; top: 6px; width: 7px; height: 13px; border: solid ${P.or}; border-width: 0 3.5px 3.5px 0; transform: rotate(42deg); }
.fa-puce { left: 0; top: 0; padding: 11px 24px; border-radius: 999px; border: 2px solid ${P.or}; color: ${P.papier}; background: rgba(11,18,48,.72); font: 500 30px/1 "Red Hat Text", sans-serif; white-space: nowrap; }
.fa-lieu { left: 0; top: 0; font: 500 26px/1 "Sora", sans-serif; letter-spacing: -.01em; white-space: nowrap; color: ${P.papier}; text-shadow: 0 2px 16px rgba(8,13,36,.9); }
.fa-lieu::before { content: ""; position: absolute; left: -22px; top: 8px; width: 10px; height: 10px; border-radius: 50%; background: ${P.or}; }
.fa-voile { inset: 0; opacity: 0; }
.fa-bas { left: 0; right: 0; bottom: 0; height: 360px; background: linear-gradient(to top, rgba(8,13,36,.72), rgba(8,13,36,0)); }
.fa-nom { left: 0; right: 0; top: 0; bottom: 0; }
.fa-nom span { left: 868px; top: 428px; font: 500 172px/1 "Sora", sans-serif; letter-spacing: -.035em; white-space: nowrap; }
.fa-nom p { left: 0; right: 0; top: 716px; text-align: center; font: 500 34px/1 "Sora", sans-serif; letter-spacing: -.01em; color: ${P.orPale}; }
`;

function hermite(keys, t, dim) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0].slice(1, 1 + dim);
  if (t >= keys[n - 1][0]) return keys[n - 1].slice(1, 1 + dim);
  let i = 0; while (keys[i + 1][0] < t) i++;
  const ecart = (a, b) => { let e = 0; for (let d = 1; d <= dim; d++) e += Math.abs(keys[a][d] - keys[b][d]); return e; };
  const arret = k => k === 0 || k === n - 1 || ecart(k, k - 1) < 0.6 || ecart(k, k + 1) < 0.6;
  const pente = (k, d) => (arret(k) ? 0 : (keys[k + 1][d] - keys[k - 1][d]) / (keys[k + 1][0] - keys[k - 1][0]));
  const k1 = keys[i], k2 = keys[i + 1], h = k2[0] - k1[0], u = (t - k1[0]) / h, u2 = u * u, u3 = u2 * u, out = [];
  for (let d = 1; d <= dim; d++) out.push((2 * u3 - 3 * u2 + 1) * k1[d] + (u3 - 2 * u2 + u) * pente(i, d) * h * 0.85 + (-2 * u3 + 3 * u2) * k2[d] + (u3 - u2) * pente(i + 1, d) * h * 0.85);
  return out;
}

const CAM_TERRE = [
  [0, -3.9, 1.6, 21, -3.9, 0, 0],
  [7.5, -3.0, 1.2, 15.5, -2.6, 0.4, 0],
  [10.2, 0.6, 2.2, 8.6, 0.3, 2.0, 0],
  [12.2, 0, 2.95, 4.75, 0, 2.9, 0],
];
const CAM = [
  [12, 0, 30, 9, 0, 0, 0],
  [15, 0, 7.5, 12.5, 0, 0.6, 0],
  [17.6, -1.2, 2.5, 7.6, -0.2, 1.0, 0],
  [19.8, -2.3, 2.5, 8.6, -1.5, 1.3, 0.2],
  [26.6, -2.1, 2.7, 8.9, -1.4, 1.25, 0.2],
  [28.8, 2.8, 2.7, 8.6, 3.4, 0.8, -0.2],
  [33.4, 3.1, 2.5, 7.8, 3.2, 0.85, -0.4],
  [36.2, 2.7, 2.1, 6.2, 2.7, 0.85, -0.9],
  [38.6, 2.3, 1.0, 2.5, 2.3, 0.88, -1.2],
  [39.6, 2.3, 1.0, 2.45, 2.3, 0.88, -1.2],
  [43.6, 2.3, 1.02, 2.7, 2.3, 0.88, -1.2],
  [45.0, 2.9, 2.2, 5.8, 1.4, 0.8, -0.1],
  [46.2, 2.2, 2.8, 7.6, 0.6, 0.8, -0.3],
  [49.6, -1.6, 2.5, 5.6, -1.9, 0.9, -1.7],
  [53.4, -1.0, 2.5, 4.6, 0.0, 1.0, -2.6],
  [56.0, -3.7, 1.9, 0.5, -0.15, 1.0, -3.4],
  [58.7, -3.55, 1.9, 0.35, -0.15, 1.1, -3.6],
  [60.2, -2.4, 3.0, -2.2, 0.2, 3.4, -10],
  [61.9, 0.6, 6.2, -4.5, 3, 6.6, -17],
  [65.6, 0.2, 6.4, -4.8, 3, 6.6, -17],
  [67.5, -2.4, 3.4, -1.0, -0.5, 1.8, -5.5],
  [68.9, -2.6, 2.0, 1.2, 0.3, 0.75, -2.6],
  [69.9, 2.3, 1.0, 2.5, 2.3, 0.88, -1.2],
  [70.8, 2.3, 1.0, 2.45, 2.3, 0.88, -1.2],
  [73.0, 2.3, 1.02, 2.7, 2.3, 0.88, -1.2],
  [75.6, -2.6, 2.6, 8.4, -1.9, 1.3, 0.2],
  [84.6, -2.3, 2.5, 8.0, -1.8, 1.25, 0.2],
  [88.2, 0, 6.2, 14.5, 0.3, 0.8, -1.2],
  [FIN, 0.4, 9.5, 19, 0.6, 1.4, -2.5],
];

const PRES = [1.0, 0, 0.95];
const SAUTS = [
  [27.2, 28.7, [0, 0.62, 0], [4.5, 0, 0.95], 3],
  [29.0, 29.3, [4.5, 0, 0.95], [4.5, 0, 0.3], 0],
  [29.3, 29.95, [4.5, 0, 0.3], [3.5, 0, 1.1], 1],
  [35.3, 36.6, [3.5, 0, 1.1], PRES, 3],
  [47.2, 47.8, PRES, [0, 0.62, 0], 1],
  [47.8, 48.4, [0, 0.62, 0], [-1.5, 0, -1.6], 1],
  [52.6, 53.8, [-1.5, 0, -1.6], [0.5, 0, -2.6], 2],
  [69.1, 69.8, [0.5, 0, -2.6], PRES, 2],
  [73.0, 74.3, PRES, [0, 0.62, 0], 2],
];
const REGARDS = [[0, 0], [20.0, -36], [22.6, -10], [27.0, 32], [28.8, 8], [30.9, -22], [33.6, -40], [35.2, -18], [36.7, 38], [45.6, 0], [47.0, -34], [48.6, -40], [52.4, 26], [53.9, 0], [58, 10], [68.2, 26], [69.9, 38], [72.9, -26], [74.5, -38], [76.4, -10], [77.6, -38], [78.9, -30], [80.4, -38], [82, -6], [86, 0]];

export async function setup(ctx, ui, voix) {
  const { stage, scene, camera, renderer } = ctx;
  renderer.localClippingEnabled = true;
  await Promise.all(['500 40px Sora', '500 30px "Red Hat Text"', '600 30px "Red Hat Text"', '400 30px "Red Hat Text"'].map(f => document.fonts.load(f)));
  const R = rng(7);

  /* ---------- la couche de texte ---------- */
  const el = (cls, html = '', parent = root) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.appendChild(e); return e; };
  const style = document.createElement('style'); style.textContent = CSS; ui.appendChild(style);
  const root = document.createElement('div'); root.className = 'fa'; ui.appendChild(root);
  const bas = el('fa-bas');
  const bulles = BULLES.map(([, , txt, ok]) => el('fa-bulle', (ok ? '<i></i>' : '') + txt));
  const puces = BESOINS.map(b => el('fa-puce', b));
  const repliques = calage(voix);
  const titres = [], groupes = [];
  const st = el('fa-st');
  const span = (parent, m) => { const e = document.createElement('span'); e.textContent = m; parent.appendChild(e); return e; };
  repliques.forEach((r, k) => {
    if (r.muet) return;
    const boite = r.titre ? el('fa-titre') : st, parLigne = r.lignes.map(() => []);
    for (const m of r.mots) {
      const l = parLigne[m.g], dernier = l[l.length - 1];
      if (dernier && /^[?:!;]$/.test(m.m)) { dernier.txt += '\u202f' + m.m; dernier.b = m.b; } else l.push({ txt: m.m, a: m.a, b: m.b });
    }
    const lignes = parLigne.map((l, g) => {
      const e = el('', '', boite), p = r.titre ? e : e.appendChild(document.createElement('p'));
      l.forEach((m, i) => { if (i) p.appendChild(document.createTextNode(' ')); m.e = span(p, m.txt); m.suite = l[i + 1] ? l[i + 1].a : m.b + 0.08; });
      const suivante = parLigne[g + 1];
      return { e, mots: l, a: l[0].a - 0.14, b: suivante ? suivante[0].a - 0.14 : r.fin + 0.45 };
    });
    if (r.titre) titres.push({ e: boite, mots: lignes.flatMap(l => l.mots), a: r.t - 0.4, b: repliques[k + 1].titre ? repliques[k + 1].t - 0.5 : r.fin + 1.3 });
    else groupes.push(...lignes);
  });
  groupes.forEach((g, i) => { if (groupes[i + 1]) g.b = Math.min(g.b, groupes[i + 1].a - 0.02); });
  const OR = [250, 187, 60], PAPIER = [239, 237, 232];
  const allume = (ms, T) => {
    for (const m of ms) {
      const u = seg(T, m.a - 0.04, m.a + 0.06), v = seg(T, m.suite - 0.02, m.suite + 0.16);
      const c = OR.map((x, i) => Math.round(lerp(lerp(PAPIER[i], x, u), PAPIER[i], v)));
      m.e.style.color = `rgb(${c})`; m.e.style.opacity = lerp(0.62, 1, u);
    }
  };
  const tMot = (k, i) => repliques[k].mots[i].a;
  const tPuces = [6, 8, 10, 12].map(i => versScene(tMot(4, i)));
  const tSort = tMot(11, 5), tSensible = tMot(16, 6), tNullePart = tMot(17, 5), tFin = 75.6;
  const HOCHE = [tMot(3, 3), tMot(3, 9), tMot(16, 1), tMot(16, 6), tMot(18, 4)];
  const lieux = [['Chez vous', v3(-5.2, 0.5, -3.9), 14.2, 19.4], ['Chez vous', v3(-5.2, 0.5, -3.9), 86.2, 91.4], ['Le cloud', v3(NUAGE.x + 3.3, NUAGE.y + 1.4, NUAGE.z), 60.2, 66.0],
    ['Données confidentielles', v3(3.9, 2.05, -1.2), 30.5, 33.3], ['Données publiques', v3(-3.3, 1.5, -2.3), 48.4, 52.2]].map(([txt, p, a, b]) => ({ e: el('fa-lieu', txt), p, a, b }));
  const eclair = el('fa-voile'); eclair.style.background = `radial-gradient(circle at 50% 50%, #fff7e2 0%, ${P.or} 38%, #f3c96b 100%)`;
  const voile = el('fa-voile'); voile.style.background = NUIT;
  const nom = el('fa-nom', '<span>Alcoria</span><p>Conseil et formation IA près d\'Avignon</p>'); nom.style.opacity = 0;
  const W = () => stage.width, H = () => stage.height;
  const proj = new THREE.Vector3();
  const ecran = p => { proj.copy(p).project(camera); return [(proj.x * 0.5 + 0.5) * 1920, (-proj.y * 0.5 + 0.5) * 1080, proj.z < 1]; };
  const fondu = (t, a, b, i = 0.45, o = 0.35) => Math.min(seg(t, a, a + i), 1 - seg(t, b - o, b));

  /* ---------- la Terre ---------- */
  const terre = new THREE.Group(); scene.add(terre);
  const RT = 4;
  const globe = new THREE.Group(); terre.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(RT, 96, 64), new THREE.ShaderMaterial({
    uniforms: { a: { value: new THREE.Color('#0a1232') }, b: { value: new THREE.Color('#2a3c86') } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 a, b; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - max(dot(vN, vV), 0.), 2.6); float l = max(dot(vN, normalize(vec3(-.5,.5,.7))), 0.); gl_FragColor = vec4(mix(a * (.55 + .7 * l), b, f * .9), 1.); }',
  })));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(RT * 1.16, 64, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(dot(-vN, vV), 0.), 3.2); gl_FragColor = vec4(vec3(.36,.5,1.) * f * 1.5, 1.); }',
  })); terre.add(halo);
  const ll = (lon, lat, r = RT) => v3(r * Math.cos(lat * DEG) * Math.sin(lon * DEG), r * Math.sin(lat * DEG), r * Math.cos(lat * DEG) * Math.cos(lon * DEG));
  {
    const N = 52000, pos = [], kind = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, lat = Math.asin(y) / DEG, lon = (((i * 137.50776405) % 360) + 360) % 360 - 180;
      const land = surTerre(lon, lat);
      if (!land && i % 5) continue;
      const p = ll(lon, lat, RT * 1.003); pos.push(p.x, p.y, p.z); kind.push(land ? 1 : 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
    globe.add(new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { taille: { value: 1 } },
      vertexShader: 'attribute float kind; uniform float taille; varying float vK; varying float vF; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vec3 n = normalize(normalMatrix * normalize(position)); vF = smoothstep(.0, .35, dot(n, normalize(-p.xyz))); vK = kind; gl_PointSize = taille * (kind > .5 ? 62. : 34.) / -p.z; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float vK; varying float vF; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .32, d) * vF; vec3 c = vK > .5 ? vec3(.99,.92,.74) : vec3(.34,.44,.86); gl_FragColor = vec4(c * (vK > .5 ? 1.05 : .8), a * (vK > .5 ? 1. : .5)); }',
    })));
  }
  const arcs = [];
  {
    const paires = [[0, 1], [1, 2], [0, 5], [5, 3], [0, 6], [6, 10], [1, 4], [3, 7], [5, 8], [9, 1], [0, 12], [12, 13], [11, 4], [8, 7], [9, 6], [2, 3]];
    for (const [i, j] of paires) {
      const a = ll(...VILLES[i], 1).normalize(), b = ll(...VILLES[j], 1).normalize(), ang = a.angleTo(b), pts = [], us = [];
      for (let k = 0; k <= 80; k++) { const u = k / 80; pts.push(a.clone().lerp(b, u).normalize().multiplyScalar(RT * (1.006 + 0.22 * ang * Math.sin(Math.PI * u) * 0.5))); us.push(u); }
      const g = new THREE.BufferGeometry().setFromPoints(pts); g.setAttribute('u', new THREE.Float32BufferAttribute(us, 1));
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { tete: { value: 0 } },
        vertexShader: 'attribute float u; varying float vU; void main(){ vU = u; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: 'uniform float tete; varying float vU; void main(){ float d = tete - vU; float a = d > 0. ? exp(-d * 5.) : 0.; a *= step(vU, tete); gl_FragColor = vec4(vec3(2.2,1.55,.5) * a + vec3(.25,.2,.1) * step(vU, tete) * .5, 1.); }' });
      const l = new THREE.Line(g, m); globe.add(l); arcs.push({ m, d: R() * 3, v: 0.5 + R() * 0.35 });
    }
    for (const c of VILLES) { const s = glow({ color: P.or, size: 0.16, opacity: 0.9 }); s.position.copy(ll(...c, RT * 1.01)); globe.add(s); }
  }
  const phare = glow({ color: P.or, size: 0.5 }); phare.position.copy(ll(...AVIGNON, RT * 1.012)); globe.add(phare);
  const coeur = glow({ color: '#fff3d0', size: 0.2 }); coeur.position.copy(phare.position); globe.add(coeur);
  {
    const pos = [];
    for (let i = 0; i < 2600; i++) { const u = R() * 2 - 1, a = R() * TAU, r = 170 + R() * 60, s = Math.sqrt(1 - u * u); pos.push(r * s * Math.cos(a), r * u, r * s * Math.sin(a)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfd6f4', size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.75, fog: false, depthWrite: false })));
  }

  /* ---------- l'entreprise ---------- */
  const monde = new THREE.Group(); scene.add(monde);
  const hemi = new THREE.HemisphereLight('#7c88b8', '#0a0f24', 0.95); monde.add(hemi);
  const cle = stage.keyLight({ color: '#fff0d8', intensity: 1.5, position: [-5, 10, 7], area: 9, mapSize: 2048 });
  const contre = new THREE.DirectionalLight('#9fb0ee', 1.1); contre.position.set(6, 5, -9); monde.add(contre);
  const lampe = new THREE.PointLight('#fff1d8', 0, 7, 1.8); monde.add(lampe);
  const face = new THREE.DirectionalLight('#fff4dc', 0); monde.add(face, face.target);
  const poussiere = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#b9c4f2', size: 0.035, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
  { const pos = []; for (let i = 0; i < 700; i++) pos.push((R() * 2 - 1) * 11, 0.3 + R() * 8, 6 - R() * 28); poussiere.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); }
  monde.add(poussiere);

  const mate = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });
  const lumiere = (color, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false, fog: false });
  const boite = (w, h, d, m, r = 0.05) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), m); o.castShadow = o.receiveShadow = true; return o; };
  const pose = (o, x, y, z, parent = monde) => { o.position.set(x, y, z); parent.add(o); return o; };

  const sol = new THREE.Mesh(new THREE.CircleGeometry(140, 64), mate('#0a1029', { roughness: 0.95 })); sol.rotation.x = -Math.PI / 2; sol.position.y = -0.1; sol.receiveShadow = true; monde.add(sol);
  const LX = 6, LZ = 4, RC = 0.9;
  const contour = new THREE.Shape();
  contour.moveTo(-LX + RC, -LZ); contour.lineTo(LX - RC, -LZ); contour.absarc(LX - RC, -LZ + RC, RC, -Math.PI / 2, 0); contour.lineTo(LX, LZ - RC); contour.absarc(LX - RC, LZ - RC, RC, 0, Math.PI / 2);
  contour.lineTo(-LX + RC, LZ); contour.absarc(-LX + RC, LZ - RC, RC, Math.PI / 2, Math.PI); contour.lineTo(-LX, -LZ + RC); contour.absarc(-LX + RC, -LZ + RC, RC, Math.PI, Math.PI * 1.5);
  const dalle = new THREE.Mesh(new THREE.ExtrudeGeometry(contour, { depth: 0.1, bevelEnabled: false, curveSegments: 16 }), mate('#18214a', { roughness: 0.88 }));
  dalle.rotation.x = -Math.PI / 2; dalle.position.y = -0.1; dalle.receiveShadow = true; monde.add(dalle);
  const bord = contour.getSpacedPoints(400).map(p => v3(p.x, 0.03, -p.y));
  const ibord = bord.reduce((b, p, i) => (p.distanceTo(v3(-LX + RC, 0.03, LZ)) < bord[b].distanceTo(v3(-LX + RC, 0.03, LZ)) ? i : b), 0);
  const tour = [...bord.slice(ibord), ...bord.slice(0, ibord + 1)];
  const trait = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tour, true), 600, 0.028, 6, true), lumiere(P.or, 1.5)); monde.add(trait);
  const NTRAIT = trait.geometry.index.count;
  const mur = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { force: { value: 0 } },
    vertexShader: 'varying float vH; void main(){ vH = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform float force; varying float vH; void main(){ gl_FragColor = vec4(vec3(.98,.73,.24) * pow(1. - vH, 2.2) * force, 1.); }' }));
  {
    const pos = [], uv = [], idx = [];
    tour.forEach((p, i) => { pos.push(p.x, 0, p.z, p.x, 1.15, p.z); uv.push(0, 0, 0, 1); if (i < tour.length - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    mur.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mur.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); mur.geometry.setIndex(idx);
  }
  monde.add(mur);

  const platre = mate('#cfcbc2'), platre2 = mate('#b4b0a7'), sombre = mate('#2a3460', { roughness: 0.7 }), fonce = mate('#1c2449', { roughness: 0.75 });
  const serveur = pose(boite(1.6, 0.62, 1.05, platre, 0.07), 0, 0.31, 0);
  for (let i = 0; i < 7; i++) pose(boite(0.07, 0.3, 0.02, fonce, 0.01), -0.62 + i * 0.11, 0.02, 0.53, serveur);
  const diodes = [0, 1, 2].map(i => pose(new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), lumiere(P.or, 2)), 0.42 + i * 0.12, 0.12, 0.535, serveur));
  pose(boite(1.7, 0.05, 1.15, platre2, 0.02), 0, 0.02, 0);

  pose(boite(1.7, 0.5, 0.85, sombre, 0.05), -4.3, 0.25, 0.7).rotation.y = 28 * DEG;
  const moniteur = new THREE.Group(); pose(moniteur, ECRAN.x, ECRAN.y, ECRAN.z); moniteur.rotation.y = 28 * DEG;
  pose(boite(1.15, 0.74, 0.06, platre, 0.04), 0, 0, 0, moniteur); pose(boite(0.1, 0.3, 0.06, platre2, 0.02), 0, -0.45, -0.03, moniteur); pose(boite(0.46, 0.03, 0.24, platre2, 0.012), 0, -0.505, 0, moniteur);
  const dalleEcran = pose(new THREE.Mesh(new THREE.PlaneGeometry(1.03, 0.62), new THREE.MeshBasicMaterial({ color: '#20294f' })), 0, 0, 0.032, moniteur);

  const coffre = new THREE.Group(); pose(coffre, COFFRE.x, 0, COFFRE.z);
  pose(boite(1.7, 1.6, 1.4, mate('#333e6e', { roughness: 0.55, metalness: 0.25 }), 0.08), 0, 0.8, 0, coffre);
  const porteCoffre = pose(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 48), mate('#aab2d4', { roughness: 0.35, metalness: 0.6 })), 0, 0.85, 0.72, coffre); porteCoffre.rotation.x = Math.PI / 2; porteCoffre.castShadow = true;
  pose(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 10, 48), mate('#5b6696', { metalness: 0.5, roughness: 0.4 })), 0, 0.85, 0.71, coffre);
  const cadenas = new THREE.Group(); pose(cadenas, 0, 0.8, 0.8, coffre);
  pose(boite(0.3, 0.24, 0.08, platre, 0.04), 0, 0, 0, cadenas);
  const anse = pose(new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.028, 10, 24, Math.PI), platre), 0, 0.12, 0, cadenas); anse.castShadow = true;
  pose(new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: '#1c2449' })), 0, 0, 0.042, cadenas);
  const trappe = pose(boite(0.05, 0.5, 0.8, mate('#aab2d4', { roughness: 0.35, metalness: 0.6 }), 0.02), -0.86, 0.82, 0, coffre);
  const bouclier = pose(new THREE.Mesh(new THREE.RingGeometry(0.2, 0.95, 64), new THREE.MeshBasicMaterial({ color: '#dfe5ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), 0, 0.85, 0.86, coffre);

  const anneau = new THREE.Group(); pose(anneau, ANNEAU.x, ANNEAU.y, ANNEAU.z);
  const corpsAnneau = pose(new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 20, 96), platre), 0, 0, 0, anneau); corpsAnneau.castShadow = true;
  const filet = pose(new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.014, 8, 96), lumiere(P.or, 0.2)), 0, 0, 0, anneau);
  const rideau = pose(new THREE.Mesh(new THREE.CircleGeometry(0.58, 64), new THREE.MeshBasicMaterial({ color: P.or, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), 0, 0, 0, anneau);
  const rayon = pose(new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.66), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.or).multiplyScalar(2.4), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, fog: false })), ANNEAU.x, 0.86, -1.19);
  const aura = glow({ color: P.or, size: 1, opacity: 0 }); aura.scale.set(0.4, 1.6, 1); pose(aura, ANNEAU.x, ANNEAU.y, ANNEAU.z + 0.05);
  const socleAnneau = pose(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.08, 32), platre2), ANNEAU.x, 0.04, ANNEAU.z); socleAnneau.castShadow = socleAnneau.receiveShadow = true;

  pose(boite(1.5, 0.12, 0.5, platre2, 0.03), ETAGERE.x, 0.06, ETAGERE.z); pose(boite(1.5, 0.5, 0.06, platre, 0.02), ETAGERE.x, 0.3, ETAGERE.z - 0.24);

  const portique = new THREE.Group(); pose(portique, PORTE.x, 0, PORTE.z);
  for (const s of [-1, 1]) pose(boite(0.12, 1.3, 0.16, platre, 0.03), s * 0.62, 0.65, 0, portique);
  pose(boite(1.36, 0.12, 0.16, platre, 0.03), 0, 1.3, 0, portique);
  const balai = pose(new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.05), new THREE.MeshBasicMaterial({ color: '#f3f5ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), 0, 0.64, 0, portique);
  const voyant = pose(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), lumiere('#dfe5ff', 0.3)), 0, 1.3, 0.09, portique);

  const nuage = new THREE.Group(); pose(nuage, NUAGE.x, NUAGE.y, NUAGE.z);
  const brume = new THREE.MeshStandardMaterial({ color: '#6f7cb8', roughness: 1, fog: false, emissive: '#141c44', emissiveIntensity: 0.5 });
  for (const [x, y, z, r] of [[-2.5, -0.2, -1.4, 1.5], [-0.8, 0.7, -1.8, 2.0], [1.3, 0.4, -1.6, 1.8], [3.0, -0.3, -1.3, 1.3], [0.3, -0.7, -1.2, 1.5], [-1.5, -0.8, -1.0, 1.2], [2.0, -0.9, -0.9, 1.1]]) pose(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), brume), x, y, z, nuage);
  const grand = pose(new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 0), new THREE.MeshPhysicalMaterial({ color: '#dfe4f6', roughness: 0.25, metalness: 0.1, flatShading: true, emissive: '#8fa0e8', emissiveIntensity: 0.25, fog: false })), 0.2, 0.2, 1.2, nuage);
  const aretes = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.32, 1)), new THREE.LineBasicMaterial({ color: '#c4cdf5', transparent: true, opacity: 0.5, fog: false })); grand.add(aretes);
  const lueurGrand = glow({ color: '#9db0ff', size: 5, opacity: 0.0 }); pose(lueurGrand, 0.2, 0.2, 1.0, nuage);
  const lampeNuage = new THREE.PointLight('#cdd6ff', 16, 14, 1.5); pose(lampeNuage, 0.2, 2.2, 4, nuage);

  /* ---------- Alco ---------- */
  const alco = new THREE.Group(); monde.add(alco);
  const corps = new THREE.Group(); alco.add(corps);
  const logo = createSolidLogo({ material: mat('or', { roughness: 0.3 }), depth: 0.21, bevel: 0.05 });
  logo.group.scale.setScalar(0.47); corps.add(logo.group);
  const RA = 0.47 * 0.93;
  

  /* ---------- les fiches ---------- */
  const toile = (dessin, w = 900, h = 580) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); dessin(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const fond = (g, w, h, bg = '#f6f3ec') => { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, 44); g.fill(); };
  const ligne = (g, txt, y, { taille = 54, gras = 500, couleur = P.encre, masque = false, police = 'Red Hat Text' } = {}) => {
    g.font = `${gras} ${taille}px "${police}"`; g.textBaseline = 'middle';
    if (masque) { const w = g.measureText(txt).width; g.fillStyle = P.orPale; g.beginPath(); g.roundRect(54, y - taille * 0.72, w + 44, taille * 1.44, taille * 0.72); g.fill(); g.fillStyle = P.encre; g.fillText(txt, 76, y); }
    else { g.fillStyle = couleur; g.fillText(txt, 60, y); }
  };
  const ticket = (d, anonyme) => toile((g, w, h) => {
    fond(g, w, h); ligne(g, anonyme ? 'Ticket ' + d[5].slice(-1) : d[0], 78, { taille: 36, couleur: '#8a8984' });
    ligne(g, anonyme ? d[5] : d[1], 190, { taille: 74, gras: 600, masque: anonyme, police: 'Sora' });
    ligne(g, anonyme ? 'N° client masqué' : d[2], 310, { taille: 46, masque: anonyme });
    ligne(g, anonyme ? 'N° de commande masqué' : d[3], 404, { taille: 46, masque: anonyme });
    ligne(g, d[4], 508, { taille: 40, couleur: '#3b3a37' });
  });
  const brouillon = (n, clair) => toile((g, w, h) => {
    fond(g, w, h); ligne(g, `Brouillon ${n} sur 10`, 78, { taille: 36, couleur: '#8a8984' });
    if (n === 1) {
      ligne(g, clair ? 'Bonjour Madame Aubrun,' : 'Bonjour Cliente A,', 190, { taille: 62, gras: 600, masque: !clair, police: 'Sora' });
      ligne(g, 'Nous avons annulé le second', 310, { taille: 46 }); ligne(g, 'prélèvement. Vous êtes remboursée', 380, { taille: 46 }); ligne(g, 'sous cinq jours.', 450, { taille: 46 });
    } else { g.fillStyle = '#cfcabf'; for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(60, 160 + i * 74, [640, 760, 700, 730, 420][i], 26, 13); g.fill(); } }
  });
  const publique = titre => toile((g, w, h) => { fond(g, w, h, '#fbf3d9'); ligne(g, titre, 110, { taille: 68, gras: 600, police: 'Sora' }); g.fillStyle = '#e2d3a0'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(60, 230 + i * 78, [700, 760, 620, 480][i], 28, 14); g.fill(); } });
  const courrier = fait => toile((g, w, h) => {
    fond(g, w, h); ligne(g, 'Mail', 78, { taille: 36, couleur: '#8a8984' }); ligne(g, 'Objet : retard de livraison', 180, { taille: 54, gras: 600, police: 'Sora' });
    g.fillStyle = fait ? '#b9b4a8' : '#cfcabf'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(60, 270 + i * 70, (fait ? [720, 640, 700, 360] : [760, 700, 740, 520])[i], 26, 13); g.fill(); }
    if (fait) { g.fillStyle = P.encre; g.beginPath(); g.arc(790, 90, 50, 0, TAU); g.fill(); g.strokeStyle = P.or; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(766, 92); g.lineTo(784, 110); g.lineTo(816, 72); g.stroke(); }
  });
  const CW = 0.9, CH = 0.58, geoFiche = new THREE.PlaneGeometry(CW, CH);
  const AXE = v3(1, 0, 0);
  const planD = new THREE.Plane(AXE.clone(), -AXE.dot(ANNEAU)), planG = new THREE.Plane(AXE.clone().negate(), AXE.dot(ANNEAU));
  const fiche = (tex, plan) => { const m = new THREE.Mesh(geoFiche, new THREE.MeshBasicMaterial({ map: tex, color: '#e4e4e4', transparent: true, side: THREE.DoubleSide, clippingPlanes: plan ? [plan] : [], fog: false })); m.visible = false; monde.add(m); return m; };
  const double = (clair, anonyme) => { const g = new THREE.Group(); const a = fiche(clair, planD), b = fiche(anonyme, planG); g.add(a, b); a.visible = b.visible = true; g.visible = false; monde.add(g); return g; };
  const tickets = TICKETS.map(d => double(ticket(d, false), ticket(d, true)));
  const publiques = ['Catalogue', 'Conditions de vente'].map(n => fiche(publique(n)));
  publiques.forEach(f => { f.visible = true; });
  const texB = [...Array(10)].map((_, i) => brouillon(i + 1, false));
  const brouillons = texB.map(t => fiche(t));
  const heros = double(brouillon(1, true), brouillon(1, false));
  const mail = fiche(courrier(false)), mailFait = fiche(courrier(true));
  const ecranTex = toile((g, w, h) => { g.fillStyle = '#1b2348'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a4680'; for (let i = 0; i < 6; i++) { g.beginPath(); g.roundRect(70, 80 + i * 76, [520, 700, 640, 720, 460, 600][i], 30, 15); g.fill(); } }, 900, 540);
  dalleEcran.material = new THREE.MeshBasicMaterial({ map: ecranTex, fog: false });

  /* ---------- le colis et sa route ---------- */
  const route = new THREE.CatmullRomCurve3([v3(0.5, 1.5, -2.6), v3(-0.25, 1.3, -3.3), v3(-0.8, 0.66, -4.0), v3(-0.7, 1.0, -5.6), v3(0.2, 3.4, -10), v3(2.2, 6.6, -14.6), v3(3.15, 7.6, -15.9)], false, 'catmullrom', 0.5);
  let uPorte = 0; { let best = 9; for (let i = 0; i <= 400; i++) { const d = route.getPointAt(i / 400).distanceTo(v3(-0.8, 0.66, -4.0)); if (d < best) { best = d; uPorte = i / 400; } } }
  const colis = pose(boite(0.3, 0.3, 0.3, lumiere('#fff6e0', 1.25), 0.06), 0, 0, 0); colis.castShadow = false;
  const halocolis = glow({ color: '#ffe9b8', size: 1.6, opacity: 0.5 }); colis.add(halocolis);
  const fil = new THREE.Mesh(new THREE.TubeGeometry(route, 300, 0.022, 8, false), new THREE.MeshBasicMaterial({ color: '#c9d2f8', transparent: true, opacity: 0.55, fog: false })); monde.add(fil);
  const NFIL = fil.geometry.index.count;
  const traine = [...Array(14)].map(() => { const s = glow({ color: '#ffe9b8', size: 0.2, opacity: 0 }); monde.add(s); return s; });
  const etincelle = glow({ color: P.or, size: 0.35, opacity: 0 }); monde.add(etincelle);

  /* ---------- le temps ---------- */
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), tmp4 = new THREE.Vector3();
  const creneau = (x, a, b, c, d) => Math.min(smooth(seg(x, a, b)), 1 - smooth(seg(x, c, d)));
  const bez = (a, b, h, u, out = new THREE.Vector3()) => out.copy(a).lerp(b, u).setY(lerp(a.y, b.y, u) + h * 4 * u * (1 - u));
  const uColis = t => t < 55 ? 0 : t < 56.7 ? uPorte * 0.86 * smooth(seg(t, 55, 56.7)) : t < 58.6 ? lerp(uPorte * 0.86, uPorte * 1.2, seg(t, 56.7, 58.6)) : t < 61.6 ? lerp(uPorte * 1.2, 1, inOutCubic(seg(t, 58.6, 61.6))) : t < 66.2 ? 1 : t < 68.6 ? 1 - inOutCubic(seg(t, 66.2, 68.6)) : 0;

  function alcoA(t) {
    let p = SAUTS[0][2], saut = 0, roul = 0, phi = -1, dx = 0;
    for (const [a, b, de, vers, n] of SAUTS) {
      if (t < a) break;
      const sens = Math.sign(vers[0] - de[0]) || 1;
      if (t >= b) { p = vers; roul -= sens * n * 90; continue; }
      const u = (t - a) / (b - a), e = n ? u : smooth(u);
      p = [lerp(de[0], vers[0], e), lerp(de[1], vers[1], e), lerp(de[2], vers[2], e)];
      if (n) { const k = u * n, f = k - Math.floor(k); phi = f; saut = 4 * f * (1 - f) * (0.34 + 0.1 * Math.abs(vers[1] - de[1])); roul -= sens * (Math.floor(k) + smoother(f)) * 90; dx = sens; }
      break;
    }
    return { p, saut, roul, phi, dx };
  }
  function regard(t) {
    let i = 0; while (i < REGARDS.length - 1 && REGARDS[i + 1][0] <= t) i++;
    const de = i ? REGARDS[i - 1][1] : 0, [a, vers] = REGARDS[i];
    return lerp(de, vers, outBack(seg(t, a, a + 0.5), 1.1));
  }

  function update(T) {
    const t = versScene(T);
    const terreVue = t < CUT, fin = t >= FIN;
    terre.visible = terreVue; monde.visible = !terreVue; cle.visible = !terreVue;
    scene.fog.near = fin ? 200 : 22; scene.fog.far = fin ? 400 : 95;

    /* caméra */
    const c = hermite(terreVue ? CAM_TERRE : CAM, t, 6);
    const dr = terreVue ? 0.05 : 0.035;
    camera.position.set(c[0] + noise3(T * 0.22, 1, 0) * dr, c[1] + noise3(T * 0.2, 5, 2) * dr, c[2]);
    const vise = tmp3.set(c[3], c[4], c[5]);
    const suitColis = Math.max(creneau(t, 58.4, 59.3, 60.8, 61.8), creneau(t, 66.3, 66.9, 67.5, 68.4));
    if (suitColis > 0) vise.lerp(route.getPointAt(clamp(uColis(t), 0, 1), tmp), 0.8 * suitColis);
    const suitFiches = creneau(t, 73.1, 73.7, 74.7, 75.4);
    if (suitFiches > 0) vise.lerp(bez(tmp.set(3.02, 0.86, -1.2), tmp2.set(ECRAN.x + 0.05, ECRAN.y, ECRAN.z + 0.1), 1.2, smooth(seg(t, 73.7, 74.95)), tmp4), 0.65 * suitFiches);
    camera.lookAt(vise);
    poussiere.rotation.y = T * 0.006; poussiere.position.y = 0.04 * Math.sin(T * 0.3);

    /* Terre */
    if (terreVue) {
      const tour = lerp(52, 0, smoother(seg(t, 0, 9.2)));
      globe.rotation.set(0, 0, 0); globe.rotateX(12 * DEG); globe.rotateY((-AVIGNON[0] + tour) * DEG);
      for (const a of arcs) a.m.uniforms.tete.value = ((t * a.v * 0.5 + a.d) % 2.2) * 1.0;
      const b = 0.75 + 0.25 * Math.sin(t * 5), k = seg(t, 6.2, 8);
      phare.scale.setScalar(lerp(0.01, 0.75, k) * b + smooth(seg(t, 9.6, 12)) * 3.2); coeur.scale.setScalar(lerp(0.01, 0.22, k) + smooth(seg(t, 9.6, 12)) * 1.3);
    }
    eclair.style.opacity = Math.min(smooth(seg(t, 11.0, 11.9)), 1 - smooth(seg(t, 12.05, 13.2)));

    /* le périmètre */
    const trace = smoother(seg(t, 12.9, 15.4));
    trait.geometry.setDrawRange(0, Math.floor(NTRAIT * trace / 6) * 6);
    mur.material.uniforms.force.value = 0.1 * smooth(seg(t, 15, 16.5)) + 0.2 * Math.exp(-Math.pow((t - 57.7) / 1.2, 2)) + 0.26 * smooth(seg(t, 85.4, 87.5))
      + 0.3 * Math.exp(-Math.pow((T - tSort) / 0.9, 2)) + 0.22 * Math.exp(-Math.pow((T - tSensible) / 0.6, 2)) + 0.24 * Math.exp(-Math.pow((T - tNullePart) / 0.7, 2)) + 0.3 * Math.exp(-Math.pow((t - 29.4) / 0.5, 2));
    diodes.forEach((d, i) => d.scale.setScalar(0.6 + 0.6 * (Math.sin(t * 6 + i * 2.1) > 0.2 ? 1 : 0.2)));

    /* Alco */
    const A = alcoA(t);
    const nait = spring(seg(t, 15.5, 16.7), 9, 0.42);
    let ay = A.p[1] + A.saut, sy = 1, lean = 0, yaw = regard(t) * DEG, roul = A.roul, bascule = 0;
    if (A.phi >= 0) sy = 1 - 0.2 * Math.exp(-Math.pow(A.phi / 0.13, 2)) - 0.2 * Math.exp(-Math.pow((1 - A.phi) / 0.13, 2)) + 0.14 * Math.sin(Math.PI * A.phi);
    else { sy = 1 + 0.02 * Math.sin(T * 2.6); ay += 0.014 * Math.sin(T * 2.6); }
    for (const tn of HOCHE) { const u = seg(T, tn, tn + 0.55); if (u > 0 && u < 1) { lean += 0.24 * Math.sin(Math.PI * u); sy -= 0.05 * Math.sin(Math.PI * u); } }
    for (const tn of [22.3, 33.9, 46.4, 76.6]) { const u = seg(t, tn, tn + 0.7); if (u > 0 && u < 1) { lean += 0.3 * Math.sin(Math.PI * u); sy -= 0.07 * Math.sin(Math.PI * u); } }
    if (t > 29.22 && t < 29.45) sy -= 0.12 * Math.sin(Math.PI * seg(t, 29.22, 29.45));
    yaw += 0.42 * Math.sin((t - 30.2) * 13) * Math.min(seg(t, 30.2, 30.5), 1 - seg(t, 31.3, 31.9));
    if (t > 54.6 && t < 56.2) { const u = seg(t, 54.6, 55.0), w = seg(t, 55.0, 55.5); sy += -0.22 * Math.sin(Math.PI * u) + 0.26 * Math.sin(Math.PI * w); ay += 0.5 * Math.sin(Math.PI * w); roul += 360 * smoother(seg(t, 54.9, 55.6)); }
    lean -= 0.38 * Math.min(smooth(seg(t, 56, 57)), 1 - smooth(seg(t, 67.4, 68.4)));
    for (const tj of [75.2, 75.85, 81.4]) { const u = seg(t, tj, tj + 0.6); if (u > 0 && u < 1) { ay += 0.42 * 4 * u * (1 - u); sy += 0.12 * Math.sin(Math.PI * u) - 0.16 * Math.exp(-Math.pow(u / 0.14, 2)) - 0.16 * Math.exp(-Math.pow((1 - u) / 0.14, 2)); if (tj > 80) roul += 90 * smoother(u); } }
    if (t > 79.3 && t < 80.4) { const u = seg(t, 79.3, 80.3); ay += 0.55 * Math.sin(Math.PI * u); bascule = TAU * smoother(u); sy -= 0.16 * Math.exp(-Math.pow(u / 0.12, 2)) + 0.16 * Math.exp(-Math.pow((1 - u) / 0.12, 2)); }
    const sx = 1 / Math.sqrt(Math.max(0.5, sy));
    alco.visible = t > 15.5;
    if (!fin) {
      alco.position.set(A.p[0], ay - (1 - Math.min(1, nait)) * 0.5, A.p[2]);
      alco.rotation.set(0, yaw, 0); alco.scale.set(sx * nait, sy * nait, sx * nait);
      corps.position.set(0, RA, 0); corps.rotation.set(-lean + bascule, 0, (roul - 14) * DEG);
      lampe.position.set(A.p[0], ay + 0.6, A.p[2] + 0.5); lampe.intensity = 0.8 * nait;
    } else {
      const u = seg(t, FIN, FIN + 1.4), e = spring(u, 8, 0.5);
      camera.position.set(0, LOIN, 9); camera.lookAt(0, LOIN, 0);
      alco.position.set(-1.12, LOIN + 0.02 - 0.6, 0); alco.rotation.set(0, (1 - e) * -0.7 + 0.1 * Math.sin((T - tFin) * 0.9), 0); alco.scale.setScalar(1.36 * Math.max(0.001, e));
      corps.position.set(0, RA, 0); corps.rotation.set(0, 0, -90 * (1 - smoother(u)) * DEG);
      lampe.position.set(-2.5, LOIN + 2, 4); lampe.intensity = 13;
      face.position.set(-3, LOIN + 3, 9); face.target.position.set(-1.12, LOIN, 0);
    }

    face.intensity = fin ? 1.5 : 0;
    camera.updateMatrixWorld();

    /* le coffre et le refus */
    const choc = Math.exp(-Math.pow((t - 29.32) / 0.22, 2));
    bouclier.material.opacity = 0.4 * choc; bouclier.scale.setScalar(0.7 + 0.5 * seg(t, 29.2, 29.8));
    cadenas.rotation.z = 0.32 * Math.sin((t - 29.3) * 30) * Math.exp(-Math.max(0, t - 29.3) * 4) * (t > 29.3 ? 1 : 0);
    const ouvre = Math.min(smooth(seg(t, 36.4, 37.2)), 1 - smooth(seg(t, 44.6, 45.4)));
    trappe.position.y = 0.82 + 0.52 * ouvre;

    /* l'autre modèle */
    const eveil = Math.max(Math.min(smooth(seg(t, 34.7, 35.6)), 1 - smooth(seg(t, 45.6, 46.6))), Math.min(smooth(seg(t, 69.2, 69.9)), 1 - smooth(seg(t, 73.6, 74.6))), 0.5 * Math.min(smooth(seg(t, 78.2, 78.6)), 1 - smooth(seg(t, 79, 79.5))));
    anneau.position.y = lerp(0.8, ANNEAU.y, eveil) + 0.02 * Math.sin(t * 2.1) * eveil;
    const dePres = Math.max(creneau(t, 36.8, 38.3, 43.5, 44.8), creneau(t, 69.2, 69.9, 72.9, 73.7));
    anneau.rotation.set(0, (lerp(72, 90, dePres) - 48 * (1 - eveil)) * DEG, (1 - eveil) * 0.2);
    filet.material.color.set(P.or).multiplyScalar(0.25 + 1.9 * eveil);
    const appel = seg(t, 34.0, 34.7);
    etincelle.material.opacity = appel > 0 && appel < 1 ? 1 : 0;
    bez(tmp.set(3.5, 0.6, 1.1), ANNEAU, 0.5, smooth(appel), etincelle.position);

    /* les tickets passent l'anneau */
    let passe = 0;
    tickets.forEach((f, i) => {
      const a = i ? 41.3 + i * 0.6 : 37.6, fin = i ? a + 1.3 : 42.4;
      const x = i ? lerp(3.3, 1.5, smooth(seg(t, a, fin))) : t < 39.9 ? lerp(3.4, 3.02, outCubic(seg(t, 37.6, 38.5))) : lerp(3.02, 1.62, inOutCubic(seg(t, 39.9, 41.9)));
      const arrive = seg(t, fin + (i ? 0 : 0.4), fin + (i ? 0.9 : 1.3));
      f.visible = t > a && t < 54.9;
      if (!f.visible) return;
      if (t < fin && Math.abs(x - ANNEAU.x) < 0.5) passe = 1;
      const pile = tmp2.set(A.p[0] - 0.05 + i * 0.012, ay + 1.45 + i * 0.03, A.p[2] + 0.02 * i);
      if (arrive <= 0) { f.position.set(x, 0.86 + 0.01 * Math.sin(t * 3 + i), -1.2 + i * 0.002); f.scale.setScalar(Math.min(1, 0.3 + 3 * seg(t, a, a + 0.8))); f.rotation.set(0, 0, 0); }
      else { bez(tmp.set(i ? 1.5 : 1.62, 0.86, -1.2), pile, 0.35, smooth(arrive), f.position); f.scale.setScalar(lerp(1, 0.42, smooth(arrive))); f.rotation.set(-0.5 * smooth(arrive), 0, 0); }
      if (t > 54) { const k = smooth(seg(t, 54, 54.8)); f.position.lerp(tmp.set(A.p[0], ay + 1.5, A.p[2]), k); f.scale.multiplyScalar(1 - k); }
    });
    publiques.forEach((f, i) => {
      const a = 48.9 + i * 0.5, u = smooth(seg(t, a, a + 0.9)), repos = tmp.set(ETAGERE.x - 0.36 + i * 0.72, 0.42, ETAGERE.z - 0.12);
      f.visible = t < 54.9;
      const pile = tmp2.set(A.p[0] - 0.05, ay + 1.6 + i * 0.03, A.p[2] + 0.1);
      if (u <= 0) { f.position.copy(repos); f.rotation.set(-0.22, 0, 0); f.scale.setScalar(0.62); }
      else { bez(repos.clone(), pile, 0.5, u, f.position); f.rotation.set(lerp(-0.22, -0.5, u), 0, 0); f.scale.setScalar(lerp(0.62, 0.42, u)); }
      if (t > 54) { const k = smooth(seg(t, 54, 54.8)); f.position.lerp(tmp.set(A.p[0], ay + 1.5, A.p[2]), k); f.scale.multiplyScalar(1 - k); }
    });

    /* le colis */
    const uc = uColis(t), dansColis = (t > 54.3 && t < 61.75) || (t > 65.9 && t < 69.9);
    colis.visible = dansColis;
    if (dansColis) {
      if (t < 55) { colis.position.set(A.p[0], ay + 1.5, A.p[2]); colis.scale.setScalar(outBack(seg(t, 54.3, 54.9))); }
      else if (t < 68.6) { route.getPointAt(clamp(uc, 0, 1), colis.position); colis.scale.setScalar(t < 61.2 ? 1 : t < 62 ? 1 - seg(t, 61.2, 61.75) : t < 66.4 ? outBack(seg(t, 65.9, 66.4)) : 1); }
      else { bez(route.getPointAt(0, tmp), tmp2.set(A.p[0], ay + 1.5, A.p[2]), 0.2, smooth(seg(t, 68.6, 69.1)), colis.position); colis.scale.setScalar(1 - 0.999 * seg(t, 69.5, 69.9)); }
      colis.rotation.set(t * 1.3, t * 1.7, 0);
    }
    traine.forEach((s, i) => { const k = (i + 1) * 0.012 * (t < 66 ? -1 : 1); const u = uc + k; const vol = (t > 55.1 && t < 61.5) || (t > 66.3 && t < 68.6); s.material.opacity = vol && u > 0 && u < 1 ? 0.5 * (1 - i / 14) : 0; if (vol) route.getPointAt(clamp(u, 0, 1), s.position); });
    fil.geometry.setDrawRange(0, Math.floor(NFIL * (t < 55 ? 0 : t < 61.6 ? uc : 1) / 6) * 6);
    fil.material.opacity = t < 69 ? 0.5 : 0.5 * (1 - 0.7 * seg(t, 69, 71));
    const scan = Math.max(Math.exp(-Math.pow((t - 57.65) / 0.75, 2)), Math.exp(-Math.pow((t - 68.0) / 0.35, 2)));
    balai.material.opacity = Math.min(1, 1.6 * scan); balai.position.y = 0.66 + 0.5 * Math.sin(t * 7); voyant.material.color.set('#dfe5ff').multiplyScalar(0.3 + 2.2 * scan);

    /* le grand modèle */
    const ecrit = Math.min(seg(t, 61.6, 62.2), 1 - seg(t, 65.6, 66.2));
    grand.rotation.set(t * 0.23, t * 0.31, 0); grand.scale.setScalar(1 + 0.07 * Math.sin(t * 9) * ecrit + 0.25 * Math.exp(-Math.pow((t - 61.7) / 0.25, 2)));
    grand.material.emissiveIntensity = 0.25 + 0.9 * ecrit; lueurGrand.material.opacity = 0.12 + 0.45 * ecrit;

    /* les brouillons */
    brouillons.forEach((f, i) => {
      const naissance = 62.1 + i * 0.3, u = spring(seg(t, naissance, naissance + 0.7), 9, 0.5);
      const col = i % 5, rang = Math.floor(i / 5);
      const place = tmp.set(NUAGE.x - 1.5 + col * 0.66, NUAGE.y - 1.35 - rang * 0.46, NUAGE.z + 2.6 + rang * 0.2);
      f.visible = (t > naissance && t < 66.4) || (t > 73.0 && t < 76.0);
      if (!f.visible) return;
      if (t < 66.5) {
        bez(tmp2.set(NUAGE.x + 0.2, NUAGE.y + 0.2, NUAGE.z + 1.4), place, 0.3, Math.min(1, u), f.position); f.scale.setScalar(0.62 * Math.max(0.001, u)); f.rotation.set(0, -0.12, 0);
        const k = smooth(seg(t, 65.7, 66.3)); f.position.lerp(tmp2.set(NUAGE.x + 0.15, NUAGE.y + 0.1, NUAGE.z + 1.1), k); f.scale.multiplyScalar(1 - k);
      } else {
        const a = 73.0 + i * 0.17, v = seg(t, a, a + 1.25);
        bez(tmp.set(3.02, 0.86, -1.2), tmp2.set(ECRAN.x + 0.05, ECRAN.y, ECRAN.z + 0.1), 1.2, smooth(v), f.position);
        f.scale.setScalar(v <= 0 ? 0.001 : lerp(0.5, 0.3, v) * (1 - seg(v, 0.9, 1))); f.rotation.set(0, lerp(0, 0.5, v), 0);
      }
    });
    heros.visible = t > 69.8 && t < 73.4;
    if (heros.visible) {
      const x = lerp(1.62, 3.02, inOutCubic(seg(t, 70.8, 72.5)));
      if (t > 70.8 && t < 72.5 && Math.abs(x - ANNEAU.x) < 0.5) passe = 1;
      heros.position.set(x, 0.86, -1.2); heros.scale.setScalar(t < 70.4 ? outBack(seg(t, 69.8, 70.3)) : 1 - 0.999 * smooth(seg(t, 73.0, 73.4)));
    }
    rideau.material.opacity = 0.05 * eveil; rayon.material.opacity = passe; aura.material.opacity = 0.4 * passe * (0.8 + 0.2 * Math.sin(T * 22));
    dalleEcran.material.color.setScalar(1 + 1.2 * Math.max(Math.exp(-Math.pow((t - 20) / 0.4, 2)), smooth(seg(t, 74.2, 75.2)) * (1 - seg(t, 76.4, 77.2)), Math.exp(-Math.pow((t - 77.4) / 0.3, 2)), Math.exp(-Math.pow((t - 81.2) / 0.4, 2))));

    /* le mail */
    const aller = smooth(seg(t, 78.1, 78.9)), retour = smooth(seg(t, 80.5, 81.3)), fait = t > 79.8;
    const mp = bez(tmp.set(ECRAN.x + 0.1, ECRAN.y, ECRAN.z + 0.1), tmp2.set(-1.7, 1.85, 2.0), 0.8, aller - retour, mail.position);
    mailFait.position.copy(mp);
    const ms = (t > 78.1 && t < 81.3 ? lerp(0.25, 1.05, aller - retour) : 0.001) * (1 + 0.25 * Math.exp(-Math.pow((t - 79.85) / 0.15, 2)));
    mail.scale.setScalar(ms); mailFait.scale.setScalar(ms); mail.visible = t > 78.1 && !fait; mailFait.visible = fait && t < 81.3;
    mail.rotation.set(0, 0.2, 0); mailFait.rotation.set(0, 0.2, 0);

    /* les textes */
    for (const r of titres) {
      const o = fondu(T, r.a, r.b, 0.5, 0.4);
      r.e.style.display = o > 0 ? 'block' : 'none'; r.e.style.opacity = o;
      r.e.style.transform = `translateY(-50%) translateY(${(1 - smooth(seg(T, r.a, r.a + 0.6))) * 16}px)`;
      r.e.style.filter = o < 1 && T < r.a + 0.6 ? `blur(${(1 - o) * 6}px)` : 'none';
      if (o > 0) allume(r.mots, T);
    }
    for (const g of groupes) {
      const o = fondu(T, g.a, g.b, 0.16, 0.12);
      g.e.style.display = o > 0 ? 'block' : 'none'; g.e.style.opacity = o;
      g.e.style.transform = `translateY(${(1 - smooth(seg(T, g.a, g.a + 0.2))) * 10}px)`;
      if (o > 0) allume(g.mots, T);
    }
    const [bx, by] = ecran(tmp.set(ECRAN.x - 0.45, ECRAN.y + 0.78, ECRAN.z));
    BULLES.forEach(([a, b], i) => { const o = fondu(t, a, b, 0.3, 0.3), e = bulles[i]; e.style.display = o > 0 ? 'block' : 'none'; e.style.opacity = o; e.style.transform = `translate(${Math.max(60, bx)}px, ${by}px) translateY(-100%) scale(${0.7 + 0.3 * outBack(seg(t, a, a + 0.45))})`; });
    puces.forEach((e, i) => {
      const a = tPuces[i], o = fondu(t, a, 30.4, 0.25, 0.5) * (t > 29.4 ? lerp(1, 0.45, seg(t, 29.4, 29.8)) : 1);
      const [x, y] = ecran(tmp.set(A.p[0], ay + 1.2 + (i < 2 ? 0.3 : 0), A.p[2]));
      const sec = t > 29.3 ? 9 * Math.sin((t - 29.3) * 40 + i) * Math.exp(-(t - 29.3) * 5) : 0;
      e.style.display = o > 0 ? 'block' : 'none'; e.style.opacity = o; e.style.borderColor = t > 29.5 ? P.gris : P.or;
      e.style.transform = `translate(${x + (i % 2 ? 8 : -8) + sec}px, ${y}px) translate(${i % 2 ? '0' : '-100%'}, -50%) scale(${0.6 + 0.4 * outBack(seg(t, a, a + 0.4))})`;
    });
    lieux.forEach(({ e, p, a, b }) => { const o = fondu(t, a, b), [x, y] = ecran(p); e.style.display = o > 0 ? 'block' : 'none'; e.style.opacity = o * 0.95; e.style.transform = `translate(${x}px, ${y}px)`; });
    bas.style.opacity = t < CUT ? 0 : 1 - seg(t, FIN - 0.6, FIN);
    voile.style.opacity = Math.min(smooth(seg(t, FIN - 0.8, FIN - 0.05)), 1 - smooth(seg(t, FIN + 0.12, FIN + 0.8)));
    nom.style.opacity = smooth(seg(t, FIN + 0.5, FIN + 1.3));
    nom.firstChild.style.transform = `translateX(${(1 - outCubic(seg(t, FIN + 0.4, FIN + 1.5))) * 40}px)`;
    nom.lastChild.style.opacity = smooth(seg(t, FIN + 1.6, FIN + 2.4));
  }
  return { update };
}
