// Renders a scene of src/3d/scenes frame by frame (headless Chromium, software WebGL), once, into lossless
// frames (.rendu/<scene>/f/), then makes from them everything phones and the first paint need:
//   public/v/<scene>.mp4   H.264 loop (phones, machines without a GPU)
//   public/a/<scene>.webp  the same loop as an animated WebP, for when the browser refuses to start a video
//                          (iPhone in Low Power Mode). Not AVIF: Safari shows animated AVIF as a still image
//                          on some iPhones and decodes it slowly on others.
//   public/p/<scene>.webp  the poster: frame 0 of the loop, so the video replaces it on the very same image
//   public/p/<scene>.repos.webp  only when the loop starts on an empty stage (meta.repos, a time): the still shown
//                          under reduced motion, where the poster would stay for good
// The loop starts at meta.poster. The film grain of the live scenes is left out: invisible at phone size, it
// made every frame different and the encoder smeared the image to keep the weight down.
// meta.video can set { w, h } (render size), zoom (the camera's, live scene included), recadre ('w:h', a centred crop for the video and the WebP, then
// scaled to taille 'w:h'), fond (the colour of the page behind a transparent scene: a video has no alpha) and fige
// ([from, to], two times of the loop between which the scene stands still: one image is rendered and repeated, which
// weighs next to nothing in the video and the WebP, however long it lasts).
//   bun tools/rendu-scene.js introuvable                 everything
//   bun tools/rendu-scene.js introuvable --images 0,2.5,5 stills only, in .rendu/<scene>/ (quick check)
//   bun tools/rendu-scene.js introuvable --encoder       encode again from the frames already rendered
//   bun tools/rendu-scene.js offre-suivi --format carre  the computer version of a slot that is not 16:9
//                          (src/js/formats.js): <scene>.carre.mp4, .webp and poster, the poster rendered larger
// Needs ffmpeg (libx264, libwebp). Chromium: CHROME_PATH, like tools/test-ecrans.js.
import { mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { FORMATS } from '../src/js/formats.js';

const [nom, ...args] = process.argv.slice(2);
if (!nom) { console.log('bun tools/rendu-scene.js <scène> [--images a,b,c] [--w 1280 --h 720 --fps 30]'); process.exit(1); }
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const images = opt('images', null), encoder = args.includes('--encoder');
const { meta: metaScene } = await import(path.resolve(`src/3d/scenes/${nom}.js`)).catch(() => ({ meta: {} }));
const format = opt('format', null), F = format && FORMATS[format];
if (format && !F) { console.log(`format inconnu : ${format} (${Object.keys(FORMATS).join(', ')})`); process.exit(1); }
const { recadre, taille, ...sansRecadre } = metaScene?.video || {};
const reglage = F ? { ...sansRecadre, w: F.w, h: F.h } : { w: 1280, h: 720, ...(metaScene?.video || {}) };
const W = +opt('w', reglage.w), H = +opt('h', reglage.h), FPS = +opt('fps', 30);
const sortie = format ? `${nom}.${format}` : nom;

// a tiny page: the stage and the scene, driven by window.__rendu.at(t)
const tmp = path.resolve(`.rendu/${sortie}`);   // inside the project, so 'three' resolves (git ignores .rendu/)
const dir = path.join(tmp, 'f');
if (!encoder) await rendre();
if (!images) encode();

async function rendre() {
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const entree = path.join(tmp, 'entree.js');
writeFileSync(entree, `import * as THREE from 'three';
import { createStage } from '${path.resolve('src/3d/core/stage.js')}';
import * as mod from '${path.resolve(`src/3d/scenes/${nom}.js`)}';
const meta = { duration: 8, loop: true, poster: 0, stage: {}, ...mod.meta };
if (meta.stage.post) meta.stage = { ...meta.stage, post: { ...meta.stage.post, grain: 0 } };
const c = document.getElementById('c');
const stage = createStage(c, { ...meta.stage, pixelRatio: 1 });
stage.setSize(${W}, ${H});
// a frame narrower than 16:9 gets the zoom of the live slot (src/js/scenes3d.js), so a still shows what the page shows
stage.camera.zoom = (meta.video?.zoom || 1) * (${W / H} < 16 / 9 ? Math.max(0.42, Math.pow(${W / H} / (16 / 9), 0.8)) : 1); stage.camera.updateProjectionMatrix();
const ctx = { THREE, stage, scene: stage.scene, camera: stage.camera, renderer: stage.renderer, params: {}, meta };
const inst = (await mod.setup(ctx)) || {};
window.__rendu = { meta, at(t) { stage.time = t; inst.update?.(t, ctx); stage.render(); return true; }, taille(w, h) { stage.setSize(w, h); return true; } };
`);
const r = await Bun.build({ entrypoints: [entree], outdir: tmp, naming: 'page.js', target: 'browser', format: 'esm' });
if (!r.success) { for (const l of r.logs) console.error(l); process.exit(1); }
writeFileSync(path.join(tmp, 'index.html'), `<!doctype html><body style="margin:0" data-render><canvas id="c" width="${W}" height="${H}"></canvas><script type="module" src="page.js"></script>`);
const srv = Bun.serve({ port: 0, fetch: async req => { const f = Bun.file(path.join(tmp, new URL(req.url).pathname.slice(1) || 'index.html')); return await f.exists() ? new Response(f) : new Response('', { status: 404 }); } });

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
  const k = Math.round((meta.poster || 0) * FPS);   // the loop starts on the poster's pose, so the swap shows no jump
  mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  const [de, a] = meta.video?.fige || [];
  let fige = null;
  for (let i = 0; i < n; i++) {
    const t = ((k + i) % n) / FPS, f = `${String(i).padStart(4, '0')}.png`;
    if (t >= de && t < a && fige) { symlinkSync(fige, path.join(dir, f)); continue; }
    writeFileSync(path.join(dir, f), await image(t));
    if (t >= de && t < a) fige = f;
    if (i % 30 === 0) process.stdout.write(`\r${nom} : ${i}/${n} images (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  console.log(`\n${dir}`);
  if (F) {
    await page.setViewportSize({ width: F.pw, height: F.ph });
    await page.evaluate(([w, h]) => window.__rendu.taille(w, h), [F.pw, F.ph]);
    writeFileSync(path.join(tmp, 'poster.png'), await image((k % n) / FPS));
  }
}
await browser.close(); srv.stop(true);
}

function encode() {
  const ff = (...a) => { const r = Bun.spawnSync(['ffmpeg', '-v', 'error', '-y', ...a], { stderr: 'pipe' }); if (!r.success) throw new Error(r.stderr.toString()); };
  const entree = ['-framerate', String(FPS), '-i', path.join(dir, '%04d.png')];
  const cadre = F ? `scale=${W}:${H}:flags=lanczos` : reglage.recadre ? `crop=${reglage.recadre},scale=${reglage.taille || reglage.recadre}:flags=lanczos` : `scale=${W > 1280 ? '1280:-2' : `${W}:${H}`}:flags=lanczos`;
  // on a transparent scene the video and the WebP get the page's colour behind them (a WebP with transparency
  // weighed twice as much)
  const fond = reglage.fond ? `color=c=${reglage.fond}:s=${W}x${H}:r=${FPS}[f];[f][0:v]overlay=shortest=1,` : '';
  const mp4 = `public/v/${sortie}.mp4`;
  ff(...entree, ...(fond ? ['-filter_complex', `${fond}${cadre}`] : ['-vf', cadre]),
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', '26', '-maxrate', '1600k', '-bufsize', '3200k', '-g', String(reglage.fige ? 99999 : FPS * 2),
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', mp4);
  // 15 images a second and 960 pixels wide: the WebP is decoded by the processor, not the video chip
  const anim = `public/a/${sortie}.webp`;
  const petit = F ? 'scale=-2:720:flags=lanczos' : reglage.recadre ? `crop=${reglage.recadre},scale=720:-2:flags=lanczos` : 'scale=960:-2:flags=lanczos';
  ff(...entree, '-filter_complex', `${fond}fps=15,${petit}`, '-c:v', 'libwebp_anim', '-lossless', '0', '-quality', '62', '-compression_level', '6', '-loop', '0', anim);
  const poster = `public/p/${sortie}.webp`;
  ff('-i', F ? path.join(tmp, 'poster.png') : path.join(dir, '0000.png'), '-c:v', 'libwebp', '-quality', '82', poster);
  const sorties = [mp4, anim, poster];
  if (metaScene.repos != null && !F) {
    const n = Math.round(metaScene.duration * FPS), i = ((Math.round((metaScene.repos - (metaScene.poster || 0)) * FPS) % n) + n) % n;
    sorties.push(`public/p/${nom}.repos.webp`);
    ff('-i', path.join(dir, `${String(i).padStart(4, '0')}.png`), '-c:v', 'libwebp', '-quality', '82', sorties[3]);
  }
  for (const f of sorties) console.log(`${f} (${Math.round(Bun.file(f).size / 1024)} ko)`);
}
