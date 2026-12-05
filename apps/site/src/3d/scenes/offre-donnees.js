// PLACEHOLDER: copie de marque-conseil-formation, à remplacer par la scène dédiée à la page.
// MARQUE · CONSEIL — la formation des champions internes. Sur fond nuit, le symbole or arrive par
// bonds, se pose devant quatre petits symboles papier (l'équipe du client) et montre un geste : un
// saut, un quart de tour, une réception nette. Les quatre se penchent pour regarder, essaient : ils se
// hissent sur un coin, hésitent, retombent. Il remontre. Cette fois ils y arrivent, en canon. Un saut
// tous ensemble, puis le symbole or repart : les quatre continuent seuls, à l'unisson.
// Boucle de 10 s (le symbole or est hors champ au début comme à la fin).
//
// Finition studio (déc. 2026) : vue de trois quarts en légère plongée, la clé (seule lumière à ombres)
// vient de l'arrière : les ombres des symboles, étoile comprise, s'allongent vers la caméra sur un sol
// nuit satiné. Or poli avec un reflet qui glisse, petits symboles en céramique papier, congés lissés.
import * as THREE from 'three';
import { createSolidLogo } from '../core/solid.js';
import { seg, smooth, smoother, outCubic, inCubic, TAU } from '../core/ease.js';
import { makeActor, pose, dress, finish, softShadows, DEG } from './_marque-conseil-kit.js';

export const meta = {
  title: 'Marque · conseil — la formation',
  section: 'promesse nº 2 : vos équipes pilotent',
  duration: 10,
  loop: true,
  poster: 6.92,
  // site version: transparent canvas, the shadows fall straight onto the section's own nuit
  stage: { transparent: true, fov: 23, exposure: 1.05, envIntensity: 0.85, shadows: true },
};

const SB = 1, SM = 0.52;                            // le formateur, les champions
const XB = -3.0, XM = [-0.6, 0.85, 2.3, 3.75];
const hop = (t, o = {}) => ({ type: 'hop', t, d: 0.62, dx: 0, h: 1.0, q: -1, ...o });

const CAM = { pos: [-4.2, 3.7, 12.6], look: [-0.35, 0.85, 0.3] };

