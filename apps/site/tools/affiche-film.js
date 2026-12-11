// The poster of the data film (public/p/film-donnees.webp),
// shown before the film plays (FilmDonnees.jsx): the gold agent in front of the confidential data and the company's
// tools, taken between two subtitles, with the Earth of the opening plan hung in the sky. The words and the player
// are laid over it by the page, never drawn here.
// bun tools/affiche-film.js [film.mp4]   the full-rate film gives a cleaner image than public/v/film-donnees.mp4
// Needs ffmpeg (libwebp). Chromium: CHROME_PATH, like tools/test-ecrans.js.
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const film = process.argv[2] || 'public/v/film-donnees.mp4';
const PLANS = { agent: 20.6, terre: 0.5 };
const ffmpeg = (...a) => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' }); if (r.status) process.exit(r.status); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'affiche-'));
const image = {};
for (const [nom, t] of Object.entries(PLANS)) {
  const f = path.join(tmp, `${nom}.png`);
  ffmpeg('-ss', String(t), '-i', film, '-frames:v', '1', f);
  image[nom] = `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
}

// the Earth of the opening plan is a cap of radius 640 whose centre sits under the frame, at (960, 1160)
const page = (l, h, { agent, terre }) => `<!doctype html><style>
  html, body { margin: 0; } body { width: ${l}px; height: ${h}px; overflow: hidden; background: #03061a; position: relative; }
  img { position: absolute; display: block; width: 1920px; height: 1080px; max-width: none; }
  .agent { left: ${agent.x}px; top: ${agent.y}px; transform-origin: 0 0; transform: scale(${agent.e});
    -webkit-mask-image: linear-gradient(transparent 0, #000 ${agent.fondu}px), linear-gradient(90deg, transparent 0, #000 ${agent.fondu}px); -webkit-mask-composite: source-in; mask-image: linear-gradient(transparent 0, #000 ${agent.fondu}px), linear-gradient(90deg, transparent 0, #000 ${agent.fondu}px); mask-composite: intersect; }
  .terre { left: ${terre.x - 960}px; top: ${terre.y - 1160}px; transform-origin: 960px 1160px; transform: rotate(${terre.tour}deg) scale(${terre.e}); clip-path: circle(652px at 960px 1160px); }
  .halo { position: absolute; left: ${terre.x}px; top: ${terre.y}px; width: 0; height: 0; border-radius: 50%; box-shadow: 0 0 ${150 * terre.e}px ${660 * terre.e}px rgba(70,120,255,.2); }
</style><img class="agent" src="${image.agent}"><div class="halo"></div><img class="terre" src="${image.terre}">`;

const AFFICHES = [
  { nom: 'film-donnees', l: 1920, h: 1080, agent: { x: 250, y: 200, e: .87, fondu: 300 }, terre: { x: 1730, y: -350, tour: 205, e: 1 } },
];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium' });
for (const a of AFFICHES) {
  const p = await b.newPage({ viewport: { width: a.l, height: a.h } });
  await p.setContent(page(a.l, a.h, a)); await p.waitForFunction(() => [...document.images].every(i => i.complete));
  const png = path.join(tmp, `${a.nom}.png`);
  await p.screenshot({ path: png });
  ffmpeg('-i', png, '-c:v', 'libwebp', '-quality', '82', `public/p/${a.nom}.webp`);
  if (process.argv.includes('--png')) fs.copyFileSync(png, `${a.nom}.png`);
  await p.close();
}
await b.close();
fs.rmSync(tmp, { recursive: true });
