import { test, expect } from 'bun:test';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const dossier = path.join(import.meta.dir, '..', 'src', 'css');
const fichiers = ['style.css', 'ui.css', ...readdirSync(path.join(dossier, 'pages')).map(f => `pages/${f}`)];

test('les plafonds de taille sont en rem, pour que la page grandisse au-delà de 1920 px', () => {
  const fautes = [];
  for (const f of fichiers) {
    const css = readFileSync(path.join(dossier, f), 'utf8');
    for (const m of css.matchAll(/clamp\([^;{}]*?,\s*(\d+(?:\.\d+)?)px\)/g)) {
      const avant = css.slice(Math.max(0, css.lastIndexOf(';', m.index) + 1, css.lastIndexOf('{', m.index) + 1), m.index);
      if (Number(m[1]) >= 24 || /font/.test(avant)) fautes.push(`${f}: ${m[0]}`);
    }
    for (const m of css.matchAll(/max-width:\s*1[0-9]{3}px\s*[;}]/g)) fautes.push(`${f}: ${m[0]}`);
  }
  expect(fautes).toEqual([]);
});

test('au-delà de 1920 px, la taille de base suit la largeur de l’écran', () => {
  const css = readFileSync(path.join(dossier, 'style.css'), 'utf8');
  expect(css).toMatch(/@media \(min-width: 1921px\) \{ html \{ font-size: min\(100vw \/ 120, 32px\); \} \}/);
});
