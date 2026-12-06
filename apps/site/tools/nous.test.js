// Alcoria speaks as « nous », never « on » (Tom, 6 December 2026, after feedback from Valentine and friends:
// « on vient voir » sounded oral and not professional). « On » stays allowed when it means people in general
// (« on comprend en se trompant »), so this test only catches « on » followed by a verb Alcoria does.
import { test, expect } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const site = path.join(import.meta.dir, '..');
const verbes = 'vient|regarde|forme|fabrique|commence|suit|passe|rep[èe]re|met en place|pense|part de|travaille avec|installe|construit|accompagne|aide|chiffre|r[ée]pond|intervient|organise|ajuste|essaie avec|a (d[ée]j[àa] )?(mis|vu|cherch[ée]|donn[ée]|v[ée]rifi[ée])|peut (fabriquer|installer|ajouter)';
// « on » + one of Alcoria's verbs, or « on vous » + any verb (« on vous dit », « qu'on vous remet »)
const re = new RegExp(`(^|[^\\p{L}'’-])(on|qu[’']on)[\\s\\u00a0]+(vous[\\s\\u00a0]+\\p{L}|(l[’'])?(${verbes})\\b)`, 'iu');

function fichiers(d, ext) {
  return readdirSync(d).flatMap(f => {
    const p = path.join(d, f);
    return statSync(p).isDirectory() ? fichiers(p, ext) : p.endsWith(ext) ? [p] : [];
  });
}

const cibles = [
  ...fichiers(path.join(site, 'src', 'app'), '.jsx'),
  ...fichiers(path.join(site, 'content'), '.md'),
  path.join(site, 'site.config.json'),
  path.join(site, '..', 'serveur', 'contact.js'),
];

for (const p of cibles) {
  test(`« nous » plutôt que « on » : ${path.relative(site, p)}`, () => {
    const lignes = readFileSync(p, 'utf8').split('\n')
      .map((l, i) => [i + 1, l])
      .filter(([, l]) => !/^\s*(\/\/|\/?\*|\{\/\*)/.test(l));   // code comments are not shown
    const fautes = lignes.filter(([, l]) => re.test(l)).map(([n, l]) => `ligne ${n} : « ${l.trim().match(re)[0].trim()} »`);
    expect(fautes).toEqual([]);
  });
}
