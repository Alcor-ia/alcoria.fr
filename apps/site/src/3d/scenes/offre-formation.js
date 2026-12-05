// FORMATION — une équipe sans l'IA, puis avec l'IA (page /formation-ia/). Sur un plateau de plâtre, six
// postes de travail : six bureaux de plâtre blanc, chacun avec son écran ou son ordinateur portable, et sa
// pile de feuilles (ses tâches : deux lignes). Blanc : pas encore formé ; or : déjà avec l'IA (règle des
// couleurs du site, .claude/rules/site.md). Pas de bloc au centre : chaque poste apprend chez lui.
// Un à un, un poste « apprend » : son écran s'allume ; la feuille du dessus de sa pile se lève, passe
// devant l'écran, ressort faite (cinq lignes, une pastille d'or) et se pose de l'autre côté du bureau ;
// le petit symbole d'or d'Alcoria apparaît floqué sur la façade du bureau. Le tour passe aux six postes ;
// quand les six sont équipés, la scène tient un instant, puis revient doucement au blanc : les écrans
// s'éteignent, les symboles s'effacent, les feuilles faites partent, les piles se reforment.
// Sources, Tom, 5 décembre 2026 (deux messages) :
//   « Vire les humains sur toutes les animations. Fais juste des systèmes agentiques, des systèmes avec
//   versus sans l'IA, des systèmes d'anonymisation. Un truc clean, sans humains. »
//   « Je n'aime pas que ce soit tout le temps Alcoria représenté par une boîte noire : on dirait qu'on fait
//   un truc mystérieux dans l'entreprise […]. Je préfère qu'on voie qu'on met plusieurs petits outils en
//   place, et que le logo soit floqué sur des trucs qui existent. »
// Donc plus de bloc de laque noire au centre, plus de rails vers lui : l'IA se voit sur des objets réels,
// le bureau et l'écran de chacun. Le noir ne reste que sur les écrans éteints. Pas de personne, pas de texte.
//
// Boucle parfaite de 10 s : le poste i commence à S0 + i·P ; son état ne dépend que de son âge, puis du
// retour au blanc ; à t = 0 comme à t = 10, six postes blancs, écrans éteints, piles pleines. Finition
// studio : cyclorama papier, une clé à ombres douces fixe, plâtre mat, le même or que les autres scènes.
// Les feuilles qui voyagent, leurs lignes et leurs pastilles sont 4 InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

const N = 6, P = 1.0, S0 = 0.5;
export const meta = {
  title: 'Formation — six postes, sans puis avec l\'IA',
  section: 'former vos équipes à l\'IA',
  duration: 10,
  loop: true,
  poster: 4.35,                                       // trois postes équipés, le quatrième passe sa feuille devant l'écran
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.4, intensity: 1.0 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08;                                      // dessus du plateau
const PW = 4.55, PD = 3.0;                             // plateau (en cadre étroit, un autre, en hauteur)
const GX = 1.45, GZ = 1.34;                           // la grille des postes (3 × 2)
// l'ordre : le rang du fond de gauche à droite, puis le rang de devant de droite à gauche (un tour)
const LARGE = [[-1, -0.5], [0, -0.5], [1, -0.5], [1, 0.5], [0, 0.5], [-1, 0.5]].map(([c, r]) => [c * GX, r * GZ]);
// cadre étroit (colonne de droite de l'en-tête) : deux colonnes de trois, même tour
const ETROIT = [[-0.5, -1], [0.5, -1], [0.5, 0], [0.5, 1], [-0.5, 1], [-0.5, 0]].map(([c, r]) => [c * GX, r * GZ]);
const LAPTOP = [false, true, false, true, false, true];
// le bureau (repère local : +z vers la caméra)
const TW = 0.98, TD = 0.6, TT = 0.04, HT = Y0 + 0.36; // plateau du bureau : largeur, profondeur, épaisseur ; hauteur du dessus
const LEG = 0.045, FP = { h: 0.2, d: 0.024, z: TD / 2 - 0.07 };   // pieds-flancs, façade (le voile de fond, côté caméra)
const DL = 0.27, DW = 0.2, DT = 0.011;                // feuille : longueur (z), largeur (x), épaisseur
const PILE = { x: -0.3, z: 0.1 }, DONE_AT = { x: 0.3, z: 0.1 };
const NPILE = 3, STEP = 0.015;
const LOGO = 0.09;                                    // demi-largeur du symbole floqué sur la façade
// l'âge d'un poste -> ce qui se passe (secondes)
const A_ON = [0.05, 0.45], A_UP = [0.15, 0.7], A_SWAP = 0.88, A_DOWN = [1.0, 1.5], A_LOGO = [1.35, 1.75];
const FADE = 8.35, FADE_STEP = 0.12, FADE_D = 0.85;   // le retour au blanc, poste après poste
const OR = { color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22 };

// en cadre étroit, la caméra monte un peu : les trois rangs se lisent sans se cacher
const CAM = { look: [0, 0.4, 0.3], off: [0.5, 6.2, 9.0], haut: [0.3, 7.0, 5.9] };

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

/** plaque rectangulaire aux coins arrondis, chanfreinée, posée sur y = 0 */
function slab(w, d, h, r = 0.35, bevel = 0.02) {
  const s = new THREE.Shape(), x = w / 2 - r, z = d / 2 - r;
  s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.absarc(x, -z, r, -Math.PI / 2, 0); s.lineTo(w / 2, z);
  s.absarc(x, z, r, 0, Math.PI / 2); s.lineTo(-x, d / 2); s.absarc(-x, z, r, Math.PI / 2, Math.PI);
  s.lineTo(-w / 2, -z); s.absarc(-x, -z, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 });
  g.rotateX(Math.PI / 2); g.translate(0, h - bevel, 0);
  return g;
}

