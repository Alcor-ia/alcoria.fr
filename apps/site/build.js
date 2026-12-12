// Build: src/ + content/ + public/ -> dist/ (static files for any web server: nginx, Caddy...).
//   bun run build              one build
//   bun run dev                rebuild on change + local server on http://localhost:8080
//   bun run build --drafts     also builds articles marked `brouillon: true`
// Bun only (no npm, no esbuild): Bun.build bundles the JS, Bun.YAML reads the article front matter.
// Pages are React components (src/app), rendered to plain HTML here; only the contact form is made
// interactive in the browser (js/contact.js). src/app/Accueil.jsx -> /index.html ; src/app/{Formation,Outils,Agent,Suivi,Donnees,Regard}.jsx -> one page each ; content/<type>/*.md -> /<hub>/<slug>/index.html
// and /<hub>/index.html (blog, guides, formations and métiers are paused: "enPause" in site.config.json). SEO files: sitemap.xml, robots.txt, llms.txt, JSON-LD on every page.
// All internal links are relative (B = path back to the root), so dist/ also works from a sub-folder.
// CSS: style.css (the house design system, shared) + css/pages/*.css (one file per page) + ui.css (Tailwind, for the shadcn components) -> one file.
import { cp, rm, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { watch as fsWatch, existsSync } from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { plancheIcones, ICONES_OUTIL } from './tools/icones-demo.js';
import { Symbole } from './src/app/Symbole.jsx';
import { Nav } from './src/app/Nav.jsx';
import { Pied } from './src/app/Pied.jsx';
import { Accueil } from './src/app/Accueil.jsx';
import { Audit } from './src/app/Audit.jsx';
import * as agentIa from './src/app/Agent.jsx';
import * as formationIa from './src/app/Formation.jsx';
import * as outilsSurMesure from './src/app/Outils.jsx';
import * as suiviIa from './src/app/Suivi.jsx';
import * as donneesIa from './src/app/Donnees.jsx';
import * as vision from './src/app/Vision.jsx';
import * as accompagnement from './src/app/Accompagnement.jsx';
import { TYPES, PageContenu, Hub, Taches } from './src/app/Contenu.jsx';
import { ContactForm } from './src/app/ContactForm.jsx';
import { minifier, elaguer, motsDe, versionner } from './tools/vitesse.js';
import { APropos, Contact, Confidentialite, Introuvable } from './src/app/Pages.jsx';
import { pageVersMarkdown } from './agents/markdown.js';
import { marquesHtml } from './src/app/Marque.jsx';
import { fichiersAgents, quandFaireAppel } from './agents/fichiers.js';
import { fichierHeaders } from '../serveur/agents.js';
import { versPage, OFFRES } from './src/app/offres.js';

const args = process.argv.slice(2);
const WATCH = args.includes('--watch'), DRAFTS = args.includes('--drafts');
const cfg = JSON.parse(await readFile('site.config.json', 'utf8'));
const URL0 = cfg.url.replace(/\/$/, '');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
const iso = d => new Date(d).toISOString().slice(0, 10);
const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- structured data ----------
const ORG_ID = `${URL0}/#organisation`;
const personne = k => ({ '@type': 'Person', '@id': `${URL0}/#${k}`, name: cfg.auteurs[k].nom, jobTitle: cfg.auteurs[k].role, worksFor: { '@id': ORG_ID }, sameAs: [cfg.auteurs[k].linkedin, cfg.auteurs[k].site] });
const organisation = () => ({
  '@type': 'ProfessionalService', '@id': ORG_ID, name: cfg.nom, url: `${URL0}/`, description: cfg.resume,
  logo: `${URL0}/icone-512.png`, image: `${URL0}/og.png`, email: cfg.email, sameAs: cfg.profils,
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: cfg.email, url: `${URL0}/contact/`, availableLanguage: ['fr'], areaServed: 'FR' },
  address: { '@type': 'PostalAddress', addressLocality: cfg.ville, addressRegion: cfg.region, addressCountry: cfg.pays },
  areaServed: cfg.zones.map(z => ({ '@type': 'AdministrativeArea', name: z })),
  founder: Object.keys(cfg.auteurs).map(k => ({ '@id': `${URL0}/#${k}` })),
  knowsAbout: ['Intelligence artificielle', 'Audit IA', 'Formation IA', 'Outils sur mesure', 'Agents IA', 'Données et IA', 'Claude', 'Mistral'],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Prestations', itemListElement: cfg.prestations.map(p => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: p.nom, description: p.description }, ...(p.prixMin ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: p.prixMin, priceCurrency: 'EUR', valueAddedTaxIncluded: false }, description: p.prix } : {}) })) },
});

