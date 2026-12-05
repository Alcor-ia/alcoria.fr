// AUDIT — la carte de qui fait quoi. Sept blocs de plâtre posés par service (trois socles bas) : les
// personnes de l'entreprise. Des fils en arc les relient, et des documents y circulent dans les deux
// sens. D'abord la carte telle qu'on la trouve : des échanges qui se croisent d'un bout à l'autre.
// Puis les fils se rétractent, un bloc laqué noir (l'IA, comme dans modeles-locaux) monte du sol au
// centre, et chaque personne n'a plus qu'un fil, vers lui. C'est le document de l'audit : la carte
// d'aujourd'hui, puis la même carte avec l'IA. Sans texte ; le bloc porte le symbole Alcoria floqué en or
// sur sa face avant (Tom, 5 décembre 2026 : l'IA est représentée par le logo, incrusté dans l'objet).
//
// Boucle parfaite de 10 s. Les documents partent toutes les 2,5 s sur chaque fil (4 périodes par
// boucle) ; tout dépend seulement de t. Finition studio comme marque-conseil-audit : cyclorama papier,
// une clé à ombres douces fixe, plâtre mat. Fils : un TubeGeometry chacun, dessiné en partie par
// drawRange. Documents : un seul InstancedMesh.
import * as THREE from 'three';
import { seg, smooth, smoother, TAU } from '../core/ease.js';
import { look, cyclorama } from '../core/decor.js';
import { finish, blockGeometry, softShadows } from './_marque-conseil-kit.js';
import { flocage } from '../core/flocage.js';

const T = 10, PD = 2.5;                                   // boucle, période d'un document sur un fil
// fenêtres : carte d'aujourd'hui, passage, carte avec l'IA, retour
const A_OUT = [4.1, 5.0], HUB_UP = [4.6, 5.5], B_IN = [5.4, 6.3], B_OUT = [8.9, 9.5], HUB_DOWN = [9.1, 9.8], A_IN = [9.35, 10.0];
export const meta = {
  title: 'Audit — la carte de qui fait quoi',
  section: "l'audit : la carte d'aujourd'hui, puis la même avec l'IA",
  duration: T,
  loop: true,
  poster: 7.2,                                            // la carte avec l'IA, documents en route
  stage: { ...look('papier', { fogNear: 30, fogFar: 72 }), fov: 17, exposure: 0.94, envIntensity: 0.5,
    post: { ao: { radius: 0.5, intensity: 1.1 }, vignette: 0.2, grain: 0.028 } },
};

// les personnes : [x, z, hauteur, service]
const NODES = [
  [-2.55, -0.35, 0.62, 0], [-1.85, 0.75, 0.48, 0],
  [-0.75, -1.75, 0.74, 1], [0.55, -2.05, 0.56, 1], [1.8, -1.6, 0.66, 1],
  [2.45, 0.4, 0.52, 2], [1.15, 1.35, 0.7, 2],
];
const SERVICES = [[0, 1], [2, 3, 4], [5, 6]];
const TONES = ['#d9d4ca', '#cbc5ba', '#e1ddd5'];
// aujourd'hui : des échanges qui traversent toute l'entreprise
const EDGES_A = [[0, 1], [0, 3], [0, 5], [1, 4], [1, 6], [2, 6], [2, 5], [3, 6], [4, 0], [4, 5], [1, 2], [3, 5]];
const HUB = new THREE.Vector3(0.05, 0, -0.2), HW = 0.72, HH = 0.92;
const NW = 0.46;                                          // côté d'un bloc-personne
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const CAM = { look: [0.0, 0.5, -0.2], off: [0.45, 8.6, 12.6] };

/** arc d'un point à un autre, plus haut quand il va plus loin */
function arc(a, b, lift) {
  const d = v3().subVectors(b, a); d.y = 0;
  const L = d.length(), h = lift(L);
  d.normalize();
  return new THREE.CubicBezierCurve3(a.clone(), v3(a.x + d.x * L * 0.22, a.y + h, a.z + d.z * L * 0.22),
    v3(b.x - d.x * L * 0.22, b.y + h, b.z - d.z * L * 0.22), b.clone());
}

