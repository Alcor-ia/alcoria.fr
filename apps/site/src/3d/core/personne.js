// Une personne, commune à toutes les scènes : une figurine de plâtre sculpté, comme celles des maquettes
// d'architecte soignées. Proportions humaines (environ 7,3 têtes), tête ovale sur un cou, torse modelé
// (poitrine, taille, bassin), bras et jambes en deux segments avec mains et pieds simples. Ni visage
// détaillé, ni cheveux, ni vêtement : une seule matière de plâtre mat.
//
//   import { personne } from '../core/personne.js';
//   const p = personne({ assise: true, taille: 1.36, materiau });   // materiau facultatif (plâtre par défaut)
//   scene.add(p.groupe);                       // origine au sol, sous les hanches ; la personne regarde vers -z
//   p.groupe.position.set(x, 0, z); p.groupe.rotation.y = th;
//   tabouret : dessus à p.siege.hauteur, centré en z = p.siege.z (repère de la personne, unités de la scène)
//
// Articulations (Object3D, origine au centre de l'articulation ; la pose de repos est remise par
// p.repos()). Conventions, pour les deux côtés :
//   p.buste.rotation.x  < 0 : se pencher en avant (le tronc pivote aux hanches)
//   p.tete.rotation.x   < 0 : baisser la tête ; rotation.y : tourner la tête (pivot en haut du cou)
//   p.brasG/brasD.rotation.x > 0 : lever le bras vers l'avant ; rotation.z : écarter (D : > 0, G : < 0)
//   p.avantBrasG/D.rotation.x > 0 : plier le coude ; rotation.y : tourner l'avant-bras sur lui-même (ordre XZY)
//   p.bassin : les hanches (porte le tronc et les cuisses) ; p.cuisseG/D, p.jambeG/D : hanches et genoux,
//     posés par la posture, rarement animés
//   p.mainG/mainD : repère au creux de la main (pour y tenir un objet), -y vers le bout des doigts
//   p.atteindre('D', cibleMonde, { paume, coude }) : place la main droite (ou 'G') sur un point du monde
//     en calculant épaule et coude ; paume 0..1 tourne la paume vers le bas ; coude : direction (repère du
//     buste, x donné pour la droite et retourné à gauche) où pointe le coude. À appeler après avoir
//     posé groupe et buste.
//
// Dix maillages par personne (le tronc et le cou d'un seul tenant, la tête, deux bras, deux avant-bras
// avec la main, deux cuisses, deux jambes avec le pied), géométries construites une fois et partagées par
// toutes les personnes : la taille passe par l'échelle du groupe. Tout bouge par rotations d'articulations,
// rien n'est animé dans les sommets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// --- les mesures, pour une personne de hauteur 1 (debout, du sol au sommet du crâne)
const HANCHE = [0.052, 0.52, 0];          // centre de la hanche droite (x > 0 : côté droit)
const L_CUISSE = 0.235, L_JAMBE = 0.245;  // hanche -> genou, genou -> cheville
const PIVOT_BUSTE = [0, 0.52, 0];          // le tronc pivote aux hanches
const EPAULE = [0.107, 0.789, 0.012];       // centre de l'épaule droite
const COU = [0, 0.865, 0.014];            // haut du cou, pivot de la tête
const L_BRAS = 0.186, L_AVBRAS = 0.146;   // épaule -> coude, coude -> poignet
const PAUME = 0.044;                      // poignet -> creux de la main
const ASSIS_Y = L_JAMBE + 0.04;           // assise : hanche à la hauteur du genou (cuisse à plat)