// ---------- page shell ----------
// the contact form is rendered with renderToString so the browser can hydrate it
const ile = html => html.replace(/(<div[^>]*data-ile="contact"[^>]*data-action="([^"]*)"[^>]*>)(<\/div>)/,
  (_, ouv, action, ferm) => ouv + renderToString(<ContactForm action={action} />) + ferm);

function page({ chemin, titre, description, corps, type = 'website', ld = [], extraHead = '', hubs = {}, base }) {
  const depth = chemin.split('/').filter(Boolean).length;
  const B = base ?? (depth ? '../'.repeat(depth) : '');   // base: '/' for the 404 page, served at any address
  const canon = `${URL0}/${chemin}`;
  // the share image of the page, made by tools/logo-3d.js; the home page's one until it exists
  const ogPage = `og/${chemin.replace(/\/$/, '').replaceAll('/', '--')}.png`;
  const og = chemin && existsSync(`public/${ogPage}`) ? ogPage : 'og.png';
  const nbArticles = hubs.blog;
  const body = ile(renderToStaticMarkup(<><Symbole /><Nav B={B} hubs={hubs} pages={pagesNav} chemin={chemin} />{corps(B)}<Pied B={B} hubs={hubs} pages={pagesNav} /></>));
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canon}">
<meta name="theme-color" content="#0e1733">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${esc(cfg.nom)}">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${URL0}/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(titre)}">
${chemin || !existsSync('public/partage.mp4') ? '' : `<meta property="og:video" content="${URL0}/partage.mp4">
<meta property="og:video:type" content="video/mp4">
<meta property="og:video:width" content="1920">
<meta property="og:video:height" content="1080">
`}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${URL0}/${og}">
<link rel="icon" href="${B}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${B}apple-touch-icon.png">
<link rel="manifest" href="${B}site.webmanifest">
<link rel="alternate" type="text/markdown" href="index.md">
<link rel="ai-catalog" href="${URL0}/.well-known/ai-catalog.json">
${nbArticles ? `<link rel="alternate" type="application/rss+xml" title="Blog Alcoria" href="${B}blog/rss.xml">\n` : ''}<link rel="preload" href="${B}f/sora-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${B}f/red-hat-text-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${B}css/style.css">
<script type="module" src="${B}js/main.js"></script>
${cfg.cloudflareAnalytics ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${cfg.cloudflareAnalytics}"}'></script>\n` : ''}${extraHead}${jsonld({ '@context': 'https://schema.org', '@graph': ld })}
</head>
<body>
${body}
</body>
</html>
`;
}

// public/demo/ holds standalone demos, copied as they are
const pagesHtml = async dir => (await readdir(dir, { withFileTypes: true, recursive: true })).filter(e => e.isFile() && e.name.endsWith('.html')).map(e => path.join(e.parentPath ?? e.path, e.name)).filter(f => !f.split(path.sep).includes('demo'));

// ---------- content ----------
// "## Questions fréquentes" followed by "### Question ?" blocks becomes FAQPage data (read by Google and answer engines)
function faq(md) {
  const m = md.match(/^##\s+Questions fréquentes\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/m);
  if (!m) return [];
  return m[1].split(/^###\s+/m).slice(1).map(b => {
    const [q, ...r] = b.split('\n');
    const texte = marked.parse(r.join('\n')).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return { q: q.trim(), r: texte };
  }).filter(x => x.q && x.r);
}

// "---\nYAML\n---\nMarkdown" -> { data, content }
function frontMatter(txt) {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return m ? { data: Bun.YAML.parse(m[1]) || {}, content: m[2] } : { data: {}, content: txt };
}

// a title with nothing under it is not shown: a question without its answer, then a section without its text
// (a section waits for a fact from Tom or Gabriel, .claude/rules/contenu.md: « laisse la section vide »)
const sansVides = html => html.replace(/<h3[^>]*>(?:(?!<\/h3>)[\s\S])*<\/h3>\s*(?=<h[23]|$)/g, '').replace(/<h2[^>]*>(?:(?!<\/h2>)[\s\S])*<\/h2>\s*(?=<h2|$)/g, '');

// content/<type>/*.md -> items. Drafts are built only with --drafts (then noindex, and never in the
// sitemap, llms.txt or RSS). The full format checks live in tools/contenu.test.js.
// A type listed in site.config.json "enPause" is read as empty: no page, no hub, no link, no RSS, drafts included
// (Tom, 7 December 2026: the blog and the guides wait for real articles; the training sheets and the trade pages wait
// until the offer and its deliverables are in place).
// a content links an offer page by its address (/formation-ia/#skill); while that page is a draft the link goes to
// its section of the landing, or to the prices for #prix
const versOffres = html => OFFRES.reduce((h, o) => pagesNav[o.chemin] ? h : h.replace(new RegExp(`href="\\.\\./\\.\\./${o.chemin}(#[a-z-]+)?"`, 'g'), (_, a) => `href="../../#${a === '#prix' ? 'prix' : o.ancre}"`), html);
const connus = {};   // type -> every slug written in content/, drafts included
const inconnus = new Set();   // neighbours named by a trade page that no file carries yet
async function lire(type) {
  if (cfg.enPause?.includes(type)) return [];
  let files = [];
  try { files = (await readdir(`content/${type}`)).filter(f => f.endsWith('.md') && !f.startsWith('_')); } catch {}
  const out = [];
  for (const f of files) {
    const { data, content } = frontMatter(await readFile(path.join('content', type, f), 'utf8'));
    const slug = data.slug || slugify(f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''));
    (connus[type] ??= new Set()).add(slug);
    if (data.brouillon && !DRAFTS) continue;
    for (const k of ['titre', 'description']) if (!data[k]) throw new Error(`${type}/${f}: champ "${k}" manquant`);
    if (data.auteur && !cfg.auteurs[data.auteur]) throw new Error(`${type}/${f}: auteur "${data.auteur}" inconnu (tom ou gabriel)`);
    if (['blog', 'guides'].includes(type)) for (const k of ['date', 'auteur']) if (!data[k]) throw new Error(`${type}/${f}: champ "${k}" manquant`);
    // content links are written from the site root (/formations/...): made relative, every content page is two folders deep
    for (const r of cfg.enPause || []) if (new RegExp(`\\]\\((?:${URL0})?/${TYPES[r].url}/`).test(content)) throw new Error(`${type}/${f}: lien vers /${TYPES[r].url}/, rubrique en pause (site.config.json, enPause)`);
    const html = marquesHtml(versOffres(sansVides(marked.parse(content)).replace(/href="\/(?!\/)/g, 'href="../../')), '../../');
    const mots = content.split(/\s+/).filter(Boolean).length;
    out.push({ ...data, type, slug, html, mots, faq: faq(content), minutes: ['blog', 'guides'].includes(type) ? Math.max(1, Math.round(mots / 220)) : null, tags: data.tags || [] });
  }
  const parDate = (a, b) => new Date(b.date) - new Date(a.date);
  return out.sort(type === 'blog' || type === 'guides' ? parDate : (a, b) => a.titre.localeCompare(b.titre, 'fr'));
}

// meta descriptions of the hubs (shown by search engines under the link)
const descriptionsHub = {
  blog: "Articles de Tom Andrieu et Gabriel Desbouis sur l'IA en entreprise.",
  guides: "Guides pour une PME qui démarre avec l'IA, écrits par Tom Andrieu et Gabriel Desbouis.",
  formations: "Formations IA dans vos locaux, près d'Avignon, par groupes de 8 personnes au plus.",
  exemples: "Des exemples de skills, fabriqués pendant la formation et montrés sur des données inventées. L'exemple d'outil sur mesure est une démo à essayer.",
  metiers: "Ce que l'IA peut reprendre dans votre métier, des artisans aux cabinets.",
};

const urlDe = c => `${TYPES[c.type].url}/${c.slug}/`;
// offer pages written as React components (src/app), outside content/: same draft rule as the Markdown pages
// each module exports `page` (chemin, titre, fil, description, brouillon, offre: its line of the grid, for JSON-LD;
// type: what the page is when it is not one Service) and `Page`
const MODULES = [accompagnement, formationIa, outilsSurMesure, agentIa, suiviIa, donneesIa, vision];
const offres = MODULES.map(m => ({ ...m.page, Page: m.Page })).filter(o => !o.brouillon || DRAFTS);
const pagesNav = { 'audit/': true, ...Object.fromEntries(offres.map(o => [o.chemin, true])) };
const publies = l => l.filter(c => !c.brouillon);

const rss = articles => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Blog Alcoria</title>
<link>${URL0}/blog/</link>
<atom:link href="${URL0}/blog/rss.xml" rel="self" type="application/rss+xml"/>
<description>${esc(cfg.description)}</description>
<language>fr-FR</language>
${articles.map(a => `<item><title>${esc(a.titre)}</title><link>${URL0}/blog/${a.slug}/</link><guid>${URL0}/blog/${a.slug}/</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><author>${esc(cfg.auteurs[a.auteur].nom)}</author><description>${esc(a.description)}</description></item>`).join('\n')}
</channel>
</rss>
`;

const llms = tout => `# ${cfg.nom}

> ${cfg.resume}

Basée à ${cfg.ville} (${cfg.departement}). Intervient en ${cfg.zones.join(', ')}. Contact : ${cfg.email}.

${quandFaireAppel(cfg)}
## Prestations
${cfg.prestations.map(p => `- **${p.nom}** : ${p.description}${p.prix ? ` Prix : ${p.prix}.` : ''}`).join('\n')}

## Fondateurs
${Object.values(cfg.auteurs).map(a => `- ${a.nom}, ${a.role} : ${a.site}`).join('\n')}

## Pages
- [Accueil](${URL0}/) : présentation, audit, prestations, prix, contact
- [L'audit](${URL0}/audit/) : le premier rendez-vous (au moins deux heures, sans frais), le temps passé avec les équipes, le rapport d'audit, la suite et un prix d'exemple
- [Exemple de rapport d'audit](${URL0}/demo/audit/) : le rapport remis après l'audit, pour un cabinet inventé
- [À propos](${URL0}/a-propos/) : l'entreprise et ses deux fondateurs
- [Nous écrire](${URL0}/contact/) : le formulaire, l'e-mail, les zones où Alcoria intervient
- [Données personnelles et mentions légales](${URL0}/confidentialite/)
${publies(offres).map(o => `- [${o.titre}](${URL0}/${o.chemin}) : ${o.description}`).join('\n')}${publies(offres).length ? '\n' : ''}${Object.entries(tout).filter(([, l]) => publies(l).length).map(([t, l]) => `\n## ${TYPES[t].hub}\n- [${TYPES[t].hub}](${URL0}/${TYPES[t].url}/)\n${publies(l).map(c => `- [${c.titre}](${URL0}/${urlDe(c)}) : ${c.description}`).join('\n')}`).join('\n')}
`;

const sitemap = tout => {
  const urls = [`${URL0}/`, `${URL0}/audit/`, `${URL0}/a-propos/`, `${URL0}/contact/`, `${URL0}/confidentialite/`, ...publies(offres).map(o => `${URL0}/${o.chemin}`)];
  for (const [t, l] of Object.entries(tout)) if (publies(l).length) urls.push(`${URL0}/${TYPES[t].url}/`, ...publies(l).map(c => `${URL0}/${urlDe(c)}`));
  const lastmod = c => c.maj || c.date;
  const dates = Object.fromEntries(Object.values(tout).flat().filter(c => lastmod(c)).map(c => [`${URL0}/${urlDe(c)}`, iso(lastmod(c))]));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${u}</loc>${dates[u] ? `<lastmod>${dates[u]}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
};

