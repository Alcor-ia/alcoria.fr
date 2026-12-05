// A built page as Markdown, for agents that send `Accept: text/markdown` (apps/serveur/agents.js serves it).
// Reads the HTML the build itself writes, so it only knows our own tags: the <main> of the page becomes
// headings, paragraphs, lists, links (absolute), tables and the facts lists; scenes, buttons, forms and
// decorative parts (aria-hidden) are left out. Title, description and address go in a YAML header.
const VIDES = new Set(['br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'wbr', 'col', 'area', 'track']);
const SAUTES = new Set(['script', 'style', 'svg', 'canvas', 'video', 'audio', 'noscript', 'button', 'form', 'template', 'select', 'textarea', 'iframe', 'picture']);
const BLOCS = new Set(['p', 'div', 'section', 'header', 'footer', 'article', 'aside', 'nav', 'figure', 'figcaption', 'blockquote', 'main', 'dl', 'table']);

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', hellip: '…', mdash: '—', ndash: '–', laquo: '«', raquo: '»', eacute: 'é' };
export const decoder = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITES[e.toLowerCase()] ?? m);
const attr = (a, nom) => { const m = a.match(new RegExp(`\\b${nom}="([^"]*)"`)); return m ? decoder(m[1]) : null; };
const yaml = s => JSON.stringify(s);   // a JSON string is a valid YAML scalar

export function htmlVersMarkdown(html, base) {
  const abs = h => { try { return new URL(h, base).href; } catch { return h; } };
  let out = '';
  const pile = [];          // open elements: { tag, saute, ... }
  const listes = [];        // open lists: { ordonnee, n }
  const liens = [];         // open links: { href, debut }
  let saute = 0, enTete = false, cellules = 0, fermeGras = false;
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const [, ferme, nomBrut, attrs = '', auto, txt] = m;
    if (txt !== undefined) {
      if (saute) continue;
      const t = decoder(txt).replace(/\s+/g, ' ');
      out += /\*\*$/.test(out) && !/\*\*\*\*$/.test(out) && /^\w/.test(t) && fermeGras ? ' ' + t : t;
      fermeGras = false;
      continue;
    }
    if (!nomBrut) continue;
    const tag = nomBrut.toLowerCase();
    if (!ferme) {
      const cache = SAUTES.has(tag) || /aria-hidden="true"/.test(attrs) || /\bhidden\b/.test(attr(attrs, 'class') || '') || /\shidden(\s|=|$)/.test(attrs) || /\bpopover=/.test(attrs);
      if (VIDES.has(tag) || auto) { if (!saute && tag === 'br') out += '\n'; continue; }
      pile.push({ tag, cache });
      if (cache) { saute++; continue; }
      if (saute) continue;
      if (/^h[1-6]$/.test(tag)) out += `\n\n${'#'.repeat(+tag[1])} `;
      else if (tag === 'ul' || tag === 'ol') { out += '\n\n'; listes.push({ ordonnee: tag === 'ol', n: 0 }); }
      else if (tag === 'li') { const l = listes.at(-1); out += `\n${'  '.repeat(Math.max(0, listes.length - 1))}${l?.ordonnee ? `${++l.n}.` : '-'} `; }
      else if (tag === 'a') liens.push({ href: attr(attrs, 'href'), debut: out.length });
      else if (tag === 'strong' || tag === 'b') out += '**';
      else if (tag === 'em' || tag === 'i') out += '_';
      else if (tag === 'code') out += '`';
      else if (tag === 'dt') out += '\n- **';
      else if (tag === 'dd') out += ' ';
      else if (tag === 'thead') enTete = true;
      else if (tag === 'tr') { out += '\n| '; cellules = 0; }
      else if (BLOCS.has(tag)) out += '\n\n';
      continue;
    }
    // closing tag: pop to the matching element
    let i = pile.length - 1;
    while (i >= 0 && pile[i].tag !== tag) i--;
    if (i < 0) continue;
    const ouverts = pile.splice(i);
    const el = ouverts[0];
    const sautes = ouverts.filter(o => o.cache).length;
    if (el.cache) { saute -= sautes; continue; }
    saute -= sautes;
    if (saute) continue;
    if (/^h[1-6]$/.test(tag)) out += '\n\n';
    else if (tag === 'ul' || tag === 'ol') { listes.pop(); out += '\n\n'; }
    else if (tag === 'a') {
      const l = liens.pop();
      if (!l) continue;
      const dedans = out.slice(l.debut);
      if (!l.href || !dedans.trim()) continue;
      const cible = abs(l.href);
      if (dedans.includes('\n')) {
        // a link around a block (a list of articles): the link goes on its first heading or line
        const lignes = dedans.split('\n');
        const k = lignes.findIndex(x => x.trim());
        const t = lignes[k].match(/^(\s*(?:#+ |- |\d+\. )?)(.*)$/);
        lignes[k] = `${t[1]}[${t[2].trim()}](${cible})`;
        out = out.slice(0, l.debut) + lignes.join('\n');
      } else out = out.slice(0, l.debut) + `[${dedans.trim()}](${cible})`;
    }
    else if (tag === 'strong' || tag === 'b') { out = out.endsWith('**') ? out.slice(0, -2) : out.replace(/\s+$/, '') + '**'; fermeGras = true; }
    else if (tag === 'em' || tag === 'i') out = out.endsWith('_') ? out.slice(0, -1) : out.replace(/\s+$/, '') + '_';
    else if (tag === 'code') out += '`';
    else if (tag === 'dt') out = out.replace(/\s+$/, '') + '** :';
    else if (tag === 'th' || tag === 'td') { out = out.replace(/\s+$/, '') + ' | '; cellules++; }
    else if (tag === 'tr') { out = out.replace(/\s+$/, ''); if (enTete) out += '\n|' + ' --- |'.repeat(cellules); }
    else if (tag === 'thead') enTete = false;
    else if (BLOCS.has(tag)) out += '\n\n';
  }
  return out.split('\n').map(l => l.replace(/[ \t]+$/, '').replace(/^ +(?![-\d])/, '').replace(/^ (?=[-\d])/, ''))
    .join('\n').replace(/\*\*\s*\*\*/g, '')
    // a list item that starts with a block: its marker joins the heading or the first line
    .replace(/^(\d+\.|-)[ \t]*\n\n+(#+) /gm, (_, m, h) => `${h} ${m === '-' ? '' : m + ' '}`)
    .replace(/^(\d+\.|-)[ \t]*\n\n+/gm, '$1 ')
    .replace(/([^\n])\n(#+ )/g, '$1\n\n$2')
    .replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// a whole page of the build -> Markdown (only its <main>)
export function pageVersMarkdown(html) {
  const titre = decoder(html.match(/<title>([^<]*)<\/title>/)?.[1] || '');
  const description = decoder(html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '');
  const url = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || '';
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] || html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] || '';
  return `---\ntitle: ${yaml(titre)}\ndescription: ${yaml(description)}\n${url ? `url: ${url}\n` : ''}---\n\n${htmlVersMarkdown(main, url || 'https://alcoria.fr/')}`;
}
