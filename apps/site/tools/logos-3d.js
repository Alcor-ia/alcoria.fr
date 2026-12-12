// The software and AI logos of the home page, in 3D: each official logo of tools/logos/ (SVG or PNG, brand colours)
// becomes a thin slab, slightly tilted, softly lit, on a transparent background.
//   bun tools/logos-3d.js            writes public/logos/<id>.webp (2x) and src/app/logos-tailles.json (displayed sizes)
//   bun tools/logos-3d.js --planche fichier.png   also one sheet with every logo, to check them by eye
//   bun tools/logos-3d.js --seuls hermes,grok     only these, the others keep their file and their size
//   bun tools/logos-3d.js --tours                 only public/logos/tour/<id>.webp: the icons of the accompaniment's drawing
//                                                 (TOURS) as a strip of frames that turn to face the reader
// The list comes from src/app/logos.js and from the agents of src/app/agents-connus.js. Chromium: CHROME_PATH,
// like tools/logo-3d.js.
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { logiciels, fournisseurs, outilsIA } from '../src/app/logos.js';
import { AGENTS } from '../src/app/agents-connus.js';

// sizes in CSS pixels as displayed; the files are twice that
const REGLAGES = { base: 64, rx: -13, ry: -15, ep: 7, biseau: 1.3, marge: [12, 16, 26, 16], qualite: 0.86 };
const sources = path.resolve('tools/logos'), sortie = path.resolve('public/logos');
const args = process.argv.slice(2);
const planche = args.includes('--planche') ? path.resolve(args[args.indexOf('--planche') + 1]) : null;
const tours = args.includes('--tours');
const seuls = args.includes('--seuls') ? args[args.indexOf('--seuls') + 1].split(',') : null;

const tmp = path.resolve('.rendu/logos-3d');
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const entree = path.join(tmp, 'entree.js');
writeFileSync(entree, `import * as THREE from 'three';
${page.toString()}
page(THREE);
`);

