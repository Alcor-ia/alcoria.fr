// FORMATION — chacun sur sa propre tâche (page /formation-ia/). Une table ronde, six personnes
// assises autour, en plâtre blanc : une équipe pas encore formée (règle du site : blanc). Au centre,
// l'IA : un bloc de laque noire, floqué sur le dessus du symbole d'Alcoria en or.
// Tour à tour, chaque personne pousse une feuille vers le bloc : une de ses tâches (deux lignes). La
// feuille entre dans le bloc, le symbole s'allume, elle ressort faite (cinq lignes) et revient devant
// la personne, qui se penche, la relit et la valide d'un doigt : une pastille d'or se pose sur la
// feuille. Elle se redresse, un petit hochement de tête, et reste adossée, détendue : sa tâche est faite
// avec l'IA. Rien de doré sur les corps (Tom, 5 décembre 2026 : pas de ceinture) ; l'or reste sur la
// feuille. Le tour fait le tour de la table ; quand tout le groupe est passé, les feuilles se retirent
// doucement, dans le même ordre, chacun se rassoit droit, et la boucle reprend.
// Source de l'idée : la formation déjà donnée en interne, où, après la théorie, chacun choisit une de
// ses tâches et on l'aide à aller au bout (réponses écrites de Tom et Gabriel, 3 décembre 2026).
// L'IA porte le logo d'Alcoria, floqué sur l'objet (Tom, 5 décembre 2026). Pas de tableau ni de texte.
//
// Boucle parfaite : la personne i commence à i·P ; l'état de chacune ne dépend que de son âge, puis
// du retrait final. Finition studio, comme agent-logiciels : cyclorama papier, une clé à ombres douces
// fixe, plâtre mat, laque pour l'IA, le même or que les autres scènes. Les feuilles, leurs lignes et
// leurs pastilles sont 4 InstancedMesh ; les personnes sont celles de core/personne.js (la même figurine
// dans toutes les scènes), leurs mains posées par atteindre().
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seg, smooth, smoother, outBack, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { flocage } from '../core/flocage.js';
import { personne } from '../core/personne.js';
import { finish, blockGeometry, softShadows, DEG } from './_marque-conseil-kit.js';

