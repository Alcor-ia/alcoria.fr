import { test, expect } from 'bun:test';
import { veutMarkdown, cheminMarkdown, servirSite, traiterMcp, entetesPour, fichierHeaders, MCP_VERSIONS } from './agents.js';

const fichiers = {
  '/index.html': '<h1>accueil</h1>', '/index.md': '# Accueil\n',
  '/audit/index.html': '<h1>audit</h1>', '/audit/index.md': '# Audit\n',
  '/.well-known/api-catalog': '{"linkset":[]}',
};
const lire = async chemin => {
  const c = chemin.endsWith('/') ? chemin + 'index.html' : chemin;
  return c in fichiers ? new Response(fichiers[c], { headers: { 'content-type': c.endsWith('.html') ? 'text/html' : 'application/octet-stream' } }) : new Response('introuvable', { status: 404, headers: { 'content-type': 'text/html' } });
};
const get = (chemin, accept, method = 'GET') => servirSite(new Request('https://alcoria.fr' + chemin, { method, headers: accept ? { accept } : {} }), lire);

test('Markdown seulement quand on le demande', () => {
  expect(veutMarkdown('text/markdown')).toBe(true);
  expect(veutMarkdown('text/markdown, text/html;q=0.9')).toBe(true);
  expect(veutMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false);
  expect(veutMarkdown('text/html, text/markdown;q=0.5')).toBe(false);
  expect(veutMarkdown('text/markdown;q=0')).toBe(false);
  expect(veutMarkdown('')).toBe(false);
});

test('chemin du fichier Markdown', () => {
  expect(cheminMarkdown('/')).toBe('/index.md');
  expect(cheminMarkdown('/audit/')).toBe('/audit/index.md');
  expect(cheminMarkdown('/audit')).toBe('/audit/index.md');
  expect(cheminMarkdown('/index.html')).toBe('/index.md');
  expect(cheminMarkdown('/og.png')).toBe(null);
});