// --- un volume tourné le long de y, en sections superellipses ; les bouts sont fermés par des dômes
// key : { y, rx, rf, rb, cx, cz, e } : demi-largeur, demi-profondeurs devant (-z) et derrière (+z), centre, rondeur
function loft(keys, { radial = 22, sub = 3, capA = 0, capB = 0 } = {}) {
  const K = keys.map(k => ({ cx: 0, cz: 0, e: 2, ...k }));
  const F = ['y', 'rx', 'rf', 'rb', 'cx', 'cz', 'e'];
  const cr = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  const rings = [];
  for (let i = 0; i < K.length - 1; i++) {
    for (let s = 0; s < sub; s++) {
      const u = s / sub, r = {};
      const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)];
      for (const f of F) r[f] = f === 'y' ? b.y + (c.y - b.y) * u : cr(a[f], b[f], c[f], d[f], u);
      rings.push(r);
    }
  }
  rings.push({ ...K[K.length - 1] });
  // dômes : quarts d'ellipse au-delà de la première et de la dernière section
  const dome = (r, dir, h) => { const out = []; for (const a of [0.42, 0.78, 1.1, 1.38]) out.push({ ...r, y: r.y + dir * h * Math.sin(a), rx: r.rx * Math.cos(a), rf: r.rf * Math.cos(a), rb: r.rb * Math.cos(a) }); return out; };
  const dirAB = Math.sign(K[K.length - 1].y - K[0].y) || 1;
  const head = capA ? dome(rings[0], -dirAB, capA).reverse() : [];
  const tail = capB ? dome(rings[rings.length - 1], dirAB, capB) : [];
  const all = [...head, ...rings, ...tail];
  const pos = [], idx = [];
  const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
  for (const r of all) {
    for (let j = 0; j < radial; j++) {
      const t = (j / radial) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), p = 2 / r.e;
      pos.push(r.cx + r.rx * sp(c, p), r.y, r.cz + (s < 0 ? r.rf : r.rb) * sp(s, p));
    }
  }
  const n = all.length;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial;
    idx.push(a, c, b, b, c, d);
  }
  // sens des faces : vers l'extérieur (on teste un triangle du milieu, puis chaque éventail des bouts)
  const V = i => new THREE.Vector3(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]);
  const nrm = (a, b, c) => new THREE.Vector3().subVectors(V(b), V(a)).cross(new THREE.Vector3().subVectors(V(c), V(a)));
  const m0 = Math.floor(n / 2) * radial, rm = all[Math.floor(n / 2)];
  const radialOut = new THREE.Vector3(pos[3 * m0] - rm.cx, 0, pos[3 * m0 + 2] - rm.cz);
  if (nrm(idx[6 * m0], idx[6 * m0 + 1], idx[6 * m0 + 2]).dot(radialOut) < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const first = all[0], last = all[n - 1];
  const fan = (ring, y, sign) => {
    const pc = pos.length / 3; pos.push(ring === 0 ? first.cx : last.cx, y, ring === 0 ? first.cz : last.cz);
    const o = ring * radial, tri = [];
    for (let j = 0; j < radial; j++) tri.push(pc, o + (j + 1) % radial, o + j);
    if (nrm(tri[0], tri[1], tri[2]).y * sign < 0) for (let i = 0; i < tri.length; i += 3) { const t = tri[i + 1]; tri[i + 1] = tri[i + 2]; tri[i + 2] = t; }
    idx.push(...tri);
  };
  fan(0, capA ? first.y - dirAB * capA * 0.02 : first.y, -dirAB);
  fan(n - 1, capB ? last.y + dirAB * capB * 0.02 : last.y, dirAB);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const k = (y, rx, rf, rb = rf, cz = 0, e = 2, cx = 0) => ({ y, rx, rf, rb, cz, e, cx });
const moved = (g, x, y, z) => { g.translate(x, y, z); return g; };

let GEO = null;
function geometries() {
  if (GEO) return GEO;
  const [, by, bz] = PIVOT_BUSTE, [, cy, cz] = COU;

  // le tronc d'un seul tenant, du bassin au cou (origine : milieu des hanches, il pivote là) :
  // fessiers, crêtes iliaques, taille, côtes, poitrine, épaules tombantes, trapèzes, cou
  const buste = moved(loft([
    k(0.462, 0.05, 0.032, 0.04, 0.006), k(0.477, 0.078, 0.05, 0.064, 0.006), k(0.502, 0.094, 0.06, 0.074, 0.008),
    k(0.532, 0.096, 0.06, 0.068, 0.006), k(0.565, 0.086, 0.055, 0.056, 0.008), k(0.6, 0.077, 0.052, 0.05, 0.01, 2.1),
    k(0.64, 0.08, 0.057, 0.051, 0.01, 2.2), k(0.68, 0.087, 0.064, 0.056, 0.01, 2.35), k(0.72, 0.093, 0.07, 0.06, 0.01, 2.4),
    k(0.755, 0.096, 0.068, 0.061, 0.011, 2.5), k(0.784, 0.111, 0.058, 0.057, 0.012, 2.7), k(0.804, 0.102, 0.046, 0.049, 0.014, 2.4),
    k(0.821, 0.074, 0.038, 0.043, 0.015), k(0.836, 0.05, 0.032, 0.035, 0.014), k(0.85, 0.034, 0.029, 0.029, 0.01), k(0.88, 0.03, 0.027, 0.025, 0.004),
  ], { radial: 28, sub: 3, capA: 0.012, capB: 0.012 }), 0, -by, -bz);

  // tête (origine : haut du cou) : un œuf, crâne plus large derrière, mâchoire, une arête de nez
  const tete = loft([
    k(0.86, 0.02, 0.02, 0.016, -0.026), k(0.873, 0.033, 0.037, 0.048, -0.016), k(0.894, 0.042, 0.046, 0.058, -0.008),
    k(0.92, 0.045, 0.05, 0.055, -0.003), k(0.944, 0.046, 0.05, 0.058, 0.001), k(0.964, 0.043, 0.046, 0.055, 0.003),
  ], { radial: 32, sub: 3, capA: 0.006, capB: 0.034 });
  {
    const p = tete.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (z > -0.03) continue;
      const g = Math.exp(-((x / 0.008) ** 2) - (((y - 0.91) / 0.012) ** 2));      // nez
      p.setZ(i, z - 0.007 * g);
    }
    tete.computeVertexNormals();
  }
  moved(tete, 0, -cy, -cz);

  // bras (origine : épaule) : deltoïde rond, biceps, coude
  const bras = loft([
    k(0, 0.035, 0.035), k(-0.022, 0.038, 0.038, 0.036), k(-0.055, 0.035, 0.035, 0.033), k(-0.1, 0.031, 0.033, 0.03),
    k(-0.15, 0.028, 0.028, 0.028), k(-L_BRAS, 0.027, 0.026, 0.028),
  ], { capA: 0.03, capB: 0.026 });

  // avant-bras et main (origine : coude), paume tournée vers le corps, pouce devant
  const avant = loft([
    k(0, 0.028, 0.027, 0.028), k(-0.035, 0.031, 0.03, 0.029), k(-0.08, 0.026, 0.024, 0.024), k(-0.128, 0.018, 0.019, 0.018),
    k(-L_AVBRAS, 0.014, 0.02, 0.019), k(-0.16, 0.014, 0.025, 0.022, 0, 2.4), k(-0.185, 0.013, 0.026, 0.023, 0, 2.6),
    k(-0.206, 0.012, 0.024, 0.021, 0.001, 2.4), k(-0.226, 0.01, 0.019, 0.017, 0.002),
  ], { radial: 20, capA: 0.027, capB: 0.014 });
  const pouce = loft([k(0, 0.009, 0.01), k(-0.02, 0.0085, 0.0085), k(-0.036, 0.007, 0.007)], { radial: 12, sub: 2, capA: 0.008, capB: 0.007 });
  pouce.rotateX(-0.42); moved(pouce, 0, -0.152, -0.014);
  const avantBras = mergeGeometries([avant, pouce]);

  // cuisse (origine : hanche) et jambe avec le pied (origine : genou)
  const cuisse = loft([
    k(0.01, 0.048, 0.05, 0.053), k(-0.03, 0.054, 0.054, 0.056), k(-0.085, 0.05, 0.052, 0.049), k(-0.16, 0.043, 0.046, 0.04),
    k(-0.215, 0.036, 0.039, 0.034), k(-L_CUISSE, 0.034, 0.036, 0.032),
  ], { capA: 0.03, capB: 0.034 });
  const tibia = loft([
    k(0, 0.033, 0.035, 0.032), k(-0.05, 0.034, 0.031, 0.04, 0.002), k(-0.1, 0.03, 0.028, 0.037, 0.002), k(-0.17, 0.023, 0.024, 0.025),
    k(-0.225, 0.019, 0.02, 0.02), k(-L_JAMBE + 0.008, 0.02, 0.022, 0.022),
  ], { capA: 0.034, capB: 0.018 });
  // le pied : construit le long de y puis couché (y -> avant, z -> haut) ; semelle à plat au sol
  const pied = loft([
    k(-0.034, 0.018, 0.017, 0.017, 0.019, 2.6), k(-0.012, 0.021, 0.024, 0.024, 0.025, 2.6), k(0.025, 0.024, 0.022, 0.022, 0.022, 2.8),
    k(0.065, 0.027, 0.016, 0.016, 0.016, 3), k(0.095, 0.027, 0.012, 0.012, 0.012, 3), k(0.115, 0.022, 0.009, 0.009, 0.0095, 2.6),
  ], { radial: 20, capA: 0.012, capB: 0.014 });
  pied.rotateX(-Math.PI / 2); moved(pied, 0, -L_JAMBE - 0.04 + 0.001, 0.004);
  const jambe = mergeGeometries([tibia, pied]);

  GEO = { buste, tete, bras, avantBras, cuisse, jambe };
  return GEO;
}