// Content-Signal (contentsignals.org): search, answers built from the pages (ai-input) and training all allowed,
// like the bots welcomed below
const robots = () => `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

# Moteurs de réponse (ChatGPT, Perplexity, Claude, Google AI) : bienvenus
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: ${URL0}/sitemap.xml
`;

// links shown under a content page, only to pages that are part of this build (Tom, 7 December 2026: every page
// leads to its neighbours). A formation leads to the training offer; an example (a skill) to the training where it
// is built, to the custom tools and to their demo; a trade page to the audit, its formation, its example, its
// neighbours, the data page (its tasks table has a data column) and the offers named in its front matter (offres:).
// A formation or an example that no file of content/ carries stops the build; a draft left out of this build gives
// no link. A neighbour (voisins:) that is not written yet is listed at the end of the build, without a link.
function liensDe(c, tout, pagesBuilt) {
  const B = '../../';
  const lien = (type, slug, titre) => {
    if (!slug) return null;
    const x = tout[type].find(y => y.slug === slug);
    if (!connus[type]?.has(slug)) {
      if (type !== 'metiers') throw new Error(`${c.type}/${c.slug}: ${type} « ${slug} » inconnu (page liée dans son en-tête)`);
      inconnus.add(`${c.slug} → ${slug}`);
    }
    return x && { href: `${B}${urlDe(x)}`, titre: titre || x.titre };
  };
  const offre = (chemin, titre) => { const p = versPage(B, pagesBuilt, chemin); return p && { href: p.href, titre: titre || p.nom }; };
  const soi = `${B}${urlDe(c)}`;
  const uniques = l => l.filter((x, i) => x && x.href !== soi && l.findIndex(y => y && y.href === x.href) === i);
  if (c.type === 'metiers') return uniques([
    offre('audit/', "Comment se passe l'audit"),
    lien('formations', c.formation), lien('exemples', c.exemple),
    ...(c.voisins || []).map(v => lien('metiers', v)),
    ...(c.offres || []).map(o => offre(`${o}/`)),
    offre('donnees-ia/', "Vos données et l'IA"),
    ...(cfg.enPause?.includes('blog') ? [] : (c.articles || []).map(a => lien('blog', a))),
  ]);
  if (c.type === 'formations') return uniques([offre('formation-ia/', 'Comment se passent nos formations'), offre('exemples/', 'Des exemples de skills fabriqués en formation'), offre('audit/', "L'audit, pour choisir par où commencer"), { href: `${B}#prix`, titre: 'Les prix' }]);
  if (c.type === 'exemples') return uniques([offre('formation-ia/', 'La formation, où ce skill se fabrique'), offre('outils-sur-mesure/', 'Vos outils sur mesure, quand un skill ne suffit pas'), offre('demo/outil/')]);
  return [];
}

