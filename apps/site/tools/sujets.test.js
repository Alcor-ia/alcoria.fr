// The map of .claude/rules/sujets.md (one subject, every place it appears) must tell the truth, and the texts
// several pages share must not be retyped by hand: a copy left behind is how a page falls out of step.
import { test, expect } from 'bun:test';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as commun from '../src/app/commun.js';
import { OFFRES, DEMOS, RUBRIQUES } from '../src/app/offres.js';
import cfg from '../site.config.json';
import { Accueil } from '../src/app/Accueil.jsx';
import { Audit } from '../src/app/Audit.jsx';
import * as formation from '../src/app/Formation.jsx';
import * as outils from '../src/app/Outils.jsx';
import * as agent from '../src/app/Agent.jsx';
import * as suivi from '../src/app/Suivi.jsx';
import * as donnees from '../src/app/Donnees.jsx';
import * as accompagnement from '../src/app/Accompagnement.jsx';

const racine = path.join(import.meta.dir, '..', '..', '..');
const site = path.join(racine, 'apps/site');
const rel = f => path.relative(racine, f).split(path.sep).join('/');
const lire = f => readFileSync(path.join(racine, f), 'utf8');
const regle = lire('.claude/rules/sujets.md');

// Known gaps, waiting for Tom's decision (each one changes a visible word). Remove a line once it is settled.
const A_TRANCHER = {
  copies: [
    'apps/site/src/app/Formation.jsx|DEFINITIONS.formation',
    'apps/site/src/app/Formation.jsx|PARCOURS.formation.texte',
    'apps/site/src/app/Outils.jsx|DEFINITIONS.outil',
  ],
  inutilisees: ['DEFINITIONS.formation', 'DEFINITIONS.agent', 'DEFINITIONS.donnees'],
  suites: [],
  film: [
    "vos logiciels, nous les connaissons et y intégrons l'ia",
    "vous utilisez peut-être déjà ces ia et ces outils",
    "d'abord, nous passons du temps avec vous et vos équipes",
    "dans vos locaux, nous regardons avec vos équipes les tâches de chaque service",
    "vous recevez ensuite un rapport d'audit",
    "avec la carte de qui fait quoi, puis la même carte avec l'ia",
    "ensuite, nous formons vos équipes",
    "puis nous fabriquons vos outils sur mesure",
    "chaque mois, nous suivons l'ia pour vous",
    "vous gardez la main sur vos données",
    "une ia puissante peut tourner chez vous, ou sur des serveurs en france ou en europe",
    "là où vous en êtes, et comment nous vous accompagnons",
    "nous avançons à votre rythme, avec vos équipes",
  ],
};
const PROPRES_AU_FILM = [
  "un exemple de rapport d'audit, pour un cabinet inventé",
  "un éditeur de rapports à essayer, avec les données d'un cabinet inventé",
];

const TOUTES = Object.fromEntries(['accompagnement/', 'audit/', 'formation-ia/', 'outils-sur-mesure/', 'agent-ia/', 'suivi-ia/', 'donnees-ia/', 'exemples/', 'vision/'].map(c => [c, true]));
const PAGES = {
  'apps/site/src/app/Accueil.jsx': { C: Accueil },
  'apps/site/src/app/Accompagnement.jsx': { C: accompagnement.Page, chemin: 'accompagnement/' },
  'apps/site/src/app/Audit.jsx': { C: Audit, chemin: 'audit/' },
  'apps/site/src/app/Formation.jsx': { C: formation.Page, chemin: 'formation-ia/' },
  'apps/site/src/app/Outils.jsx': { C: outils.Page, chemin: 'outils-sur-mesure/' },
  'apps/site/src/app/Agent.jsx': { C: agent.Page, chemin: 'agent-ia/' },
  'apps/site/src/app/Suivi.jsx': { C: suivi.Page, chemin: 'suivi-ia/' },
  'apps/site/src/app/Donnees.jsx': { C: donnees.Page, chemin: 'donnees-ia/' },
};
for (const p of Object.values(PAGES)) p.html = renderToStaticMarkup(h(p.C, { B: '/', pages: TOUTES, contact: '' }));
const idsRendus = html => [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);

const texteDe = s => s.replace(/<\/?[A-Za-z][\w.-]*(\s[^<>]*)?\/?>/g, ' ')
  .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\$\{NB\}|\\u00a0/g, ' ');
