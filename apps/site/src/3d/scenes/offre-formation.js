// FORMATION — une équipe sans l'IA, puis avec l'IA (page /formation-ia/). Au centre d'un plateau rond,
// l'IA : un bloc de laque noire, floqué sur le dessus du symbole d'Alcoria en or (Tom, 5 décembre 2026 :
// « représenter l'IA par le logo Alcoria, incrusté dedans »). Autour, six postes de travail : six petits
// blocs de plâtre blanc, chacun avec sa pile de feuilles (ses tâches : deux lignes). Blanc : une équipe
// pas encore formée ; or : déjà avec l'IA (règle des couleurs du site, .claude/rules/site.md).
// Tour à tour, un poste se relie au bloc par un rail ; la feuille du dessus de sa pile part sur le rail,
// entre dans le bloc, le symbole s'allume ; elle ressort faite (cinq lignes, une pastille d'or) et revient
// se poser à côté de la pile ; le poste passe alors du blanc à l'or. Le tour fait le tour du plateau ;
// quand les six postes sont en or, la scène tient un instant, puis revient doucement au blanc : les rails
// rentrent, les feuilles faites s'effacent, les piles se reforment, et la boucle reprend.
// Un système, sans personne dans le cadre. Décision de Tom du 5 décembre 2026 : « Vire les humains sur
// toutes les animations. Fais juste des systèmes agentiques, des systèmes avec versus sans l'IA, des
// systèmes d'anonymisation, etc. Un truc clean, sans les humains dans la boucle. » Plus de personnes, de
// tabourets ni de table. Pas de texte.
//
// Boucle parfaite de 10 s : le poste i commence à S0 + i·P ; l'état de chacun ne dépend que de son âge,
// puis du retour au blanc ; à t = 0 comme à t = 10, six postes blancs, sans rail, piles pleines. Finition
// studio, comme agent-logiciels : cyclorama papier, une clé à ombres douces fixe, plâtre mat, laque pour
// l'IA, le même or que les autres scènes. Les feuilles qui voyagent, leurs lignes et leurs pastilles sont
// 4 InstancedMesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