// Runs in the browser. window.__logo(url, S) -> { url: WebP data URL, l, h } (l, h: displayed size).
function page(THREE) {
  const SEUIL = 128;

  // outlines of the opaque area (marching squares, crossings placed between pixels), as closed loops of [x, y]
  function contours(a, w, h) {
    const v = (x, y) => a[y * w + x], liens = new Map();
    const lier = (p, q) => { for (const [m, n] of [[p, q], [q, p]]) { const l = liens.get(m); if (l) l.push(n); else liens.set(m, [n]); } };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const tl = v(x, y) >= SEUIL, tr = v(x + 1, y) >= SEUIL, br = v(x + 1, y + 1) >= SEUIL, bl = v(x, y + 1) >= SEUIL;
      const c = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0);
      if (c === 0 || c === 15) continue;
      const T = 2 * (y * w + x), B = 2 * ((y + 1) * w + x), L = T + 1, R = 2 * (y * w + x + 1) + 1;
      const plein = (v(x, y) + v(x + 1, y) + v(x + 1, y + 1) + v(x, y + 1)) / 4 >= SEUIL;
      if (c === 1 || c === 14) lier(L, B);
      else if (c === 2 || c === 13) lier(B, R);
      else if (c === 3 || c === 12) lier(L, R);
      else if (c === 4 || c === 11) lier(T, R);
      else if (c === 6 || c === 9) lier(T, B);
      else if (c === 7 || c === 8) lier(T, L);
      else if (c === 5) { if (plein) { lier(T, L); lier(B, R); } else { lier(T, R); lier(L, B); } }
      else if (c === 10) { if (plein) { lier(T, R); lier(L, B); } else { lier(T, L); lier(B, R); } }
    }
    const point = k => {
      const i = k >> 1, x = i % w, y = (i - x) / w, p = v(x, y), q = k & 1 ? v(x, y + 1) : v(x + 1, y), t = (SEUIL - p) / (q - p);
      return k & 1 ? [x, y + t] : [x + t, y];
    };
    const vus = new Set(), boucles = [];
    for (const depart of liens.keys()) {
      if (vus.has(depart)) continue;
      const b = []; let k = depart, avant = -1;
      while (!vus.has(k)) { vus.add(k); b.push(point(k)); const [m, n] = liens.get(k); const suite = m !== avant && !vus.has(m) ? m : n; avant = k; k = suite; }
      if (b.length > 5) boucles.push(b);
    }
    return boucles;
  }

  // fewer points, same outline to a fraction of a pixel (Douglas-Peucker on the closed loop)
  function alleger(b, eps) {
    const n = b.length, garde = new Uint8Array(n + 1), pile = [[0, n]]; garde[0] = garde[n] = 1;
    const P = i => b[i % n];
    while (pile.length) {
      const [i, j] = pile.pop(), [ax, ay] = P(i), [bx, by] = P(j), dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
      let max = 0, m = -1;
      for (let k = i + 1; k < j; k++) { const [x, y] = P(k), e = i % n === j % n ? Math.hypot(x - ax, y - ay) : Math.abs((x - ax) * dy - (y - ay) * dx) / d; if (e > max) { max = e; m = k; } }
      if (max > eps) { garde[m] = 1; pile.push([i, m], [m, j]); }
    }
    return b.filter((_, i) => garde[i]);
  }
  const aire = b => { let s = 0; for (let i = 0; i < b.length; i++) { const [x1, y1] = b[i], [x2, y2] = b[(i + 1) % b.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
  const dedans = ([x, y], b) => { let d = false; for (let i = 0, j = b.length - 1; i < b.length; j = i++) { const [xi, yi] = b[i], [xj, yj] = b[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };

  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight('#ffffff', 0.7 * Math.PI));
  const cle = new THREE.DirectionalLight('#ffffff', 0.34 * Math.PI); cle.position.set(-0.9, 1.6, 2.4); scene.add(cle);
  const appoint = new THREE.DirectionalLight('#ffffff', 0.1 * Math.PI); appoint.position.set(2.2, -1.4, 1.2); scene.add(appoint);
  const groupe = new THREE.Group(); scene.add(groupe);
  const charger = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(`illisible : ${src}`)); i.src = src; });

  window.__logo = async (src, S) => {
    const img = await charger(src), nl = img.naturalWidth || 512, nh = img.naturalHeight || 512;
    // 1. the logo without its empty margins
    const e = 512 / Math.max(nl, nh), c0 = Object.assign(document.createElement('canvas'), { width: Math.ceil(nl * e), height: Math.ceil(nh * e) });
    const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.drawImage(img, 0, 0, c0.width, c0.height);
    const d0 = x0.getImageData(0, 0, c0.width, c0.height).data;
    let g = c0.width, d = -1, ht = c0.height, bs = -1;
    for (let y = 0; y < c0.height; y++) for (let x = 0; x < c0.width; x++) if (d0[(y * c0.width + x) * 4 + 3] >= SEUIL) { if (x < g) g = x; if (x > d) d = x; if (y < ht) ht = y; if (y > bs) bs = y; }
    const cadre = [(g - 0.5) / e, (ht - 0.5) / e, (d - g + 2) / e, (bs - ht + 2) / e], ratio = cadre[2] / cadre[3];
    // 2. its displayed size: about the same area for a square symbol and a long wordmark
    const h = S.base * Math.min(1.1, Math.max(0.4, ratio ** -0.45)), l = h * ratio;
    // 3. the image, three times finer than the file, with its colours spread past the edges for the slab's sides
    const k = 6, B = 12, tw = Math.round(l * k) + 2 * B, th = Math.round(h * k) + 2 * B;
    const net = Object.assign(document.createElement('canvas'), { width: tw, height: th });
    const z = (tw - 2 * B) / cadre[2];
    net.getContext('2d').drawImage(img, B - cadre[0] * z, B - cadre[1] * z, nl * z, nh * z);
    const alpha = net.getContext('2d').getImageData(0, 0, tw, th).data.filter((_, i) => i % 4 === 3);
    const tex = Object.assign(document.createElement('canvas'), { width: tw, height: th }), xt = tex.getContext('2d');
    xt.drawImage(net, 0, 0); xt.globalCompositeOperation = 'destination-over';
    for (let i = 1; i <= 8; i++) { const copie = await createImageBitmap(tex); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) xt.drawImage(copie, a, b); copie.close(); }
    // 4. the slab
    const u = 2 / k, boucles = contours(alpha, tw, th).map(b => alleger(b, 0.5)).filter(b => Math.abs(aire(b)) > 30);
    const rang = boucles.map((b, i) => boucles.filter((o, j) => j !== i && dedans(b[0], o)));
    const formes = [];
    boucles.forEach((b, i) => {
      if (rang[i].length % 2) return;
      const f = new THREE.Shape(b.map(([x, y]) => new THREE.Vector2((x - tw / 2) * u, (th / 2 - y) * u)));
      boucles.forEach((t, j) => { if (rang[j].length === rang[i].length + 1 && rang[j].includes(b)) f.holes.push(new THREE.Path(t.map(([x, y]) => new THREE.Vector2((x - tw / 2) * u, (th / 2 - y) * u)))); });
      formes.push(f);
    });
    const ep = S.ep * 2, bz = S.biseau * 2;
    const geo = new THREE.ExtrudeGeometry(formes, { depth: ep - 2 * bz, bevelEnabled: true, bevelThickness: bz, bevelSize: bz, bevelOffset: -bz, bevelSegments: 4, curveSegments: 1 });
    geo.translate(0, 0, -ep / 2 + bz);
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / u + tw / 2) / tw, 1 - (th / 2 - p.getY(i) / u) / th);
    const carte = new THREE.CanvasTexture(tex); carte.colorSpace = THREE.SRGBColorSpace; carte.anisotropy = 8;
    const face = new THREE.MeshPhysicalMaterial({ map: carte, roughness: 0.55, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.4, specularIntensity: 0.5 });
    const chant = new THREE.MeshPhysicalMaterial({ map: carte, roughness: 0.6, metalness: 0, color: '#d8d8d8', emissive: '#ffffff', emissiveIntensity: 0.035 });
    const solide = new THREE.Mesh(geo, [face, chant]);
    groupe.clear(); groupe.add(solide); groupe.rotation.set(S.rx * Math.PI / 180, S.ry * Math.PI / 180, 0);
    // 5. the picture: rendered twice too large then reduced, a soft shadow under it
    const [mh, md, mb, mg] = S.marge, L = Math.round(l + mg + md), H = Math.round(h + mh + mb), W2 = L * 2, H2 = H * 2;
    const camera = new THREE.PerspectiveCamera(14, W2 / H2, 10, 20000), recul = H2 / 2 / Math.tan((7 * Math.PI) / 180);
    camera.position.set((md - mg), (mh - mb), recul); camera.lookAt(md - mg, mh - mb, 0);
    renderer.setSize(W2 * 2, H2 * 2, false); renderer.render(scene, camera);
    const out = Object.assign(document.createElement('canvas'), { width: W2, height: H2 }), xo = out.getContext('2d');
    xo.imageSmoothingQuality = 'high';
    xo.shadowColor = 'rgba(21, 21, 20, .2)'; xo.shadowBlur = 18; xo.shadowOffsetY = 14; xo.shadowOffsetX = -3;
    xo.drawImage(canvas, 0, 0, W2, H2);
    geo.dispose(); carte.dispose(); face.dispose(); chant.dispose();
    return { url: out.toDataURL('image/webp', S.qualite), l: L, h: H, image: S.bande ? await createImageBitmap(out) : null };
  };

  // one strip of the same logo seen from S.de to S.ry degrees, the last frame being the pose of its still picture
  window.__tour = async (src, S) => {
    const vues = [];
    for (let i = 0; i < S.vues; i++) {
      const t = i / (S.vues - 1), doux = 1 - (1 - t) ** 2;
      vues.push((await window.__logo(src, { ...S, bande: true, ry: S.de + (S.ry - S.de) * doux, rx: S.rx * (.4 + .6 * doux) })).image);
    }
    const { width, height } = vues[0], bande = Object.assign(document.createElement('canvas'), { width: width * S.vues, height });
    vues.forEach((v, i) => bande.getContext('2d').drawImage(v, i * width, 0));
    return bande.toDataURL('image/webp', S.qualiteTour);
  };
}

