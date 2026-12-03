// Build: src/ + content/ + public/ -> dist/ (static files for any web server: nginx, Caddy...).
//   bun run build              one build
//   bun run dev                rebuild on change + local server on http://localhost:8080
//   bun run build --drafts     also builds articles marked `brouillon: true`
// Bun only (no npm, no esbuild): Bun.build bundles the JS, Bun.YAML reads the article front matter.
// Pages: src/pages/accueil.html -> /index.html ; content/blog/*.md -> /blog/<slug>/index.html,
// /blog/index.html, /blog/rss.xml. SEO files: sitemap.xml, robots.txt, llms.txt, JSON-LD on every page.
// All internal links are relative ({{B}} = path back to the root), so dist/ also works from a sub-folder.
import { cp, rm, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { watch as fsWatch } from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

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
const personne = k => ({ '@type': 'Person', '@id': `${URL0}/#${k}`, name: cfg.auteurs[k].nom, jobTitle: cfg.auteurs[k].role, worksFor: { '@id': ORG_ID }, sameAs: [cfg.auteurs[k].linkedin] });
const organisation = () => ({
  '@type': 'ProfessionalService', '@id': ORG_ID, name: cfg.nom, url: `${URL0}/`, description: cfg.resume,
  logo: `${URL0}/favicon.svg`, image: `${URL0}/og.png`,
  address: { '@type': 'PostalAddress', addressLocality: cfg.ville, addressRegion: cfg.region, addressCountry: cfg.pays },
  areaServed: cfg.zones.map(z => ({ '@type': 'AdministrativeArea', name: z })),
  founder: Object.keys(cfg.auteurs).map(k => ({ '@id': `${URL0}/#${k}` })),
  knowsAbout: ['Intelligence artificielle', 'Automatisation', 'Formation IA', 'Claude Code', 'Mistral', 'IA souveraine'],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Prestations', itemListElement: cfg.prestations.map(p => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: p.nom, description: p.description }, ...(p.prixMin ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: p.prixMin, priceCurrency: 'EUR', valueAddedTaxIncluded: false }, description: p.prix } : {}) })) },
});

// ---------- page shell ----------
const partials = {};
for (const f of ['symbole', 'nav', 'pied']) partials[f] = await readFile(`src/partials/${f}.html`, 'utf8');

function page({ chemin, titre, description, corps, type = 'website', ld = [], extraHead = '', nbArticles }) {
  const depth = chemin.split('/').filter(Boolean).length;
  const B = depth ? '../'.repeat(depth) : '';
  const canon = `${URL0}/${chemin}`;
  const lienBlog = nbArticles ? `<a class="nav-lien" href="${B}blog/">Blog</a>` : '';
  const lienBlogPied = nbArticles ? `\n      <a href="${B}blog/">Blog</a>` : '';
  const fill = s => s.replaceAll('{{B}}', B).replaceAll('{{LIEN_BLOG}}', lienBlog).replaceAll('{{LIEN_BLOG_PIED}}', lienBlogPied);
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
<meta property="og:image" content="${URL0}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${B}favicon.svg" type="image/svg+xml">
${nbArticles ? `<link rel="alternate" type="application/rss+xml" title="Blog Alcoria" href="${B}blog/rss.xml">\n` : ''}<link rel="preload" href="${B}f/red-hat-display-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${B}f/red-hat-text-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${B}css/style.css">
<script type="module" src="${B}js/main.js"></script>
${extraHead}${jsonld({ '@context': 'https://schema.org', '@graph': ld })}
</head>
<body>
${fill(partials.symbole)}${fill(partials.nav)}
${fill(corps)}${fill(partials.pied)}</body>
</html>
`;
}

// ---------- blog ----------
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

async function lireArticles() {
  let files = [];
  try { files = (await readdir('content/blog')).filter(f => f.endsWith('.md') && !f.startsWith('_')); } catch {}
  const out = [];
  for (const f of files) {
    const { data, content } = frontMatter(await readFile(path.join('content/blog', f), 'utf8'));
    if (data.brouillon && !DRAFTS) continue;
    for (const k of ['titre', 'description', 'date', 'auteur']) if (!data[k]) throw new Error(`${f}: champ "${k}" manquant`);
    if (!cfg.auteurs[data.auteur]) throw new Error(`${f}: auteur "${data.auteur}" inconnu (tom ou gabriel)`);
    const slug = data.slug || slugify(f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''));
    const html = marked.parse(content);
    const mots = content.split(/\s+/).filter(Boolean).length;
    out.push({ ...data, slug, html, mots, faq: faq(content), minutes: Math.max(1, Math.round(mots / 220)), tags: data.tags || [] });
  }
  return out.sort((a, b) => new Date(b.date) - new Date(a.date));
}

const vueArticle = a => {
  const au = cfg.auteurs[a.auteur];
  return `<main class="article-page">
  <article class="wrap article">
    <nav class="fil" aria-label="Fil d'Ariane"><a href="{{B}}">Accueil</a> / <a href="{{B}}blog/">Blog</a></nav>
    <header class="article-tete">
      <h1>${esc(a.titre)}</h1>
      <p class="article-meta"><a href="${au.linkedin}" rel="author noopener">${esc(au.nom)}</a> · <time datetime="${iso(a.date)}">${dateFr(a.date)}</time>${a.maj ? ` · mis à jour le <time datetime="${iso(a.maj)}">${dateFr(a.maj)}</time>` : ''} · ${a.minutes} min</p>
    </header>
    <div class="prose">
${a.html}
    </div>
    <footer class="article-fin">
      <p>Vous voulez savoir ce que ça donnerait chez vous&nbsp;?</p>
      <a class="btn or" href="{{B}}#contact">Écrire à Tom et Gabriel <span class="fl" aria-hidden="true">→</span></a>
    </footer>
  </article>
</main>
`;
};

const vueIndex = articles => `<main class="article-page">
  <div class="wrap blog">
    <h1 class="h2">Blog</h1>
    ${articles.length ? `<ol class="blog-liste">
${articles.map(a => `      <li><a href="{{B}}blog/${a.slug}/"><h2>${esc(a.titre)}</h2><p>${esc(a.description)}</p><span class="article-meta">${esc(cfg.auteurs[a.auteur].nom)} · <time datetime="${iso(a.date)}">${dateFr(a.date)}</time></span></a></li>`).join('\n')}
    </ol>` : '<p class="grand">Les premiers articles arrivent.</p>'}
  </div>
</main>
`;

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

const llms = articles => `# ${cfg.nom}

> ${cfg.resume}

Basée à ${cfg.ville} (${cfg.departement}). Intervient en ${cfg.zones.join(', ')}.

## Prestations
${cfg.prestations.map(p => `- **${p.nom}** : ${p.description}${p.prix ? ` Prix : ${p.prix}.` : ''}`).join('\n')}

## Fondateurs
${Object.values(cfg.auteurs).map(a => `- ${a.nom}, ${a.role} : ${a.linkedin}`).join('\n')}

## Pages
- [Accueil](${URL0}/) : présentation, audit, prestations, prix, contact
${articles.length ? `- [Blog](${URL0}/blog/)\n${articles.map(a => `- [${a.titre}](${URL0}/blog/${a.slug}/) : ${a.description}`).join('\n')}` : ''}
`;

const sitemap = articles => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${URL0}/</loc></url>
${articles.length ? `<url><loc>${URL0}/blog/</loc><lastmod>${iso(articles[0].maj || articles[0].date)}</lastmod></url>\n` : ''}${articles.map(a => `<url><loc>${URL0}/blog/${a.slug}/</loc><lastmod>${iso(a.maj || a.date)}</lastmod></url>`).join('\n')}
</urlset>
`;

const robots = () => `User-agent: *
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

async function pages() {
  const articles = await lireArticles();
  const n = articles.length;
  const ldBase = [organisation(), ...Object.keys(cfg.auteurs).map(personne), { '@type': 'WebSite', '@id': `${URL0}/#site`, url: `${URL0}/`, name: cfg.nom, inLanguage: cfg.langue, publisher: { '@id': ORG_ID } }];
  await writeFile('dist/index.html', page({ chemin: '', titre: cfg.titre, description: cfg.description, corps: await readFile('src/pages/accueil.html', 'utf8'), ld: ldBase, nbArticles: n }));
  if (n) {
    await mkdir('dist/blog', { recursive: true });
    await writeFile('dist/blog/index.html', page({ chemin: 'blog/', titre: `Blog · ${cfg.nom}`, description: `Articles de Tom Andrieu et Gabriel Desbouis sur l'IA en entreprise.`, corps: vueIndex(articles), nbArticles: n,
      ld: [...ldBase, { '@type': 'Blog', '@id': `${URL0}/blog/#blog`, url: `${URL0}/blog/`, name: `Blog ${cfg.nom}`, publisher: { '@id': ORG_ID }, inLanguage: cfg.langue }] }));
    for (const a of articles) {
      await mkdir(`dist/blog/${a.slug}`, { recursive: true });
      const url = `${URL0}/blog/${a.slug}/`;
      await writeFile(`dist/blog/${a.slug}/index.html`, page({ chemin: `blog/${a.slug}/`, titre: `${a.titre} · ${cfg.nom}`, description: a.description, type: 'article', corps: vueArticle(a), nbArticles: n,
        extraHead: `${a.brouillon ? '<meta name="robots" content="noindex">\n' : ''}<meta property="article:published_time" content="${iso(a.date)}">\n<meta name="author" content="${esc(cfg.auteurs[a.auteur].nom)}">\n`,
        ld: [...ldBase,
          { '@type': 'BlogPosting', '@id': `${url}#article`, headline: a.titre, description: a.description, datePublished: iso(a.date), dateModified: iso(a.maj || a.date), inLanguage: cfg.langue, wordCount: a.mots, keywords: a.tags.join(', '), mainEntityOfPage: url, author: { '@id': `${URL0}/#${a.auteur}` }, publisher: { '@id': ORG_ID }, image: `${URL0}/og.png` },
          { '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${URL0}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${URL0}/blog/` },
            { '@type': 'ListItem', position: 3, name: a.titre, item: url }] },
          ...(a.faq.length ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: a.faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.r } })) }] : [])] }));
    }
    await writeFile('dist/blog/rss.xml', rss(articles));
  }
  await writeFile('dist/sitemap.xml', sitemap(articles));
  await writeFile('dist/robots.txt', robots());
  await writeFile('dist/llms.txt', llms(articles));
  console.log(`pages: accueil + ${n} article(s)`);
}

