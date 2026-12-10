// Renders the Alco film (src/3d/film-alco/film.js) frame by frame in headless Chromium (software WebGL): the 3D
// canvas and the HTML text layer are captured together, in parallel slices, then joined into one H.264 file.
//   bun tools/film-alco.js                      the film, in .rendu/film-alco/film-alco.mp4
//   bun tools/film-alco.js --images 3,16.5,41   stills only, in .rendu/film-alco/
//   bun tools/film-alco.js --tranches 4         number of parallel slices (default 4)
// Needs ffmpeg (libx264). Chromium: CHROME_PATH, like tools/rendu-scene.js.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { meta } from '../src/3d/film-alco/film.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const W = 1920, H = 1080, FPS = 30, N = Math.round(meta.duration * FPS);
const images = opt('images', null), tranche = opt('tranche', null), tranches = +opt('tranches', 4);
const tmp = path.resolve('.rendu/film-alco');
mkdirSync(tmp, { recursive: true });

async function page() {
  if (!tranche) {
    const entree = path.join(tmp, 'entree.js');
    writeFileSync(entree, `import * as THREE from 'three';
import { createStage } from '${path.resolve('src/3d/core/stage.js')}';
import * as mod from '${path.resolve('src/3d/film-alco/film.js')}';
const stage = createStage(document.getElementById('c'), { ...mod.meta.stage, pixelRatio: 1 });
stage.setSize(${W}, ${H});
const ctx = { THREE, stage, scene: stage.scene, camera: stage.camera, renderer: stage.renderer, meta: mod.meta };
const inst = await mod.setup(ctx, document.getElementById('ui'));
window.__rendu = { at(t) { stage.time = t; inst.update(t); stage.render(); return true; } };
`);
    const r = await Bun.build({ entrypoints: [entree], outdir: tmp, naming: 'page.js', target: 'browser', format: 'esm' });
    if (!r.success) { for (const l of r.logs) console.error(l); process.exit(1); }
    writeFileSync(path.join(tmp, 'index.html'), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Sora"; src: url(/f/sora-latin-wght-normal.woff2) format("woff2"); font-weight: 100 800; }
@font-face { font-family: "Red Hat Text"; src: url(/f/red-hat-text-latin-wght-normal.woff2) format("woff2"); font-weight: 300 700; }
html, body { margin: 0; background: #0b1230; overflow: hidden; } canvas, #ui { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
</style><body data-render><canvas id="c" width="${W}" height="${H}"></canvas><div id="ui"></div><script type="module" src="page.js"></script>`);
  }
  const srv = Bun.serve({ port: 0, fetch: async req => {
    const p = new URL(req.url).pathname;
    const f = Bun.file(p.startsWith('/f/') ? path.resolve('public' + p) : path.join(tmp, p.slice(1) || 'index.html'));
    return await f.exists() ? new Response(f) : new Response('', { status: 404 });
  } });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  pg.on('pageerror', e => console.error('erreur de page :', e.message));
  pg.on('console', m => { if (m.type() === 'error') console.error(m.text()); });
  await pg.goto(`http://127.0.0.1:${srv.port}/`);
  await pg.waitForFunction(() => window.__rendu, null, { timeout: 180000 });
  const image = async t => { await pg.evaluate(t => window.__rendu.at(t), t); return pg.screenshot({ type: 'png' }); };
  return { image, fermer: async () => { await browser.close(); srv.stop(true); } };
}

if (images) {
  const p = await page();
  for (const t of images.split(',').map(Number)) { const f = path.join(tmp, `film@${t.toFixed(2)}.png`); writeFileSync(f, await p.image(t)); console.log(f); }
  await p.fermer();
} else if (tranche) {
  const [i, n] = tranche.split('/').map(Number), a = Math.floor((N * i) / n), b = Math.floor((N * (i + 1)) / n);
  const p = await page();
  const ff = Bun.spawn(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '20', '-g', String(FPS), '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', path.join(tmp, `tranche-${i}.mp4`)], { stdin: 'pipe', stderr: 'inherit' });
  const t0 = Date.now();
  for (let k = a; k < b; k++) {
    ff.stdin.write(await p.image(k / FPS)); await ff.stdin.flush();
    if ((k - a) % 60 === 0) console.log(`tranche ${i} : ${k - a}/${b - a} images (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  await ff.stdin.end(); await ff.exited; await p.fermer();
} else {
  const p = await page(); await p.fermer();
  const procs = [...Array(tranches)].map((_, i) => Bun.spawn(['bun', import.meta.path, '--tranche', `${i}/${tranches}`], { stdout: 'inherit', stderr: 'inherit' }));
  const codes = await Promise.all(procs.map(p => p.exited));
  if (codes.some(c => c)) { console.error('une tranche a échoué'); process.exit(1); }
  const liste = path.join(tmp, 'liste.txt');
  writeFileSync(liste, [...Array(tranches)].map((_, i) => `file 'tranche-${i}.mp4'`).join('\n'));
  const sortie = path.join(tmp, 'film-alco.mp4');
  const r = Bun.spawnSync(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', '-movflags', '+faststart', sortie], { stderr: 'pipe' });
  if (!r.success || !existsSync(sortie)) { console.error(r.stderr.toString()); process.exit(1); }
  console.log(`${sortie} (${(Bun.file(sortie).size / 1e6).toFixed(1)} Mo)`);
}
