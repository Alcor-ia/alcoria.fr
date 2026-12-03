import { test, expect } from 'bun:test';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const racine = path.join(import.meta.dir, '..', 'content');
const config = JSON.parse(readFileSync(path.join(import.meta.dir, '..', 'site.config.json'), 'utf8'));

const champs = {
  blog: ['titre', 'description', 'date', 'auteur', 'tags'],
  formations: ['titre', 'description', 'public', 'niveau', 'duree', 'format', 'objectifs', 'offre'],
  exemples: ['titre', 'description', 'pour', 'famille', 'outil', 'offre'],
  metiers: ['titre', 'description', 'metier', 'famille'],
};

const interdits = [
  [/\bexperts?\b(?![- ]comptables?)|\bexpertises?\b(?! comptable)/i, '« expert » est interdit (sauf expert-comptable)'],
  [/ing[ée]nieurs? (en )?IA/i, '« ingénieur IA » est interdit'],
  [/r[ée]volution(ne|naire|ner)/i, 'vocabulaire gonflé'],
  [/incontournable|v[ée]ritable|crucial|game[- ]changer|plong(eons|er dans)/i, 'vocabulaire gonflé'],
  [/[àa] l'[èe]re (de l'IA|du num[ée]rique|agentique)|dans un monde o[ùu]/i, 'formule creuse'],
  [/ne (pas )?(vous laissez|soyez) pas d[ée]passer|transformation IA/i, 'vend par la peur'],
  [/la seule (agence|entreprise|soci[ée]t[ée])|aucun concurrent/i, 'affirmation d’exclusivité fausse'],
  [/nos clients|un de nos clients|un client nous|t[ée]moignage/i, 'aucun client n’a signé : rien sur des clients'],
  [/(?<!pas )certifi[ée]e? qualiopi|financ(é|able)s? (par|à 100 ?%)? ?(l'|votre )?(opco|cpf)/i, 'Alcoria n’est pas certifiée Qualiopi'],
  [/\bTODO\b|à confirmer|lorem ipsum|\[\.\.\.\]|XXX/i, 'mention provisoire'],
];

function frontMatter(txt) {
  const m = txt.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { data: Bun.YAML.parse(m[1]) || {}, corps: m[2] } : null;
}

const fichiers = Object.keys(champs).flatMap(dossier => {
  const d = path.join(racine, dossier);
  if (!existsSync(d)) return [];
  return readdirSync(d).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => ({ dossier, f, p: path.join(d, f) }));
});

for (const { dossier, f, p } of fichiers) {
  test(`${dossier}/${f}`, () => {
    const fm = frontMatter(readFileSync(p, 'utf8'));
    expect(fm, 'frontmatter YAML manquant').not.toBeNull();
    const { data, corps } = fm;
    for (const c of champs[dossier]) expect(data[c], `champ « ${c} » manquant`).toBeDefined();
    expect(String(data.titre).length, 'titre > 65 caractères').toBeLessThanOrEqual(65);
    expect(String(data.description).length, 'description > 160 caractères').toBeLessThanOrEqual(160);
    if (data.auteur) expect(Object.keys(config.auteurs), 'auteur inconnu').toContain(data.auteur);
    expect(/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(f), 'nom de fichier : minuscules, sans accents, tirets').toBe(true);
    const texte = `${data.titre}\n${data.description}\n${corps}`;
    for (const [re, raison] of interdits) {
      const m = texte.match(re);
      expect(m ? `${raison} : « ${m[0]} »` : null).toBeNull();
    }
  });
}

test('le dossier content/blog existe', () => {
  expect(existsSync(path.join(racine, 'blog'))).toBe(true);
});