export function setup(ctx) {
  const { scene, camera } = ctx;
  scene.add(cyclorama({ tone: 'papier', color: '#ebe8e1', floorY: 0, wallZ: -11, radius: 7, width: 160 }));

  // --- lumière : la clé de marque-conseil-audit (chaude, douce, fixe), ciel doux, contre-jour froid
  const key = new THREE.DirectionalLight('#fff1dd', 3.2);
  key.position.set(-6.2, 10.5, -6.0); key.target.position.set(0, 0, -0.3);
  key.castShadow = true; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 36 });
  key.shadow.camera.updateProjectionMatrix(); softShadows(ctx, key, { radius: 3.4, mapSize: 2048 });
  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c4', 0.32);
  const rim = new THREE.DirectionalLight('#f1f4ff', 0.5); rim.position.set(6, 3.5, 8);
  const glint = new THREE.SpotLight('#ffffff', 0.3, 0, 0.45, 1, 0);      // un reflet bas sur la laque
  glint.position.set(4.5, 0.8, 7.5); glint.target.position.set(HUB.x, 0.6, HUB.z);
  scene.add(key, key.target, sky, rim, glint, glint.target);

  const add = (geo, mat, { cast = true } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };

  // --- les services : un socle bas sous chaque groupe, les personnes dessus
  const Y0 = 0.05;
  SERVICES.forEach((ids, s) => {
    const xs = ids.map(i => NODES[i][0]), zs = ids.map(i => NODES[i][1]);
    const x0 = Math.min(...xs) - 0.5, x1 = Math.max(...xs) + 0.5, z0 = Math.min(...zs) - 0.5, z1 = Math.max(...zs) + 0.5;
    const g = blockGeometry(x1 - x0, Y0, z1 - z0, { r: 0.022 }); g.translate((x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2);
    add(g, finish.platre('#e4e0d8'), { cast: false });
  });
  const tops = NODES.map(([x, z, h, s]) => {
    const g = blockGeometry(NW, h, NW, { r: 0.04, joints: h > 0.6 ? [0.78] : [], gap: 0.012, inset: 0.02 });
    add(g, finish.platre(TONES[s])).position.set(x, Y0 + h / 2, z);
    return v3(x, Y0 + h, z);
  });

  // --- l'IA : un bloc laqué noir qui monte du sol au centre
  const hub = add(blockGeometry(HW, HH, HW, { r: 0.05, joints: [0.82], gap: 0.014, inset: 0.022 }), finish.laque({ roughness: 0.4 }));
  hub.position.set(HUB.x, -HH / 2, HUB.z);
  const hubTop = v3(HUB.x, HH, HUB.z);
  const logo = flocage({ size: 0.25, material: finish.or({ color: '#d9b25a', roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3, emissive: '#e9c46a', emissiveIntensity: 0.22 }) });
  // sur la face avant : le dessus reçoit les fils
  logo.rotation.x = Math.PI / 2; logo.position.set(0, -0.08, HW / 2 - 0.001); hub.add(logo);

  // --- les fils
  const wireMat = finish.platre('#aaa397', { roughness: 0.7 });
  const TS = 72, RS = 8;
  const wire = curve => {
    const m = add(new THREE.TubeGeometry(curve, TS, 0.013, RS, false), wireMat, { cast: true });
    m.geometry.setDrawRange(0, 0); m.curve = curve; return m;
  };
  // le départ de chaque fil se décale un peu vers sa cible : les fils d'un même bloc s'ouvrent en éventail
  const from = (i, toward) => { const p = tops[i].clone(), d = v3().subVectors(toward, p); d.y = 0; d.setLength(Math.min(0.13, d.length())); return p.add(d); };
  const wiresA = EDGES_A.map(([a, b]) => wire(arc(from(a, tops[b]), from(b, tops[a]), L => 0.2 + 0.15 * L)));
  const wiresB = tops.map((p, i) => {
    const end = hubTop.clone(), d = v3().subVectors(p, end); d.y = 0; d.setLength(0.2); end.add(d);
    return wire(arc(from(i, hubTop), end, L => 0.2 + 0.08 * L));
  });
  /** montre la partie [u0, u1] du fil */
  const show = (m, u0, u1) => {
    const a = Math.round(Math.max(0, u0) * TS), b = Math.round(Math.min(1, u1) * TS);
    m.geometry.setDrawRange(a * RS * 6, Math.max(0, b - a) * RS * 6);
    m.visible = b > a;
  };

  // --- les documents : deux par fil, un dans chaque sens
  const lanes = [...wiresA.map((w, k) => ({ w, k, A: true })), ...wiresB.map((w, k) => ({ w, k, A: false }))].flatMap(l => [{ ...l, dir: 1, off: 0 }, { ...l, dir: -1, off: 0.5 }]);
  const docs = new THREE.InstancedMesh(blockGeometry(0.24, 0.018, 0.18, { r: 0.006, seg: 2 }), finish.platre('#ffffff', { roughness: 0.72, sheen: 0.25, sheenRoughness: 0.9 }), lanes.length);
  docs.castShadow = true; docs.receiveShadow = true; docs.frustumCulled = false;
  docs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(docs);
  lanes.forEach((l, i) => l.off += (l.k * 0.137) % 1);    // les départs ne tombent pas tous ensemble

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = v3(), Tg = v3(), S = v3(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);

  return {
    update(time) {
      const t = ((time % T) + T) % T;
      // présence de chaque carte (0..1) et dessin des fils
      const aOut = smoother(seg(t, ...A_OUT)), aIn = smoother(seg(t, ...A_IN));
      const bIn = smoother(seg(t, ...B_IN)), bOut = smoother(seg(t, ...B_OUT));
      wiresA.forEach((w, k) => {
        const lag = (k % 4) * 0.035;                      // les fils partent l'un après l'autre
        const o = smooth(seg(aOut, lag, lag + 0.86)), n = smooth(seg(aIn, lag, lag + 0.86));
        if (t < A_IN[0]) show(w, o, 1); else show(w, 0, n);
      });
      wiresB.forEach((w, k) => {
        const lag = k * 0.03;
        const g = smooth(seg(bIn, lag, lag + 0.8)), r = smooth(seg(bOut, lag, lag + 0.8));
        if (t < B_OUT[0]) show(w, 0, g); else show(w, r, 1);
      });
      const up = smoother(seg(t, ...HUB_UP)) * (1 - smoother(seg(t, ...HUB_DOWN)));
      hub.position.y = -HH / 2 - 0.02 + (HH + 0.02) * up;

      const presA = Math.max(1 - smooth(seg(t, A_OUT[0] - 0.25, A_OUT[0] + 0.1)), smooth(seg(t, A_IN[1] - 0.3, A_IN[1])));
      const presB = smooth(seg(t, B_IN[1] - 0.2, B_IN[1] + 0.2)) * (1 - smooth(seg(t, B_OUT[0] - 0.3, B_OUT[0])));
      lanes.forEach((l, i) => {
        const pres = l.A ? presA : presB;
        if (pres <= 0.001) { docs.setMatrixAt(i, Z0); return; }
        let u = ((t / PD + l.off) % 1 + 1) % 1;
        const s = pres * smooth(seg(u, 0.03, 0.12)) * (1 - smooth(seg(u, 0.88, 0.97)));
        if (s <= 0.001) { docs.setMatrixAt(i, Z0); return; }
        u = smooth(u) * 0.7 + u * 0.3;                    // ralentit au départ et à l'arrivée
        if (l.dir < 0) u = 1 - u;
        l.w.curve.getPointAt(u, P); l.w.curve.getTangentAt(u, Tg);
        // le document reste à plat, tourné dans le sens du fil, posé juste au-dessus
        Q.setFromUnitVectors(v3(1, 0, 0), v3(Tg.x, 0, Tg.z).normalize());
        const pitch = new THREE.Quaternion().setFromAxisAngle(v3(-Tg.z, 0, Tg.x).normalize(), Math.asin(Math.max(-1, Math.min(1, Tg.y))) * 0.6);
        Q.premultiply(pitch);
        P.y += 0.03;
        M.compose(P, Q, S.set(s, s, s));
        docs.setMatrixAt(i, M);
      });
      docs.instanceMatrix.needsUpdate = true;

      // la caméra respire à peine (boucle)
      const sway = Math.sin(TAU * t / T) * 0.35;
      camera.position.set(CAM.look[0] + CAM.off[0] + sway, CAM.look[1] + CAM.off[1], CAM.look[2] + CAM.off[2]);
      camera.lookAt(CAM.look[0], CAM.look[1], CAM.look[2]);
    },
  };
}