async function pages() {
  const tout = Object.fromEntries(await Promise.all(Object.keys(TYPES).map(async t => [t, await lire(t)])));
  const hubs = Object.fromEntries(Object.entries(tout).map(([t, l]) => [t, l.length]));
  // offer pages and hubs present in this build (chemin -> true): pages link to them, or to the landing anchor when absent
  const pagesBuilt = { 'audit/': true, ...Object.fromEntries(offres.map(o => [o.chemin, true])), ...Object.fromEntries(Object.entries(hubs).filter(([, n]) => n).map(([t]) => [`${TYPES[t].url}/`, true])) };
  const ldBase = [organisation(), ...Object.keys(cfg.auteurs).map(personne), { '@type': 'WebSite', '@id': `${URL0}/#site`, url: `${URL0}/`, name: cfg.nom, inLanguage: cfg.langue, publisher: { '@id': ORG_ID } }];
  await writeFile('dist/index.html', page({ chemin: '', titre: cfg.titre, description: cfg.description, corps: B => <Accueil B={B} contact={`${B}api/contact`} pages={pagesBuilt} />, ld: ldBase, hubs }));
  // /audit/: the audit page (src/app/Audit.jsx), with the audit as a Service and its price from the grid
  const audit = cfg.prestations.find(p => p.nom === "Audit d'entreprise");
  await mkdir('dist/audit', { recursive: true });
  await writeFile('dist/audit/index.html', page({ chemin: 'audit/', titre: `Comment se passe l'audit IA · ${cfg.nom}`, hubs,
    description: "Comment se passe l'audit : un premier rendez-vous d'au moins deux heures, sans frais, du temps dans vos locaux avec vos équipes, puis le rapport d'audit.",
    corps: B => <Audit B={B} pages={pagesBuilt} />,
    ld: [...ldBase, { '@type': 'Service', '@id': `${URL0}/audit/#service`, name: audit.nom, url: `${URL0}/audit/`, provider: { '@id': ORG_ID }, areaServed: cfg.zones.map(z => ({ '@type': 'AdministrativeArea', name: z })),
      offers: { '@type': 'Offer', price: audit.prixMin, priceCurrency: 'EUR', priceSpecification: { '@type': 'PriceSpecification', price: audit.prixMin, priceCurrency: 'EUR', valueAddedTaxIncluded: false }, description: audit.prix } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: `${URL0}/` }, { '@type': 'ListItem', position: 2, name: "L'audit", item: `${URL0}/audit/` }] }] }));
  for (const o of offres) {
    const url = `${URL0}/${o.chemin}`;
    const g = cfg.offres[o.offre];
    const prix = g ? { offers: { '@type': 'Offer', description: g.prix, priceSpecification: { '@type': g.par ? 'UnitPriceSpecification' : 'PriceSpecification', minPrice: g.montant, priceCurrency: 'EUR', valueAddedTaxIncluded: false, ...(g.par ? { unitText: g.par } : {}) } } } : {};
    await mkdir(`dist/${o.chemin}`, { recursive: true });
    await writeFile(`dist/${o.chemin}index.html`, page({ chemin: o.chemin, titre: `${o.titre} · ${cfg.nom}`, description: o.description, hubs,
      extraHead: o.brouillon ? '<meta name="robots" content="noindex">\n' : '',
      corps: B => <o.Page B={B} pages={pagesBuilt} />,
      ld: [...ldBase,
        o.auteur  // a signed page (Vision.jsx): an Article by its author, not a Service
          ? { '@type': 'Article', '@id': `${url}#article`, headline: o.titre, description: o.description, inLanguage: cfg.langue, mainEntityOfPage: url, publisher: { '@id': ORG_ID }, image: `${URL0}/og.png`, author: { '@id': `${URL0}/#${o.auteur}` }, ...(o.essai ? { isBasedOn: o.essai } : {}) }
          : o.type ? { '@type': o.type, '@id': `${url}#page`, url, name: o.titre, description: o.description, inLanguage: cfg.langue, isPartOf: { '@id': `${URL0}/#site` }, about: { '@id': ORG_ID } }
          : { '@type': 'Service', '@id': `${url}#service`, name: o.fil, description: o.description, url, provider: { '@id': ORG_ID }, areaServed: cfg.zones.map(z => ({ '@type': 'AdministrativeArea', name: z })), ...prix },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: `${URL0}/` }, { '@type': 'ListItem', position: 2, name: o.fil, item: url }] }] }));
  }
  const fil = (type, c) => ({ '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${URL0}/` },
    { '@type': 'ListItem', position: 2, name: TYPES[type].hub, item: `${URL0}/${TYPES[type].url}/` },
    ...(c ? [{ '@type': 'ListItem', position: 3, name: c.titre, item: `${URL0}/${urlDe(c)}` }] : [])] });

  for (const [type, items] of Object.entries(tout)) {
    if (!items.length) continue;
    const hub = TYPES[type].url;
    await mkdir(`dist/${hub}`, { recursive: true });
    await writeFile(`dist/${hub}/index.html`, page({ chemin: `${hub}/`, titre: `${TYPES[type].hub} · ${cfg.nom}`, description: descriptionsHub[type], hubs,
      extraHead: publies(items).length ? '' : '<meta name="robots" content="noindex">\n',
      corps: () => <Hub type={type} items={items} auteurs={cfg.auteurs} dateFr={dateFr} iso={iso} pages={pagesBuilt} />,
      ld: [...ldBase, { '@type': type === 'blog' ? 'Blog' : 'CollectionPage', '@id': `${URL0}/${hub}/#page`, url: `${URL0}/${hub}/`, name: `${TYPES[type].hub} · ${cfg.nom}`, publisher: { '@id': ORG_ID }, inLanguage: cfg.langue }, fil(type)] }));

    for (const c of items) {
      const url = `${URL0}/${urlDe(c)}`, auteur = cfg.auteurs[c.auteur];
      if (type === 'metiers' && c.taches?.length) {
        // the tasks table goes right under the section about them (or first, if the body has no such section)
        const t = renderToStaticMarkup(<Taches taches={c.taches} />), m = c.html.match(/<h2[^>]*>Ce que l(?:'|&#39;|’)IA peut reprendre[\s\S]*?<\/h2>/);
        c.html = m ? c.html.replace(m[0], m[0] + t) : t + c.html;
      }
      const lies = ['formations', 'exemples'].includes(type)
        ? tout.metiers.filter(m => (type === 'formations' ? m.formation : m.exemple) === c.slug).map(m => ({ href: `../../${urlDe(m)}`, titre: `L'${m.titre.split(' : ')[0]}` }))
        : [];
      const principal = type === 'formations'
        ? { '@type': 'Course', '@id': `${url}#formation`, name: c.titre, description: c.description, inLanguage: cfg.langue, provider: { '@id': ORG_ID },
            hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'onsite', ...(c.duree ? { courseWorkload: c.duree } : {}) } }
        : { '@type': type === 'blog' ? 'BlogPosting' : 'Article', '@id': `${url}#article`, headline: c.titre, description: c.description, inLanguage: cfg.langue, mainEntityOfPage: url, publisher: { '@id': ORG_ID }, image: `${URL0}/og.png`,
            ...(c.date ? { datePublished: iso(c.date), dateModified: iso(c.maj || c.date) } : {}), ...(auteur ? { author: { '@id': `${URL0}/#${c.auteur}` } } : {}),
            ...(c.tags.length ? { keywords: c.tags.join(', ') } : {}), ...(c.metier ? { about: { '@type': 'Occupation', name: c.metier } } : {}), wordCount: c.mots };
      await mkdir(`dist/${urlDe(c)}`, { recursive: true });
      await writeFile(`dist/${urlDe(c)}index.html`, page({ chemin: urlDe(c), titre: `${c.titre} · ${cfg.nom}`, description: c.description, type: 'article', hubs,
        corps: () => <PageContenu type={type} c={c} auteur={auteur} offre={c.offre ? cfg.offres?.[c.offre] : null} detailPrix={c.offre === 'formation-intra' ? versOffres('href="../../formation-ia/#prix"').slice(6, -1) : null} liens={liensDe(c, tout, pagesBuilt)} lies={lies} dateFr={dateFr} iso={iso} />,
        extraHead: `${c.brouillon ? '<meta name="robots" content="noindex">\n' : ''}${c.date ? `<meta property="article:published_time" content="${iso(c.date)}">\n` : ''}${auteur ? `<meta name="author" content="${esc(auteur.nom)}">\n` : ''}`,
        ld: [...ldBase, principal, fil(type, c),
          ...(c.faq.length ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: c.faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.r } })) }] : [])] }));
    }
  }
  // trust pages (Pages.jsx) and the 404 page (served by Cloudflare's not_found_handling and the bun server)
  const simple = (chemin, titre, description, Corps, type) => page({ chemin, titre: `${titre} · ${cfg.nom}`, description, hubs, corps: B => <Corps B={B} cfg={cfg} pages={pagesBuilt} />,
    ld: [...ldBase, { '@type': type, '@id': `${URL0}/${chemin}#page`, url: `${URL0}/${chemin}`, name: titre, inLanguage: cfg.langue, isPartOf: { '@id': `${URL0}/#site` }, about: { '@id': ORG_ID } }] });
  for (const [chemin, titre, description, Corps, type] of [
    ['a-propos/', 'À propos', "Alcoria, conseil et formation IA près d'Avignon : ce que nous faisons, et qui sont ses deux fondateurs, Tom Andrieu et Gabriel Desbouis.", APropos, 'AboutPage'],
    ['contact/', 'Nous écrire', "Écrivez-nous par le formulaire ou par e-mail. Nous intervenons près d'Avignon, dans le Vaucluse, les Bouches-du-Rhône et le Gard.", Contact, 'ContactPage'],
    ['confidentialite/', 'Données personnelles et mentions légales', "Ce que le site d'Alcoria fait de vos données, et ses mentions légales.", Confidentialite, 'WebPage'],
  ]) {
    await mkdir(`dist/${chemin}`, { recursive: true });
    await writeFile(`dist/${chemin}index.html`, simple(chemin, titre, description, Corps, type));
  }
  await writeFile('dist/404.html', page({ chemin: '404.html', titre: `Page introuvable · ${cfg.nom}`, description: "Cette page n'existe pas.", hubs,
    extraHead: '<meta name="robots" content="noindex">\n', base: '/', corps: B => <Introuvable B={B} pages={pagesBuilt} />, ld: [] }).replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, ''));

  if (publies(tout.blog).length) await writeFile('dist/blog/rss.xml', rss(publies(tout.blog)));
  await writeFile('dist/sitemap.xml', sitemap(tout));
  await writeFile('dist/robots.txt', robots());
  await writeFile('dist/llms.txt', llms(tout));
  // for agents: each page in Markdown next to its HTML (index.md), the .well-known files, the headers
  for (const f of await pagesHtml('dist')) if (!f.endsWith('404.html')) await writeFile(f.replace(/\.html$/, '.md'), pageVersMarkdown(await readFile(f, 'utf8')));
  for (const [f, contenu] of Object.entries(await fichiersAgents(cfg))) { await mkdir(path.dirname(`dist/${f}`), { recursive: true }); await writeFile(`dist/${f}`, contenu); }
  await writeFile('dist/_headers', fichierHeaders());
  if (inconnus.size) console.warn(`voisins sans page (aucun lien rendu) : ${[...inconnus].join(', ')}`);
  console.log(`pages: accueil + ${offres.length} offre(s) + ${Object.entries(tout).map(([t, l]) => `${l.length} ${t}`).join(', ')}${DRAFTS ? ' (brouillons compris)' : ''}`);
}