// ---------- assets ----------
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await pages();

// JS bundles (three.js only loads on desktop, from scenes3d.js); the CSS is copied as is (fonts sit in public/f)
async function assets() {
  const r = await Bun.build({
    entrypoints: ['src/js/main.js', 'src/js/scenes3d.js'], outdir: 'dist/js', naming: '[name].[ext]',
    minify: !WATCH, format: 'esm', target: 'browser', splitting: false, external: ['./scenes3d.js'],
  });
  if (!r.success) { for (const l of r.logs) console.error(l); throw new Error('build JS'); }
  await mkdir('dist/css', { recursive: true });
  await cp('src/css/style.css', 'dist/css/style.css');
}
await assets();

if (WATCH) {
  const refaire = f => () => f().catch(e => console.error(e.message));
  fsWatch('src/js', { recursive: true }, refaire(assets));
  fsWatch('src/css', { recursive: true }, refaire(assets));
  fsWatch('src/3d', { recursive: true }, refaire(assets));
  for (const d of ['src/pages', 'src/partials', 'content/blog']) fsWatch(d, { recursive: true }, refaire(pages));
  const srv = Bun.serve({ port: 8080, async fetch(req) {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = Bun.file(path.join('dist', path.normalize(p).replace(/^(\.\.[/\\])+/, '')));
    return (await f.exists()) ? new Response(f) : new Response('404', { status: 404 });
  } });
  console.log(`http://localhost:${srv.port}`);
}
