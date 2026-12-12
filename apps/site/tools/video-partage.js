// The share film (public/partage.mp4, 1920×1080, 30 i/s, no sound): the home page told in a minute with the
// site's own scenes, logos, timeline and sentences. Night opening on the cast-gold symbol, a dive through its
// star, the software the AI plugs into, one plan per step of the offer on paper (with the map of the audit
// example and its report editor, filmed from /demo/audit/), the example step by step, then back out through
// the star to the name. Every sentence is copied from src/app/Accueil.jsx or src/app/commun.js: change it
// there first, then here; the steps of the path are read from commun.js (PARCOURS). Listed in .claude/rules/marque.md.
//   bun run build && bun tools/video-partage.js   the film (the two filmed plans come from dist/)
//   bun tools/video-partage.js --images 2,12,38   stills only, in .rendu/partage/ (quick check)
// Needs ffmpeg. Chromium: CHROME_PATH, like tools/test-ecrans.js.
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { logiciels, fournisseurs, outilsIA } from '../src/app/logos.js';
import { PARCOURS } from '../src/app/commun.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const W = 1920, H = 1080, FPS = 30, images = opt('images', null);
if (!existsSync('dist/demo/audit/index.html')) { console.error('bun run build d’abord : le film filme dist/demo/audit/'); process.exit(1); }

const NB = ' ';
const FILM = {
  duree: 61,
  accueil: { titre: `Trouvons ensemble où l’IA vous fait gagner du${NB}temps`, phrase: 'Conseil et formation IA près d’Avignon' },
  // de, a: film seconds. scene + temps: a 3D scene and the stretch of its own clock that plays; vue: where it sits,
  // when the usual place cuts it. plaque: a plan filmed from the audit example. etape: the mark it fills.
  plans: [
    { de: 4.2, a: 9.2, scene: 'audit-carte', temps: [0.6, 3.95], premier: true,
      titre: `L’IA passe comme un train lancé à pleine${NB}vitesse`,
      texte: `Ce train, vous aimeriez le prendre, sans savoir par où${NB}monter.` },
    { de: 9.2, a: 14.4, logos: true,
      titre: `Nous nous adaptons à vos logiciels, ou fabriquons les${NB}vôtres`,
      texte: `Nous avons déjà travaillé avec ces IA et ces${NB}outils.` },
    { de: 14.4, a: 18.6, scene: 'audit-carte', temps: [3.95, 8.75], etape: 0,
      titre: `D’abord, nous passons du temps avec vous et vos${NB}équipes`,
      texte: `Dans vos locaux, nous regardons avec vos équipes les tâches de chaque${NB}service.` },
    { de: 18.6, a: 25, plaque: 'carte', etape: 0,
      titre: `Vous recevez ensuite un rapport${NB}d’état des lieux`,
      texte: `Avec la carte de qui fait quoi, puis la même carte avec${NB}l’IA.`,
      note: `Un exemple de rapport d’état des lieux, pour un cabinet${NB}inventé.` },
    { de: 25, a: 30, scene: 'offre-formation', temps: [0.3, 7.5], etape: 1,
      titre: `Ensuite, nous formons vos${NB}équipes`,
      texte: `Chacun comprend ce que l’IA change dans son travail, et repart avec une de ses tâches${NB}automatisée.`,
      chiffres: [['Plus de 150', `personnes déjà formées à${NB}l’IA`], ['4,8/5', `note moyenne au questionnaire de fin de${NB}formation`]] },
    { de: 30, a: 34.2, scene: 'offre-outils', temps: [1, 8.8], etape: 2, vue: { s: 0.6, dx: 380, dy: 0 },
      titre: `Puis nous fabriquons vos outils sur${NB}mesure`,
      texte: `Un logiciel fait pour votre métier, où des agents d’IA prennent les tâches${NB}répétitives.` },
    { de: 34.2, a: 39.8, plaque: 'editeur', etape: 2,
      titre: `Un éditeur de${NB}rapports`,
      texte: `Des agents y prennent les tâches répétitives que personne n’aime${NB}faire.`,
      note: `Un éditeur de rapports à essayer, avec les données d’un cabinet${NB}inventé.` },
    { de: 39.8, a: 44.4, scene: 'offre-suivi', temps: [0.2, 5.6], etape: 3,
      titre: `Et nous restons à vos côtés, chaque${NB}mois`,
      texte: `Chaque mois, un rapport sur ce qui change dans l’IA, et ce que nous vous proposons d’améliorer chez${NB}vous.` },
    { de: 44.4, a: 49, scene: 'offre-donnees', temps: [1.5, 7.45], etape: 4, vue: { s: 0.76, dx: 440, dy: 0 },
      titre: `Vous gardez la main sur vos${NB}données`,
      texte: `Une IA puissante peut tourner chez vous, ou sur des serveurs en France ou en${NB}Europe.` },
    { de: 49, a: 55.5, frise: PARCOURS.map(e => e.titre.replaceAll("'", '’')),
      reperes: { 3: 'Une journée par groupe', 6: 'Chaque mois' },
      titre: `Nous vous accompagnons, et nous${NB}restons`,
      texte: `Nous formons vos équipes à ce que nous mettons en place, et restons à vos côtés quand l’IA${NB}évolue.` },
  ],
  plongee: [4.2, 5.15], remontee: [55.3, 56.25],
  fin: { phrase: `Décrivez-nous une tâche que vous aimeriez faire plus vite, ou${NB}mieux.`, de: 56.3, a: 58.5, nom: 58.6, adresse: 'alcoria.fr' },
  logos: { tailles: JSON.parse(readFileSync(path.resolve('src/app/logos-tailles.json'), 'utf8')), rangs: [0, 1, 2].map(r => logiciels.filter((_, i) => i % 3 === r).map(l => l.id)), ia: [fournisseurs, outilsIA] },
};
// the two plans filmed from the audit example (dist/demo/audit/): its address, what is kept of the screen, what plays
const PLAQUES = {
  carte: { adresse: '#4', cadre: '#carte-1', duree: 5.6, joue: async p => { await p.waitForTimeout(1500); await p.click('#carte-1 .c-bascule [data-v="1"]'); await p.waitForTimeout(4100); } },
  editeur: { adresse: '#8', cadre: '#s-outil .carnet', duree: 5.4, joue: async p => { await p.frameLocator('#s-outil iframe').locator('[data-accueil="visite"]').click(); await p.waitForTimeout(5400); } },
};

