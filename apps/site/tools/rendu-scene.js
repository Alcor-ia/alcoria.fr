// Renders a scene of src/3d/scenes frame by frame (headless Chromium, software WebGL) into what the site
// needs for phones and the first paint: public/v/<scene>.mp4 (1280×720, 30 i/s, loop), public/p/<scene>.webp
// (the poster, at meta.poster). Then run tools/videos-depart.js and tools/videos-anim.js for that scene.
//   bun tools/rendu-scene.js introuvable                 video + poster
//   bun tools/rendu-scene.js introuvable --images 0,2.5,5 stills only, in .rendu/<scene>/ (quick check)
// Needs ffmpeg. Chromium: CHROME_PATH, like tools/test-ecrans.js.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const [nom, ...args] = process.argv.slice(2);
if (!nom) { console.log('bun tools/rendu-scene.js <scène> [--images a,b,c] [--w 1280 --h 720 --fps 30]'); process.exit(1); }
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const W = +opt('w', 1280), H = +opt('h', 720), FPS = +opt('fps', 30), images = opt('images', null);

// a tiny page: the stage and the scene, driven by window.__rendu.at(t)
const tmp = path.resolve(`.rendu/${nom}`);   // inside the project, so 'three' resolves (git ignores .rendu/)
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const entree = path.join(tmp, 'entree.js');
writeFileSync(entree, `import * as THREE from 'three';
import { createStage } from '${path.resolve('src/3d/core/stage.js')}';
import * as mod from '${path.resolve(`src/3d/scenes/${nom}.js`)}';
const meta = { duration: 8, loop: true, poster: 0, stage: {}, ...mod.meta };
const c = document.getElementById('c');
const stage = createStage(c, { ...meta.stage, pixelRatio: 1 });
stage.setSize(${W}, ${H});
// a frame narrower than 16:9 gets the zoom of the live slot (src/js/scenes3d.js), so a still shows what the page shows
if (${W / H} < 16 / 9) { stage.camera.zoom = Math.max(0.42, Math.pow(${W / H} / (16 / 9), 0.8)); stage.camera.updateProjectionMatrix(); }
const ctx = { THREE, stage, scene: stage.scene, camera: stage.camera, renderer: stage.renderer, params: {}, meta };
const inst = (await mod.setup(ctx)) || {};
window.__rendu = { meta, at(t) { stage.time = t; inst.update?.(t, ctx); stage.render(); return true; } };
`);
const r = await Bun.build({ entrypoints: [entree], outdir: tmp, naming: 'page.js', target: 'browser', format: 'esm' });
if (!r.success) { for (const l of r.logs) console.error(l); process.exit(1); }
writeFileSync(path.join(tmp, 'index.html'), `<!doctype html><body style="margin:0" data-render><canvas id="c" width="${W}" height="${H}"></canvas><script type="module" src="page.js"></script>`);
const srv = Bun.serve({ port: 0, fetch: req => new Response(Bun.file(path.join(tmp, new URL(req.url).pathname.slice(1) || 'index.html'))) });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('pageerror', e => console.error('erreur de page :', e.message));
await page.goto(`http://127.0.0.1:${srv.port}/`);
await page.waitForFunction(() => window.__rendu, null, { timeout: 120000 });
const meta = await page.evaluate(() => window.__rendu.meta);
const image = async t => { await page.evaluate(t => window.__rendu.at(t), t); return Buffer.from((await page.evaluate(() => document.getElementById('c').toDataURL('image/png'))).split(',')[1], 'base64'); };

if (images) {
  for (const t of images.split(',').map(Number)) { const f = path.join(tmp, `${nom}@${t.toFixed(2)}.png`); writeFileSync(f, await image(t)); console.log(f); }
} else {
  const n = Math.round(meta.duration * FPS);   // a loop: frame n would be frame 0
  const mp4 = path.resolve(`public/v/${nom}.mp4`);
  const ff = Bun.spawn(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', '26', '-maxrate', '450k', '-bufsize', '900k', '-g', String(FPS * 2),
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', mp4], { stdin: 'pipe' });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    ff.stdin.write(await image(i / FPS));
    if (i % 30 === 0) process.stdout.write(`\r${nom} : ${i}/${n} images (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  ff.stdin.end(); await ff.exited;
  const png = path.join(tmp, 'poster.png');
  writeFileSync(png, await image(meta.poster || 0));
  Bun.spawnSync(['ffmpeg', '-y', '-loglevel', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '82', path.resolve(`public/p/${nom}.webp`)]);
  console.log(`\n${mp4}\npublic/p/${nom}.webp`);
}
await browser.close(); srv.stop(true);
