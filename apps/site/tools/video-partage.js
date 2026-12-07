// The share film (public/partage.mp4, 1920×1080, 30 i/s, no sound): the home page told in 41 s with the
// site's own scenes and sentences. Night opening on the cast-gold symbol, a dive through its star, one plan
// per step of the offer on paper, then back out through the star to the name. Every sentence is copied from
// src/app/Accueil.jsx: change it there first, then here. Listed in .claude/rules/marque.md.
//   bun tools/video-partage.js                    the film
//   bun tools/video-partage.js --images 2,12,38   stills only, in .rendu/partage/ (quick check)
// Needs ffmpeg. Chromium: CHROME_PATH, like tools/test-ecrans.js.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const W = 1920, H = 1080, FPS = 30, images = opt('images', null);

const NB = ' ';
const FILM = {
  duree: 41,
  accueil: { titre: `Trouvons ensemble où l’IA vous fait gagner du${NB}temps`, phrase: 'Conseil et formation IA près d’Avignon' },
  // [start, end] in film seconds; horloge: [[film, scene], …] maps the film's clock to the scene's own; vue: where the scene sits, when the usual place cuts it
  plans: [
    { de: 4.2, a: 9.6, scene: 'audit-carte', horloge: [[4.2, 0.6], [9.6, 3.95]],
      titre: `Vos équipes perdent des heures entre deux${NB}services`,
      texte: `Un mail attend sa réponse, un fichier est recopié d’un logiciel à${NB}l’autre.` },
    { de: 9.6, a: 15, scene: 'audit-carte', horloge: [[9.6, 3.95], [15.25, 8.75]], etape: 0,
      titre: `D’abord, nous passons du temps avec vos${NB}équipes`,
      texte: `Nous regardons vos équipes travailler et repérons où l’IA peut les${NB}aider.` },
    { de: 15, a: 20.2, scene: 'offre-formation', horloge: [[14.75, 0.3], [20.45, 7.5]], etape: 1,
      titre: `Ensuite, nous formons vos${NB}équipes`,
      texte: `De la première découverte à la pratique sur les outils que vous aurez${NB}choisis.`,
      chiffres: [['Plus de 150', `personnes déjà formées à${NB}l’IA`], ['4,81/5', `note moyenne au questionnaire de fin de${NB}formation`]] },
    { de: 20.2, a: 25.4, scene: 'offre-outils', horloge: [[19.95, 1], [25.65, 8.8]], etape: 2, vue: { s: 0.6, dx: 380, dy: 0 },
      titre: `Puis nous fabriquons vos${NB}outils`,
      texte: `Un logiciel fait pour votre métier, où l’IA prépare le travail et vos équipes${NB}décident.` },
    { de: 25.4, a: 30.6, scene: 'offre-suivi', horloge: [[25.15, 0.2], [30.85, 5.6]], etape: 3,
      titre: `Et chaque mois, nous vous disons ce qui${NB}change`,
      texte: `Chaque mois, ce qui a changé dans l’IA et ce que ça change chez${NB}vous.` },
    { de: 30.6, a: 35.5, scene: 'offre-donnees', horloge: [[30.35, 1.5], [36.3, 7.45]], etape: 4, vue: { s: 0.76, dx: 440, dy: 0 },
      titre: `Vous savez ce qui peut sortir de chez${NB}vous`,
      texte: `Nous décidons avec vous ce qui peut sortir de chez vous, et ce qui${NB}reste.` },
  ],
  plongee: [4.2, 5.15], remontee: [35.3, 36.25],
  fin: { phrase: `Vous pouvez tout nous confier, ou une seule${NB}étape.`, de: 36.3, a: 38.5, nom: 38.6, adresse: 'alcoria.fr' },
};

const tmp = path.resolve('.rendu/partage');   // inside the project, so 'three' resolves (git ignores .rendu/)
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const scenes = [...new Set(['fusion-or', ...FILM.plans.map(p => p.scene)])];
const entree = path.join(tmp, 'entree.js');
writeFileSync(entree, `import * as THREE from 'three';
import { createStage } from '${path.resolve('src/3d/core/stage.js')}';
${scenes.map((s, i) => `import * as s${i} from '${path.resolve(`src/3d/scenes/${s}.js`)}';`).join('\n')}
${page.toString()}
page(THREE, createStage, { ${scenes.map((s, i) => `'${s}': s${i}`).join(', ')} }, ${JSON.stringify(FILM)}, ${W}, ${H});
`);

