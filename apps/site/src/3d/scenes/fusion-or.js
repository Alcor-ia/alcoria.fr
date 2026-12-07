// Site version: transparent canvas, no wall, floor, vignette or bloom. Only the gold symbol and the warm
// light behind its star are drawn, straight onto the hero's own background.
// FUSION · OR — le symbole coulé d'un seul bloc dans l'or, en lévitation au-dessus d'un sol satiné,
// dans un studio nuit. Il tourne à peine, les boîtes à lumière glissent sur ses congés, le sol le
// reflète, et une lumière chaude passe par l'étoile en creux. 8 s, boucle parfaite.
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { palette } from '../core/brand.js';
import { phase, TAU, seg, smooth } from '../core/ease.js';
import { fusedSolid, meshOf, softboxEnv, castMaps, lightPool } from './_fusion-kit.js';

export const meta = {
  title: 'Fusion · or', section: 'hero (logo d\'un seul tenant, or coulé)', duration: 8, loop: true, poster: 5,
  stage: {
    transparent: true, fov: 17, exposure: 1.0, envIntensity: 1.0, shadows: false,
  },
  // the hero shows the middle square of the frame, about twice as large as the frame itself (style.css, v1.6):
  // rendered at twice the size, so the poster and the square phone video stay sharp
  video: { w: 2560, h: 1440, recadre: '1304:1304', taille: '1080:1080', fond: '#0e1733' },
};

const POOL = -1.3;