test("l'accueil en Markdown, avec Vary et un lien vers la page", async () => {
  const r = await get('/', 'text/markdown');
  expect(r.status).toBe(200);
  expect(r.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
  expect(r.headers.get('vary')).toBe('Accept');
  expect(+r.headers.get('x-markdown-tokens')).toBeGreaterThan(0);
  expect(r.headers.get('link')).toBe('<https://alcoria.fr/>; rel="canonical"');
  expect(await r.text()).toBe('# Accueil\n');
  expect((await get('/audit', 'text/markdown')).status).toBe(200);
});

test("l'accueil en HTML pour un navigateur, avec Vary, les en-têtes Link et de sécurité", async () => {
  const r = await get('/', 'text/html,*/*;q=0.8');
  expect(await r.text()).toBe('<h1>accueil</h1>');
  expect(r.headers.get('vary')).toContain('Accept');
  expect(r.headers.get('link')).toContain('</.well-known/api-catalog>; rel="api-catalog"');
  expect(r.headers.get('strict-transport-security')).toBe('max-age=31536000');
  expect((await get('/audit/', 'text/html')).headers.get('link')).toBe(null);
});

test('404 en Markdown pour un agent, page 404 sinon', async () => {
  const r = await get('/__nulle-part', 'text/markdown');
  expect(r.status).toBe(404);
  expect(r.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
  const t = await r.text();
  expect(t.length).toBeGreaterThan(20);
  expect(t).toContain('https://alcoria.fr/llms.txt');
  expect(t).toContain('https://alcoria.fr/sitemap.xml');
  expect((await get('/x.png', 'text/markdown')).status).toBe(404);
  const h = await get('/__nulle-part', 'text/html');
  expect(h.status).toBe(404);
  expect(h.headers.get('content-type')).toBe('text/html');
  expect(await get('/__nulle-part', 'text/markdown', 'HEAD').then(r => r.text())).toBe('');
});

test('les fichiers .well-known ont leur type et sont lisibles de partout', async () => {
  const r = await get('/.well-known/api-catalog');
  expect(r.headers.get('content-type')).toStartWith('application/linkset+json');
  expect(r.headers.get('access-control-allow-origin')).toBe('*');
  expect(entetesPour('/.well-known/ai-catalog.json')['Access-Control-Allow-Origin']).toBe('*');
  expect(entetesPour('/f/x.woff2')['Cache-Control']).toBe('public, max-age=31536000, immutable');
  expect(entetesPour('/css/style.css')['Cache-Control']).toBe('public, max-age=604800');
  expect(fichierHeaders()).toContain('/.well-known/api-catalog\n  Content-Type: application/linkset+json');
});

test('les anciennes adresses about et privacy redirigent', async () => {
  const r = await get('/about');
  expect(r.status).toBe(301);
  expect(r.headers.get('location')).toBe('https://alcoria.fr/a-propos/');
  expect((await get('/privacy')).headers.get('location')).toBe('https://alcoria.fr/confidentialite/');
});

test("l'ancienne adresse de la page vision redirige vers /vision/", async () => {
  for (const c of ['/regard-gabriel', '/regard-gabriel/']) {
    const r = await get(c);
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('https://alcoria.fr/vision/');
  }
});

// ---------- MCP ----------
const recus = [];
let limite = false;
const mcp = (corps, h = {}) => traiterMcp(new Request('https://alcoria.fr/mcp', {
  method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...h }, body: typeof corps === 'string' ? corps : JSON.stringify(corps),
}), { lirePage: lire, envoyer: async m => { recus.push(m); }, depasse: async () => limite });
const appel = async (method, params, id = 1) => (await (await mcp({ jsonrpc: '2.0', id, method, params })).json());

test('MCP : initialisation, version négociée', async () => {
  const r = await appel('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  expect(r.result.protocolVersion).toBe('2025-06-18');
  expect(r.result.serverInfo.name).toBe('alcoria');
  expect(r.result.capabilities.tools).toBeDefined();
  expect((await appel('initialize', { protocolVersion: '1999-01-01' })).result.protocolVersion).toBe(MCP_VERSIONS[0]);
  const n = await mcp({ jsonrpc: '2.0', method: 'notifications/initialized' });
  expect(n.status).toBe(202);
});

test('MCP : outils, offre, pages', async () => {
  const noms = (await appel('tools/list', {})).result.tools.map(t => t.name);
  expect(noms).toEqual(['prestations', 'lire_page', 'contacter']);
  const offre = (await appel('tools/call', { name: 'prestations', arguments: {} })).result.content[0].text;
  expect(offre).toContain("Audit d'entreprise");
  expect(offre).toContain('2 400 € HT');
  expect((await appel('tools/call', { name: 'lire_page', arguments: { chemin: '/audit/' } })).result.content[0].text).toBe('# Audit\n');
  expect((await appel('tools/call', { name: 'lire_page', arguments: { chemin: '/nulle-part/' } })).result.isError).toBe(true);
});

test('MCP : contacter vérifie les champs et limite les envois', async () => {
  const bon = { nom: 'Camille', email: 'camille@example.com', message: 'Bonjour' };
  expect((await appel('tools/call', { name: 'contacter', arguments: bon })).result.isError).toBeUndefined();
  expect(recus.at(-1)).toEqual(bon);
  expect((await appel('tools/call', { name: 'contacter', arguments: { ...bon, email: 'x' } })).result.isError).toBe(true);
  limite = true;
  expect((await appel('tools/call', { name: 'contacter', arguments: bon })).result.isError).toBe(true);
  limite = false;
});

test('MCP : erreurs JSON-RPC, autre site refusé, GET refusé', async () => {
  expect((await appel('inconnue', {})).error.code).toBe(-32601);
  expect((await appel('tools/call', { name: 'nope' })).error.code).toBe(-32602);
  expect((await (await mcp('{pas du json')).json()).error.code).toBe(-32700);
  expect((await mcp({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'https://ailleurs.example' })).status).toBe(403);
  expect((await traiterMcp(new Request('https://alcoria.fr/mcp'), {})).status).toBe(405);
});