// Runs in the browser. window.__film.image(t) -> PNG data URL of the film at t.
function page(THREE, createStage, MODS, FILM, W, H) {
  const ENCRE = '#151514', TEXTE2 = '#4f4e48', PAPIER = '#efede8', OR = '#fabb3c';
  const SYMBOLE = new Path2D('M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z');
  const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const sortie = x => 1 - Math.pow(1 - x, 3), lisse = x => x * x * (3 - 2 * x);
  const c = document.getElementById('c'), g = c.getContext('2d');

  // where a scene sits in the frame: s shrinks it, dx and dy move it (pixels)
  const VUES = { papier: { s: 0.68, dx: 470, dy: 0 }, accueil: { s: 1.15, dx: 420, dy: 0 }, fin: { s: 0.62, dx: 0, dy: -170 } };
  // the hollow star of the cast symbol, as it is drawn in a 1920×1080 frame at s = 1, dx = dy = 0
  const ETOILE = { x: 965, y: 540, r: 92, angle: 0.05 };
  const etoileDe = v => ({ x: W / 2 + (ETOILE.x - W / 2) * v.s + v.dx, y: H / 2 + (ETOILE.y - H / 2) * v.s + v.dy, r: ETOILE.r * v.s, angle: ETOILE.angle });

  const plateaux = new Map();
  async function plateau(nom) {
    if (plateaux.has(nom)) return plateaux.get(nom);
    const mod = MODS[nom], meta = { duration: 8, loop: true, poster: 0, stage: {}, ...mod.meta };
    const toile = document.createElement('canvas'); toile.width = W; toile.height = H;
    const stage = createStage(toile, { ...meta.stage, pixelRatio: 1 });
    stage.setSize(W, H);
    const ctx = { THREE, stage, scene: stage.scene, camera: stage.camera, renderer: stage.renderer, params: {}, meta };
    const inst = (await mod.setup(ctx)) || {};
    // seen from further back than on the site, the fold of the backdrop would cross the frame: push it away
    const fond = stage.scene.getObjectByName('cyclorama'); if (fond) fond.scale.z = 4;
    const p = { toile, stage, ctx, inst };
    plateaux.set(nom, p); return p;
  }
  function libere(nom) {
    const p = plateaux.get(nom); if (!p) return;
    p.stage.dispose(); p.stage.renderer.forceContextLoss(); plateaux.delete(nom);
  }
  async function rendu(nom, t, v) {
    const p = await plateau(nom), cam = p.stage.camera;
    p.stage.time = t; p.inst.update?.(t, p.ctx);
    cam.setViewOffset(W, H, (W - W / v.s) / 2 - v.dx / v.s, (H - H / v.s) / 2 - v.dy / v.s, W / v.s, H / v.s);
    p.stage.render();
    return p.toile;
  }
  const horloge = (pts, t) => pts[0][1] + (pts[1][1] - pts[0][1]) * (t - pts[0][0]) / (pts[1][0] - pts[0][0]);

  function police(graisse, taille, famille = 'Sora') { g.font = `${graisse} ${taille}px '${famille}'`; g.letterSpacing = famille === 'Sora' ? `${(-0.03 * taille).toFixed(2)}px` : '0px'; }
  function lignes(texte, largeur) {
    const out = []; let l = '';
    for (const m of texte.split(' ')) { const e = l ? l + ' ' + m : m; if (l && g.measureText(e).width > largeur) { out.push(l); l = m; } else l = e; }
    out.push(l); return out;
  }
  // words rise in one after the other from `debut`, and leave together before `fin`
  function ecrit(texte, x, y, { graisse, taille, famille, interligne, couleur, largeur, t, debut, fin, pas = 0.055, centre }) {
    police(graisse, taille, famille);
    const ls = lignes(texte, largeur), part = fin == null ? 0 : seg(t, fin - 0.4, fin);
    let k = 0;
    ls.forEach((l, i) => {
      let px = centre ? x - g.measureText(l).width / 2 : x;
      for (const m of l.split(' ')) {
        const a = sortie(seg(t, debut + k * pas, debut + k * pas + 0.55));
        g.globalAlpha = a * (1 - part);
        g.fillStyle = couleur;
        if (g.globalAlpha > 0) g.fillText(m, px, y + i * interligne + (1 - a) * taille * 0.42 - lisse(part) * taille * 0.2);
        px += g.measureText(m + ' ').width; k++;
      }
    });
    g.globalAlpha = 1;
    return { haut: ls.length * interligne, mots: k };
  }
  function hauteur(texte, o) { police(o.graisse, o.taille, o.famille); return lignes(texte, o.largeur).length * o.interligne; }

  function nom(x, y, taille, couleur, alpha, symbole = couleur) {
    g.save(); g.globalAlpha = alpha;
    const s = taille * 1.18;
    g.translate(x, y - s * 0.78); g.scale(s / 90.4, s / 90.4); g.translate(-4.8, -4.8); g.fillStyle = symbole; g.fill(SYMBOLE);
    g.restore(); g.save(); g.globalAlpha = alpha;
    g.font = `500 ${taille}px 'Sora'`; g.letterSpacing = `${(-0.035 * taille).toFixed(2)}px`; g.fillStyle = couleur;
    g.fillText('Alcoria', x + s + taille * 0.24, y);
    g.restore();
  }

  function nuit(cx, cy) {
    const d = g.createRadialGradient(cx, cy, 0, cx, cy, 1300);
    d.addColorStop(0, '#1b2a5c'); d.addColorStop(0.5, '#0e1733'); d.addColorStop(1, '#090e22');
    g.fillStyle = d; g.fillRect(0, 0, W, H);
  }
  function etoile(e, k) {
    const r = e.r * k / 17.03;   // four arcs centred on the blades' corners (Symbole.jsx: radius 38, corners 34 from the centre, tips at 17.03)
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = e.angle + Math.PI / 4 + i * Math.PI / 2;
      g.arc(e.x + Math.cos(a) * 34 * Math.SQRT2 * r, e.y + Math.sin(a) * 34 * Math.SQRT2 * r, 38 * r, a + Math.PI + 0.3225, a + Math.PI - 0.3225, true);
    }
    g.closePath();
  }

  const COL = 132, LARGEUR = 720;
  const T_TITRE = { graisse: 600, taille: 64, interligne: 74, couleur: ENCRE, largeur: LARGEUR };
  const T_TEXTE = { graisse: 400, taille: 36, famille: 'Red Hat Text', interligne: 50, couleur: TEXTE2, largeur: 700, pas: 0.022 };

  async function papier(t) {
    const actifs = FILM.plans.filter(p => t >= p.horloge[0][0] && t < p.horloge[1][0] && !(p.etape === 0 && t < p.de));
    // the scene under the text: two scenes during a cross-fade, the newest above
    g.fillStyle = PAPIER; g.fillRect(0, 0, W, H);
    const vues = [...new Map(actifs.map(p => [p.scene, p])).values()];
    for (const p of vues) {
      const debut = Math.min(...FILM.plans.filter(q => q.scene === p.scene).map(q => q.horloge[0][0]));
      const pts = FILM.plans.filter(q => q.scene === p.scene && t >= q.horloge[0][0] && t < q.horloge[1][0]).pop().horloge;
      const img = await rendu(p.scene, horloge(pts, t), p.vue || VUES.papier);
      g.globalAlpha = p.scene === 'audit-carte' ? 1 : lisse(seg(t, debut, debut + 0.5));
      g.drawImage(img, 0, 0); g.globalAlpha = 1;
    }
    for (const p of FILM.plans) if (t > p.horloge[1][0] + 0.05 && p.scene !== 'audit-carte') libere(p.scene);
    if (t > 15.3) libere('audit-carte');

    for (const p of FILM.plans) {
      if (t < p.de - 0.1 || t > p.a + 0.1) continue;
      const d = Math.max(p.de + 0.25, FILM.plongee[1] - 0.15), f = p.a - 0.05;
      const hT = hauteur(p.titre, T_TITRE), hX = hauteur(p.texte, T_TEXTE), hC = p.chiffres ? 200 : 0;
      let y = H / 2 - (hT + 28 + hX + hC) / 2 + T_TITRE.taille * 0.8;
      const r = ecrit(p.titre, COL, y, { ...T_TITRE, t, debut: d, fin: f });
      y += hT + 28 - T_TITRE.taille * 0.8 + T_TEXTE.taille;
      ecrit(p.texte, COL, y, { ...T_TEXTE, t, debut: d + r.mots * 0.055 + 0.15, fin: f });
      if (p.chiffres) {
        y += hX + 70;
        p.chiffres.forEach(([n, l], i) => {
          const x = COL + i * 370, dd = d + 1.7 + i * 0.25;
          ecrit(n, x, y, { graisse: 600, taille: 50, interligne: 54, couleur: ENCRE, largeur: 340, t, debut: dd, fin: f });
          ecrit(l, x, y + 50, { graisse: 400, taille: 27, famille: 'Red Hat Text', interligne: 36, couleur: TEXTE2, largeur: 330, t, debut: dd + 0.15, fin: f, pas: 0.02 });
        });
      }
    }
    // the name, and the five steps of the offer: one mark each, filled as its plan plays
    const a = lisse(seg(t, 5.0, 5.6)) * (1 - seg(t, 35.0, 35.4));
    nom(COL, 128, 38, ENCRE, a);
    FILM.plans.filter(p => p.etape != null).forEach(p => {
      const x = COL + p.etape * 68, y = H - 112;
      g.globalAlpha = a * 0.16; g.fillStyle = ENCRE; g.fillRect(x, y, 56, 4);
      g.globalAlpha = a; g.fillRect(x, y, 56 * seg(t, p.de, p.a), 4);
    });
    g.globalAlpha = 1;
  }

  async function accueil(t, k = 1, e = etoileDe(VUES.accueil)) {
    nuit(e.x, e.y);
    const img = await rendu('fusion-or', t, VUES.accueil);
    g.save(); g.translate(e.x, e.y); g.scale(k, k); g.translate(-e.x, -e.y);
    g.globalAlpha = sortie(seg(t, 0.1, 1.3)); g.drawImage(img, 0, 0); g.restore();
    const o = { t, fin: 4.25 };
    nom(COL, 128, 40, PAPIER, lisse(seg(t, 0.2, 0.9)) * (1 - seg(t, 3.85, 4.25)), OR);
    const hT = hauteur(FILM.accueil.titre, { graisse: 700, taille: 86, interligne: 96, largeur: 900 });
    const y = H / 2 - hT / 2 + 86 * 0.8 + 10;
    const r = ecrit(FILM.accueil.titre, COL, y, { graisse: 700, taille: 86, interligne: 96, couleur: PAPIER, largeur: 900, debut: 0.5, pas: 0.09, ...o });
    ecrit(FILM.accueil.phrase, COL, H - 112, { graisse: 400, taille: 36, famille: 'Red Hat Text', interligne: 40, couleur: '#a9a8a3', largeur: 900, debut: 0.5 + r.mots * 0.09 + 0.3, pas: 0.03, ...o });
  }

  async function fin(t, k = 1) {
    const e = etoileDe(VUES.fin), F = FILM.fin;
    nuit(e.x, e.y);
    const img = await rendu('fusion-or', t, VUES.fin);
    g.save(); g.translate(e.x, e.y); g.scale(k, k); g.translate(-e.x, -e.y); g.drawImage(img, 0, 0); g.restore();
    ecrit(F.phrase, W / 2, 760, { graisse: 600, taille: 54, interligne: 64, couleur: PAPIER, largeur: 900, t, debut: F.de, fin: F.a, centre: true });
    const a = sortie(seg(t, F.nom, F.nom + 0.7)), dy = (1 - a) * 24;
    g.font = `500 84px 'Sora'`; g.letterSpacing = '-2.94px';
    const l = g.measureText('Alcoria').width;
    g.globalAlpha = a; g.fillStyle = PAPIER; g.fillText('Alcoria', W / 2 - l / 2, 750 + dy); g.globalAlpha = 1;
    ecrit(FILM.accueil.phrase, W / 2, 826, { graisse: 400, taille: 38, famille: 'Red Hat Text', interligne: 40, couleur: '#a9a8a3', largeur: 1300, t, debut: F.nom + 0.35, pas: 0.03, centre: true });
    ecrit(F.adresse, W / 2, 936, { graisse: 500, taille: 36, interligne: 40, couleur: OR, largeur: 1300, t, debut: F.nom + 0.9, centre: true });
  }

  // through the star: the night frame grows from the star's centre while the paper shows inside the star
  async function passage(t, [a, b], sens, dessous, e) {
    const p = sens > 0 ? seg(t, a, b) : 1 - seg(t, a, b), q = p * p * (3 - 2 * p), k = Math.exp(q * Math.log(40));
    await dessous(t, k, e);
    const nuitImg = await createImageBitmap(c);
    await papier(t);
    const papierImg = await createImageBitmap(c);
    g.drawImage(nuitImg, 0, 0);
    g.save(); etoile(e, k); g.clip(); g.globalAlpha = seg(p, 0, 0.18); g.drawImage(papierImg, 0, 0); g.restore();
    nuitImg.close(); papierImg.close();
  }

  window.__film = {
    async image(t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.textBaseline = 'alphabetic';
      const [p0, p1] = FILM.plongee, [r0, r1] = FILM.remontee;
      if (t < p0) await accueil(t);
      else if (t < p1) await passage(t, FILM.plongee, 1, accueil, etoileDe(VUES.accueil));
      else if (t < r0) { if (plateaux.has('fusion-or')) libere('fusion-or'); await papier(t); }
      else if (t < r1) await passage(t, FILM.remontee, -1, (t, k) => fin(t, k), etoileDe(VUES.fin));
      else await fin(t);
      return c.toDataURL('image/png');
    },
  };
}