// --- les appareils : [coque de plâtre, écran (face avant, +z), lignes de l'écran], repère du bureau
const SCREEN = { w: 0.42, h: 0.25 };
function moniteur() {
  const tilt = -7 * DEG, cz = -0.17, cy = HT + 0.06 + 0.16;
  const foot = at(blockGeometry(0.2, 0.014, 0.13, { r: 0.006, seg: 2 }), 0, HT + 0.007, cz - 0.01);
  const neck = at(blockGeometry(0.05, 0.16, 0.022, { r: 0.008, seg: 2 }), 0, HT + 0.09, cz - 0.03);
  const box = blockGeometry(SCREEN.w + 0.04, SCREEN.h + 0.05, 0.03, { r: 0.012, seg: 2 });
  box.translate(0, -0.008, 0); box.rotateX(tilt); box.translate(0, cy, cz);
  const face = new THREE.PlaneGeometry(SCREEN.w, SCREEN.h); face.translate(0, 0.005, 0.0156); face.rotateX(tilt); face.translate(0, cy, cz);
  const lines = screenLines(); lines.translate(0, 0.005, 0.0166); lines.rotateX(tilt); lines.translate(0, cy, cz);
  return [merge([foot, neck, box]), face, lines];
}
function portable() {
  const bz = -0.02, bd = 0.27, bw = 0.4, open = -12 * DEG, hz = bz - bd / 2 + 0.005, hy = HT + 0.018;
  const base = at(blockGeometry(bw, 0.016, bd, { r: 0.008, seg: 2 }), 0, HT + 0.008, bz);
  const keys = at(new THREE.BoxGeometry(bw - 0.07, 0.003, 0.11), 0, HT + 0.0165, bz - 0.035);
  const lid = blockGeometry(bw, 0.27, 0.012, { r: 0.008, seg: 2 });
  const hinge = g => { g.rotateX(open); g.translate(0, hy, hz); return g; };
  lid.translate(0, 0.135, -0.006); hinge(lid);
  const sw = bw - 0.05, sh = 0.22;
  const face = new THREE.PlaneGeometry(sw, sh); face.translate(0, 0.14, 0.0005); hinge(face);
  const lines = screenLines(sw / SCREEN.w); lines.translate(0, 0.14, 0.0015); hinge(lines);
  return [merge([base, lid]), face, lines, keys];
}
/** ce que l'écran montre une fois allumé : quatre lignes d'or, centrées sur (0, 0, 0) */
function screenLines(k = 1) {
  return merge([[0.07, 0.26], [0.025, 0.3], [-0.02, 0.22], [-0.065, 0.27]].map(([y, w]) =>
    at(new THREE.BoxGeometry(w * k, 0.016 * k, 0.002), -(0.3 - w) * k / 2, y * k, 0)));
}
/** le bureau : dessus, deux flancs, la façade côté caméra */
function bureau() {
  const top = at(blockGeometry(TW, TT, TD, { r: 0.014, seg: 2 }), 0, HT - TT / 2, 0);
  const lh = HT - TT - Y0;
  const legs = [-1, 1].map(s => at(blockGeometry(LEG, lh, TD - 0.06, { r: 0.012, seg: 2 }), s * (TW / 2 - 0.05), Y0 + lh / 2, 0));
  const face = at(blockGeometry(TW - 0.14, FP.h, FP.d, { r: 0.008, seg: 2 }), 0, HT - TT - FP.h / 2, FP.z);
  return merge([top, ...legs, face]);
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#e9e6de', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : une clé chaude à ombres douces, haute à gauche et un peu devant (les façades et les
  //     écrans tournés vers la caméra restent lisibles), ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.0);
  key.position.set(-6.0, 10.5, 2.5); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 30 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.4);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.55); rim.position.set(6, 3.5, 8);
  scene.add(key, key.target, sky, rim);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  const plateau = add(slab(PW, PD, Y0, 0.42), finish.platre('#e4e0d8'));
  const plateauE = add(slab(GX + TW + 0.5, 2 * GZ + TD + 0.55, Y0, 0.42), plateau.material);

  // --- les six postes
  const platre = finish.platre('#f1ede6', { roughness: 0.76 });
  const papier = finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 });
  const encre = finish.platre('#4f4c47', { roughness: 0.9 });
  const clavier = finish.platre('#dcd7ce', { roughness: 0.85 });
  const orLignes = finish.or({ ...OR, emissiveIntensity: 0.45 });
  const lineSet = (zs, w0) => merge(zs.map((z, k) => { const w = k === zs.length - 1 ? w0 * 0.55 : w0 - 0.03 * (k % 2); return at(new THREE.BoxGeometry(w, 0.004, 0.016), -(w0 - w) / 2, DT / 2 + 0.002, z); }));
  const ASK = [-0.06, -0.02], DONE = [-0.09, -0.055, -0.02, 0.015, 0.05];
  const G_BUREAU = bureau(), G_MONI = moniteur(), G_PORT = portable();
  const G_PILE = merge(Array.from({ length: NPILE }, (_, k) => { const g = blockGeometry(DW, DT, DL, { r: 0.005, seg: 2 }); g.rotateY((k % 2 ? 3 : -2) * DEG); return at(g, PILE.x, HT + DT / 2 + k * STEP, PILE.z); }));
  const G_PILE_L = at(lineSet(ASK, 0.14), PILE.x, HT + DT / 2 + (NPILE - 1) * STEP, PILE.z);
  const postes = LARGE.map((_, i) => {
    const g = new THREE.Group(); scene.add(g);
    const [shell, face, lines, keys] = LAPTOP[i] ? G_PORT : G_MONI;
    add(merge([G_BUREAU, shell]), platre, { parent: g });
    if (keys) add(keys, clavier, { parent: g, cast: false });
    // l'écran : éteint (laque sombre), puis allumé (un papier lumineux)
    const ecran = new THREE.MeshPhysicalMaterial({ color: '#1d1c1b', roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, emissive: '#fff4dc', emissiveIntensity: 0 });
    add(face, ecran, { parent: g, cast: false });
    const ln = add(lines, orLignes, { parent: g, cast: false });
    // le symbole floqué sur la façade du bureau, face à la caméra
    const orP = finish.or({ ...OR });
    const f = flocage({ size: LOGO, material: orP });
    f.rotation.x = Math.PI / 2; f.position.set(0, HT - TT - FP.h / 2, FP.z + FP.d / 2 + 0.0005); g.add(f);
    add(G_PILE, papier, { parent: g }); add(G_PILE_L, encre, { parent: g, cast: false });
    return { g, ecran, ln, f, orP, laptop: LAPTOP[i] };
  });
  const cOff = new THREE.Color('#1d1c1b'), cOn = new THREE.Color('#f6f0e4');
  const allume = (m, k, flash) => {
    m.color.copy(cOff).lerp(cOn, k);
    m.roughness = 0.28 + 0.5 * k; m.clearcoat = 1 - 0.8 * k;
    m.emissiveIntensity = (0.32 + 0.4 * flash) * k;
  };

  // --- les feuilles qui voyagent : une par poste (feuille, deux lignes de tâche, cinq lignes faites, pastille d'or)
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const sheets = inst(blockGeometry(DW, DT, DL, { r: 0.005, seg: 2 }), papier, true);
  const ask = inst(lineSet(ASK, 0.14), encre, false);
  const done = inst(lineSet(DONE, 0.14), encre, false);
  const mark = inst(new THREE.CylinderGeometry(0.026, 0.026, 0.006, 32), finish.or({ ...OR }), false);
  const MARK_AT = new THREE.Matrix4().makeTranslation(0.05, DT / 2 + 0.003, 0.085), MK = new THREE.Matrix4();
  const ALL = [sheets, ask, done, mark];

  // la course d'une feuille, dans le repère du bureau : de la pile, devant l'écran, puis de l'autre côté
  const yTop = HT + DT / 2 + NPILE * STEP;
  const HOVER = v3(0, HT + 0.16, 0.13);
  const UP = new THREE.CubicBezierCurve3(v3(PILE.x, yTop, PILE.z), v3(PILE.x, yTop + 0.16, PILE.z), v3(-0.12, HOVER.y + 0.02, HOVER.z + 0.02), HOVER);
  const DOWN = new THREE.CubicBezierCurve3(HOVER, v3(0.12, HOVER.y + 0.02, HOVER.z + 0.02), v3(DONE_AT.x, HT + 0.14, DONE_AT.z), v3(DONE_AT.x, HT + DT / 2 + 0.001, DONE_AT.z));
  const PILE_AT = v3(PILE.x, yTop, PILE.z);

  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Q = new THREE.Quaternion(), E = new THREE.Euler(), POS = v3(), S = v3();
  const T = meta.duration;

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.14 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.9)), off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * k);
      camera.position.set(CAM.look[0] + off[0] + cx, CAM.look[1] + off[1] + cy, CAM.look[2] + off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      // la disposition suit le cadre : 3 × 2 en large, 2 × 3 en colonne étroite
      const etroit = camera.aspect < 1.25;
      plateau.visible = !etroit; plateauE.visible = etroit;
      postes.forEach((p, i) => p.g.position.set(...(etroit ? ETROIT : LARGE)[i].flatMap((v, j) => j ? [0, v] : [v])));

      postes.forEach((p, i) => {
        const a = t - S0 - i * P;                      // âge de son tour (négatif : pas encore)
        const fs = FADE + i * FADE_STEP;
        const back = smooth(seg(t, fs, fs + FADE_D));  // le retour au blanc

        // l'écran s'allume (un petit vacillement), il pulse quand la feuille passe devant ; il s'éteint au retour
        const on = smooth(seg(a, A_ON[0], A_ON[1])) * (0.82 + 0.18 * Math.cos(Math.PI * 2 * seg(a, A_ON[0], A_ON[1]))) * (1 - back);
        const flash = bump(a, A_SWAP, 0.3);
        allume(p.ecran, Math.max(0, on), flash);
        p.ln.visible = on > 0.02;
        p.ln.scale.set(Math.max(0.001, smooth(seg(a, A_ON[1] - 0.1, A_ON[1] + 0.25)) * (1 - back)), 1, 1);

        // le symbole d'or apparaît sur la façade, avec un petit rebond ; il s'efface au retour
        const lg = Math.max(0, outBack(seg(a, A_LOGO[0], A_LOGO[1]), 2.2)) * (1 - smooth(seg(t, fs, fs + FADE_D * 0.7)));
        p.f.visible = lg > 0.001; p.f.scale.setScalar(Math.max(0.001, lg));
        p.orP.emissiveIntensity = OR.emissiveIntensity + 0.7 * bump(a, A_LOGO[1], 0.35);

        // la feuille : sur la pile ; elle passe devant l'écran, ressort faite et se pose de l'autre côté ;
        // au retour au blanc, la feuille faite s'efface et une nouvelle feuille se pose sur la pile
        let sc = 1, isDone = false, okS = 0, pitch = 0, y0 = 0;
        if (a < A_UP[0] || t >= fs + FADE_D * 0.5) {
          POS.copy(PILE_AT);
          if (t >= fs + FADE_D * 0.5) { sc = smooth(seg(t, fs + FADE_D * 0.5, fs + FADE_D)); y0 = 0.05 * (1 - sc); }
        } else if (a < A_DOWN[0]) {
          const u = smoother(seg(a, A_UP[0], A_UP[1]));
          UP.getPoint(u, POS);
          POS.y += 0.008 * Math.sin(TAU * 2 * seg(a, A_UP[1], A_DOWN[0]));
          pitch = 14 * DEG * smooth(u);               // elle se redresse un peu vers l'écran
          isDone = a >= A_SWAP;
          if (isDone) { sc = 1 + 0.06 * bump(a, A_SWAP + 0.04, 0.1); okS = Math.max(0, outBack(seg(a, A_SWAP + 0.02, A_SWAP + 0.2), 2.0)); }
        } else {
          const u = smoother(seg(a, A_DOWN[0], A_DOWN[1]));
          DOWN.getPoint(u, POS); pitch = 14 * DEG * (1 - smooth(u));
          isDone = true; okS = 1;
          sc = 1 - smooth(seg(t, fs, fs + FADE_D * 0.45));   // la feuille faite s'efface
          y0 = -0.006 * (1 - sc);
        }
        if (sc <= 0.001) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        POS.y += y0; POS.add(p.g.position);
        Q.setFromEuler(E.set(-pitch, 0, 0));
        M.compose(POS, Q, S.set(sc, sc, sc));
        sheets.setMatrixAt(i, M);
        ask.setMatrixAt(i, isDone ? Z0 : M);
        done.setMatrixAt(i, isDone ? M : Z0);
        if (okS > 0.001) { MK.makeScale(okS, 1, okS).premultiply(MARK_AT).premultiply(M); mark.setMatrixAt(i, MK); } else mark.setMatrixAt(i, Z0);
      });
      for (const im of ALL) im.instanceMatrix.needsUpdate = true;
    },
  };
}