// ---------- assets ----------
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await Bun.write('dist/demo/outil/icones.svg', await plancheIcones(ICONES_OUTIL));
await pages();

// JS bundles: three.js loads from scenes3d.js, React from contact.js, each only when needed (fonts sit in public/f)
async function assets() {
  const r = await Bun.build({
    entrypoints: ['src/js/main.js', 'src/js/scenes3d.js', 'src/js/contact.js'], outdir: 'dist/js', naming: '[name].js',
    minify: !WATCH, format: 'esm', target: 'browser', splitting: false, external: ['*/scenes3d.js', '*/contact.js'],
    define: { 'process.env.NODE_ENV': JSON.stringify(WATCH ? 'development' : 'production') },
  });
  if (!r.success) { for (const l of r.logs) console.error(l); throw new Error('build JS'); }
  await mkdir('dist/css', { recursive: true });
  const tw = Bun.spawnSync(['bun', 'x', 'tailwindcss', '-i', 'src/css/ui.css', ...(WATCH ? [] : ['--minify'])], { stderr: 'pipe' });
  if (!tw.success) throw new Error(`tailwind: ${tw.stderr}`);
  const feuilles = ['src/css/style.css', ...(await readdir('src/css/pages')).filter(n => n.endsWith('.css')).sort().map(n => `src/css/pages/${n}`)];
  const css = await Promise.all(feuilles.map(f => readFile(f, 'utf8')));
  await writeFile('dist/css/style.css', [...css, tw.stdout].join('\n'));
}
await assets();

