import { test, expect } from 'bun:test';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const racine = path.join(import.meta.dir, '..', 'content');
const config = JSON.parse(readFileSync(path.join(import.meta.dir, '..', 'site.config.json'), 'utf8'));

const champs = {
  blog: ['titre', 'description', 'date', 'auteur', 'tags'],
  guides: ['titre', 'description', 'date', 'auteur', 'tags'],
  formations: ['titre', 'description', 'public', 'niveau', 'duree', 'format', 'objectifs', 'offre'],
  exemples: ['titre', 'description', 'pour', 'famille', 'outil', 'offre'],
  metiers: ['titre', 'description', 'metier', 'famille'],
};

const interdits = [
  [/\bexperts?\b(?![- ]comptables?)(?<!g[ée]om[èe]tre-experts?)|\bexpertises?\b(?! comptable)/i, '« expert » est interdit (sauf expert-comptable)'],
  [/ing[ée]nieurs? (en )?IA/i, '« ingénieur IA » est interdit'],
  [/r[ée]volution(ne|naire|ner)/i, 'vocabulaire gonflé'],
  [/incontournable|v[ée]ritable|crucial|game[- ]changer|plong(eons|er dans)/i, 'vocabulaire gonflé'],
  [/[àa] l'[èe]re (de l'IA|du num[ée]rique|agentique)|dans un monde o[ùu]/i, 'formule creuse'],
  [/ne (pas )?(vous laissez|soyez) pas d[ée]passer|transformation IA/i, 'vend par la peur'],
  [/la seule (agence|entreprise|soci[ée]t[ée])|aucun concurrent/i, 'affirmation d’exclusivité fausse'],
  [/nos clients|un de nos clients|un client nous|t[ée]moignage/i, 'aucun client n’a signé : rien sur des clients'],
  [/(?<!pas )certifi[ée]e? qualiopi|financ(é|able)s? (par|à 100 ?%)? ?(l'|votre )?(opco|cpf)/i, 'Alcoria n’est pas certifiée Qualiopi'],
  [/\bTODO\b|à confirmer|lorem ipsum|\[\.\.\.\]|XXX/i, 'mention provisoire'],
];

function frontMatter(txt) {
  const m = txt.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { data: Bun.YAML.parse(m[1]) || {}, corps: m[2] } : null;
}

const fichiers = Object.keys(champs).flatMap(dossier => {
  const d = path.join(racine, dossier);
  if (!existsSync(d)) return [];
  return readdirSync(d).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => ({ dossier, f, p: path.join(d, f) }));
});

for (const { dossier, f, p } of fichiers) {
  test(`${dossier}/${f}`, () => {
    const fm = frontMatter(readFileSync(p, 'utf8'));
    expect(fm, 'frontmatter YAML manquant').not.toBeNull();
    const { data, corps } = fm;
    for (const c of champs[dossier]) expect(data[c], `champ « ${c} » manquant`).toBeDefined();
    expect(String(data.titre).length, 'titre > 65 caractères').toBeLessThanOrEqual(65);
    expect(String(data.description).length, 'description > 160 caractères').toBeLessThanOrEqual(160);
    if (data.auteur) expect(Object.keys(config.auteurs), 'auteur inconnu').toContain(data.auteur);
    expect(/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(f), 'nom de fichier : minuscules, sans accents, tirets').toBe(true);
    const texte = `${data.titre}\n${data.description}\n${corps}`;
    for (const [re, raison] of interdits) {
      const m = texte.match(re);
      expect(m ? `${raison} : « ${m[0]} »` : null).toBeNull();
    }
    const chiffre = dossier === 'metiers' ? /\d[\d  ,.]*\s?(%|€|heures?|minutes?)/i : /\d[\d  ,.]*\s?%/;
    for (const para of corps.split(/\n\s*\n/)) {
      const m = para.match(chiffre);
      if (m && !/\]\(https?:\/\//.test(para)) expect(`chiffre sans lien dans le même paragraphe : « ${m[0]} »`).toBeNull();
    }
    if (data.famille !== undefined) expect(dossier === 'metiers' ? ['manuel', 'dossier'] : ['manuel', 'dossier', 'tous'], 'famille inconnue').toContain(data.famille);
    if (data.offre != null) expect(Object.keys(config.offres || {}), `offre inconnue : ${data.offre}`).toContain(data.offre);
    if (dossier === 'metiers') verifierMetier(data, corps);
    if (data.brouillon !== true) expect(Array.isArray(data.faits) && data.faits.length > 0, 'page publiée sans `faits:` (réponses de Tom ou Gabriel)').toBe(true);
  });
}

const slugs = d => existsSync(path.join(racine, d)) ? readdirSync(path.join(racine, d)).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => f.slice(0, -3)) : [];
const metiersAnnonces = existsSync(path.join(import.meta.dir, '..', '..', '..', 'docs', 'seo', 'programmatique.md'))
  ? [...readFileSync(path.join(import.meta.dir, '..', '..', '..', 'docs', 'seo', 'programmatique.md'), 'utf8').matchAll(/^\| \d+ \| ([a-z0-9-]+) \|/gm)].map(m => m[1])
  : [];

