// Speed helpers for the build (PageSpeed mobile, 5 December 2026), used by build.js after the pages are written.
// - minifier(css): the stylesheet minified by Bun (PageSpeed: "Minify CSS").
// - elaguer(css, mots): keeps only the rules a page can use (PageSpeed: "Reduce unused CSS"). The stylesheet is
//   written into every page, and each page used about a third of it. A rule stays when every class and id of
//   its selector appears in the page or in the site's scripts (classes that main.js, ui.js... add later), so
//   nothing a script shows can lose its style. @font-face, @keyframes, @property stay as they are.
// - versionner(texte, dist): adds ?v=<hash of the file> to every link to a font, image, video or script, so
//   these files can be cached for a year (PageSpeed: "Use efficient cache lifetimes", public/_headers): a new
//   file gets a new address.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export async function minifier(fichier) {
  const r = await Bun.build({ entrypoints: [fichier], minify: true, external: ['*.woff2', '*.webp', '*.svg', '*.png', '*.avif'] });
  if (!r.success) throw new Error(`CSS: ${r.logs.join('\n')}`);
  return r.outputs[0].text();
}

// the words a page and the scripts may use as class names or ids
export function motsDe(...textes) {
  const mots = new Set();
  for (const t of textes) for (const m of t.matchAll(/[A-Za-z_][\w:/.[\]%-]*/g)) {
    mots.add(m[0]);
    for (const p of m[0].split(/[^\w-]+/)) if (p) mots.add(p);
  }
  return mots;
}

// splits a block of CSS into its top-level items: [prelude, body] for a block, [statement] for "@import ...;"
function items(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    let j = i, prof = 0, chaine = null;
    for (; j < css.length; j++) {
      const c = css[j];
      if (chaine) { if (c === '\\') j++; else if (c === chaine) chaine = null; continue; }
      if (c === '"' || c === "'") chaine = c;
      else if (c === '(') prof++;
      else if (c === ')') prof--;
      else if (prof === 0 && (c === '{' || c === ';')) break;
    }
    if (j >= css.length) { if (css.slice(i).trim()) out.push([css.slice(i)]); break; }
    if (css[j] === ';') { out.push([css.slice(i, j + 1)]); i = j + 1; continue; }
    // matching closing brace
    let k = j + 1, n = 1; chaine = null;
    for (; k < css.length && n; k++) {
      const c = css[k];
      if (chaine) { if (c === '\\') k++; else if (c === chaine) chaine = null; continue; }
      if (c === '"' || c === "'") chaine = c;
      else if (c === '{') n++;
      else if (c === '}') n--;
    }
    out.push([css.slice(i, j), css.slice(j + 1, k - 1)]);
    i = k;
  }
  return out;
}

// the commas of a selector list that are not inside parentheses
function selecteurs(prelude) {
  const out = []; let prof = 0, debut = 0;
  for (let i = 0; i < prelude.length; i++) {
    const c = prelude[i];
    if (c === '\\') { i++; continue; }
    if (c === '(' || c === '[') prof++;
    else if (c === ')' || c === ']') prof--;
    else if (c === ',' && !prof) { out.push(prelude.slice(debut, i)); debut = i + 1; }
  }
  out.push(prelude.slice(debut));
  return out;
}

// what a selector needs: its classes and ids, outside :not(), :is(), :where(), :has() (any of those may match)
function besoins(sel) {
  let s = sel, avant;
  do { avant = s; s = s.replace(/:[\w-]+\((?:[^()]|\([^()]*\))*\)/g, ''); } while (s !== avant);
  s = s.replace(/\[[^\]]*\]/g, '');
  return [...s.matchAll(/[.#]((?:\\.|[\w-])+)/g)].map(m => m[1].replace(/\\(.)/g, '$1'));
}

export function elaguer(css, mots) {
  let out = '';
  for (const [prelude, corps] of items(css)) {
    if (corps === undefined) { out += prelude; continue; }
    const p = prelude.trim();
    if (/^@(media|supports|layer|container)\b/.test(p)) {
      const dedans = elaguer(corps, mots);
      if (dedans) out += `${prelude}{${dedans}}`;
      continue;
    }
    if (p.startsWith('@') || corps.includes('{')) { out += `${prelude}{${corps}}`; continue; }
    if (selecteurs(p).some(s => besoins(s).every(m => mots.has(m)))) out += `${prelude}{${corps}}`;
  }
  return out;
}

// every relative link to a file of f/, p/, v/, a/, js/ or the favicon gets ?v=<hash>
const LIEN = /((?:\.\.\/)*)((?:f|p|v|a|js)\/[\w.-]+\.(?:woff2|webp|mp4|avif|png|js)|favicon\.svg)(?![\w.?-])/g;
const empreintes = new Map();
export async function versionner(texte, dist) {
  const fichiers = new Set([...texte.matchAll(LIEN)].map(m => m[2]));
  for (const f of fichiers) if (!empreintes.has(f)) {
    try { empreintes.set(f, new Bun.CryptoHasher('sha256').update(await readFile(path.join(dist, f))).digest('hex').slice(0, 10)); }
    catch { empreintes.set(f, null); }
  }
  return texte.replace(LIEN, (tout, B, f) => empreintes.get(f) ? `${B}${f}?v=${empreintes.get(f)}` : tout);
}
