// Renders the Alco film (src/3d/film-alco/film.js) frame by frame in headless Chromium (software WebGL): the 3D
// canvas and the HTML text layer are captured together, in parallel slices, joined into one H.264 file, then mixed
// with the sound (voice cut into lines and placed by src/3d/film-alco/temps.js, music ducked under it, sound effects).
//   bun tools/film-alco.js                      the film, in .rendu/film-alco/film-alco.mp4, and its .srt
//   bun tools/film-alco.js --images 3,16.5,41   stills only, in .rendu/film-alco/
//   bun tools/film-alco.js --tranches 4         number of parallel slices (default 4)
//   bun tools/film-alco.js --mixage             sound only, on the picture already rendered
//   bun tools/film-alco.js --table              prints the timing table (lines, cuts in the voice file)
//   --son <dir>                                 voix.mp3, voix-mots.json, musique.mp3 (default /mnt/project-files/film-alco/son/)
// Without the sound folder the film renders silent, subtitles spread at an average pace.
// Needs ffmpeg (libx264, aac). Chromium: CHROME_PATH, like tools/rendu-scene.js.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { meta } from '../src/3d/film-alco/film.js';
import { DUREE, REPLIQUES, BRUITS, calage, film as versFilm } from '../src/3d/film-alco/temps.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const W = 1920, H = 1080, FPS = 30, N = Math.round(meta.duration * FPS);
const images = opt('images', null), tranche = opt('tranche', null), tranches = +opt('tranches', 4);
const tmp = path.resolve('.rendu/film-alco');
const son = opt('son', '/mnt/project-files/film-alco/son/');
const fichierMots = path.join(son, 'voix-mots.json');
const voix = existsSync(fichierMots) ? JSON.parse(await Bun.file(fichierMots).text()).words : null;
if (voix && voix.length !== REPLIQUES.flatMap(r => r.lignes.flatMap(l => l.split(' '))).length) { console.error('temps.js et voix-mots.json n\'ont pas le même nombre de mots'); process.exit(1); }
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
const inst = await mod.setup(ctx, document.getElementById('ui'), ${JSON.stringify(voix)});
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

const ff = (a, o = {}) => { const r = Bun.spawnSync(['ffmpeg', '-hide_banner', '-y', ...a], { stderr: 'pipe', stdout: 'pipe', ...o }); if (!r.success) { console.error(r.stderr.toString().slice(-3000)); process.exit(1); } return r; };

function coupes() {
  const pcm = new Int16Array(ff(['-v', 'error', '-i', path.join(son, 'voix.mp3'), '-ac', '1', '-ar', '16000', '-f', 's16le', '-']).stdout.buffer);
  const PAS = 160, e = [];
  for (let i = 0; i + PAS <= pcm.length; i += PAS) { let s = 0; for (let k = 0; k < PAS; k++) s += pcm[i + k] ** 2; e.push(Math.sqrt(s / PAS)); }
  const fin = pcm.length / 16000, rep = calage(voix);
  let k = 0;
  const bornes = REPLIQUES.map(r => { const n = r.lignes.flatMap(l => l.split(' ')).length, b = [k, k + n - 1]; k += n; return b; });
  const silence = (a, b) => {
    let best = null, debut = -1;
    for (let i = Math.floor(a * 100); i <= Math.min(e.length - 1, Math.ceil(b * 100)); i++) {
      if (e[i] < 150) { if (debut < 0) debut = i; if (!best || i - debut > best[1] - best[0]) best = [debut, i]; } else debut = -1;
    }
    if (!best) { console.error(`pas de silence entre ${a} et ${b} s de la voix`); process.exit(1); }
    return [best[0] / 100, (best[1] + 1) / 100];
  };
  const trous = bornes.slice(0, -1).map(([, d], i) => silence(voix[d].start + 0.08, voix[bornes[i + 1][0]].start + 0.1));
  return rep.map((r, i) => {
    const a = i ? (trous[i - 1][0] + trous[i - 1][1]) / 2 : 0, b = i < trous.length ? (trous[i][0] + trous[i][1]) / 2 : fin;
    const attaque = i ? trous[i - 1][1] : voix[0].start, chute = i < trous.length ? trous[i][0] : fin;
    return { a, b, attaque, chute, t: r.t, pose: r.t - (attaque - a), finDit: r.t + chute - attaque, lignes: r.lignes, mots: r.mots, muet: r.muet };
  });
}

