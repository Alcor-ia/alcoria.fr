import { test, expect } from 'bun:test';
import worker from './index.js';

const bon = { nom: 'Camille', email: 'camille@example.com', message: 'Bonjour' };
const env = (opts = {}) => {
  let n = 0;
  return {
    ASSETS: { fetch: async () => new Response('site') },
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
