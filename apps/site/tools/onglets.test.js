// What a browser tab shows, on every built page, the standalone demos included: the favicon and a title
// signed "Alcoria". Needs `bun run build` first, as in the CI.
import { test, expect } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const dist = path.join(import.meta.dir, '..', 'dist');
const pages = existsSync(dist) ? readdirSync(dist, { recursive: true }).filter(f => f.endsWith('.html')) : [];

test.skipIf(!pages.length)('chaque page a le favicon et un titre signé Alcoria', () => {
  const fautes = pages.flatMap(f => {
    const html = readFileSync(path.join(dist, f), 'utf8');
    const titre = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
    return [
      /(^Alcoria · | · Alcoria$)/.test(titre) ? null : `${f} : titre « ${titre} »`,
      /<link rel="icon" href="[^"]*favicon\.svg[^"]*"/.test(html) ? null : `${f} : pas de favicon`,
    ].filter(Boolean);
  });
  expect(fautes).toEqual([]);
});
