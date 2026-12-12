// The logo set in 3D (the exact symbol of core/fused.js, extruded, slightly tilted; black on white for the
// icons, gold on night for the share image and banners), with
// the settings Tom chose in the "Studio logo 3D" on 6 December 2026. Writes the images the site serves:
//   public/apple-touch-icon.png (180), public/icone-192.png, public/icone-512.png, public/og.png (1200×630)
//   bun tools/logo-3d.js                       the four files above
//   bun tools/logo-3d.js --export dossier      also the full set for outside accounts (avatars, banner, variants)
// Chromium: CHROME_PATH, like tools/test-ecrans.js. Listed in .claude/rules/marque.md.
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

// Tom's settings, as copied from the studio (angles in degrees, sizes in hundredths of the symbol's half-width)
const REGLAGES = { rx: -8, ry: -6, rz: 0, taille: 145, haut: 5, ep: 10, biseau: 26, lum: 107, tranche: 0, deg: 37, oy: 4, flou: 9, force: 44 };
const NUIT = ['#22346f', '#0e1733', '#080d20'], PAPIER = ['#fcfbf8', '#efede8', '#d9d6cd'];
const TEINTES = {
  // gold takes the black one's thickness, pose and light (Tom, 6 December 2026: « fais pareil sur le doré »)
  'or-nuit':      { logo: '#fabb3c', tranche: '#a8600c', fond: NUIT,   ombre: '#01030a', gain: 1.08, rough: 0.48, reglages: { ep: 20, rx: -14, ry: -9, oy: 6, force: 55, lum: 125, deg: 55 } },
  'blanc-nuit':   { logo: '#f6f4ee', tranche: '#5f70b0', fond: NUIT,   ombre: '#01030a', gain: 1.1,  rough: 0.6 },
  // black is thicker, more tilted and lit harder than gold: with Tom's gold settings its relief vanished at avatar size (Tom, 6 December 2026: "un mix entre 2 et la lumière du 4")
  'encre-blanc':  { logo: '#45443f', tranche: '#000000', fond: ['#ffffff', '#ffffff', '#efeeea'], ombre: '#4a463c', gain: 0.85, rough: 0.35, reglages: { ep: 20, rx: -14, ry: -9, oy: 6, force: 55, lum: 125, deg: 55 } },   // the everyday one (Tom: black on white for everything corporate, gold for special places and banners)
  'encre-papier': { logo: '#45443f', tranche: '#000000', fond: PAPIER, ombre: '#4a463c', gain: 0.85, rough: 0.35, reglages: { ep: 20, rx: -14, ry: -9, oy: 6, force: 55, lum: 125, deg: 55 } },
  'or-papier':    { logo: '#fabb3c', tranche: '#a8600c', fond: PAPIER, ombre: '#6b5a36', gain: 1.08, rough: 0.48, reglages: { ep: 20, rx: -14, ry: -9, oy: 6, force: 55, lum: 125, deg: 55 } },
};
const cfg = JSON.parse(readFileSync(path.resolve('site.config.json'), 'utf8'));
const OG = { titre: 'Trouvons ensemble où l’IA vous fait gagner du temps', phrase: cfg.titre.split(' · ')[1], offre: 'État des lieux · Formation · Outils sur mesure · Rapport mensuel' };   // the home page's h1, the short phrase, the offer as the price list names it

const args = process.argv.slice(2);
const essai = args.includes('--essai') ? args[args.indexOf('--essai') + 1].split(',') : null;   // --essai '#f5b53a,#ffb326' <dossier>: the gold-on-night logo in other golds
const exportDir = args.includes('--export') ? path.resolve(args[args.indexOf('--export') + 1]) : null;

const tmp = path.resolve('.rendu/logo-3d');   // inside the project, so 'three' resolves (git ignores .rendu/)
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const entree = path.join(tmp, 'entree.js');
writeFileSync(entree, `import * as THREE from 'three';
import { unionPolygons, fusedGeometry } from '${path.resolve('src/3d/core/fused.js')}';
import { insideSymbol } from '${path.resolve('src/3d/core/logo.js')}';
${page.toString()}
page(THREE, unionPolygons, fusedGeometry, insideSymbol);
`);

