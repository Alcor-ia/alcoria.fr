// Every place of the repo that shows the logo must be listed in .claude/rules/marque.md, so that a new logo
// is changed everywhere (Tom, 6 December 2026). A file is covered when marque.md names it, or names one of
// its folders with a trailing slash.
import { test, expect } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const racine = path.join(import.meta.dir, '..', '..', '..');
const regle = readFileSync(path.join(racine, '.claude', 'rules', 'marque.md'), 'utf8');
const listes = [...regle.matchAll(/`([^`\s]+)`/g)].map(m => m[1]);
const couvert = f => listes.some(l => l === f || (l.endsWith('/') && f.startsWith(l)));

// the symbol (core 3D modules, the SVG #alc), the favicon and share image, the lockup and the brand font
const SIGNE = /core\/(logo|fused|solid|flocage|brand|fx|materials)\.js|#alc\b|favicon\.svg|og\.png|--f-marque|\.lockup\b/;
const IGNORE = new Set(['node_modules', 'dist', 'lib', '.git', '.rendu']);   // .rendu: temporary pages of the render tools, ignored by git

function fichiers(dir) {
  return readdirSync(dir).flatMap(n => {
    if (IGNORE.has(n)) return [];
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? fichiers(p) : [path.relative(racine, p).split(path.sep).join('/')];
  });
}

test('chaque fichier qui montre le symbole figure dans .claude/rules/marque.md', () => {
  const code = fichiers(path.join(racine, 'apps'))
    .filter(f => /\.(jsx?|css|jsonc?|svg)$/.test(f) && !f.endsWith('.test.js'))
    .filter(f => SIGNE.test(readFileSync(path.join(racine, f), 'utf8')));
  // every image at the root of public/ (favicon, share image, icons to come)
  const images = readdirSync(path.join(racine, 'apps/site/public')).filter(n => /\.(svg|png|jpe?g|webp|avif|ico|webmanifest)$/.test(n)).map(n => `apps/site/public/${n}`);
  const oublies = [...code, ...images].filter(f => !couvert(f));
  expect(oublies).toEqual([]);
});

test('le favicon reprend le tracé exact du symbole de Symbole.jsx', () => {
  const trace = s => s.match(/ d="([^"]+)"/)[1];
  const favicon = readFileSync(path.join(racine, 'apps/site/public/favicon.svg'), 'utf8');
  const symbole = readFileSync(path.join(racine, 'apps/site/src/app/Symbole.jsx'), 'utf8');
  expect(trace(favicon)).toBe(trace(symbole));
});

test('les chemins cités dans .claude/rules/marque.md existent', () => {
  const absents = listes.filter(l => /^(apps|\.claude)\//.test(l) && !l.includes('*'))
    .filter(l => { try { statSync(path.join(racine, l)); return false; } catch { return true; } });
  expect(absents).toEqual([]);
});

const PALES_SEPAREES = /\b(createLogo|bladeGeometry|bladeShape|createFusedLogo|splitPolygons)\b/;
test('le symbole en 3D est toujours fusionné, jamais en pales séparées', () => {
  const code = fichiers(path.join(racine, 'apps')).filter(f => /\.(jsx?|html)$/.test(f) && !f.endsWith('.test.js'));
  expect(code.filter(f => PALES_SEPAREES.test(readFileSync(path.join(racine, f), 'utf8')))).toEqual([]);
  expect(readFileSync(path.join(racine, 'apps/site/public/demo/audit/js/symbole3d.js'), 'utf8')).toContain('polygonClipping.union(');
});
