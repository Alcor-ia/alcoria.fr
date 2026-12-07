import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const racine = path.join(import.meta.dir, '..', '..', '..');
const design = readFileSync(path.join(racine, 'DESIGN.md'), 'utf8');
const css = readFileSync(path.join(racine, 'apps/site/src/css/style.css'), 'utf8');
const brand = readFileSync(path.join(racine, 'apps/site/src/3d/core/brand.js'), 'utf8');

const tete = design.match(/^---\n([\s\S]*?)\n---/)[1];
const couleur = nom => tete.match(new RegExp(`^  ${nom}: "([^"]+)"`, 'm'))?.[1].toLowerCase();
const variable = nom => css.match(new RegExp(`--${nom}: ([^;]+);`))?.[1].trim().toLowerCase().replace(/\s+/g, '');
const brandJs = nom => brand.match(new RegExp(`${nom}:\\s*'([^']+)'`))?.[1].toLowerCase();

const PAIRES = [
  ['encre', 'encre'], ['papier', 'papier'], ['papier-2', 'papier2'], ['nuit', 'nuit'], ['or', 'or'],
  ['or-pale', 'orpale'], ['gris', 'gris'], ['texte-2', 'texte2'],
  ['trait', 'trait'], ['trait-nuit', 'traitn'],
];

test('les couleurs de DESIGN.md sont celles de style.css', () => {
  const ecarts = PAIRES.filter(([d, c]) => couleur(d)?.replace(/\s+/g, '') !== variable(c))
    .map(([d, c]) => `${d} ${couleur(d)} ≠ --${c} ${variable(c)}`);
  expect(ecarts).toEqual([]);
});

test('DESIGN.md et le site n\'ont pas d\'or foncé', () => {
  expect(design + css).not.toMatch(/or-?fonce|8f6a17/i);
});

test('les couleurs de marque de DESIGN.md sont celles de brand.js', () => {
  const ecarts = [['encre', 'encre'], ['papier', 'papier'], ['nuit', 'nuit'], ['or', 'or'], ['or-pale', 'orPale'], ['gris-marque', 'gris']]
    .filter(([d, b]) => couleur(d) !== brandJs(b))
    .map(([d, b]) => `${d} ${couleur(d)} ≠ brand.${b} ${brandJs(b)}`);
  expect(ecarts).toEqual([]);
});