// Speed (Lighthouse and field Core Web Vitals, 5 December 2026): the stylesheet is written into each page (one
// round trip less before the first paint), minified and cut down to the rules that page can use
// (tools/vitesse.js), and the poster of the first scene, the largest image of the first screen, is preloaded
// with a high priority. The CSS file stays in dist/ for the preview and for anyone who links it.
function enLigne(html, css) {
  html = html.replace(/<link rel="stylesheet" href="([^"]*)css\/style\.css">/, (_, B) => `<style>${css.replace(/url\(\.\.\//g, `url(${B}`)}</style>`);
  const [, poster, format] = html.match(/class="scene"[^>]*style="background-image:url\(([^)]+)\)(?:;--pf:url\(([^)]+)\))?"/) || [];
  if (!poster) return html;
  // a slot with a format shows another poster on a computer (src/js/formats.js): each screen preloads only its own
  const liens = format
    ? `<link rel="preload" href="${poster}" as="image" fetchpriority="high" media="(max-width: 900px)">\n<link rel="preload" href="${format}" as="image" fetchpriority="high" media="(min-width: 901px)">`
    : `<link rel="preload" href="${poster}" as="image" fetchpriority="high">`;
  return html.replace('<link rel="preload"', `${liens}\n<link rel="preload"`);
}