const N = 6, P = 1.0, S0 = 0.5;
export const meta = {
  title: 'Formation — une équipe, sans puis avec l\'IA',
  section: 'former vos équipes à l\'IA',
  duration: 10,
  loop: true,
  poster: 5.1,                                        // trois postes en or, une feuille revient faite au quatrième
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.45, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const Y0 = 0.08, TRACK = 0.012, R0 = 2.3;             // dessus du plateau, épaisseur des rails, rayon du plateau
const BW = 0.72, BH = 0.44;                           // l'IA : côté et hauteur du bloc
const RP = 1.66, PW = 0.66, PH = 0.2, PD = 0.46;      // postes : rayon, largeur (tangente), hauteur, profondeur
const DL = 0.3, DW = 0.22, DT = 0.012;                // feuille : longueur (vers le centre), largeur, épaisseur
const LANE = 0.15, RW = 0.58;                         // la voie (la pile d'un côté, le retour de l'autre), le rail
const NPILE = 3, STEP = 0.017;                        // feuilles sous celle qui part, pas de la pile
const YP = Y0 + PH;                                   // dessus d'un poste
const YR = Y0 + TRACK + DT / 2;                       // une feuille sur le rail
const ANG = i => (-30 - 60 * i) * DEG;                // l'ordre : de l'avant gauche, dans le sens horaire vu du dessus
// l'âge d'un poste -> ce qui se passe (secondes)
const A_RAIL = [0, 0.45], A_GO = [0.4, 1.05], A_IN = 1.05, A_OUT = 1.3, A_BACK = [1.3, 1.95], A_GOLD = [1.85, 2.35];
const FADE = 8.45, FADE_STEP = 0.1, FADE_D = 0.8;     // le retour au blanc, poste après poste
const OR = { color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22 };
const BLANC = { color: '#efebe4', roughness: 0.76, metalness: 0, envMapIntensity: 1, emissive: '#e9c46a', emissiveIntensity: 0 };

// cadre étroit (colonne de droite de l'en-tête) : la caméra monte, le plateau vu plus d'en haut remplit la hauteur
const CAM = { look: [0, 0.3, 0.22], off: [0.5, 7.9, 9.55], haut: [0.45, 9.4, 7.5] };

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

/** disque épais à bord arrondi */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 96 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

/** chemin d'une feuille dans le plan (rayon, hauteur) : de la pile au bloc ; échantillonné, en abscisse curviligne */
function trajet() {
  const yTop = YP + NPILE * STEP + DT / 2, rEdge = RP - PD / 2;
  const cp = new THREE.CurvePath();
  // elle glisse d'abord au-dessus du poste jusqu'à son bord, puis descend sur le rail une fois dégagée
  const A = new THREE.Vector2(RP, yTop), A1 = new THREE.Vector2(rEdge - 0.17, yTop + 0.03);
  const B = new THREE.Vector2(rEdge - 0.45, YR), C = new THREE.Vector2(0.1, YR);
  cp.add(new THREE.LineCurve(A, A1));
  cp.add(new THREE.CubicBezierCurve(A1, new THREE.Vector2(rEdge - 0.27, yTop + 0.03), new THREE.Vector2(rEdge - 0.33, YR), B));
  cp.add(new THREE.LineCurve(B, C));
  const L = cp.getLength(), n = Math.ceil(L / 0.005), pts = [];
  for (let i = 0; i <= n; i++) pts.push(cp.getPoint(i / n));
  return (u, out) => { const x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), f = x - i; return out.lerpVectors(pts[i], pts[i + 1], f); };
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#e9e6de', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé chaude d'agent-logiciels, ciel doux, contre-jour froid, un reflet bas sur la laque
  const key = new THREE.DirectionalLight('#fff1dd', 3.1);
  key.position.set(-6.2, 10.5, -5.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 30 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.34);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.3, 0, 0.5, 1, 0);
  glint.position.set(4.5, 1.0, 7.5); glint.target.position.set(0, Y0 + 0.25, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- le plateau
  add(disc(R0, Y0), finish.platre('#e4e0d8'));

  // --- l'IA : le bloc laqué noir, floqué du symbole d'or sur le dessus, lisible depuis la caméra
  add(at(blockGeometry(BW, BH, BW, { r: 0.07 }), 0, Y0 + BH / 2, 0), finish.laque({ roughness: 0.36 }));
  const orFloc = finish.or({ ...OR });
  const f = flocage({ size: 0.26, material: orFloc, turn: Math.atan2(CAM.off[0], CAM.off[2]) });
  f.position.y = Y0 + BH + 0.0005; scene.add(f);

  // --- les postes : un bloc de plâtre tourné vers le centre (repère local : -z vers le bloc, +x = côté
  //     de la pile) ; sa matière passe du blanc à l'or. La pile : NPILE feuilles posées, la dernière
  //     avec ses deux lignes ; la feuille qui part est posée dessus (elle voyage en InstancedMesh).
  const railMat = finish.platre('#d1ccc2');
  const papier = finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 });
  const encre = finish.platre('#4f4c47', { roughness: 0.9 });
  const lineSet = (zs, w0) => merge(zs.map((z, k) => { const w = k === zs.length - 1 ? w0 * 0.55 : w0 - 0.03 * (k % 2); return at(new THREE.BoxGeometry(w, 0.004, 0.016), -(w0 - w) / 2, DT / 2 + 0.002, z); }));
  const ASK = [-0.06, -0.02], DONE = [-0.09, -0.055, -0.02, 0.015, 0.05];
  const G_POSTE = at(blockGeometry(PW, PH, PD, { r: 0.05 }), 0, Y0 + PH / 2, 0);
  const G_PILE = merge(Array.from({ length: NPILE }, (_, k) => { const g = blockGeometry(DW, DT, DL, { r: 0.005, seg: 2 }); g.rotateY((k % 2 ? 3 : -2) * DEG); return at(g, LANE, YP + DT / 2 + k * STEP, 0); }));
  const G_PILE_L = at(lineSet(ASK, 0.15), LANE, YP + DT / 2 + (NPILE - 1) * STEP, 0);
  const G_RAIL = at(new THREE.BoxGeometry(RW, TRACK, 1), 0, Y0 + TRACK / 2 - 0.001, 0.5);
  const postes = Array.from({ length: N }, (_, i) => {
    const th = ANG(i), g = new THREE.Group();
    g.position.set(RP * Math.sin(th), 0, RP * Math.cos(th)); g.rotation.y = th; scene.add(g);
    const mat = new THREE.MeshPhysicalMaterial({ ...BLANC });
    const bloc = add(G_POSTE, mat, { parent: g });
    add(G_PILE, papier, { parent: g }); add(G_PILE_L, encre, { parent: g, cast: false });
    // le rail : du bloc au poste, il s'allonge depuis le bloc
    const rail = add(G_RAIL, railMat, { cast: false });
    rail.rotation.y = th; rail.position.set(0.28 * Math.sin(th), 0, 0.28 * Math.cos(th));
    return { th, g, mat, bloc, rail, len: RP - PD / 2 + 0.03 - 0.28 };
  });
  const cOr = new THREE.Color(OR.color), cBlanc = new THREE.Color(BLANC.color);
  const teinte = (m, k) => {
    m.color.copy(cBlanc).lerp(cOr, k);
    m.metalness = BLANC.metalness + (OR.metalness - BLANC.metalness) * k;
    m.roughness = BLANC.roughness + (OR.roughness - BLANC.roughness) * k;
    m.envMapIntensity = BLANC.envMapIntensity + (OR.envMapIntensity - BLANC.envMapIntensity) * k;
    m.emissiveIntensity = OR.emissiveIntensity * k;
  };

  // --- les feuilles qui voyagent : une par poste (feuille, deux lignes de tâche, cinq lignes faites, pastille d'or)
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const sheets = inst(blockGeometry(DW, DT, DL, { r: 0.005, seg: 2 }), papier, true);
  const ask = inst(lineSet(ASK, 0.15), encre, false);
  const done = inst(lineSet(DONE, 0.15), encre, false);
  const mark = inst(new THREE.CylinderGeometry(0.028, 0.028, 0.006, 32), finish.or({ ...OR }), false);
  const MARK_AT = new THREE.Matrix4().makeTranslation(0.055, DT / 2 + 0.003, 0.085), MK = new THREE.Matrix4();
  const ALL = [sheets, ask, done, mark];

  const go = trajet(), q2 = new THREE.Vector2();
  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Q = new THREE.Quaternion(), POS = v3(), S = v3(), UPV = v3(0, 1, 0);
  const T = meta.duration;

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      const k = smooth(seg(16 / 9 - camera.aspect, 0, 0.85)), off = [0, 1, 2].map(j => CAM.off[j] + (CAM.haut[j] - CAM.off[j]) * k);
      camera.position.set(CAM.look[0] + off[0] + cx, CAM.look[1] + off[1] + cy, CAM.look[2] + off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;
      postes.forEach((p, i) => {
        const a = t - S0 - i * P;                      // âge de son tour (négatif : pas encore)
        const fs = FADE + i * FADE_STEP;
        const back = smooth(seg(t, fs, fs + FADE_D));  // le retour au blanc
        const side = new THREE.Vector3(Math.cos(p.th), 0, -Math.sin(p.th));

        // le rail sort du bloc et rejoint le poste ; il rentre au retour au blanc
        const r = smoother(seg(a, A_RAIL[0], A_RAIL[1])) * (1 - smoother(seg(t, fs, fs + FADE_D * 0.8)));
        p.rail.scale.z = Math.max(1e-4, p.len * r); p.rail.visible = r > 0.001;

        // le poste passe à l'or, avec un petit tassement ; il revient au blanc à la fin
        const gold = smooth(seg(a, A_GOLD[0], A_GOLD[1])) * (1 - back);
        teinte(p.mat, gold);
        const pop = bump(a, A_GOLD[0] + 0.12, 0.2);
        p.bloc.scale.set(1 + 0.03 * pop, 1 - 0.07 * pop, 1 + 0.03 * pop);
        pulse += bump(a, (A_IN + A_OUT) / 2, 0.4);

        // la feuille : sur la pile ; elle part au bloc, revient faite à côté de la pile ; au retour au
        // blanc, la feuille faite s'efface et une nouvelle feuille se pose sur la pile
        let u, lane, y0 = 0, sc = 1, isDone = false, okS = 0;
        if (a < A_GO[0] || t >= fs + FADE_D * 0.5) {
          // posée sur la pile (avant son tour, ou reposée au retour au blanc)
          u = 0; lane = LANE;
          if (t >= fs + FADE_D * 0.5) sc = smooth(seg(t, fs + FADE_D * 0.5, fs + FADE_D));
          y0 = 0.05 * (1 - sc);
        } else if (a < A_IN) { u = smoother(seg(a, A_GO[0], A_GO[1])); lane = LANE; }
        else if (a < A_OUT) { sc = 0; u = 1; lane = LANE; }
        else {
          u = 1 - smoother(seg(a, A_BACK[0], A_BACK[1])); lane = -LANE; isDone = true;
          okS = Math.max(0, outBack(seg(a, A_OUT + 0.12, A_OUT + 0.4), 2.0));
          sc = 1 - smooth(seg(t, fs, fs + FADE_D * 0.45));   // la feuille faite s'efface
          y0 = -0.006 * (1 - sc);
        }
        if (sc <= 0.001) { ALL.forEach(im => im.setMatrixAt(i, Z0)); return; }
        go(u, q2);
        // au retour, la feuille se pose à plat sur le poste, à côté de la pile (pas de pile sous elle)
        const yTop = YP + NPILE * STEP + DT / 2, yRest = YP + DT / 2 + 0.001;
        const y = q2.y + (isDone ? (yRest - yTop) * smooth(seg(q2.x, RP - PD / 2 - 0.05, RP)) : 0);
        POS.set(q2.x * Math.sin(p.th), y + y0, q2.x * Math.cos(p.th)).addScaledVector(side, lane);
        Q.setFromAxisAngle(UPV, p.th);
        M.compose(POS, Q, S.set(sc, sc, sc));
        sheets.setMatrixAt(i, M);
        ask.setMatrixAt(i, isDone ? Z0 : M);
        done.setMatrixAt(i, isDone ? M : Z0);
        if (okS > 0.001) { MK.makeScale(okS, 1, okS).premultiply(MARK_AT).premultiply(M); mark.setMatrixAt(i, MK); } else mark.setMatrixAt(i, Z0);
      });
      orFloc.emissiveIntensity = OR.emissiveIntensity + 0.9 * Math.min(1, pulse);
      for (const im of ALL) im.instanceMatrix.needsUpdate = true;
    },
  };
}