const r = await Bun.build({ entrypoints: [entree], outdir: tmp, naming: 'page.js', target: 'browser', format: 'esm' });
if (!r.success) { for (const l of r.logs) console.error(l); process.exit(1); }
writeFileSync(path.join(tmp, 'index.html'), '<!doctype html><body style="margin:0"><script type="module" src="page.js"></script>');
const srv = Bun.serve({ port: 0, async fetch(req) {
  const p = decodeURIComponent(new URL(req.url).pathname.slice(1)) || 'index.html';
  for (const d of [tmp, sources]) { const f = Bun.file(path.join(d, p)); if (await f.exists()) return new Response(f); }
  return new Response('', { status: 404 });
} });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await browser.newPage();
pg.on('pageerror', e => console.error('erreur de page :', e.message));
await pg.goto(`http://127.0.0.1:${srv.port}/`);
await pg.waitForFunction(() => window.__logo, null, { timeout: 120000 });

// used outside the lists: the agents' page, and brands cited in the texts
const AUTRES = ['claudecode', 'microsoft', 'aws', 'google', 'resend', 'cloudflare'];
// drawn for Alcoria (ink line, gold only for what Alcoria hands over), for the schemas and the friezes
const ICONES = ['instructions', 'memoire', 'cadenas', 'serveur', 'tri', 'anonymisation', 'europe', 'monde', 'document-sensible', 'document', 'skill', 'tache-planifiee', 'rapport-audit', 'rapport-mensuel', 'boucle'];
// the icons of the accompaniment's drawing (Accompagnement.jsx), which turn as the scroll reaches them
const TOURS = ['bulle', 'rapport-audit', 'formation', 'outil', 'parcours', 'cadenas', 'rapport-mensuel', 'cle', 'reglages'];
const VUES_TOUR = 8;   // also --vues in css/style.css (.acc-ico)
const TOUR = { ...REGLAGES, vues: VUES_TOUR, de: -64, qualiteTour: 0.72 };
const fichierTailles = path.resolve('src/app/logos-tailles.json');
const ids = [...new Set([...logiciels, ...fournisseurs, ...outilsIA].map(l => l.id).concat(AGENTS.map(a => a.logo), AUTRES, ICONES, TOURS))].filter(id => !seuls || seuls.includes(id));
// alcoria.webp comes from tools/logo-3d.js (.claude/rules/marque.md): its size is kept, never re-rendered here
const existantes = JSON.parse(readFileSync(fichierTailles, 'utf8'));
const fichiers = readdirSync(sources), tailles = seuls ? existantes : { alcoria: existantes.alcoria }, vues = [];
let total = 0;
mkdirSync(sortie, { recursive: true });
if (tours) {
  mkdirSync(path.join(sortie, 'tour'), { recursive: true });
  for (const id of TOURS) {
    const buf = Buffer.from((await pg.evaluate(([src, S]) => window.__tour(src, S), [fichiers.find(f => f === `${id}.svg`), TOUR])).split(',')[1], 'base64');
    writeFileSync(path.join(sortie, 'tour', `${id}.webp`), buf); total += buf.length;
  }
  console.log(`${TOURS.length} icônes qui tournent, ${Math.round(total / 1024)} ko`);
}
for (const id of tours ? [] : ids) {
  const src = fichiers.find(f => f === `${id}.svg` || f === `${id}.png`);
  if (!src) { console.error(`logo absent de tools/logos/ : ${id}`); process.exitCode = 1; continue; }
  const { url, l, h } = await pg.evaluate(([src, S]) => window.__logo(src, S), [src, REGLAGES]);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(path.join(sortie, `${id}.webp`), buf);
  tailles[id] = [l, h]; total += buf.length; vues.push(`<img src="${url}" width="${l}" height="${h}" title="${id}">`);
}
if (!tours) {
  writeFileSync(fichierTailles, `${JSON.stringify(tailles)}\n`);
  console.log(`${ids.length} logos, ${Math.round(total / 1024)} ko`);
}
if (planche) {
  await pg.setViewportSize({ width: 1400, height: 900 });
  await pg.setContent(`<body style="margin:0;padding:24px;background:#EFEDE8;display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center">${vues.join('')}`);
  mkdirSync(path.dirname(planche), { recursive: true });
  await pg.screenshot({ path: planche, fullPage: true });
}
await browser.close(); srv.stop(true);
