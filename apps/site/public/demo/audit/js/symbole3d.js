// The Alcoria symbol in 3D for the cover, in one piece: the four quarter-discs of radius 38 (corners on a square,
// turned by 14°, same geometry as apps/site/src/3d/core/logo.js) are merged before extrusion, as core/fused.js does.
// The symbol turns in the first time it is seen and settles; a click plays it again; it follows the pointer a little.
import * as THREE from '../lib/three.module.min.js';
import polygonClipping from '../lib/polygon-clipping.js';

const S = 45, R = 38 / S, DEG = Math.PI / 180, COINS = [[16, 16], [84, 16], [84, 84], [16, 84]];

function pale(k, pas = 192) {
  const cx = (COINS[k][0] - 50) / S, cy = -(COINS[k][1] - 50) / S;
  const a0 = -(-14 + 90 * k) * DEG, a1 = a0 - 90 * DEG, pts = [[cx, cy]];
  for (let i = 0; i <= pas; i++) { const a = a0 + (a1 - a0) * i / pas; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
  pts.push([cx, cy]);
  return [[pts]];
}

function symbole() {
  const formes = polygonClipping.union(...[0, 1, 2, 3].map(k => pale(k))).map(([dehors, ...trous]) => {
    const f = new THREE.Shape(dehors.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y)));
    for (const t of trous) f.holes.push(new THREE.Path(t.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y))));
    return f;
  });
  const prof = .2, biseau = .024;
  const g = new THREE.ExtrudeGeometry(formes, { depth: prof, curveSegments: 1, bevelEnabled: true, bevelThickness: biseau, bevelSize: biseau, bevelOffset: -biseau, bevelSegments: 4 });
  g.translate(0, 0, -prof / 2); g.computeVertexNormals();
  return g;
}

// a small studio drawn on a canvas, used as the reflection of the gold
function studio(rendu) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const f = x.createLinearGradient(0, 0, 0, 512); f.addColorStop(0, '#fffaf0'); f.addColorStop(.42, '#e9d9b0'); f.addColorStop(.6, '#a88a4a'); f.addColorStop(1, '#4a3a1c');
  x.fillStyle = f; x.fillRect(0, 0, 1024, 512);
  const tache = (px, py, w, h, coul) => { const g = x.createRadialGradient(px, py, 0, px, py, Math.max(w, h)); g.addColorStop(0, coul); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - w, py - h, w * 2, h * 2); };
  tache(250, 120, 220, 130, '#ffffff'); tache(780, 140, 200, 120, '#ffffff'); tache(520, 300, 150, 150, 'rgba(14,23,51,.85)'); tache(1000, 260, 120, 160, 'rgba(14,23,51,.7)'); tache(20, 260, 120, 160, 'rgba(14,23,51,.7)');
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const p = new THREE.PMREMGenerator(rendu), env = p.fromEquirectangular(t).texture; t.dispose(); p.dispose();
  return env;
}

export function monter(boite) {
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(); scene.environment = studio(rendu);
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 50); cam.position.set(0, 0, 6.4);
  const cle = new THREE.DirectionalLight('#fff4dc', 2.2); cle.position.set(-2.5, 3, 4); scene.add(cle);
  const or = new THREE.MeshStandardMaterial({ color: '#fabb3c', metalness: 1, roughness: .32, envMapIntensity: 1.5 });
  const groupe = new THREE.Group(); scene.add(groupe);
  const logo = new THREE.Mesh(symbole(), or); groupe.add(logo);

  const vise = { x: 0, y: 0 }, vu = { x: 0, y: 0 };
  let t0 = 0, arret = 0, actif = false, boucle = 0, pret = false;
  const fixe = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sortie = k => 1 - Math.pow(1 - k, 4);

  function taille() { const w = boite.clientWidth, h = boite.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < .9 ? 6.4 / (w / h) * .9 : 6.4; cam.updateProjectionMatrix(); }

  function image(t) {
    const tps = (t - t0) / 1000;
    const a = fixe ? 1 : sortie(Math.min(1, Math.max(0, tps / 1.6))), loin = 1 - a;
    logo.position.z = -loin * 2.4; logo.rotation.set(loin * .5, loin * -.6, loin * 1.6);
    vu.x += (vise.x - vu.x) * .06; vu.y += (vise.y - vu.y) * .06;
    groupe.rotation.y = -.3 + (fixe ? 0 : Math.sin(tps * .45) * .16) + vu.x * .35;
    groupe.rotation.x = .16 + (fixe ? 0 : Math.sin(tps * .31) * .05) + vu.y * .22;
    rendu.render(scene, cam);
    pret = true;
    if (actif && !fixe) boucle = requestAnimationFrame(image);
  }

  boite.appendChild(rendu.domElement); taille();
  new ResizeObserver(() => { taille(); if (pret && (!actif || fixe)) image(performance.now()); }).observe(boite);
  addEventListener('pointermove', ev => { vise.x = ev.clientX / innerWidth * 2 - 1; vise.y = ev.clientY / innerHeight * 2 - 1; });
  boite.addEventListener('click', () => { t0 = performance.now(); if (fixe) image(t0); });

  return {
    // the clock stops with the scene, so the symbol resumes from the pose it had
    actif(v) {
      if (v === actif) return; actif = v; cancelAnimationFrame(boucle);
      const t = performance.now();
      if (v) { t0 = t0 ? t0 + t - arret : t; boucle = requestAnimationFrame(image); } else arret = t;
    },
  };
}