// Runs in the browser. window.__logo(S, T, px, { fond, carre, taille }) -> PNG data URL.
function page(THREE, unionPolygons, fusedGeometry, insideSymbol) {
  // signed distance to the exact outline, for the soft shadow
  const segs = [];
  for (const poly of unionPolygons([0, 1, 2, 3], 96)) for (const ring of poly)
    for (let i = 0; i < ring.length - 1; i++) segs.push(ring[i][0], ring[i][1], ring[i + 1][0], ring[i + 1][1]);
  const M = 512, SPAN = 3.2, DIST = new Float32Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = -SPAN / 2 + (SPAN * i) / (M - 1), y = SPAN / 2 - (SPAN * j) / (M - 1);
    let best = 1e9;
    for (let s = 0; s < segs.length; s += 4) {
      const ax = segs[s], ay = segs[s + 1], bx = segs[s + 2] - ax, by = segs[s + 3] - ay, px = x - ax, py = y - ay;
      let t = (px * bx + py * by) / (bx * bx + by * by + 1e-18); t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = px - t * bx, dy = py - t * by, d2 = dx * dx + dy * dy;
      if (d2 < best) best = d2;
    }
    DIST[j * M + i] = (insideSymbol(x, y) ? 1 : -1) * Math.sqrt(best);
  }
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 100); camera.position.set(0, 0, 10.6);
  const material = new THREE.MeshPhysicalMaterial({ metalness: 0, sheen: 0.5, sheenRoughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.6, vertexColors: true });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  const symbol = new THREE.Group(); symbol.add(mesh); scene.add(symbol);
  const hemi = new THREE.HemisphereLight(); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffffff'); key.position.set(-1.2, 4, 3.2); scene.add(key);
  const fill = new THREE.DirectionalLight(); fill.position.set(2.5, 0.5, 4); scene.add(fill);
  const shCanvas = document.createElement('canvas'); shCanvas.width = shCanvas.height = M;
  const shTex = new THREE.CanvasTexture(shCanvas); shTex.colorSpace = THREE.SRGBColorSpace;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  scene.add(shadow);

  window.__logo = (S, T, px, o = {}) => {
    const rad = Math.PI / 180, s = (o.taille ?? S.taille) / 100, fond = o.fond !== false;
    // volume: the exact outline, extruded; the softened edge does not change the silhouette
    const depth = S.ep / 100, bevel = Math.max(0, Math.min(S.biseau / 1000, depth / 2 - 0.002));
    const g = fusedGeometry([0, 1, 2, 3], { depth, bevel, bevelSegments: 8, steps: 200 });
    const p = g.attributes.position, col = new Float32Array(p.count * 3), deg = S.deg / 100;
    for (let i = 0; i < p.count; i++) { const m = 1 - deg * (0.5 - p.getY(i) / 2.2); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = m; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    mesh.geometry.dispose(); mesh.geometry = g;
    symbol.rotation.set(S.rx * rad, S.ry * rad, S.rz * rad);
    symbol.scale.setScalar(s); symbol.position.y = (o.haut ?? S.haut) / 100;
    const sky = new THREE.Color(T.logo).lerp(new THREE.Color('#ffffff'), 0.8), gain = (S.lum / 100) * T.gain;
    material.color.set(T.logo); material.roughness = T.rough; material.sheenColor.copy(sky);
    hemi.color.copy(sky); hemi.groundColor.copy(sky.clone().lerp(new THREE.Color(T.tranche), S.tranche / 100));
    hemi.intensity = 1.7 * gain; key.intensity = 1.25 * gain; fill.color.copy(sky); fill.intensity = 0.35;
    // shadow: the blurred silhouette, moved down
    const cx = shCanvas.getContext('2d'), img = cx.createImageData(M, M), c = new THREE.Color(T.ombre);
    const w = S.flou / 100, a = (S.force / 100) * 255;
    for (let k = 0; k < M * M; k++) {
      let t = (DIST[k] + w) / (2 * w); t = t < 0 ? 0 : t > 1 ? 1 : t; t = t * t * (3 - 2 * t);
      img.data[k * 4] = c.r * 255; img.data[k * 4 + 1] = c.g * 255; img.data[k * 4 + 2] = c.b * 255; img.data[k * 4 + 3] = a * t;
    }
    cx.putImageData(img, 0, 0); shTex.needsUpdate = true;
    shadow.visible = fond && S.force > 0;
    shadow.scale.setScalar(s); shadow.rotation.z = S.rz * rad;
    shadow.position.set(0, symbol.position.y - (S.oy / 100) * s, -0.5);
    renderer.setSize(px, px, false); renderer.render(scene, camera);
    const out = document.createElement('canvas'); out.width = out.height = px;
    const ctx = out.getContext('2d');
    if (fond) {
      const gr = ctx.createRadialGradient(0.3 * px, 0.12 * px, 0, 0.3 * px, 0.12 * px, 1.2 * px);
      gr.addColorStop(0, T.fond[0]); gr.addColorStop(0.55, T.fond[1]); gr.addColorStop(1, T.fond[2]);
      ctx.fillStyle = gr; ctx.beginPath();
      if (o.carre) ctx.roundRect(0, 0, px, px, px * 0.225); else ctx.rect(0, 0, px, px);
      ctx.fill();
    }
    ctx.drawImage(canvas, 0, 0);
    return out.toDataURL('image/png');
  };
}