const r = await Bun.build({ entrypoints: [entree], outdir: tmp, naming: 'page.js', target: 'browser', format: 'esm' });
if (!r.success) { for (const l of r.logs) console.error(l); process.exit(1); }
writeFileSync(path.join(tmp, 'index.html'), `<!doctype html><style>
@font-face { font-family: "Sora"; src: url(/f/sora-latin-wght-normal.woff2) format("woff2"); font-weight: 100 800; }
@font-face { font-family: "Red Hat Text"; src: url(/f/red-hat-text-latin-wght-normal.woff2) format("woff2"); font-weight: 300 700; }
</style><body style="margin:0" data-render><canvas id="c" width="${W}" height="${H}"></canvas><script type="module" src="page.js"></script>`);
const srv = Bun.serve({ port: 0, async fetch(req) {
  const p = new URL(req.url).pathname;
  const f = Bun.file(p.startsWith('/f/') ? path.resolve('public', p.slice(1)) : path.join(tmp, p.slice(1) || 'index.html'));
  return (await f.exists()) ? new Response(f) : new Response('', { status: 404 });
} });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await browser.newPage({ viewport: { width: W, height: H } });
pg.on('pageerror', e => console.error('erreur de page :', e.message));
await pg.goto(`http://127.0.0.1:${srv.port}/`);
await pg.waitForFunction(() => window.__film, null, { timeout: 120000 });
await pg.evaluate(() => Promise.all([document.fonts.load("600 60px 'Sora'"), document.fonts.load("400 30px 'Red Hat Text'")]));
const image = async t => Buffer.from((await pg.evaluate(t => window.__film.image(t), t)).split(',')[1], 'base64');

if (images) {
  for (const t of images.split(',').map(Number)) { const f = path.join(tmp, `partage@${t.toFixed(2).padStart(5, '0')}.png`); writeFileSync(f, await image(t)); console.log(f); }
} else {
  const n = Math.round(FILM.duree * FPS), mp4 = path.resolve('public/partage.mp4');
  const ff = Bun.spawn(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '21', '-maxrate', '2400k', '-bufsize', '4800k', '-g', String(FPS * 2),
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', mp4], { stdin: 'pipe' });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const png = await image(i / FPS);
    ff.stdin.write(png); await ff.stdin.flush();
    if (i % 30 === 0) process.stdout.write(`\rpartage : ${i}/${n} images (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  ff.stdin.end(); await ff.exited;
  console.log(`\n${mp4}`);
}
await browser.close(); srv.stop(true);