const hms = t => { const ms = Math.round(t * 1000), p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
function srt() {
  let n = 0; const out = [];
  for (const r of calage(voix)) r.lignes.forEach((l, g) => {
    const ms = r.mots.filter(m => m.g === g), suivant = r.mots.find(m => m.g === g + 1);
    out.push(`${++n}\n${hms(ms[0].a)} --> ${hms(suivant ? suivant.a - 0.02 : r.fin + 0.4)}\n${l.replace(/ ([?:])/g, '\u202f$1')}\n`);
  });
  writeFileSync(path.join(tmp, 'film-alco.srt'), out.join('\n'));
}

// Les notes des tintements sont celles de la musique (fa, si bémol).
const BRUIT = {
  pop: ['aevalsrc=0.5*sin(2*PI*(520*t-900*t*t))*exp(-22*t):d=0.25:s=48000', 'lowpass=f=3000,afade=t=in:d=0.004'],
  choc: ['aevalsrc=0.9*sin(2*PI*(110*t-140*t*t))*exp(-16*t)+0.2*(random(0)*2-1)*exp(-60*t):d=0.45:s=48000', 'lowpass=f=900,afade=t=in:d=0.003'],
  tinte: ['aevalsrc=0.3*sin(2*PI*1396.91*t)*exp(-5*t)+0.14*sin(2*PI*2793.83*t)*exp(-7*t)+0.06*sin(2*PI*4190.74*t)*exp(-9*t):d=1.3:s=48000', 'afade=t=in:d=0.006,afade=t=out:st=0.9:d=0.4'],
  reussite: ['aevalsrc=0.24*sin(2*PI*932.33*t)*exp(-6*t)+0.24*gt(t\\,0.11)*sin(2*PI*1396.91*(t-0.11))*exp(-6*(t-0.11)):d=1.3:s=48000', 'afade=t=in:d=0.006,afade=t=out:st=0.9:d=0.4'],
  souffle: ['anoisesrc=color=pink:d=1.7:amplitude=0.5:r=48000:seed=7', 'highpass=f=350,lowpass=f=2400,afade=t=in:d=0.8:curve=qsin,afade=t=out:st=0.8:d=0.9'],
};

function mixage() {
  const image = path.join(tmp, 'film-muet.mp4'), sortie = path.join(tmp, 'film-alco.mp4');
  if (!voix || !existsSync(path.join(son, 'voix.mp3'))) { ff(['-v', 'error', '-i', image, '-c', 'copy', '-movflags', '+faststart', sortie]); return sortie; }
  const c = coupes(), f = x => x.toFixed(3);
  const voixWav = path.join(tmp, 'voix.wav'), bruitsWav = path.join(tmp, 'bruits.wav'), preWav = path.join(tmp, 'mixage-brut.wav');
  ff(['-v', 'error', '-i', path.join(son, 'voix.mp3'), '-filter_complex',
    `[0:a]aresample=48000,asplit=${c.length}${c.map((_, i) => `[s${i}]`).join('')};` +
    c.map((r, i) => `[s${i}]atrim=${f(r.a)}:${f(r.b)},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st=${f(r.b - r.a - 0.03)}:d=0.03,adelay=${Math.round(r.pose * 1000)}:all=1[v${i}]`).join(';') +
    `;${c.map((_, i) => `[v${i}]`).join('')}amix=inputs=${c.length}:normalize=0:duration=longest,apad,highpass=f=70,acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=1.5[o]`,
    '-map', '[o]', '-ac', '1', '-t', String(DUREE), voixWav]);
  const sortes = Object.keys(BRUIT);
  ff(['-v', 'error', ...sortes.flatMap(k => ['-f', 'lavfi', '-i', BRUIT[k][0]]), '-filter_complex',
    sortes.map((k, i) => { const n = BRUITS.filter(b => b[0] === k).length; return `[${i}:a]aformat=sample_rates=48000:channel_layouts=mono,${BRUIT[k][1]},asplit=${n}${[...Array(n)].map((_, j) => `[b${i}_${j}]`).join('')}`; }).join(';') + ';' +
    BRUITS.map((b, j) => { const i = sortes.indexOf(b[0]), rang = BRUITS.slice(0, j).filter(x => x[0] === b[0]).length; return `[b${i}_${rang}]volume=${b[2]},adelay=${Math.round(versFilm(b[1]) * 1000)}:all=1[d${j}]`; }).join(';') +
    `;${BRUITS.map((_, j) => `[d${j}]`).join('')}amix=inputs=${BRUITS.length}:normalize=0:duration=longest,apad[o]`,
    '-map', '[o]', '-t', String(DUREE), bruitsWav]);
  // À 19 s de la musique : son temps fort (24 s) tombe sur « Entrons dans une entreprise » et son accord final sur la carte de fin.
  const DEBUT_MUSIQUE = 19;
  ff(['-v', 'error', '-i', voixWav, '-i', path.join(son, 'musique.mp3'), '-i', bruitsWav, '-filter_complex',
    `[0:a]asplit=2[dit][cle];[1:a]aresample=48000,atrim=start=${DEBUT_MUSIQUE},asetpts=PTS-STARTPTS,atrim=0:${DUREE},volume=0.55,afade=t=in:d=1.2,afade=t=out:st=${DUREE - 1.2}:d=1.2[m];` +
    `[m][cle]sidechaincompress=threshold=0.05:ratio=2.5:attack=60:release=600[fond];[dit]pan=stereo|c0=c0|c1=c0,volume=1.4[devant];[2:a]pan=stereo|c0=c0|c1=c0,volume=0.3[fx];` +
    `[devant][fond][fx]amix=inputs=3:normalize=0:duration=first[o]`, '-map', '[o]', '-ar', '48000', '-c:a', 'pcm_f32le', preWav]);
  const mesure = ff(['-nostats', '-i', preWav, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString();
  const I = +mesure.match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0], gain = -16 - I;
  ff(['-v', 'error', '-i', image, '-i', preWav, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.84:attack=3:release=60:level=disabled`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', sortie]);
  srt();
  console.log(`son : ${I} LUFS avant réglage, gain ${gain.toFixed(2)} dB`);
  return sortie;
}

if (args.includes('--table')) {
  const c = voix && existsSync(path.join(son, 'voix.mp3')) ? coupes() : calage(voix).map(r => ({ ...r, finDit: r.fin }));
  for (const r of c) console.log(`${r.t.toFixed(2).padStart(6)} → ${r.finDit.toFixed(2).padStart(6)}  ${r.a === undefined ? '' : `voix ${r.a.toFixed(2)}–${r.b.toFixed(2)}  `}${r.lignes.join(' / ')}`);
} else if (args.includes('--mixage')) {
  const s = mixage(); console.log(`${s} (${(Bun.file(s).size / 1e6).toFixed(1)} Mo)`);
} else if (images) {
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
  ff(['-v', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', path.join(tmp, 'film-muet.mp4')]);
  const sortie = mixage();
  console.log(`${sortie} (${(Bun.file(sortie).size / 1e6).toFixed(1)} Mo)`);
}