export function setup({ stage, camera, scene, ancre }) {
  // ce que l'or reflète : une grande boîte au-dessus, deux bandes latérales, un rappel bas, le reste dans le noir bleuté
  scene.environment = softboxEnv(stage.renderer, {
    room: '#0b1230', roomPower: 0.5,
    panels: [
      { pos: [-3, 9, 4], size: [12, 6], color: '#fff3dc', power: 5.5, edge: 0.6 },    // plafonnier, large et doux
      { pos: [-9, 2.5, 5], size: [2.2, 11], color: '#fff6e6', power: 9, edge: 0.3 },  // bande gauche (reflet net)
      { pos: [9, 1, 2], size: [1.6, 10], color: '#ffe2b0', power: 6, edge: 0.3 },     // bande droite, plus chaude
      { pos: [-3, 3.5, 11], size: [20, 12], color: '#fff0d4', power: 2.3, edge: 1 },     // face, très doux : dégradé sur la face plane
      { pos: [11, 2, 8], size: [8, 10], color: '#ffe6bd', power: 1.5, edge: 1 },      // débouchage à droite : la face ne tombe jamais dans le noir
      { pos: [0, -6, 6], size: [10, 3], color: '#ffd9a0', power: 1.2, edge: 0.6 },    // rebond du sol
      { pos: [5, 4, -9], size: [3, 9], color: '#ffe9c4', power: 7, edge: 0.3 },       // contre-jour
    ],
  });
  scene.background = null;

  const key = new THREE.DirectionalLight('#fff1d6', 1.1); key.position.set(-3.5, 5, 5); scene.add(key);
  const sweep = new THREE.DirectionalLight('#fff6e0', 0); scene.add(sweep);
  const rim = new THREE.DirectionalLight('#ffd98a', 1.6); rim.position.set(2, 2.5, -5); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);
  const rough = castMaps({ soft: 0.42, grain: 0 });
  const gold = mat('or', { color: '#e6bd5c', roughness: 0.36, clearcoat: 0, roughnessMap: rough });
  rig.add(meshOf(fusedSolid({ depth: 0.3, bevel: 0.05, bevelSegments: 12, pillow: 0.16 }), gold, { cast: false }));

  // la lumière derrière l'étoile : une petite nappe chaude en retrait, gardée dans l'axe caméra → étoile
  const pool = lightPool({ color: palette.orPale, size: 1.15, power: 1.35 }); pool.position.z = POOL; scene.add(pool);
  // On a transparent canvas, plain additive blending also adds the texture's alpha and draws the black square of
  // the pool plane over the page. The pool adds its colour, and writes alpha equal to its brightest channel: a
  // pixel with colour but no alpha is not valid on the canvas, and iPhone Safari drew those as random magenta,
  // cyan and green dots during the dive.
  Object.assign(pool.material, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  pool.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n\tgl_FragColor.a = min(1.0, max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)));'); };
  pool.material.customProgramCacheKey = () => 'pool-alpha';

  // the symbol turns toward the pointer (anywhere on the page, eased), on top of its own slow sway
  const vise = { x: 0, y: 0 }, cible = { x: 0, y: 0 };
  const suit = e => {
    const r = (ancre || stage.canvas).getBoundingClientRect(); if (!r.width) return;
    cible.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
    cible.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
  };
  if (typeof window !== 'undefined' && !stage.canvas.closest?.('[data-render]')) {
    window.addEventListener('pointermove', suit, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { cible.x = cible.y = 0; });
  }

  const poolColor = pool.material.color.clone();
  // the light of the star, in front of the symbol: it stays over the page and only leaves the frame when the
  // camera flies past it (normal blending, so it tints the papier instead of burning it to white)
  // The texture is computed pixel by pixel, not drawn with a 2D canvas gradient: Safari dithers canvas
  // gradients, and once uploaded to WebGL the faint edge turns into random magenta, cyan and green pixels.
  // The camera flies through this plane, so on iPhone those pixels showed as big coloured dots over the page.
  const halo = (() => {
    const n = 128, px = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = Math.min(1, Math.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2)), i = (y * n + x) * 4;
      const a = d < 0.35 ? 1 - 0.45 * d / 0.35 : 0.55 * (1 - (d - 0.35) / 0.65);
      px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = Math.round(255 * a);
    }
    const tex = new THREE.DataTexture(px, n, n, THREE.RGBAFormat);
    tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: palette.orPale, map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.renderOrder = 5; m.position.z = 0.16; scene.add(m); return m;
  })();
  const hero = ancre ? stage.canvas.closest('.hero') : null;

  return {
    update(t, ctx = {}) {
      const p = phase(t, meta.duration), a = p * TAU;
      // the star dive (scroll, 0..1): the symbol faces the camera, which flies through the star into the light
      const pl = ctx.plonge || 0, face = smooth(seg(pl, 0, 0.35)), libre = 1 - face;
      const s = seg(pl, 0.06, 0.97), vol = s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) * (1 - s);
      if (!ctx.fige) { vise.x += (cible.x - vise.x) * 0.05; vise.y += (cible.y - vise.y) * 0.05; }
      const ampl = (1 - 0.6 * Math.min(1, Math.hypot(vise.x, vise.y))) * libre;   // its own sway quiets down while it watches
      rig.rotation.set((0.07 * ampl * Math.sin(a + 0.4) + 0.38 * vise.y * libre), 0.44 * ampl * Math.sin(a) + 0.62 * vise.x * libre, (0.02 * Math.sin(2 * a) - 0.08 * vise.x) * libre + 0.5 * vol);
      rig.position.y = 0.025 * Math.sin(a + 1) * libre;
      // les boîtes à lumière glissent sur l'or (le studio tourne un peu autour de l'objet), et un reflet fait le tour
      scene.environmentRotation.y = 0.35 * Math.sin(a - 0.9);
      sweep.position.set(5 * Math.cos(a + 2.2), 2.2 + 1.2 * Math.sin(a), 5 * Math.sin(a + 2.2));
      sweep.intensity = 0.5 + 0.4 * Math.sin(a + 2.2 - Math.PI / 2 + 1.2);
      const c = Math.sin(p * Math.PI) ** 2;
      camera.position.set(0.5 * Math.sin(a) * libre, 0.1 * Math.cos(a) * libre, (13 - 0.9 * c * libre) * Math.pow(0.018, vol) - 0.9 * smooth(seg(vol, 0.82, 1)));
      camera.lookAt(0, 0, camera.position.z - 10);
      // la nappe reste derrière l'étoile (droite caméra → centre du symbole, prolongée)
      // (during the dive it moves back ahead of the camera, so the camera never passes it)
      const cz = camera.position.z, pz = Math.min(POOL, cz - 1.4); pool.position.z = pz;
      if (cz > 1) { const k = -pz / cz; pool.position.x = -camera.position.x * k; pool.position.y = rig.position.y + (rig.position.y - camera.position.y) * k; }
      else pool.position.set(0, 0, pz);
      pool.material.opacity = 0.9 + 0.1 * Math.sin(a * 2 + 1);
      // the light behind the star swells as the camera comes close, then floods the frame
      const flot = seg(pl, 0.4, 0.8), cz2 = camera.position.z;
      pool.scale.setScalar(1 + 3 * flot * flot);
      pool.material.color.copy(poolColor).multiplyScalar((1 + 0.8 * flot) * (1 - smooth(seg(pl, 0.43, 0.52))));   // fades as the papier comes in, never adds up to white
      // once the gold covers the whole screen, what shows through the star is the papier of the next section
      // once the gold covers the screen, the hero's navy goes: the star now opens onto the page itself
      if (hero) { const ouvert = pl > 0.48; if (ouvert !== hero.classList.contains('ouvert')) hero.classList.toggle('ouvert', ouvert); }
      const devant = cz2 - halo.position.z;
      halo.scale.setScalar(0.9 + 0.5 * flot);
      halo.position.y = rig.position.y;
      halo.material.opacity = (0.22 + 0.5 * smooth(seg(pl, 0.2, 0.6))) * smooth(seg(devant, 0.02, 0.5));
    },
  };
}