const norme = s => texteDe(s).replace(/[  ]/g, ' ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
const mots = s => norme(s).match(/[\p{L}\p{N}'%‑-]+/gu) || [];

// ---------- the map ----------

const resoudre = t => {
  if (/^(apps|\.claude|docs)\//.test(t)) return t;
  if (t.includes('/')) return `apps/site/${t}`;
  return existsSync(path.join(site, 'src/app', t)) ? `apps/site/src/app/${t}` : `apps/site/${t}`;
};
const endroits = [...new Set([...regle.split(/^---$/m).slice(2).join('---').matchAll(/`([^`\s]+)`/g)].map(m => m[1]))]
  .map(t => t.match(/^(\w[\w./-]*?\.(?:jsx?|json|html|md|webp|png|css)|\w[\w./-]*\/)(?:#([\w-]+)|:([\w.-]+))?$/))
  .filter(Boolean)
  .map(([jeton, f, ancre, nom]) => ({ jeton, fichier: resoudre(f), ancre, nom }));
const globs = [...regle.match(/^---\n([\s\S]*?)\n---/)[1].matchAll(/^\s+- "([^"]+)"/gm)].map(m => new Bun.Glob(m[1]));

test('la carte cite des fichiers qui existent', () => {
  expect(endroits.length).toBeGreaterThan(100);
  expect(endroits.filter(e => !existsSync(path.join(racine, e.fichier))).map(e => e.jeton)).toEqual([]);
});

test('chaque section citée existe dans sa page', () => {
  const absentes = endroits.filter(e => e.ancre).filter(e => {
    const page = PAGES[e.fichier];
    if (page) return !idsRendus(page.html).includes(e.ancre);
    return !new RegExp(`\\bid(=|: ?)["']${e.ancre}["']`).test(lire(e.fichier));
  });
  expect(absentes.map(e => e.jeton)).toEqual([]);
});

test('chaque constante ou clé citée existe dans son fichier', () => {
  const absentes = endroits.filter(e => e.nom).filter(e => {
    const n = e.nom.split('.')[0];
    return !new RegExp(`\\b(const|let|function|class)\\s+${n}\\b|(^|[\\s{,])["']?${n}["']?\\s*:`, 'm').test(lire(e.fichier));
  });
  expect(absentes.map(e => e.jeton)).toEqual([]);
});

test('chaque section des pages, chaque diapo de l’exemple d’audit et chaque texte de commun.js figurent sur la carte', () => {
  const cites = new Set(endroits.map(e => `${e.fichier}${e.ancre ? `#${e.ancre}` : ''}${e.nom ? `:${e.nom.split('.')[0]}` : ''}`));
  const sections = Object.entries(PAGES).flatMap(([f, p]) => idsRendus(p.html).filter(id => id !== 'top').map(id => `${f}#${id}`));
  const diapos = [...lire('apps/site/public/demo/audit/index.html').matchAll(/<section class="slide[^"]*"[^>]*\bid="([^"]+)"/g)].map(m => `apps/site/public/demo/audit/index.html#${m[1]}`);
  const constantes = Object.keys(commun).map(n => `apps/site/src/app/commun.js:${n}`);
  expect([...sections, ...diapos, ...constantes].filter(c => !cites.has(c))).toEqual([]);
});

test('chaque fichier de texte de la carte déclenche la règle (paths)', () => {
  const horsDeportee = endroits.map(e => e.fichier)
    .filter(f => /\.(jsx?|json|html|css)$/.test(f) && !f.endsWith('.test.js'))
    .filter(f => !globs.some(g => g.match(f)));
  expect([...new Set(horsDeportee)]).toEqual([]);
});

// ---------- the copies ----------

const IGNORE = new Set(['node_modules', 'dist', 'lib', '.rendu', '.git']);
const fichiers = d => readdirSync(d).flatMap(n => {
  if (IGNORE.has(n)) return [];
  const p = path.join(d, n);
  return statSync(p).isDirectory() ? fichiers(p) : [rel(p)];
});
const tout = fichiers(path.join(racine, 'apps'));

const chaines = (v, chemin, out = []) => {
  if (typeof v === 'string') out.push([chemin, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => chaines(x, `${chemin}.${x?.id ?? i}`, out));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => chaines(x, `${chemin}.${k}`, out));
  return out;
};
const partages = [];
for (const [n, v] of Object.entries(commun)) for (const [c, t] of chaines(v, n)) if (!partages.some(([, u]) => u === t)) partages.push([c, t]);

const FENETRE = 8;
test('aucune phrase de commun.js n’est recopiée ailleurs, même avec une variante', () => {
  const sources = tout.filter(f => /\.(jsx?|html|json)$/.test(f) && !f.endsWith('.test.js')
    && !['apps/site/src/app/commun.js', 'apps/site/tools/video-partage.js', 'apps/site/src/app/logos-tailles.json'].includes(f));
  const copies = [];
  for (const f of sources) {
    const src = ` ${mots(lire(f)).join(' ')} `;
    for (const [chemin, t] of partages) {
      const m = mots(t);
      for (let i = 0; i + FENETRE <= m.length; i++) {
        if (src.includes(` ${m.slice(i, i + FENETRE).join(' ')} `)) { copies.push(`${f}|${chemin}`); break; }
      }
    }
  }
  expect(copies.sort()).toEqual([...A_TRANCHER.copies].sort());
});

test('chaque définition de commun.js sert quelque part', () => {
  const code = tout.filter(f => /\.(jsx?)$/.test(f) && !f.endsWith('.test.js') && !f.endsWith('commun.js')).map(lire).join('\n');
  const inutilisees = Object.keys(commun.DEFINITIONS).map(k => `DEFINITIONS.${k}`).filter(k => !code.includes(k));
  expect(inutilisees).toEqual(A_TRANCHER.inutilisees);
});

const accueil = norme(PAGES['apps/site/src/app/Accueil.jsx'].html);
const titresAccueil = [...PAGES['apps/site/src/app/Accueil.jsx'].html.matchAll(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/g)].map(m => norme(m[1].replace(/<[^>]+>/g, '')).replace(/\s*→$/, ''));

test('le film de partage dit ce que disent l’accueil et commun.js', () => {
  const film = lire('apps/site/tools/video-partage.js').split('const PLAQUES')[0];
  const corpus = [accueil, ...partages.map(([, t]) => norme(t)), ...[...OFFRES, ...DEMOS, ...RUBRIQUES].map(o => norme(o.texte)), norme(cfg.titre)].join(' | ');
  const phrases = [...film.matchAll(/\b(?:titre|texte|note|phrase): (?:`([^`]+)`|'([^']+)')/g)].map(m => norme(m[1] ?? m[2]).replace(/\.$/, ''));
  expect(phrases.length).toBeGreaterThan(15);
  expect(phrases.filter(p => !corpus.includes(p) && !PROPRES_AU_FILM.includes(p))).toEqual(A_TRANCHER.film);
});

test('l’image de partage porte le titre de l’accueil', () => {
  const og = lire('apps/site/tools/logo-3d.js').match(/const OG = \{ titre: '([^']+)'/)[1];
  const h1 = norme(PAGES['apps/site/src/app/Accueil.jsx'].html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
  expect(norme(og)).toBe(h1);
});

test('le lien « Suite » de chaque page reprend un titre du schéma de l’accueil', () => {
  const ecarts = Object.values(PAGES).filter(p => p.chemin).filter(p => {
    const s = p.html.match(/<section class="audit-p-suite"><a[^>]*><span>([\s\S]*?)<\/span>/);
    return s && !titresAccueil.includes(norme(s[1]));
  }).map(p => p.chemin).sort();
  expect(ecarts).toEqual([...A_TRANCHER.suites].sort());
});

// ---------- the demos and the diagram ----------

test('les démos et le schéma des données n’existent qu’une fois', () => {
  const empreinte = f => createHash('sha256').update(readFileSync(path.join(racine, f))).digest('hex');
  const code = tout.filter(f => /\.(html|js|css|json)$/.test(f));
  const uniques = code.filter(f => /^apps\/site\/public\/(demo|schema-donnees)\//.test(f));
  const parEmpreinte = new Map();
  for (const f of code) parEmpreinte.set(empreinte(f), [...(parEmpreinte.get(empreinte(f)) || []), f]);
  expect(uniques.filter(f => parEmpreinte.get(empreinte(f)).length > 1)).toEqual([]);

  const demos = ['apps/site/public/demo/audit/index.html', 'apps/site/public/demo/outil/index.html'];
  expect(tout.filter(f => f.endsWith('.html') && !demos.includes(f) && lire(f).includes('Miralande'))).toEqual([]);

  const app = tout.filter(f => f.startsWith('apps/site/src/app/'));
  expect(app.filter(f => lire(f).includes('<iframe'))).toEqual(['apps/site/src/app/Offre.jsx']);
  const cadres = [...app, ...tout.filter(f => f.startsWith('apps/site/public/') && f.endsWith('.html'))]
    .flatMap(f => [...lire(f).matchAll(/<iframe[^>]*>/g)].map(m => [f, m[0]]));
  expect(cadres.filter(([, c]) => !/(demo\/(audit|outil)\/|\.\.\/outil\/)/.test(c))).toEqual([]);

  const schema = tout.filter(f => /\.(jsx?|html)$/.test(f) && !f.endsWith('.test.js') && /\sdata-schema-donnees[\s>=]/.test(lire(f)));
  expect(schema.sort()).toEqual(['apps/site/public/demo/audit/index.html', 'apps/site/public/schema-donnees/schema.js']);
  expect(app.filter(f => lire(f).includes('schema-donnees/donnees.json'))).toEqual([]);
});