function sansFaq(corps) { return corps.split(/^## Questions fréquentes/m)[0]; }
const mots = t => t.replace(/[#*_`>\[\]()|-]/g, ' ').split(/\s+/).filter(Boolean);

function verifierMetier(d, corps) {
  const entre = (v, min, max, nom) => { expect(Array.isArray(v), `${nom} : liste attendue`).toBe(true); expect(v.length, `${nom} : au moins ${min}`).toBeGreaterThanOrEqual(min); if (max) expect(v.length, `${nom} : au plus ${max}`).toBeLessThanOrEqual(max); };
  entre(d.taches, 4, 8, 'taches');
  for (const t of d.taches) for (const c of ['tache', 'ia', 'reste', 'donnees']) expect(t[c], `taches.${c} manquant`).toBeDefined();
  entre(d.documents, 3, 0, 'documents');
  entre(d.sources, 2, 0, 'sources');
  for (const s of d.sources) { expect(String(s.url)).toMatch(/^https?:\/\//); expect(s.date, 'sources.date manquante').toBeDefined(); }
  entre(d.questions, 3, 0, 'questions');
  entre(d.voisins, 2, 4, 'voisins');
  for (const v of d.voisins) expect([...slugs('metiers'), ...metiersAnnonces], `voisin inconnu : ${v}`).toContain(v);
  expect(slugs('formations'), `formation inexistante : ${d.formation}`).toContain(d.formation);
  if (d.exemple) expect(slugs('exemples'), `exemple inexistant : ${d.exemple}`).toContain(d.exemple);
  expect(Object.keys(config.auteurs), 'auteur manquant ou inconnu').toContain(d.auteur);
  expect(typeof d.verifie, 'verifie : true ou false').toBe('boolean');
  if (!d.verifie) expect(d.brouillon, 'une page non vérifiée reste en brouillon').toBe(true);
  expect(corps, 'section « Questions fréquentes » manquante').toMatch(/^## Questions fréquentes/m);
  expect(mots(sansFaq(corps)).length, 'corps < 350 mots hors FAQ').toBeGreaterThanOrEqual(350);
}

function ngrammes(t, n = 5) {
  const m = mots(t.toLowerCase()); const s = new Set();
  for (let i = 0; i + n <= m.length; i++) s.add(m.slice(i, i + n).join(' '));
  return s;
}

test('pages métiers : pas de pages qui se ressemblent', () => {
  const pages = slugs('metiers').map(s => ({ s, g: ngrammes(sansFaq(frontMatter(readFileSync(path.join(racine, 'metiers', s + '.md'), 'utf8')).corps)) }));
  for (let i = 0; i < pages.length; i++) for (let j = i + 1; j < pages.length; j++) {
    const a = pages[i].g, b = pages[j].g;
    let commun = 0; for (const x of a) if (b.has(x)) commun++;
    const jaccard = commun / (a.size + b.size - commun || 1);
    expect(jaccard, `${pages[i].s} et ${pages[j].s} se ressemblent trop (Jaccard ${jaccard.toFixed(2)})`).toBeLessThanOrEqual(0.25);
  }
});

test('le dossier content/blog existe', () => {
  expect(existsSync(path.join(racine, 'blog'))).toBe(true);
});

const prefixes = { blog: 'blog', guides: 'guides', formations: 'formations', exemples: 'exemples', 'ia-pour': 'metiers' };
// a section listed in "enPause" (site.config.json) is not built: a page that is built must not link to it
test('rubriques en pause : blog, guides, fiches de formation et pages métiers', () => {
  expect(config.enPause).toEqual(['blog', 'guides', 'formations', 'metiers']);
});
test('liens internes : aucun contenu construit ne lie une rubrique en pause', () => {
  const enPause = config.enPause || [];
  const liens = [];
  for (const { dossier, f, p } of fichiers) {
    if (enPause.includes(dossier)) continue;
    const { data, corps } = frontMatter(readFileSync(p, 'utf8'));
    for (const [, prefixe] of corps.matchAll(/\]\((?:https:\/\/alcoria\.fr)?\/(blog|guides|formations|ia-pour)\//g)) if (enPause.includes(prefixes[prefixe])) liens.push(`${dossier}/${f} → /${prefixe}/`);
    for (const k of ['formation', 'voisins']) if (enPause.includes(k === 'formation' ? 'formations' : 'metiers') && data[k]?.length) liens.push(`${dossier}/${f} → ${k}: ${data[k]}`);
    if (enPause.includes('blog') && data.articles?.length) liens.push(`${dossier}/${f} → articles: ${data.articles.join(', ')}`);
  }
  expect(liens).toEqual([]);
});

// one price, one place: a priced service (prestations) shows the amount of its line in the grid (offres), and the lines
// Tom removed on 7 December 2026 stay out (any half-day, the pilot skill, the extra skill, the follow-up of skills,
// individual coaching, the document assistant, the outsourced AI direction). A service without a price (« Vos données »)
// has no line. Every price is an example and a minimum. No funding (OPCO, CPF) is mentioned anywhere.
test('prix : les prestations suivent la grille, sans les lignes supprimées', () => {
  const chiffrees = config.prestations.filter(p => p.prix);
  for (const p of chiffrees) {
    expect(config.offres[p.offre], `prestation « ${p.nom} » : offre inconnue`).toBeDefined();
    expect(p.prixMin, `prestation « ${p.nom} » : montant différent de la grille`).toBe(config.offres[p.offre].montant);
  }
  const grille = JSON.stringify([config.prestations, Object.fromEntries(Object.entries(config.offres).filter(([k]) => !k.startsWith('_')))]);
  expect(grille).not.toMatch(/demi-journ[ée]e|1\s500|pilote|coaching|assistant documentaire|direction IA|skill suppl[ée]mentaire|suivi des skills|\b3 mois|opco|cpf|qualiopi/i);
  for (const [k, o] of Object.entries(config.offres)) if (!k.startsWith('_') && /\d/.test(o.prix)) expect(o.prix, `offre « ${k} » : un prix chiffré se dit « exemple »`).toMatch(/exemple/);
  for (const p of chiffrees) {
    expect(p.prix, `prestation « ${p.nom} » : un prix se dit « exemple »`).toMatch(/exemple/);
    expect(p.prix, `prestation « ${p.nom} » : un prix est un minimum`).toMatch(/^à partir de/);
  }
  expect(config.prestations.map(p => p.nom)).toContain('Vos données');
});

test("prix : l'accueil écrit « à partir de » devant chaque montant", () => {
  const accueil = readFileSync(path.join(import.meta.dir, '..', 'src', 'app', 'Accueil.jsx'), 'utf8');
  const montants = accueil.match(/className="montant">/g) ?? [];
  expect(montants.length).toBeGreaterThan(0);
  expect(accueil.match(/className="montant"><small className="des">à partir de<\/small>/g) ?? []).toHaveLength(montants.length);
});

test('liens internes : chaque page visée existe', () => {
  const morts = [];
  for (const { dossier, f, p } of fichiers) {
    for (const [, prefixe, slug] of readFileSync(p, 'utf8').matchAll(/\]\((?:https:\/\/alcoria\.fr)?\/(blog|guides|formations|exemples|ia-pour)\/([a-z0-9-]+)\/?(?:#[^)]*)?\)/g)) {
      if (!slugs(prefixes[prefixe]).includes(slug)) morts.push(`${dossier}/${f} → /${prefixe}/${slug}/`);
    }
  }
  expect(morts).toEqual([]);
});