const r = await Bun.build({ entrypoints: [entree], outdir: tmp, naming: 'page.js', target: 'browser', format: 'esm' });
if (!r.success) { for (const l of r.logs) console.error(l); process.exit(1); }
writeFileSync(path.join(tmp, 'index.html'), '<!doctype html><body style="margin:0"><script type="module" src="page.js"></script>');
const racines = [tmp, path.resolve('public')];
const srv = Bun.serve({ port: 0, async fetch(req) {
  const p = decodeURIComponent(new URL(req.url).pathname.slice(1)) || 'index.html';
  for (const d of racines) { const f = Bun.file(path.join(d, p)); if (await f.exists()) return new Response(f); }
  return new Response('', { status: 404 });
} });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await browser.newPage({ viewport: { width: 1200, height: 630 } });
pg.on('pageerror', e => console.error('erreur de page :', e.message));
await pg.goto(`http://127.0.0.1:${srv.port}/`);
await pg.waitForFunction(() => window.__logo, null, { timeout: 120000 });
const ecrire = (f, buf) => { mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, buf); console.log(path.relative(process.cwd(), f), `${Math.round(buf.length / 1024)} ko`); };
const logo = async (teinte, px, o) => { const T = typeof teinte === 'string' ? TEINTES[teinte] : teinte;   // a tint may carry its own settings (T.reglages)
  return Buffer.from((await pg.evaluate(([S, T, px, o]) => window.__logo(S, T, px, o), [{ ...REGLAGES, ...T.reglages }, T, px, o || {}])).split(',')[1], 'base64'); };
if (essai) {
  const dossier = path.resolve(args[args.indexOf('--essai') + 2]);
  for (const c of essai) ecrire(path.join(dossier, `or-${c.slice(1)}.png`), await logo({ ...TEINTES['or-nuit'], logo: c }, 900));
  await browser.close(); srv.stop(true); process.exit(0);
}

