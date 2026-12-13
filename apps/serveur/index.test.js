import { test, expect, beforeAll, afterAll } from 'bun:test';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { creerServeur, lireMessage } from './index.js';
import { envoyerParResend } from './mail.js';

const dist = mkdtempSync(path.join(tmpdir(), 'alcoria-'));
writeFileSync(path.join(dist, 'index.html'), '<h1>accueil</h1>');
mkdirSync(path.join(dist, 'blog')); writeFileSync(path.join(dist, 'blog', 'index.html'), 'blog');
const recus = [];
let s, U;
beforeAll(() => { s = creerServeur({ dist, envoyer: async m => { recus.push(m); } }); U = `http://localhost:${s.port}`; });
afterAll(() => s.stop(true));

const poster = (corps, h = {}) => fetch(`${U}/api/contact`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json', ...h }, body: JSON.stringify(corps) });
const bon = { nom: 'Camille', email: 'camille@example.com', message: 'Bonjour' };

test('sert la page et le blog', async () => {
  expect(await (await fetch(U + '/')).text()).toContain('accueil');
  const r = await fetch(U + '/blog', { redirect: 'manual' });
  expect(r.status).toBe(301);
  expect((await fetch(U + '/blog/')).status).toBe(200);
});

test('garde un an les fichiers versionnés, compresse le texte', async () => {
  const r = await fetch(U + '/?v=abc', { headers: { 'accept-encoding': 'gzip' } });
  expect(r.headers.get('cache-control')).toBe('no-cache');
  expect(await r.text()).toContain('accueil');
  mkdirSync(path.join(dist, 'js')); writeFileSync(path.join(dist, 'js', 'main.js'), 'x()');
  expect((await fetch(U + '/js/main.js?v=abc')).headers.get('cache-control')).toContain('immutable');
  // same rules as Cloudflare (REGLES in agents.js): every link to js/ carries ?v=, so js/ is kept a year
  expect((await fetch(U + '/js/main.js')).headers.get('cache-control')).toContain('immutable');
});

test('ne sort pas du dossier du site', async () => {
  expect((await fetch(U + '/..%2f..%2fetc%2fpasswd')).status).toBe(404);
  expect((await fetch(U + '/nope.html')).status).toBe(404);
});

test('vérifie les champs', () => {
  expect(lireMessage(bon)).toEqual(bon);
  expect(lireMessage({ ...bon, email: 'pas-un-mail' }).erreur).toBe('email');
  expect(lireMessage({ ...bon, email: '06 12 34 56 78' }).email).toBe('06 12 34 56 78');
  expect(lireMessage({ ...bon, email: '+33 6 12 34 56 78' }).erreur).toBeUndefined();
  expect(lireMessage({ ...bon, email: '1234' }).erreur).toBe('email');
  expect(lireMessage({ ...bon, entreprise: 'Atelier Rive' }).nom).toBe(`${bon.nom}, Atelier Rive`);
  expect(lireMessage({ ...bon, message: ' ' }).erreur).toBe('message');
  expect(lireMessage({ ...bon, site: 'http://spam' }).robot).toBe(true);
});

test('envoie le message, ignore les robots, limite les envois', async () => {
  expect((await poster(bon)).status).toBe(200);
  expect(recus.at(-1)).toEqual(bon);
  const n = recus.length;
  expect((await poster({ ...bon, site: 'x' })).status).toBe(200);
  expect(recus.length).toBe(n);
  expect((await poster({ ...bon, email: 'x' })).status).toBe(400);
  for (let i = 0; i < 4; i++) await poster(bon);
  expect((await poster(bon)).status).toBe(429);
});

test('refuse un envoi depuis un autre site', async () => {
  expect((await poster(bon, { origin: 'https://ailleurs.example' })).status).toBe(403);
});

test('formulaire sans JavaScript : page de confirmation', async () => {
  const s2 = creerServeur({ dist, envoyer: async () => {} });
  const r = await fetch(`http://localhost:${s2.port}/api/contact`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(bon) });
  expect(r.status).toBe(200);
  expect(await r.text()).toContain('envoyé');
  s2.stop(true);
});

test('appel Resend : adresse du visiteur en réponse', async () => {
  let appel;
  await envoyerParResend(bon, { cle: 'test', de: 'Site <site@example.com>', a: 'equipe@example.com', fetch: async (u, o) => { appel = { u, ...o }; return new Response('{}'); } });
  const corps = JSON.parse(appel.body);
  expect(appel.u).toBe('https://api.resend.com/emails');
  expect(corps.reply_to).toBe(bon.email);
  expect(corps.to).toEqual(['equipe@example.com']);
});
