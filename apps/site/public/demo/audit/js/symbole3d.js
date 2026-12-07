// The Alcoria symbol in 3D for the cover: four quarter-discs of radius 38, corners on a square, each turned by 14°
// (same geometry as apps/site/src/3d/core/logo.js). One gold for the four blades.
// The blades fly in and lock together; a click sends them out and back; the symbol follows the pointer a little.
import * as THREE from '../lib/three.module.min.js';

const S = 45, R = 38 / S, DEG = Math.PI / 180, COINS = [[16, 16], [84, 16], [84, 84], [16, 84]];

function pale(k) {
  const cx = (COINS[k][0] - 50) / S, cy = -(COINS[k][1] - 50) / S;
  const a0 = -(-14 + 90 * k) * DEG, a1 = a0 - 90 * DEG, mid = (a0 + a1) / 2, d = (4 * Math.SQRT2 * R) / (3 * Math.PI);
  const gx = cx + d * Math.cos(mid), gy = cy + d * Math.sin(mid);
  const s = new THREE.Shape();
  s.moveTo(cx - gx, cy - gy); s.lineTo(cx - gx + R * Math.cos(a0), cy - gy + R * Math.sin(a0));
  s.absarc(cx - gx, cy - gy, R, a0, a1, true); s.lineTo(cx - gx, cy - gy);
  const prof = .2, biseau = .024;
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, curveSegments: 72, bevelEnabled: true, bevelThickness: biseau, bevelSize: biseau, bevelOffset: -biseau, bevelSegments: 4 });
  g.translate(0, 0, -prof / 2); g.computeVertexNormals();
  return { g, centre: new THREE.Vector3(gx, gy, 0) };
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
  const pales = [0, 1, 2, 3].map(k => {
    const { g, centre } = pale(k), racine = new THREE.Group(), m = new THREE.Mesh(g, or);
    m.quaternion.setFromAxisAngle(centre.clone().normalize(), 4 * DEG); // slight pitch: each blade sits on the next
    racine.add(m); groupe.add(racine);
    return { racine, centre, axe: centre.clone().normalize() };
  });

  const vise = { x: 0, y: 0 }, vu = { x: 0, y: 0 };
  let t0 = performance.now(), actif = false, boucle = 0, pret = false;
  const fixe = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sortie = k => 1 - Math.pow(1 - k, 4);

  function taille() { const w = boite.clientWidth, h = boite.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < .9 ? 6.4 / (w / h) * .9 : 6.4; cam.updateProjectionMatrix(); }

  function image(t) {
    const tps = (t - t0) / 1000;
    pales.forEach((p, k) => {
      const a = fixe ? 1 : sortie(Math.min(1, Math.max(0, (tps - k * .12) / 1.5))), loin = 1 - a;
      p.racine.position.copy(p.centre).addScaledVector(p.axe, loin * 2.2); p.racine.position.z = loin * 1.4;
      p.racine.rotation.set(loin * 1.1, loin * -.9, loin * 2.4);
    });
    vu.x += (vise.x - vu.x) * .06; vu.y += (vise.y - vu.y) * .06;
    groupe.rotation.y = -.3 + (fixe ? 0 : Math.sin(tps * .45) * .16) + vu.x * .35;
    groupe.rotation.x = .16 + (fixe ? 0 : Math.sin(tps * .31) * .05) + vu.y * .22;
    rendu.render(scene, cam);
    if (!pret) { pret = true; boite.classList.add('vivant'); }
    if (actif && !fixe) boucle = requestAnimationFrame(image);
  }

  boite.appendChild(rendu.domElement); taille();
  new ResizeObserver(() => { taille(); if (!actif || fixe) image(performance.now()); }).observe(boite);
  addEventListener('pointermove', ev => { vise.x = ev.clientX / innerWidth * 2 - 1; vise.y = ev.clientY / innerHeight * 2 - 1; });
  boite.addEventListener('click', () => { t0 = performance.now(); if (fixe) image(t0); });

  return {
    actif(v) { if (v === actif) return; actif = v; cancelAnimationFrame(boucle); if (v) { t0 = performance.now(); boucle = requestAnimationFrame(image); } },
  };
}