const tmp = path.resolve('.rendu/partage');   // inside the project, so 'three' resolves (git ignores .rendu/)
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const scenes = [...new Set(['fusion-or', ...FILM.plans.filter(p => p.scene).map(p => p.scene)])];
const entree = path.join(tmp, 'entree.js');
writeFileSync(entree, `import * as THREE from 'three';
import { createStage } from '${path.resolve('src/3d/core/stage.js')}';
${scenes.map((s, i) => `import * as s${i} from '${path.resolve(`src/3d/scenes/${s}.js`)}';`).join('\n')}
${page.toString()}
page(THREE, createStage, { ${scenes.map((s, i) => `'${s}': s${i}`).join(', ')} }, ${JSON.stringify(FILM)}, ${W}, ${H});
`);

// Runs in the browser. window.__film.image(t) -> PNG data URL of the film at t.
function page(THREE, createStage, MODS, FILM, W, H) {
  const ENCRE = '#151514', TEXTE2 = '#4f4e48', GRIS = '#8a8984', PAPIER = '#efede8', OR = '#fabb3c';
  const SYMBOLE = new Path2D('M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z');
  const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const sortie = x => 1 - Math.pow(1 - x, 3), lisse = x => x * x * (3 - 2 * x), rebond = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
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
  const images = new Map();
  function image(url) {
    if (!images.has(url)) images.set(url, new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => non(new Error(url)); i.src = url; }));
    return images.get(url);
  }
  const calque = document.createElement('canvas'); calque.width = W; calque.height = H;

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

  const COL = 132, LARGEUR = 720, FONDU = 0.25;
  const T_TITRE = { graisse: 600, taille: 64, interligne: 74, couleur: ENCRE, largeur: LARGEUR };
  const T_TEXTE = { graisse: 400, taille: 36, famille: 'Red Hat Text', interligne: 50, couleur: TEXTE2, largeur: 700, pas: 0.022 };
  const T_NOTE = { graisse: 400, taille: 27, famille: 'Red Hat Text', interligne: 38, couleur: GRIS, largeur: 560, pas: 0.02 };

  // the paper of the plans without a 3D scene, lit like the scenes' backdrop
  function plat() {
    const d = g.createRadialGradient(W * 0.56, H * 0.5, 0, W * 0.56, H * 0.5, 1350);
    d.addColorStop(0, '#f4efe5'); d.addColorStop(0.55, '#eee9df'); d.addColorStop(1, '#d9d5cc');
    g.fillStyle = d; g.fillRect(0, 0, W, H);
  }

  // three rows of software logos gliding past, then the AI providers and tools, as on the home page
  async function logos(p, t) {
    const L = FILM.logos, c = calque.getContext('2d'), X0 = 900, K = 1;
    c.clearRect(0, 0, W, H);
    for (let r = 0; r < 3; r++) {
      const ids = L.rangs[r], y = 236 + r * 148, sens = r === 1 ? 1 : -1;
      const arrive = (1 - sortie(seg(t, p.de + r * 0.12, p.de + 1.1 + r * 0.12))) * 520;
      const larg = ids.reduce((s, id) => s + L.tailles[id][0] * K + 64, 0);
      let x = X0 + arrive + sens * (t - p.de) * (46 + r * 9) - (sens > 0 ? larg * 0.45 : r * 70);
      for (const id of ids) {
        const [l, h] = L.tailles[id], w = l * K, hh = h * K;
        if (x + w > X0 - 80 && x < W + 40) c.drawImage(await image(`/logos/${id}.webp`), x, y - hh / 2, w, hh);
        x += w + 64;
      }
    }
    for (let r = 0; r < 2; r++) {
      let x = X0 + 30; const y = 716 + r * 112;
      for (const [i, o] of L.ia[r].entries()) {
        const k = seg(t, p.de + 1.5 + r * 0.45 + i * 0.07, p.de + 1.95 + r * 0.45 + i * 0.07), e = Math.max(0, rebond(k));
        const [l, h] = L.tailles[o.id], w = l * 0.5, hh = h * 0.5;
        c.save(); c.globalAlpha = Math.min(1, k * 3); c.translate(x + w / 2, y); c.scale(e, e);
        c.drawImage(await image(`/logos/${o.id}.webp`), -w / 2, -hh / 2, w, hh); c.restore();
        x += w + 8;
        if (r === 0 && !o.typo) {
          c.save(); c.globalAlpha = Math.min(1, k * 3); c.font = "600 18px 'Sora'"; c.letterSpacing = '-0.4px'; c.fillStyle = ENCRE; c.textBaseline = 'middle';
          c.fillText(o.nom, x, y + 2); x += c.measureText(o.nom).width; c.restore();
        }
        x += r === 0 ? 18 : 50;
      }
    }
    // the rows fade out before they reach the text
    c.save(); c.globalCompositeOperation = 'destination-out';
    const d = c.createLinearGradient(X0 - 80, 0, X0 + 90, 0); d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = d; c.fillRect(0, 0, X0 + 90, 640); c.restore();
    g.drawImage(calque, 0, 0);
  }

  // a plan filmed from the audit example: its paper is the film's, so it is laid straight on it
  async function plaque(p, t) {
    const P = FILM.plaques[p.plaque], i = Math.min(P.n - 1, Math.max(0, Math.round((t - p.de) * 30)));
    const img = await image(`/plaques/${p.plaque}/${i}.png`), [x, y, w, h] = P.cadre;
    const k = Math.min(1040 / w, 760 / h), a = sortie(seg(t, p.de - FONDU, p.de + 0.6));
    g.save(); g.globalCompositeOperation = 'multiply';
    g.drawImage(img, x, y, w, h, 1848 - w * k, H / 2 - h * k / 2 + 16 + (1 - a) * 36, w * k, h * k);
    g.restore();
  }

  // the timeline of the home page: a gold line that winds through nine steps, always read from left to right
  function frise(p, t) {
    const X = [156, 726, 1296], Y = [490, 660, 830], XD = 1800, XG = 96, pts = [], arrets = [];
    let long = 0;
    const va = (x, y) => { const d = pts.length ? pts[pts.length - 1] : null; if (d) long += Math.hypot(x - d[0], y - d[1]); pts.push([x, y, long]); };
    const arc = (cx, cy, r, a0, a1) => { for (let i = 1; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; va(cx + r * Math.cos(a), cy + r * Math.sin(a)); } };
    const n = p.frise.length, rangs = Math.ceil(n / 3);
    Y.slice(0, rangs).forEach((y, r) => {
      X.slice(0, Math.min(3, n - r * 3)).forEach(x => { va(x, y); arrets.push(long); });
      if (r === rangs - 1) return;
      va(XD - 56, y); arc(XD - 56, y + 56, 56, -Math.PI / 2, Math.PI / 2);
      va(XG + 29, y + 112); arc(XG + 29, y + 141, 29, -Math.PI / 2, -3 * Math.PI / 2);
    });
    const d0 = p.de + 0.7, duree = 3.9, fait = long * lisse(seg(t, d0, d0 + duree));
    const quand = d => { let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (long * lisse(m) < d) lo = m; else hi = m; } return d0 + lo * duree; };
    g.strokeStyle = OR; g.lineWidth = 3; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [x, y, l] = pts[i], [x0, y0, l0] = pts[i - 1];
      if (l <= fait) { g.lineTo(x, y); continue; }
      const k = (fait - l0) / (l - l0); if (k > 0) g.lineTo(x0 + (x - x0) * k, y0 + (y - y0) * k); break;
    }
    g.stroke();
    const suite = sortie(seg(t, d0 + duree, d0 + duree + 0.7));
    if (suite > 0) {
      const xs = X[(n - 1) % 3] + 30, ys = Y[rangs - 1];
      g.setLineDash([14, 12]); g.beginPath(); g.moveTo(xs, ys); g.lineTo(xs + 250 * suite, ys); g.stroke(); g.setLineDash([]);
      g.fillStyle = OR; g.beginPath(); g.arc(xs + 250 * suite, ys, 7, 0, 7); g.fill();
    }
    p.frise.forEach((nomEtape, i) => {
      const x = X[i % 3], y = Y[Math.floor(i / 3)], q = quand(arrets[i]), k = seg(t, q - 0.05, q + 0.4), e = Math.max(0, rebond(k));
      if (k <= 0) return;
      g.save(); g.translate(x, y); g.scale(e, e);
      g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fillStyle = '#f4efe5'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = OR; g.stroke();
      g.font = "600 20px 'Sora'"; g.letterSpacing = '0px'; g.fillStyle = ENCRE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 0, 1.5);
      g.restore(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      ecrit(nomEtape, x - 22, y + 74, { graisse: 600, taille: 33, interligne: 40, couleur: ENCRE, largeur: 540, t, debut: q + 0.05, pas: 0.04 });
      if (p.reperes[i]) ecrit(p.reperes[i], x + 38, y - 18, { graisse: 500, taille: 21, famille: 'Red Hat Text', interligne: 26, couleur: ENCRE, largeur: 400, t, debut: q + 0.2, pas: 0.03 });
    });
  }

  function textes(p, t) {
    const d = Math.max(p.de + 0.25, FILM.plongee[1] - 0.15), f = p.a - 0.05;
    if (p.frise) {
      const r = ecrit(p.titre, COL, 262, { ...T_TITRE, largeur: 1500, t, debut: d, fin: f });
      ecrit(p.texte, COL, 328, { ...T_TEXTE, taille: 30, interligne: 42, largeur: 1150, t, debut: d + r.mots * 0.055 + 0.1, fin: f });
      return;
    }
    const large = p.plaque ? 600 : LARGEUR, T = { ...T_TITRE, largeur: large }, X = { ...T_TEXTE, largeur: Math.min(700, large + 20) };
    const hT = hauteur(p.titre, T), hX = hauteur(p.texte, X), hC = p.chiffres ? 200 : 0, hN = p.note ? 40 + hauteur(p.note, T_NOTE) : 0;
    let y = H / 2 - (hT + 28 + hX + hC + hN) / 2 + T.taille * 0.8;
    const r = ecrit(p.titre, COL, y, { ...T, t, debut: d, fin: f });
    y += hT + 28 - T.taille * 0.8 + X.taille;
    const x = ecrit(p.texte, COL, y, { ...X, t, debut: d + r.mots * 0.055 + 0.15, fin: f });
    if (p.note) ecrit(p.note, COL, y + hX + 30, { ...T_NOTE, t, debut: d + r.mots * 0.055 + x.mots * 0.022 + 0.5, fin: f });
    if (p.chiffres) {
      y += hX + 70;
      p.chiffres.forEach(([n, l], i) => {
        const cx = COL + i * 370, dd = d + 1.7 + i * 0.25;
        ecrit(n, cx, y, { graisse: 600, taille: 50, interligne: 54, couleur: ENCRE, largeur: 340, t, debut: dd, fin: f });
        ecrit(l, cx, y + 50, { graisse: 400, taille: 27, famille: 'Red Hat Text', interligne: 36, couleur: TEXTE2, largeur: 330, t, debut: dd + 0.15, fin: f, pas: 0.02 });
      });
    }
  }

  async function papier(t) {
    g.fillStyle = PAPIER; g.fillRect(0, 0, W, H);
    // what is behind the text: two plans during a cross-fade, the newest above
    for (const p of FILM.plans) {
      const d0 = p.de - FONDU, d1 = p.a + FONDU + 0.05;
      if (t >= d1 && p.scene && !FILM.plans.some(q => q.scene === p.scene && q.a + FONDU + 0.05 > t)) libere(p.scene);
      if (t < d0 || t >= d1) continue;
      const a = p.premier ? 1 : lisse(seg(t, d0, d0 + 2 * FONDU));
      if (p.scene) {
        const img = await rendu(p.scene, p.temps[0] + (p.temps[1] - p.temps[0]) * (t - d0) / (d1 - d0), p.vue || VUES.papier);
        g.globalAlpha = a; g.drawImage(img, 0, 0); g.globalAlpha = 1;
        continue;
      }
      const avant = a < 1 ? await createImageBitmap(c) : null;
      plat();
      if (p.logos) await logos(p, t); else if (p.plaque) await plaque(p, t); else frise(p, t);
      if (avant) { g.globalAlpha = 1 - a; g.drawImage(avant, 0, 0); g.globalAlpha = 1; avant.close(); }
    }
    for (const p of FILM.plans) if (t >= p.de - 0.1 && t <= p.a + 0.1) textes(p, t);
    // the name, and the five steps of the offer: one mark each, filled as its plans play
    const a = lisse(seg(t, 5.0, 5.6)) * (1 - seg(t, FILM.remontee[0] - 0.3, FILM.remontee[0] + 0.1));
    nom(COL, 128, 38, ENCRE, a);
    for (let e = 0; e < 5; e++) {
      const ps = FILM.plans.filter(p => p.etape === e), x = COL + e * 68, y = H - 112;
      g.globalAlpha = a * 0.16; g.fillStyle = ENCRE; g.fillRect(x, y, 56, 4);
      g.globalAlpha = a; g.fillRect(x, y, 56 * seg(t, ps[0].de, ps[ps.length - 1].a), 4);
    }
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
    plaques(f) { FILM.plaques = f; },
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
  let p = decodeURIComponent(new URL(req.url).pathname);
  if (p.endsWith('/')) p += 'index.html';
  for (const f of [path.join(tmp, p), path.resolve('public', p.slice(1)), path.resolve('dist', p.slice(1))]) if (await Bun.file(f).exists()) return new Response(Bun.file(f));
  return new Response('', { status: 404 });
} });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// film the two plans of the audit example as the browser paints them, then lay their images on the film's 30 i/s
FILM.plaques = {};
for (const [nom, P] of Object.entries(PLAQUES)) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), vues = [];
  // the example at one and a half times its size, without its title and its buttons: only what the plan shows
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { document.documentElement.style.zoom = 1.5; document.head.insertAdjacentHTML('beforeend', '<style>.barre, .retour, .badge, .slide > h2 { display: none !important }</style>'); }));
  await p.goto(`http://127.0.0.1:${srv.port}/demo/audit/${P.adresse}`);
  await p.evaluate(() => document.fonts.ready);
  cdp.on('Page.screencastFrame', v => { vues.push([v.metadata.timestamp, v.data]); cdp.send('Page.screencastFrameAck', { sessionId: v.sessionId }).catch(() => {}); });
  await p.reload(); await p.evaluate(() => document.fonts.ready);
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  await P.joue(p);
  await cdp.send('Page.stopScreencast');
  const b = await p.locator(P.cadre).boundingBox(), n = Math.round(P.duree * FPS), dossier = path.join(tmp, 'plaques', nom);
  mkdirSync(dossier, { recursive: true });
  let k = 0;
  for (let i = 0; i < n; i++) { while (k + 1 < vues.length && vues[k + 1][0] <= vues[0][0] + i / FPS) k++; writeFileSync(path.join(dossier, `${i}.png`), Buffer.from(vues[k][1], 'base64')); }
  const e = await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); return i.naturalWidth; }, vues[0][1]) / W;   // the browser films smaller than the window
  FILM.plaques[nom] = { n, cadre: [b.x, b.y, b.width, Math.min(b.height, H - b.y)].map(v => v * e) };
  console.log(`${nom} : ${vues.length} images filmées`);
  await ctx.close();
}

const pg = await browser.newPage({ viewport: { width: W, height: H } });
pg.on('pageerror', e => console.error('erreur de page :', e.message));
await pg.goto(`http://127.0.0.1:${srv.port}/`);
await pg.waitForFunction(() => window.__film, null, { timeout: 120000 });
await pg.evaluate(f => { window.__film.plaques(f); }, FILM.plaques);
await pg.evaluate(() => Promise.all([document.fonts.load("600 60px 'Sora'"), document.fonts.load("400 30px 'Red Hat Text'"), document.fonts.load("500 30px 'Red Hat Text'")]));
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
