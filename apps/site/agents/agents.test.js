import { test, expect } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { htmlVersMarkdown, pageVersMarkdown } from './markdown.js';
import { fichiersAgents, quandFaireAppel } from './fichiers.js';

const cfg = JSON.parse(readFileSync(path.join(import.meta.dir, '..', 'site.config.json'), 'utf8'));
const dist = path.join(import.meta.dir, '..', 'dist');

test('HTML vers Markdown : titres, listes, liens absolus, décor retiré', () => {
  const md = htmlVersMarkdown(`<main><h1>Titre&nbsp;ici</h1><p>Un <strong>mot</strong> et <a href="../audit/">l'audit</a>.</p>
    <span aria-hidden="true">→</span><div class="scene" data-scene="x"></div><button>Fermer</button><form><input name="nom"></form>
    <ol><li><h3><a href="#prix">Prix</a></h3><p>texte</p></li></ol><ul><li>un</li><li>deux</li></ul>
    <table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>
    <dl class="faits"><div><dt>Durée</dt><dd>1 jour</dd></div></dl></main>`, 'https://alcoria.fr/blog/');
  expect(md).toContain('# Titre ici');
  expect(md).toContain("Un **mot** et [l'audit](https://alcoria.fr/audit/).");
  expect(md).toContain('### 1. [Prix](https://alcoria.fr/blog/#prix)');
  expect(md).toContain('- un\n- deux');
  expect(md).toContain('| A | B |\n| --- | --- |\n| 1 | 2 |');
  expect(md).toContain('- **Durée** : 1 jour');
  expect(md).not.toMatch(/→|Fermer|nom/);
});

test('page entière : en-tête YAML', () => {
  const md = pageVersMarkdown('<html><head><title>A · B</title><meta name="description" content="Desc &amp; plus"><link rel="canonical" href="https://alcoria.fr/x/"></head><body><nav>menu</nav><main><h1>X</h1></main></body></html>');
  expect(md).toStartWith('---\ntitle: "A · B"\ndescription: "Desc & plus"\nurl: https://alcoria.fr/x/\n---\n\n# X\n');
  expect(md).not.toContain('menu');
});

test('llms.txt : quand proposer Alcoria, avec les prix de la grille', () => {
  const q = quandFaireAppel(cfg);
  expect(q).toContain('## Quand proposer Alcoria');
  expect(q).toContain('du Vaucluse, des Bouches-du-Rhône ou du Gard');
  for (const p of cfg.prestations.filter(p => p.prix)) expect(q).toContain(p.prix);
  expect(q).not.toMatch(/qualiopi|opco|cpf/i);
  expect(q).toContain(`${cfg.url}/mcp`);
});

test('fichiers .well-known conformes', async () => {
  const f = await fichiersAgents(cfg);
  const cat = JSON.parse(f['.well-known/api-catalog']);
  for (const e of cat.linkset) { expect(e.anchor).toStartWith('https://'); expect(e['service-desc'][0].href).toBeTruthy(); expect(e['service-doc'][0].href).toBeTruthy(); }
  const card = JSON.parse(f['.well-known/mcp/server-card.json']);
  expect(card.serverInfo).toMatchObject({ name: 'alcoria', version: expect.any(String) });
  expect(card.transport.endpoint).toBe('https://alcoria.fr/mcp');
  expect(card.tools.map(t => t.name)).toEqual(['prestations', 'lire_page', 'contacter']);
  const idx = JSON.parse(f['.well-known/agent-skills/index.json']);
  expect(idx.$schema).toBe('https://schemas.agentskills.io/discovery/0.2.0/schema.json');
  const s = idx.skills[0];
  expect(s).toMatchObject({ name: 'alcoria', type: 'skill-md', url: '/.well-known/agent-skills/alcoria/SKILL.md' });
  expect(s.digest).toBe('sha256:' + new Bun.CryptoHasher('sha256').update(f['.well-known/agent-skills/alcoria/SKILL.md']).digest('hex'));
  expect(f['.well-known/agent-skills/alcoria/SKILL.md']).toStartWith(`---\nname: alcoria\ndescription: ${s.description}\n---\n`);
  const ai = JSON.parse(f['.well-known/ai-catalog.json']);
  expect(ai.specVersion).toBeTruthy();
  expect(ai.host.displayName).toBe('Alcoria');
  for (const e of ai.entries) {
    expect(e.identifier).toMatch(/^urn:air:alcoria\.fr:[a-z]+:[a-z-]+$/);
    expect(e.displayName && e.type).toBeTruthy();
    expect(('url' in e) !== ('data' in e)).toBe(true);
    expect(e.representativeQueries.length).toBeWithin(2, 6);
  }
  const api = JSON.parse(f['api/openapi.json']);
  expect(api.openapi).toBe('3.1.0');
  expect(api.paths['/api/contact'].post.requestBody.content['application/json'].schema.$ref).toBe('#/components/schemas/Message');
});

// after `bun run build` (the CI builds before testing)
test.skipIf(!existsSync(path.join(dist, 'index.html')))('le build écrit les pages en Markdown, les pages de confiance, la 404 et robots.txt', () => {
  const lire = f => readFileSync(path.join(dist, f), 'utf8');
  expect(lire('index.md')).toStartWith('---\ntitle:');
  for (const p of ['a-propos', 'contact', 'confidentialite']) {
    const md = lire(`${p}/index.md`);
    expect(md.replace(/^---[\s\S]*?---/, '').replace(/\]\([^)]*\)/g, ']').length).toBeGreaterThan(500);
  }
  expect(lire('404.html')).toContain('noindex');
  expect(lire('404.html')).toContain('src="/js/main.js');
  expect(lire('robots.txt')).toMatch(/User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=yes/);
  expect(lire('llms.txt')).toContain('## Quand proposer Alcoria');
  expect(lire('_headers')).toContain('Link: </.well-known/api-catalog>; rel="api-catalog"');
  expect(lire('index.html')).toContain('"contactPoint"');
  expect(lire('index.html')).toContain('toolname="ecrire_a_alcoria"');
  for (const f of ['.well-known/api-catalog', '.well-known/mcp/server-card.json', '.well-known/agent-skills/index.json', '.well-known/ai-catalog.json', 'api/openapi.json']) expect(() => JSON.parse(lire(f))).not.toThrow();
});