let PLATRE = null;
const platre = () => (PLATRE ??= new THREE.MeshPhysicalMaterial({ color: '#ebe7df', roughness: 0.8, metalness: 0, sheen: 0.25, sheenRoughness: 0.85, sheenColor: new THREE.Color('#ffffff') }));

/**
 * Une personne. assise : posture assise (cuisses à plat, jambes droites, pieds au sol) ; taille : hauteur
 * debout en unités de la scène ; materiau : une seule matière pour tout le corps (plâtre par défaut).
 */
export function personne({ assise = false, taille = 1.36, materiau = platre(), ombre = true } = {}) {
  const G = geometries();
  const meshes = [];
  const piece = (geo, parent) => { const m = new THREE.Mesh(geo, materiau); m.castShadow = ombre; m.receiveShadow = true; parent.add(m); meshes.push(m); return m; };
  const joint = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };

  const groupe = new THREE.Group(); groupe.name = 'personne'; groupe.scale.setScalar(taille);
  const [hx, hy, hz] = HANCHE;
  const bassin = joint(groupe, 0, assise ? ASSIS_Y : hy, hz);
  const buste = joint(bassin, PIVOT_BUSTE[0], PIVOT_BUSTE[1] - hy, PIVOT_BUSTE[2] - hz); piece(G.buste, buste);
  const tete = joint(buste, 0, COU[1] - PIVOT_BUSTE[1], COU[2] - PIVOT_BUSTE[2]); piece(G.tete, tete);
  const cote = sx => {
    const bras = joint(buste, sx * EPAULE[0], EPAULE[1] - PIVOT_BUSTE[1], EPAULE[2] - PIVOT_BUSTE[2]); piece(G.bras, bras);
    const avantBras = joint(bras, 0, -L_BRAS, 0); avantBras.rotation.order = 'XZY'; piece(G.avantBras, avantBras);
    const main = joint(avantBras, 0, -L_AVBRAS - PAUME, 0);
    const cuisse = joint(bassin, sx * hx, 0, 0); cuisse.rotation.order = 'YXZ'; piece(G.cuisse, cuisse);
    const jambe = joint(cuisse, 0, -L_CUISSE, 0); piece(G.jambe, jambe);
    return { bras, avantBras, main, cuisse, jambe };
  };
  const D = cote(1), Gc = cote(-1);

  const p = {
    groupe, bassin, buste, tete, meshes, assise, taille,
    brasD: D.bras, avantBrasD: D.avantBras, mainD: D.main, cuisseD: D.cuisse, jambeD: D.jambe,
    brasG: Gc.bras, avantBrasG: Gc.avantBras, mainG: Gc.main, cuisseG: Gc.cuisse, jambeG: Gc.jambe,
    /** dessus du siège (hauteur) et son centre en z, en unités de la scène, repère de la personne */
    siege: { hauteur: (ASSIS_Y - 0.058) * taille, z: 0.03 * taille },
    /** remet la posture de repos (debout ou assise) */
    repos() {
      buste.rotation.set(assise ? 0.03 : 0, 0, 0);
      tete.rotation.set(assise ? -0.06 : -0.03, 0, 0);
      for (const [s, c] of [[1, D], [-1, Gc]]) {
        // debout : bras le long du corps ; assise : mains posées sur les cuisses
        c.bras.rotation.set(assise ? 0.15 : 0.05, 0, s * (assise ? 0.03 : 0.11));
        c.avantBras.rotation.set(assise ? 1.42 : 0.16, assise ? -s * 0.9 : 0, assise ? -s * 0.14 : 0);
        if (assise) { c.cuisse.rotation.set(Math.PI / 2, s * 0.07, 0); c.jambe.rotation.set(-Math.PI / 2, 0, 0); }
        else { c.cuisse.rotation.set(0, s * 0.06, s * 0.015); c.jambe.rotation.set(0, 0, -s * 0.015); }
      }
    },
    atteindre(c, cible, opts) { return atteindre(p, c === 'G' ? Gc : D, c === 'G' ? -1 : 1, cible, opts); },
  };
  p.repos();
  return p;
}