export function setup(ctx) {
  const { scene, camera } = ctx;
  // --- le plateau : cyclorama nuit satiné, flaque de lumière au sol, horizon doux au fond (pas de vide)
  scene.background = null;
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#03060f', opacity: 0.55 }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  // la clé vient de l'arrière gauche : flaque de lumière au sol, ombres longues vers la caméra
  const key = new THREE.SpotLight('#eef0ff', 2.8, 0, 0.5, 1, 0);
  key.position.set(-3.6, 11.5, -7.2); key.target.position.set(0.2, 0, 0.9);
  key.castShadow = true; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  key.shadow.camera.near = 4; key.shadow.camera.far = 40;
  softShadows(ctx, key, { radius: 3.2, mapSize: 2048 });
  // la face : un projecteur doux côté caméra, sans ombre, pour que l'or et le papier gardent leur couleur
  const face = new THREE.SpotLight('#fff1d8', 1.02, 0, 0.36, 1, 0);
  face.position.set(-5, 9, 12); face.target.position.set(0.3, 0.7, 0);
  const sky = new THREE.HemisphereLight('#6d7596', '#0a0f24', 0.16);
  const rim = new THREE.DirectionalLight('#b8c2e6', 0.9); rim.position.set(7, 4, -6);
  const horizon = new THREE.PointLight('#3a4470', 22, 24, 2); horizon.position.set(0.5, 3.4, -9);
  // le reflet : une source basse côté caméra, serrée sur le formateur, qui glisse sur l'or quand il bouge
  const glint = new THREE.SpotLight('#fff0cf', 0.4, 0, 0.17, 1, 0);
  glint.position.set(-2.6, 0.2, 12.6); glint.target.position.set(XB, 1.3, 0);
  scene.add(face, face.target, glint, glint.target);
  scene.add(key, key.target, sky, rim, horizon);

  // --- le formateur (or)
  const GEO = { depth: 0.18, bevel: 0.038 };
  const big = dress(createSolidLogo({ material: finish.or(), pitchDeg: 3, depth: 0.18, bevel: 0.03 }), null, GEO);
  scene.add(big.group);
  const IN = 2.6;                                    // longueur d'un bond d'entrée
  const bigAt = makeActor({ x0: XB - 2 * IN, scale: SB, events: [
    hop(0.12, { dx: IN, h: 0.75, d: 0.6 }), hop(0.98, { dx: IN, h: 0.75, d: 0.6 }),
    hop(2.0, { h: 1.25, d: 0.72 }),                   // il montre
    hop(4.42, { h: 1.25, d: 0.72 }),                  // il remontre
    hop(6.55, { h: 1.0, d: 0.64 }),                   // tous ensemble
    hop(7.62, { dx: -IN, h: 0.75, d: 0.6, q: 1 }), hop(8.48, { dx: -IN, h: 0.75, d: 0.6, q: 1 }),
  ] });

  // --- les quatre champions (papier + gris clair)
  const tries = [31, 40, 24, 43];                    // jusqu'où chacun se hisse au premier essai (degrés)
  const ceram = finish.ceramique(), GEO_MINI = { depth: 0.2, bevel: 0.046, steps: 64 };
  const minis = XM.map((x, i) => {
    const logo = dress(createSolidLogo({ material: ceram, pitchDeg: 3, depth: 0.2, bevel: 0.03, curveSegments: 24 }), null, GEO_MINI);
    scene.add(logo.group);
    const A = tries[i] * DEG, up = 0.36, hold = 0.14 + 0.05 * (i % 2), down = 0.3;
    const at = makeActor({ x0: x, scale: SM, events: [
      // ils regardent la démonstration : penchés vers le formateur
      { type: 'rock', t: 1.72 + 0.05 * i, d: 1.3, fn: s => 5 * DEG * smooth(seg(s, 0, 0.3)) * (1 - smooth(seg(s, 1.0, 1.3))) },
      // premier essai : se hisser sur le coin, hésiter, retomber (avec un petit rebond)
      { type: 'rock', t: 3.0 + 0.17 * i, d: 1.3, fn: s => {
        if (s < up) return -A * outCubic(s / up);
        if (s < up + hold) return -A * (1 + 0.04 * Math.sin(Math.PI * (s - up) / hold));
        if (s < up + hold + down) return -A * (1 - inCubic((s - up - hold) / down));
        const tau = s - up - hold - down;
        return -0.16 * A * Math.exp(-8 * tau) * Math.abs(Math.sin(13 * tau)) * (1 - seg(tau, 0.4, 0.5));
      } },
      { type: 'rock', t: 4.25 + 0.04 * i, d: 1.1, fn: s => 5 * DEG * smooth(seg(s, 0, 0.3)) * (1 - smooth(seg(s, 0.8, 1.1))) },
      hop(5.42 + 0.15 * i, { h: 0.78, d: 0.58, ant: 0.2 }),        // réussi, en canon
      hop(6.57, { h: 0.78, d: 0.6, ant: 0.2 }),                      // avec lui
      hop(7.75 + 0.13 * (3 - i), { h: 0.78, d: 0.58, ant: 0.2 }),  // seuls, la vague repart dans l'autre sens
      hop(8.9, { h: 0.85, d: 0.6, ant: 0.2 }),                       // seuls, à l'unisson
    ] });
    return { logo, at };
  });

  return {
    update(time) {
      const T = meta.duration, t = ((time % T) + T) % T;
      // cadrage : centré sur l'équipe quand elle est seule, il s'ouvre à gauche pour accueillir le formateur
      const alone = 1 - smoother(seg(t, 0, 1.7)) + smoother(seg(t, 8.0, 9.8));
      const px = 1.25 * alone + 0.12 * Math.sin(TAU * t / T), pz = -0.9 * alone;
      camera.position.set(CAM.pos[0] + px, CAM.pos[1], CAM.pos[2] + pz); camera.lookAt(CAM.look[0] + px, CAM.look[1], CAM.look[2]);
      pose(big, bigAt(t), SB, 0);
      for (const m of minis) pose(m.logo, m.at(t), SM, 0.25, 0.1);
    },
  };
}
