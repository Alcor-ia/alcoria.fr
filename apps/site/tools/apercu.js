// Prepares the claude.ai preview from the real build: dist/apercu.html is dist/index.html without the
// document shell (the artifact host adds it) and without what only makes sense on alcoria.fr (canonical,
// Open Graph, JSON-LD, RSS). The other files are published as they are in dist/.
// bun run apercu  ->  dist/apercu.html + dist/apercu-fichiers.json (map for the publish call)
// Content pages (drafts included) are published as their own pages; a folder link (`blog/`, `../../#contact`)
// becomes a link to its index.html, since the artifact host does not resolve folders.
// Public sharing of an artifact only accepts JPEG, PNG, GIF, WebP, MP4, WebM, MP3 and WAV as media: the SVG
// favicon, the manifest and the server files stay out.
import fs from 'node:fs'; import path from 'node:path';
const sansIcones = h => h.replace(/<link rel="(icon|manifest)"[^>]*>\n?/g, '');
const versIndex = h => sansIcones(h).replace(/src="([^"#:]*demo\/[\w-]+\/)([?#][^"]*)?"/g, 'src="$1index.html$2"').replace(/href="(?![a-z]+:|#|\/)([^"#]*\/|\.\.?)?(#[^"]*)?"/g, (m, d = '', a = '') =>
  d || a ? `href="${d === '.' || d === '..' ? d + '/' : d}index.html${a}"` : m);
const html = versIndex(fs.readFileSync('dist/index.html', 'utf8'));
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1];
const garde = head.split('\n').map(l => l.trim()).filter(l => l &&
  !/^<meta charset|^<meta name="viewport"|^<title>|rel="icon"|rel="manifest"|rel="canonical"|property="og:|name="twitter:|application\/ld\+json|rel="alternate"/.test(l));
// JSON-LD can span several lines: drop any leftover block
const tete = garde.join('\n').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
const page = `<title>Landing Alcoria</title>\n<meta name="claude:search" content="Aperçu du site d'Alcoria, conseil et formation IA près d'Avignon. On y parcourt l'accueil et les pages de l'offre : audit, formation, outils sur mesure, agent, rapport mensuel et données, avec l'exemple de rapport d'audit et la démo d'un éditeur de rapports. Page claire, titres en Sora, frises et schémas qui se dessinent au défilement.">\n<meta name="claude:viewport-fit-sides" content="cover">\n${tete}\n${body.trim()}\n`;
fs.writeFileSync('dist/apercu.html', page);
const fichiers = {};
const parcours = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, f.name);
  if (/\.(svg|webmanifest|LICENSE)$|^_headers$/.test(f.name) || f.name === '.well-known') continue;
  if (f.name === '404.html') fs.writeFileSync(p, sansIcones(fs.readFileSync(p, 'utf8')));
  if (f.isDirectory()) parcours(p);
  else if (f.name === 'index.html' && d !== 'dist') { fs.writeFileSync(p, versIndex(fs.readFileSync(p, 'utf8'))); fichiers[path.relative('dist', p)] = p; }
  else if (!/^(index|apercu)\.html$|apercu-fichiers\.json$|\.(txt|xml)$|og\.png$/.test(f.name) || d !== 'dist') fichiers[path.relative('dist', p)] = p;
} };
parcours('dist');
fs.writeFileSync('dist/apercu-fichiers.json', JSON.stringify(fichiers, null, 1));
console.log(`dist/apercu.html (${(page.length / 1024).toFixed(0)} ko), ${Object.keys(fichiers).length} fichiers`);
