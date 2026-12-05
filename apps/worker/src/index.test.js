import { test, expect } from 'bun:test';
import worker from './index.js';

const bon = { nom: 'Camille', email: 'camille@example.com', message: 'Bonjour' };
const env = (opts = {}) => {
  let n = 0;
  return {
    ASSETS: { fetch: async r => {
      const p = new URL(r.url).pathname;
      if (p === '/index.md') return new Response('# Accueil\n');
      return p === '/' ? new Response('site', { headers: { 'content-type': 'text/html' } }) : new Response('<h1>404</h1>', { status: 404, headers: { 'content-type': 'text/html' } });
    } },
    LIMITE: { limit: async () => ({ success: ++n <= (opts.max ?? 99) }) },
    CONTACT_TO: 'equipe@example.com', CONTACT_FROM: 'Site <site@example.com>', RESEND_API_KEY: opts.cle,
  };
};
const poster = (e, corps = bon, h = {}) => worker.fetch(new Request('https://alcoria.fr/api/contact', {
  method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json', ...h }, body: JSON.stringify(corps),
}), e);

test('le reste du site vient des fichiers statiques', async () => {
  expect(await (await worker.fetch(new Request('https://alcoria.fr/'), env())).text()).toBe('site');
});

test('formulaire : GET refusé, champs vérifiés, autre site refusé', async () => {
  expect((await worker.fetch(new Request('https://alcoria.fr/api/contact'), env())).status).toBe(405);
  expect((await poster(env(), { ...bon, email: 'x' })).status).toBe(400);
  expect((await poster(env(), bon, { origin: 'https://ailleurs.example' })).status).toBe(403);
});

test('sans clé Resend : erreur, pas de faux succès', async () => {
  expect((await poster(env())).status).toBe(502);
});

test('envoie par Resend puis limite les envois', async () => {
  const vrai = globalThis.fetch;
  const appels = [];
  globalThis.fetch = async (u, o) => { appels.push({ u, ...o }); return new Response('{}'); };
  try {
    const e = env({ cle: 'test', max: 1 });
    expect((await poster(e)).status).toBe(200);
    expect(JSON.parse(appels[0].body).to).toEqual(['equipe@example.com']);
    expect((await poster(e)).status).toBe(429);
  } finally { globalThis.fetch = vrai; }
});

test('Markdown pour les agents, HTML pour les navigateurs, 404 en Markdown', async () => {
  const md = await worker.fetch(new Request('https://alcoria.fr/', { headers: { accept: 'text/markdown' } }), env());
  expect(md.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
  expect(md.headers.get('vary')).toBe('Accept');
  expect(await md.text()).toBe('# Accueil\n');
  const html = await worker.fetch(new Request('https://alcoria.fr/', { headers: { accept: 'text/html' } }), env());
  expect(html.headers.get('vary')).toContain('Accept');
  expect(html.headers.get('link')).toContain('rel="api-catalog"');
  const absent = await worker.fetch(new Request('https://alcoria.fr/nulle-part', { headers: { accept: 'text/markdown' } }), env());
  expect(absent.status).toBe(404);
  expect(await absent.text()).toContain('llms.txt');
  expect((await worker.fetch(new Request('https://alcoria.fr/nulle-part'), env())).status).toBe(404);
});

test('état du service et serveur MCP', async () => {
  expect(await (await worker.fetch(new Request('https://alcoria.fr/api/status'), env())).json()).toEqual({ status: 'ok', version: '1' });
  const r = await worker.fetch(new Request('https://alcoria.fr/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }), env());
  expect((await r.json()).result.tools.length).toBe(3);
});