// Versioned URLs: every font, image, video and script is linked with ?v=<hash of its content>
// (tools/vitesse.js), so public/_headers can cache them for a year: a phone never keeps an old file after a
// release (Gabriel's iPhone, 5 December 2026: the PR 8 fix did not reach it under a fixed name).
async function versions() {
  const h = async f => new Bun.CryptoHasher('sha256').update(await readFile(f)).digest('hex').slice(0, 10);
  let main = await readFile('dist/js/main.js', 'utf8');
  for (const n of ['scenes3d', 'contact']) main = main.replaceAll(`./${n}.js`, `./${n}.js?v=${await h(`dist/js/${n}.js`)}`);
  await writeFile('dist/js/main.js', main);
  const css = await versionner(await minifier('dist/css/style.css'), 'dist');
  await writeFile('dist/css/style.css', css);
  const vCss = await h('dist/css/style.css');
  const scripts = await Promise.all(['main', 'scenes3d', 'contact'].map(n => readFile(`dist/js/${n}.js`, 'utf8')));
  // the frise of public/schema-donnees/ drawn on the slide of the audit example: its data, script and styles get
  // the same hashed addresses
  const sd = 'dist/schema-donnees/schema.js', sdJs = await readFile(sd, 'utf8');
  if (!sdJs.includes("'donnees.json'")) throw new Error('schema-donnees/schema.js ne charge plus donnees.json');
  await writeFile(sd, sdJs.replace("'donnees.json'", `'donnees.json?v=${await h('dist/schema-donnees/donnees.json')}'`));
  const vSchema = { js: await h(sd), css: await h('dist/schema-donnees/schema.css') };
  const schema = t => t.replace(/(schema-donnees\/schema\.(js|css))"/g, (_, f, ext) => `${f}?v=${vSchema[ext]}"`);
  for (const f of await pagesHtml('dist')) {
    const t = await readFile(f, 'utf8');
    const page = enLigne(t, elaguer(css, motsDe(t, ...scripts))).replace(/(href="[^"]*css\/style\.css)"/g, `$1?v=${vCss}"`);
    await writeFile(f, schema(await versionner(page, 'dist')));
  }
  const vIcone = await h('dist/favicon.svg');
  for (const f of (await readdir('dist/demo', { recursive: true })).filter(n => n.endsWith('.html')).map(n => path.join('dist/demo', n))) {
    await writeFile(f, schema((await readFile(f, 'utf8')).replaceAll('href="/favicon.svg"', `href="/favicon.svg?v=${vIcone}"`)));
  }
}
if (!WATCH) await versions();

if (WATCH) {
  const refaire = f => () => f().catch(e => console.error(e.message));
  fsWatch('src/js', { recursive: true }, refaire(assets));
  fsWatch('src/css', { recursive: true }, refaire(assets));
  fsWatch('src/3d', { recursive: true }, refaire(assets));
  fsWatch('src/app', { recursive: true }, refaire(assets));   // Tailwind classes; the pages need a restart (bun --watch does it)
  for (const d of ['content']) fsWatch(d, { recursive: true }, refaire(pages));
  const srv = Bun.serve({ port: 8080, async fetch(req) {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = Bun.file(path.join('dist', path.normalize(p).replace(/^(\.\.[/\\])+/, '')));
    return (await f.exists()) ? new Response(f) : new Response('404', { status: 404 });
  } });
  console.log(`http://localhost:${srv.port}`);
}