// --- deux segments, une cible : l'épaule s'oriente, le coude plie, dans le repère du buste
const _T = new THREE.Vector3(), _d = new THREE.Vector3(), _n = new THREE.Vector3(), _E = new THREE.Vector3();
const _u = new THREE.Vector3(), _w = new THREE.Vector3(), _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _Z = new THREE.Vector3();
const _M = new THREE.Matrix4(), _pole = new THREE.Vector3();
function atteindre(p, c, sx, cible, { paume = 0, coude = null } = {}) {
  p.buste.updateWorldMatrix(true, false);
  _T.copy(cible); p.buste.worldToLocal(_T);
  const S = c.bras.position, a = L_BRAS, b = L_AVBRAS + PAUME;
  _d.subVectors(_T, S); let d = _d.length(); _d.divideScalar(d || 1);
  d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, d));
  _pole.set(sx * 0.55, -0.6, 0.55); if (coude) _pole.copy(coude); if (coude && sx < 0) _pole.x = -_pole.x;
  _n.copy(_pole).addScaledVector(_d, -_pole.dot(_d)).normalize();
  const ca = (a * a + d * d - b * b) / (2 * a * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  _E.copy(S).addScaledVector(_d, a * ca).addScaledVector(_n, a * sa);
  _u.subVectors(_E, S).normalize();
  _w.copy(S).addScaledVector(_d, d).sub(_E).normalize();
  const cphi = Math.min(1, Math.max(-1, _w.dot(_u))), phi = Math.acos(cphi);
  _Y.copy(_u).negate();
  _Z.copy(_w).addScaledVector(_u, -cphi);
  if (_Z.lengthSq() < 1e-8) _Z.copy(_n); else _Z.normalize().negate();
  _X.crossVectors(_Y, _Z).normalize(); _Z.crossVectors(_X, _Y);
  _M.makeBasis(_X, _Y, _Z); c.bras.quaternion.setFromRotationMatrix(_M);
  c.avantBras.rotation.set(phi, -sx * paume * Math.PI / 2, 0);
  return phi;
}