const N = 6, P = 1.0;
export const meta = {
  title: 'Formation — chacun sur sa propre tâche',
  section: 'former vos équipes à l\'IA',
  duration: 9.6,
  loop: true,
  poster: 4.95,                                       // quatre personnes à l'or, une feuille revient faite
  stage: { ...look('papier', { fogNear: 34, fogFar: 80 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.45, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

const RT = 1.12, TH = 0.53;                           // table : rayon, hauteur du plateau (les genoux passent dessous)
const BW = 0.7, BH = 0.38;                            // l'IA : côté et hauteur du bloc
const RP = 1.34, TAILLE = 1.36;                       // rayon où sont assises les personnes, leur taille debout
const DL = 0.3, DW = 0.23, DT = 0.012;                // feuille : longueur (vers le centre), largeur, épaisseur
const R_REST = 0.8, R_IN = 0.1, R_BACK = 0.78;        // feuille : devant la personne, dans le bloc, au retour
const ANG = i => (-30 - 60 * i) * DEG;                // l'ordre : de l'avant gauche, dans le sens horaire vu du dessus
// l'âge d'une personne -> ce qu'elle fait (secondes)
const A_SHOW = 0.25, A_PUSH = 0.25, A_IN = 0.78, A_OUT = 1.08, A_BACK = 1.62, A_OK = 2.02;
const FADE = 7.95, FADE_STEP = 0.12, FADE_D = 0.85;  // le retrait final, personne après personne
const OR = { color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22 };

const CAM = { look: [0, 0.42, 0.12], off: [0.48, 5.75, 8.2] };

const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const nonIdx = g => (g.index ? g.toNonIndexed() : g);
const merge = gs => mergeGeometries(gs.map(g => { const h = nonIdx(g); h.deleteAttribute('uv'); return h; }));

/** disque épais à bord arrondi */
function disc(r, h, bevel = 0.02) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 96 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}
const bump = (a, c, w) => { const x = (a - c) / w; return Math.abs(x) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * x) : 0; };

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
  glint.position.set(4.5, 1.2, 7.5); glint.target.position.set(0, TH + 0.2, 0);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // --- la table : un plateau rond sur un fût en retrait (l'ombre du plateau dessine la table)
  add(merge([at(disc(RT, 0.07, 0.025), 0, TH - 0.07, 0), disc(0.72, TH - 0.07, 0.02)]), finish.platre('#e2ddd4'));

  // --- l'IA : le bloc laqué noir, floqué du symbole d'or sur le dessus, lisible depuis la caméra
  add(at(blockGeometry(BW, BH, BW, { r: 0.07 }), 0, TH + BH / 2, 0), finish.laque({ roughness: 0.36 }));
  const orFloc = finish.or({ ...OR });
  const f = flocage({ size: 0.25, material: orFloc, turn: Math.atan2(CAM.off[0], CAM.off[2]) });
  f.position.y = TH + BH + 0.0005; scene.add(f);

  // --- les personnes : la figurine commune, en plâtre blanc, assise sur un tabouret, tournée vers la table
  //     (repère local : -z vers le centre). Le buste pivote au bas du dos, la tête au cou ; les mains
  //     sont placées sur la table ou sur la feuille par atteindre().
  const blanc = finish.platre('#efebe4', { roughness: 0.76, sheen: 0.3, sheenRoughness: 0.8 });
  const tabouret = finish.platre('#cfc9be');
  let G_STOOL = null;
  const people = Array.from({ length: N }, (_, i) => {
    const th = ANG(i), p = personne({ assise: true, taille: TAILLE, materiau: blanc });
    p.groupe.position.set(RP * Math.sin(th), 0, RP * Math.cos(th)); p.groupe.rotation.y = th; scene.add(p.groupe);
    const st = add(G_STOOL ??= at(blockGeometry(0.3, p.siege.hauteur, 0.3, { r: 0.04 }), 0, p.siege.hauteur / 2, 0), tabouret);
    st.position.set((RP + p.siege.z) * Math.sin(th), 0, (RP + p.siege.z) * Math.cos(th)); st.rotation.y = th;
    return { th, p, fwd: new THREE.Vector3(-Math.sin(th), 0, -Math.cos(th)), side: new THREE.Vector3(Math.cos(th), 0, -Math.sin(th)) };
  });
  // un point de la table vu par la personne : à r du centre, décalé de x sur sa droite, à la hauteur y
  const spot = (q, r, x, y, out) => out.set(r * Math.sin(q.th), y, r * Math.cos(q.th)).addScaledVector(q.side, x);
  const HR = new THREE.Vector3(), HL = new THREE.Vector3(), H2 = new THREE.Vector3();

  // --- les feuilles : une par personne (feuille, deux lignes de tâche, cinq lignes faites, pastille d'or)
  const lineSet = (zs, w0) => merge(zs.map((z, k) => { const w = k === zs.length - 1 ? w0 * 0.55 : w0 - 0.03 * (k % 2); return at(new THREE.BoxGeometry(w, 0.004, 0.016), -(w0 - w) / 2, DT / 2 + 0.002, z); }));
  const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const sheets = inst(blockGeometry(DW, DT, DL, { r: 0.005, seg: 2 }), finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 }), true);
  const encre = finish.platre('#4f4c47', { roughness: 0.9 });
  const ask = inst(lineSet([-0.085, -0.045], 0.15), encre, false);
  const done = inst(lineSet([-0.1, -0.065, -0.03, 0.005, 0.04], 0.15), encre, false);
  const mark = inst(new THREE.CylinderGeometry(0.028, 0.028, 0.006, 32), finish.or({ ...OR }), false);
  const MARK_AT = new THREE.Matrix4().makeTranslation(0.06, DT / 2 + 0.003, 0.095), MK = new THREE.Matrix4();

  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const Q = new THREE.Quaternion(), POS = new THREE.Vector3(), S = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      const w = TAU * t / T, cx = 0.16 * Math.sin(w), cy = 0.05 * Math.sin(2 * w);
      camera.position.set(CAM.look[0] + CAM.off[0] + cx, CAM.look[1] + CAM.off[1] + cy, CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0] + cx * 0.4, CAM.look[1], CAM.look[2]);

      let pulse = 0;
      people.forEach((p, i) => {
        const a = t - i * P;                          // âge de son tour (négatif : pas encore)
        const out = smooth(seg(t, FADE + i * FADE_STEP, FADE + i * FADE_STEP + FADE_D));   // retrait final

        // la feuille : apparaît devant la personne, glisse dans le bloc, ressort faite, revient
        let r = R_REST, sc = 0;
        if (a >= 0) {
          sc = smooth(seg(a, 0, A_SHOW)) * (1 - out);
          if (a < A_PUSH) r = R_REST;
          else if (a < A_IN) r = R_REST + (R_IN - R_REST) * smoother(seg(a, A_PUSH, A_IN));
          else if (a < A_OUT) r = R_IN;
          else r = R_IN + (R_BACK - R_IN) * smoother(seg(a, A_OUT, A_BACK));
          pulse += bump(a, (A_IN + A_OUT) / 2, 0.42);
        }
        const doneNow = a >= (A_IN + A_OUT) / 2, ok = a >= A_OK;
        const okS = ok ? Math.max(0, outBack(seg(a, A_OK, A_OK + 0.32), 2.2)) : 0;
        if (sc <= 0.001) [sheets, ask, done, mark].forEach(im => im.setMatrixAt(i, Z0));
        else {
          // en se retirant, la feuille s'enfonce un peu dans le plateau en rapetissant
          POS.set(r * Math.sin(p.th), TH + DT / 2 + 0.001 - 0.004 * out, r * Math.cos(p.th));
          Q.setFromAxisAngle(UPV, p.th);
          M.compose(POS, Q, S.set(sc, sc, sc));
          sheets.setMatrixAt(i, M);
          ask.setMatrixAt(i, doneNow ? Z0 : M);
          done.setMatrixAt(i, doneNow ? M : Z0);
          if (okS > 0.001) { MK.makeScale(okS, 1, okS).premultiply(MARK_AT).premultiply(M); mark.setMatrixAt(i, MK); } else mark.setMatrixAt(i, Z0);
        }

        // le geste : se pencher et pousser la feuille, puis se pencher, relire et valider d'un doigt ;
        // enfin se redresser, un petit hochement, et rester adossé jusqu'au retrait final
        const push = a >= 0 ? smooth(seg(a, 0.02, 0.28)) * (1 - smooth(seg(a, 0.6, 0.95))) : 0;
        const read = a >= 0 ? smooth(seg(a, A_BACK - 0.35, A_BACK + 0.05)) * (1 - smooth(seg(a, A_OK + 0.2, A_OK + 0.65))) : 0;
        const tap = a >= 0 ? smooth(seg(a, A_OK - 0.3, A_OK - 0.04)) * (1 - smooth(seg(a, A_OK + 0.06, A_OK + 0.4))) : 0;
        const fini = ok ? smooth(seg(a, A_OK + 0.15, A_OK + 0.8)) * (1 - out) : 0;
        const nod = ok ? bump(a, A_OK + 0.62, 0.22) + 0.6 * bump(a, A_OK + 0.98, 0.18) : 0;
        const breathe = 0.012 * Math.sin(2 * w + i * 1.7);
        const { p: q } = p;
        q.repos();
        q.buste.rotation.x = 0.02 - 0.3 * push - 0.2 * read + 0.09 * fini + breathe;
        q.tete.rotation.x = -0.08 - 0.42 * read - 0.1 * push + 0.08 * fini - 0.16 * nod;
        q.tete.rotation.y = 0.06 * Math.sin(w + i * 2.1) * (1 - read);
        // les mains : posées au bord de la table ; la droite pousse la feuille par son bord, puis pointe la pastille
        const yT = TH + 0.02;
        spot(p, 0.96 + 0.05 * fini, 0.09, yT, HR); spot(p, 0.96 + 0.05 * fini, -0.09, yT, HL);
        if (push > 0) { spot(p, Math.max(r + DL / 2 - 0.02, 0.8), 0.02, yT + 0.008, H2); HR.lerp(H2, push); }
        if (read > 0) { spot(p, R_BACK + DL / 2 - 0.01, -0.12, yT, H2); HL.lerp(H2, read); }
        if (tap > 0) { spot(p, R_BACK + 0.095, 0.06, yT + 0.03 * (1 - tap), H2); HR.lerp(H2, tap); }
        q.atteindre('D', HR, { paume: 1 }); q.atteindre('G', HL, { paume: 1 });
      });
      orFloc.emissiveIntensity = OR.emissiveIntensity + 0.9 * Math.min(1, pulse);
      for (const im of [sheets, ask, done, mark]) im.instanceMatrix.needsUpdate = true;
    },
  };
}