// a page of text and images, captured: the share image and the banner
async function planche(html, w, h, fichier) {
  const p2 = await browser.newPage({ viewport: { width: w, height: h } });
  writeFileSync(path.join(tmp, 'planche.html'), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Sora"; src: url(f/sora-latin-wght-normal.woff2) format("woff2"); font-weight: 100 800; }
@font-face { font-family: "Red Hat Text"; src: url(f/red-hat-text-latin-wght-normal.woff2) format("woff2"); font-weight: 300 700; }
html, body { margin: 0; } body { width: ${w}px; height: ${h}px; background: #0e1733; color: #efede8; position: relative; overflow: hidden; }
.lockup { display: flex; align-items: center; gap: .3em; font: 500 44px/1 "Sora"; letter-spacing: -.035em; }
.lockup img { width: 1.9em; height: 1.9em; margin: -.35em 0 -.35em -.3em; }
</style>${html}`);
  await p2.goto(`http://127.0.0.1:${srv.port}/planche.html`, { waitUntil: 'load' });
  await p2.evaluate(() => document.fonts.ready);
  ecrire(fichier, await p2.screenshot({ type: 'png' }));
  await p2.close();
}
const seul = `data:image/png;base64,${(await logo('or-nuit', 512, { fond: false, taille: 150, haut: 0 })).toString('base64')}`;

// ---------- the site ----------
ecrire(path.resolve('public/apple-touch-icon.png'), await logo('encre-blanc', 180));
ecrire(path.resolve('public/icone-192.png'), await logo('encre-blanc', 192));
ecrire(path.resolve('public/icone-512.png'), await logo('encre-blanc', 512));
// the share image of a page (1200 × 630): the name, the page's title, the cast-gold symbol of the home page on the right
// (tools/symbole-or-coule.png: the fusion-or scene at its poster, `bun tools/rendu-scene.js fusion-or --images 5 --w 1920 --h 1080`, cropped)
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const coule = `data:image/png;base64,${readFileSync(path.resolve('tools/symbole-or-coule.png')).toString('base64')}`;
const partage = (titre, fichier, offre) => planche(`<div style="position:absolute;inset:0;background:radial-gradient(circle 820px at 918px 315px,#1b2a5c,#0e1733 50%,#090e22)"></div>
<img src="${coule}" alt="" style="position:absolute;left:668px;top:65px;width:500px;height:500px">
<div class="lockup" style="position:absolute;left:72px;top:64px;font-size:40px">Alcoria</div>
<div style="position:absolute;left:72px;width:600px;bottom:${offre ? 150 : 112}px;font:700 ${titre.length > 48 ? 50 : 60}px/1.1 'Sora';letter-spacing:-.03em;text-wrap:balance">${esc(titre)}</div>
${offre ? `<div style="position:absolute;left:72px;bottom:100px;font:500 23px/1 'Red Hat Text';color:#efede8">${esc(offre)}</div>` : ''}
<div style="position:absolute;left:72px;bottom:56px;font:400 23px/1 'Red Hat Text';color:#a9a8a3">${esc(OG.phrase)}</div>`, 1200, 630, fichier);
await partage(OG.titre, path.resolve('public/og.png'), OG.offre);
// one per built page, named after its address (public/og/audit.png for /audit/); `bun run build` first
if (existsSync('dist')) {
  rmSync('public/og', { recursive: true, force: true });
  for (const f of new Bun.Glob('**/index.html').scanSync('dist')) {
    const chemin = path.dirname(f); if (chemin === '.') continue;
    const t = (await Bun.file(path.join('dist', f)).text()).match(/<meta property="og:title" content="([^"]*)"/)?.[1];
    if (!t) continue;
    const titre = t.replace(/ · Alcoria$/, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, '’').replace(/&quot;/g, '"').replace(/'/g, '’');
    await partage(titre, path.resolve('public/og', `${chemin.replaceAll('/', '--')}.png`));
  }
}

// ---------- the full set, for accounts outside the repo ----------
if (exportDir) {
  for (const t of Object.keys(TEINTES)) {
    ecrire(path.join(exportDir, `logo-3d-${t}-2048.png`), await logo(t, 2048));
    ecrire(path.join(exportDir, `logo-3d-${t}-arrondi-2048.png`), await logo(t, 2048, { carre: true }));
  }
  for (const t of ['or-nuit', 'blanc-nuit', 'encre-papier']) ecrire(path.join(exportDir, `symbole-3d-${t.split('-')[0]}-transparent-2048.png`), await logo(t, 2048, { fond: false }));
  // avatars (GitHub organisation, LinkedIn), often shown in a circle: the symbol smaller, so that no corner is cut
  for (const t of ['encre-blanc', 'or-nuit']) for (const px of [1024, 400]) ecrire(path.join(exportDir, `avatar-${t}-${px}.png`), await logo(t, px, { taille: 104 }));
  // LinkedIn cover of the company page (shown at 1128 × 191): the page's logo covers the bottom left, so the title starts further right.
  // The symbol is the cast-gold one of the home page (the fusion-or poster), which Tom prefers there to the thin 3D logo
  await planche(`<div style="position:absolute;left:480px;width:880px;top:50%;transform:translateY(-50%);font:700 68px/1.1 'Sora';letter-spacing:-.03em;text-wrap:balance">${esc(OG.titre)}</div>
<img src="p/fusion-or.webp" alt="" style="position:absolute;right:30px;top:50%;height:580px;transform:translateY(-50%)">`, 2256, 382, path.join(exportDir, 'banniere-linkedin-2256x382.png'));
}
await browser.close(); srv.stop(true);
