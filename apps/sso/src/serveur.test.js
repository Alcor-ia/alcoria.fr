import { test, expect, describe } from 'bun:test';
import { Database } from 'bun:sqlite';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { creerServeur } from './serveur.js';
import { enregistrer } from './clients.js';
import { b64u, sha256, verifier } from './jeton.js';

const ISSUER = 'https://sso.test';
const BRAIN = 'https://brain.alcoria.fr/mcp';
const CIMD = 'https://claude.ai/oauth/mcp-oauth-client-metadata';

function monter({ documents = {} } = {}) {
  const sqlite = new Database(':memory:');
  const db = {
    all: (q, ...p) => sqlite.query(q).all(...p),
    get: (q, ...p) => sqlite.query(q).get(...p) ?? undefined,
    run: (q, ...p) => { sqlite.query(q).run(...p); },
  };
  const courrier = [];
  const horloge = { t: Date.now() };
  const chercher = async u => { const d = documents[u]; return d ? new Response(JSON.stringify(d)) : new Response('', { status: 404 }); };
  const s = creerServeur({
    db, chercher, maintenant: () => horloge.t,
    config: { issuer: ISSUER, domaine: 'alcoria.fr', admins: ['tom@alcoria.fr'], ressources: ['https://brain.alcoria.fr'] },
    envoyerCode: async m => { courrier.push(m); },
  });
  return { s, db, courrier, horloge };
}

// a browser: keeps its cookies, posts forms from the SSO's own origin
function navigateur(s) {
  const jar = {};
  return async function aller(chemin, { form, origine = ISSUER, entetes = {} } = {}) {
    const u = chemin.startsWith('http') ? chemin : `${ISSUER}${chemin}`;
    const cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
    const req = new Request(u, form
      ? { method: 'POST', body: new URLSearchParams(form), headers: { origin: origine, cookie, ...entetes } }
      : { headers: { cookie, ...entetes } });
    const r = await s.fetch(req);
    for (const c of r.headers.getSetCookie()) {
      const [kv] = c.split(';');
      const [k, v] = kv.split('=');
      if (/Max-Age=0/.test(c)) delete jar[k]; else jar[k] = v;
    }
    return r;
  };
}

const champ = (html, nom) => new RegExp(`name="${nom}" value="([^"]*)"`).exec(html)?.[1];
const verificateur = () => b64u(crypto.getRandomValues(new Uint8Array(32)));

async function connecter(aller, monde, email = 'tom@alcoria.fr', { demande, prenom = 'Tom', nom = 'Andrieu' } = {}) {
  await aller('/connexion', { form: { email, ...(demande ? { demande } : {}) } });
  const { code } = monde.courrier.at(-1);
  let r = await aller('/connexion/code', { form: { code, ...(demande ? { demande } : {}) } });
  expect(r.status).toBe(303);
  // follow the SSO's own redirects, filling in the name when it is asked for
  while (r.headers.get('location')?.startsWith('/')) {
    const vers = r.headers.get('location');
    r = await aller(vers);
    if (vers.startsWith('/profil')) {
      const html = await r.text();
      r = await aller('/profil', { form: { prenom, nom, csrf: champ(html, 'csrf'), ...(champ(html, 'demande') ? { demande: champ(html, 'demande') } : {}) } });
    }
  }
  return r;
}

const demandeAuth = async (params, v = verificateur()) => ({
  v, url: `/authorize?${new URLSearchParams({ response_type: 'code', code_challenge: await sha256(v), code_challenge_method: 'S256', state: 'etat-1', ...params })}`,
});

const echanger = (s, corps, entetes = {}) => s.fetch(new Request(`${ISSUER}/token`, { method: 'POST', body: new URLSearchParams(corps), headers: entetes }));
const basique = (id, secret) => ({ authorization: `Basic ${btoa(`${encodeURIComponent(id)}:${encodeURIComponent(secret)}`)}` });
const jwks = async s => (await (await s.fetch(new Request(`${ISSUER}/.well-known/jwks.json`))).json()).keys;
const lireJwt = async (s, jwt) => (await verifier(jwt, await jwks(s)))?.charge;

async function clientInterne(monde, options = {}) {
  return { ...await enregistrer(monde.db, { nom: 'Outil', redirections: ['https://outil.alcoria.fr/retour'], deconnexions: ['https://outil.alcoria.fr/'], rafraichir: true, interne: true, confidentiel: true, origine: 'admin', ...options }, monde.horloge.t) };
}

describe('découverte', () => {
  test('les deux documents de métadonnées sont identiques et annoncent PKCE S256, iss et les documents client', async () => {
    const { s } = monter();
    const oidc = await (await s.fetch(new Request(`${ISSUER}/.well-known/openid-configuration`))).json();
    const oauth = await (await s.fetch(new Request(`${ISSUER}/.well-known/oauth-authorization-server`))).json();
    expect(oauth).toEqual(oidc);
    expect(oidc.issuer).toBe(ISSUER);
    expect(oidc.code_challenge_methods_supported).toEqual(['S256']);
    expect(oidc.authorization_response_iss_parameter_supported).toBe(true);
    expect(oidc.client_id_metadata_document_supported).toBe(true);
    expect(oidc.id_token_signing_alg_values_supported).toContain('RS256');
    expect(oidc.registration_endpoint).toBe(`${ISSUER}/register`);
  });

  test('JWKS publie une clé RS256, et l\'ancienne reste après un changement', async () => {
    const monde = monter();
    const aller = navigateur(monde.s);
    const [cle] = await jwks(monde.s);
    expect(cle).toMatchObject({ kty: 'RSA', alg: 'RS256', use: 'sig' });
    expect(cle.d).toBeUndefined();
    await connecter(aller, monde);
    const html = await (await aller('/admin')).text();
    await aller('/admin/cles', { form: { csrf: champ(html, 'csrf') } });
    const apres = await jwks(monde.s);
    expect(apres.map(k => k.kid)).toContain(cle.kid);
    expect(apres).toHaveLength(2);
    monde.horloge.t += 8 * 24 * 3600_000;
    expect(await jwks(monde.s)).toHaveLength(1);
  });
});

describe('connexion d\'un outil interne', () => {
  test('du code par e-mail jusqu\'aux jetons, puis la rotation du jeton de rafraîchissement', async () => {
    const monde = monter();
    const { id, secret } = await clientInterne(monde);
    const aller = navigateur(monde.s);
    const { v, url } = await demandeAuth({ client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', scope: 'openid profile email offline_access', nonce: 'n-0S6' });

    let r = await aller(url);
    expect(r.status).toBe(303);
    const vers = r.headers.get('location');
    expect(vers).toStartWith('/connexion?demande=');
    const demande = new URL(vers, ISSUER).searchParams.get('demande');

    r = await connecter(aller, monde, 'Tom@Alcoria.fr', { demande });
    const retour = new URL(r.headers.get('location'));
    expect(retour.origin + retour.pathname).toBe('https://outil.alcoria.fr/retour');
    expect(retour.searchParams.get('state')).toBe('etat-1');
    expect(retour.searchParams.get('iss')).toBe(ISSUER);
    const code = retour.searchParams.get('code');

    const jetons = await (await echanger(monde.s, { grant_type: 'authorization_code', code, redirect_uri: 'https://outil.alcoria.fr/retour', code_verifier: v }, basique(id, secret))).json();
    expect(jetons.token_type).toBe('Bearer');
    const idt = await lireJwt(monde.s, jetons.id_token);
    expect(idt).toMatchObject({ iss: ISSUER, aud: id, nonce: 'n-0S6', email: 'tom@alcoria.fr', email_verified: true, given_name: 'Tom', family_name: 'Andrieu', name: 'Tom Andrieu' });
    const acces = await lireJwt(monde.s, jetons.access_token);
    expect(acces).toMatchObject({ iss: ISSUER, aud: ISSUER, sub: idt.sub, client_id: id });

    const infos = await (await monde.s.fetch(new Request(`${ISSUER}/userinfo`, { headers: { authorization: `Bearer ${jetons.access_token}` } }))).json();
    expect(infos).toEqual({ sub: idt.sub, email: 'tom@alcoria.fr', email_verified: true, name: 'Tom Andrieu', given_name: 'Tom', family_name: 'Andrieu' });

    const nouveaux = await (await echanger(monde.s, { grant_type: 'refresh_token', refresh_token: jetons.refresh_token }, basique(id, secret))).json();
    expect(nouveaux.refresh_token).toBeString();
    expect(nouveaux.refresh_token).not.toBe(jetons.refresh_token);

    // the old refresh token comes back: stolen, the whole family is revoked
    expect((await echanger(monde.s, { grant_type: 'refresh_token', refresh_token: jetons.refresh_token }, basique(id, secret))).status).toBe(400);
    expect((await echanger(monde.s, { grant_type: 'refresh_token', refresh_token: nouveaux.refresh_token }, basique(id, secret))).status).toBe(400);
  });

  test('une session ouverte donne un code sans rien demander ; prompt=none sans session renvoie login_required', async () => {
    const monde = monter();
    const { id } = await clientInterne(monde);
    const aller = navigateur(monde.s);
    const { url } = await demandeAuth({ client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', scope: 'openid', prompt: 'none' });
    let r = await aller(url);
    expect(new URL(r.headers.get('location')).searchParams.get('error')).toBe('login_required');
    await connecter(aller, monde);
    r = await aller(url);
    expect(new URL(r.headers.get('location')).searchParams.get('code')).toBeString();
  });

  test('le code ne sert qu\'une fois, et sa deuxième présentation révoque les jetons qu\'il a donnés', async () => {
    const monde = monter();
    const { id, secret } = await clientInterne(monde);
    const aller = navigateur(monde.s);
    await connecter(aller, monde);
    const { v, url } = await demandeAuth({ client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', scope: 'openid' });
    const code = new URL((await aller(url)).headers.get('location')).searchParams.get('code');
    const corps = { grant_type: 'authorization_code', code, redirect_uri: 'https://outil.alcoria.fr/retour', code_verifier: v };
    const premiers = await (await echanger(monde.s, corps, basique(id, secret))).json();
    expect(premiers.refresh_token).toBeString();
    expect((await echanger(monde.s, corps, basique(id, secret))).status).toBe(400);
    expect((await echanger(monde.s, { grant_type: 'refresh_token', refresh_token: premiers.refresh_token }, basique(id, secret))).status).toBe(400);
  });

  test('PKCE obligatoire en S256, verifier faux refusé, secret faux refusé, code expiré refusé', async () => {
    const monde = monter();
    const { id, secret } = await clientInterne(monde);
    const aller = navigateur(monde.s);
    await connecter(aller, monde);
    const base = { response_type: 'code', client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', state: 'x' };
    for (const extra of [{}, { code_challenge: 'a'.repeat(43), code_challenge_method: 'plain' }]) {
      const r = await aller(`/authorize?${new URLSearchParams({ ...base, ...extra })}`);
      const u = new URL(r.headers.get('location'));
      expect(u.searchParams.get('error')).toBe('invalid_request');
      expect(u.searchParams.get('iss')).toBe(ISSUER);
    }
    const { v, url } = await demandeAuth({ client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', scope: 'openid' });
    const code = new URL((await aller(url)).headers.get('location')).searchParams.get('code');
    const corps = { grant_type: 'authorization_code', code, redirect_uri: 'https://outil.alcoria.fr/retour' };
    expect((await echanger(monde.s, { ...corps, code_verifier: v }, basique(id, 'faux'))).status).toBe(401);
    expect(await (await echanger(monde.s, { ...corps, code_verifier: verificateur() }, basique(id, secret))).json()).toMatchObject({ error: 'invalid_grant' });

    const autre = await demandeAuth({ client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', scope: 'openid' });
    const code2 = new URL((await aller(autre.url)).headers.get('location')).searchParams.get('code');
    monde.horloge.t += 2 * 60_000;
    expect((await echanger(monde.s, { ...corps, code: code2, code_verifier: autre.v }, basique(id, secret))).status).toBe(400);
  });

  test('application inconnue ou adresse de retour étrangère : une page d\'erreur, jamais de redirection', async () => {
    const monde = monter();
    const { id } = await clientInterne(monde);
    const aller = navigateur(monde.s);
    for (const params of [{ client_id: 'inconnu', redirect_uri: 'https://outil.alcoria.fr/retour' }, { client_id: id, redirect_uri: 'https://pirate.example/retour' }, { client_id: id }]) {
      const r = await aller((await demandeAuth(params)).url);
      expect(r.status).toBe(400);
      expect(r.headers.get('location')).toBeNull();
    }
  });
});

describe('connexion par code', () => {
  test('seulement les adresses du domaine, cinq codes par heure, cinq essais par code', async () => {
    const monde = monter();
    const aller = navigateur(monde.s);
    let r = await aller('/connexion', { form: { email: 'tom@gmail.com' } });
    expect(r.status).toBe(400);
    expect(monde.courrier).toHaveLength(0);

    r = await aller('/connexion', { form: { email: 'gabriel@alcoria.fr' } });
    expect(r.status).toBe(200);
    for (let i = 0; i < 5; i++) {
      r = await aller('/connexion/code', { form: { code: '000000' === monde.courrier[0].code ? '111111' : '000000' } });
      expect(r.status).toBe(400);
    }
    r = await aller('/connexion/code', { form: { code: monde.courrier[0].code } });
    expect(await r.text()).toContain('expiré');

    for (let i = 0; i < 4; i++) await aller('/connexion', { form: { email: 'gabriel@alcoria.fr' } });
    r = await aller('/connexion', { form: { email: 'gabriel@alcoria.fr' } });
    expect(await r.text()).toContain('Trop de codes');
    expect(monde.courrier).toHaveLength(5);
  });

  test('un code ne sert que dans le navigateur qui l\'a demandé', async () => {
    const monde = monter();
    await navigateur(monde.s)('/connexion', { form: { email: 'tom@alcoria.fr' } });
    const r = await navigateur(monde.s)('/connexion/code', { form: { code: monde.courrier[0].code } });
    expect(r.status).toBe(400);
  });

  test('un formulaire posté depuis un autre site est refusé', async () => {
    const monde = monter();
    const r = await navigateur(monde.s)('/connexion', { form: { email: 'tom@alcoria.fr' }, origine: 'https://pirate.example' });
    expect(r.status).toBe(400);
    expect(monde.courrier).toHaveLength(0);
  });
});

describe('serveurs MCP : brain.alcoria.fr', () => {
  test('enregistrement dynamique, accord demandé une fois, jeton dont l\'audience est la ressource', async () => {
    const monde = monter();
    const aller = navigateur(monde.s);
    const inscription = await monde.s.fetch(new Request(`${ISSUER}/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client_name: 'Claude Code', redirect_uris: ['http://localhost:4567/callback'], grant_types: ['authorization_code', 'refresh_token'], token_endpoint_auth_method: 'none' }),
    }));
    expect(inscription.status).toBe(201);
    const client = await inscription.json();
    expect(client.client_secret).toBeUndefined();
    await connecter(aller, monde);

    // a native app picks another loopback port at each launch (RFC 8252)
    const { v, url } = await demandeAuth({ client_id: client.client_id, redirect_uri: 'http://localhost:61000/callback', resource: BRAIN, scope: 'offline_access' });
    let r = await aller(url);
    const html = await r.text();
    expect(html).toContain('Autoriser Claude Code ?');
    expect(html).toContain('brain.alcoria.fr');
    expect(html).toContain('localhost:61000');

    r = await aller('/accord', { form: { demande: champ(html, 'demande'), csrf: champ(html, 'csrf'), decision: 'oui' } });
    const code = new URL(r.headers.get('location')).searchParams.get('code');
    const jetons = await (await echanger(monde.s, { grant_type: 'authorization_code', code, client_id: client.client_id, redirect_uri: 'http://localhost:61000/callback', code_verifier: v, resource: BRAIN })).json();
    const acces = await lireJwt(monde.s, jetons.access_token);
    expect(acces.aud).toBe(BRAIN);
    expect(jetons.id_token).toBeUndefined();
    expect(jetons.refresh_token).toBeString();

    // a token for brain is refused by /userinfo, whose audience is the SSO itself
    expect((await monde.s.fetch(new Request(`${ISSUER}/userinfo`, { headers: { authorization: `Bearer ${jetons.access_token}` } }))).status).toBe(401);

    const encore = await demandeAuth({ client_id: client.client_id, redirect_uri: 'http://localhost:61001/callback', resource: BRAIN, scope: 'offline_access' });
    r = await aller(encore.url);
    expect(new URL(r.headers.get('location')).searchParams.get('code')).toBeString();

    const rafraichi = await (await echanger(monde.s, { grant_type: 'refresh_token', refresh_token: jetons.refresh_token, client_id: client.client_id, resource: BRAIN })).json();
    expect((await lireJwt(monde.s, rafraichi.access_token)).aud).toBe(BRAIN);
  });

  test('refus de l\'accord, ressource inconnue, accord posté sans le jeton de la session', async () => {
    const monde = monter();
    const aller = navigateur(monde.s);
    const { id } = await enregistrer(monde.db, { nom: 'Appli', redirections: ['https://appli.example/cb'], rafraichir: false, origine: 'inscription' }, monde.horloge.t);
    await connecter(aller, monde);

    let r = await aller((await demandeAuth({ client_id: id, redirect_uri: 'https://appli.example/cb', resource: 'https://ailleurs.example/mcp' })).url);
    expect(new URL(r.headers.get('location')).searchParams.get('error')).toBe('invalid_target');

    const html = await (await aller((await demandeAuth({ client_id: id, redirect_uri: 'https://appli.example/cb', resource: BRAIN })).url)).text();
    r = await aller('/accord', { form: { demande: champ(html, 'demande'), csrf: 'faux', decision: 'oui' } });
    expect(r.status).toBe(400);
    r = await aller('/accord', { form: { demande: champ(html, 'demande'), csrf: champ(html, 'csrf'), decision: 'oui' }, origine: 'https://pirate.example' });
    expect(r.status).toBe(400);
    r = await aller('/accord', { form: { demande: champ(html, 'demande'), csrf: champ(html, 'csrf'), decision: 'non' } });
    const u = new URL(r.headers.get('location'));
    expect(u.searchParams.get('error')).toBe('access_denied');
    expect(u.searchParams.get('iss')).toBe(ISSUER);
  });

  test('document de métadonnées client (claude.ai) : lu, validé, mis en cache', async () => {
    let lectures = 0;
    const doc = { client_id: CIMD, client_name: 'Claude', redirect_uris: ['https://claude.ai/api/mcp/auth_callback'], grant_types: ['authorization_code', 'refresh_token'], token_endpoint_auth_method: 'none' };
    const monde = monter({ documents: { get [CIMD]() { lectures++; return doc; } } });
    const aller = navigateur(monde.s);
    await connecter(aller, monde);
    const { v, url } = await demandeAuth({ client_id: CIMD, redirect_uri: 'https://claude.ai/api/mcp/auth_callback', resource: BRAIN });
    const html = await (await aller(url)).text();
    expect(html).toContain('Autoriser Claude ?');
    const r = await aller('/accord', { form: { demande: champ(html, 'demande'), csrf: champ(html, 'csrf'), decision: 'oui' } });
    const code = new URL(r.headers.get('location')).searchParams.get('code');
    const jetons = await (await echanger(monde.s, { grant_type: 'authorization_code', code, client_id: CIMD, redirect_uri: 'https://claude.ai/api/mcp/auth_callback', code_verifier: v, resource: BRAIN })).json();
    expect((await lireJwt(monde.s, jetons.access_token)).client_id).toBe(CIMD);
    expect(lectures).toBe(1);
  });

  test('document client refusé : client_id différent, adresse de retour absente, client_id sans chemin', async () => {
    const autre = 'https://exemple.test/client.json';
    const monde = monter({ documents: { [autre]: { client_id: 'https://ailleurs.test/client.json', redirect_uris: ['https://exemple.test/cb'] } } });
    const aller = navigateur(monde.s);
    for (const client_id of [autre, 'https://exemple.test', 'https://exemple.test/absent.json']) {
      const r = await aller((await demandeAuth({ client_id, redirect_uri: 'https://exemple.test/cb' })).url);
      expect(r.status).toBe(400);
    }
  });

  test('l\'enregistrement refuse les adresses dangereuses', async () => {
    const { s } = monter();
    for (const redirect_uris of [['http://exemple.test/cb'], ['javascript:alert(1)'], ['https://exemple.test/cb#x'], []]) {
      const r = await s.fetch(new Request(`${ISSUER}/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ redirect_uris }) }));
      expect(r.status).toBe(400);
    }
  });
});

describe('déconnexion et administration', () => {
  test('déconnexion demandée par l\'application, retour sur son adresse enregistrée', async () => {
    const monde = monter();
    const { id, secret } = await clientInterne(monde);
    const aller = navigateur(monde.s);
    await connecter(aller, monde);
    const { v, url } = await demandeAuth({ client_id: id, redirect_uri: 'https://outil.alcoria.fr/retour', scope: 'openid' });
    const code = new URL((await aller(url)).headers.get('location')).searchParams.get('code');
    const { id_token } = await (await echanger(monde.s, { grant_type: 'authorization_code', code, redirect_uri: 'https://outil.alcoria.fr/retour', code_verifier: v }, basique(id, secret))).json();
    let r = await aller(`/deconnexion?${new URLSearchParams({ id_token_hint: id_token, post_logout_redirect_uri: 'https://outil.alcoria.fr/', state: 's' })}`);
    expect(r.headers.get('location')).toBe('https://outil.alcoria.fr/?state=s');
    r = await aller('/');
    expect(r.headers.get('location')).toBe('/connexion');
  });

  test('sans preuve de l\'application, la déconnexion se confirme', async () => {
    const monde = monter();
    const aller = navigateur(monde.s);
    await connecter(aller, monde);
    const html = await (await aller('/deconnexion')).text();
    expect(html).toContain('Se déconnecter ?');
    expect((await aller('/')).status).toBe(200);
    await aller('/deconnexion', { form: { csrf: champ(html, 'csrf') } });
    expect((await aller('/')).status).toBe(303);
  });

  test('l\'administration est réservée aux admins ; un client ajouté montre son secret une fois ; bloquer coupe les jetons', async () => {
    const monde = monter();
    const gabriel = navigateur(monde.s);
    await connecter(gabriel, monde, 'gabriel@alcoria.fr', { prenom: 'Gabriel', nom: 'Desbouis' });
    expect((await gabriel('/admin')).status).toBe(403);

    const tom = navigateur(monde.s);
    await connecter(tom, monde);
    let html = await (await tom('/admin')).text();
    const csrf = champ(html, 'csrf');
    expect((await tom('/admin/clients', { form: { csrf: 'faux', nom: 'X', redirections: 'https://x.test/cb' } })).status).toBe(400);
    html = await (await tom('/admin/clients', { form: { csrf, nom: 'WorkOS', redirections: 'https://auth.workos.test/sso/oidc/callback', confidentiel: 'on', interne: 'on', rafraichir: 'on' } })).text();
    expect(html).toContain('Copiez le secret maintenant');
    const id = /client_id<\/dt><dd><code>([^<]+)/.exec(html)[1];
    const secret = /client_secret<\/dt><dd><code>([^<]+)/.exec(html)[1];

    const { v, url } = await demandeAuth({ client_id: id, redirect_uri: 'https://auth.workos.test/sso/oidc/callback', scope: 'openid offline_access' });
    const code = new URL((await gabriel(url)).headers.get('location')).searchParams.get('code');
    const jetons = await (await echanger(monde.s, { grant_type: 'authorization_code', code, redirect_uri: 'https://auth.workos.test/sso/oidc/callback', code_verifier: v, client_id: id, client_secret: secret })).json();
    expect(jetons.refresh_token).toBeString();

    const idGabriel = monde.db.get('SELECT id FROM utilisateurs WHERE email = ?', 'gabriel@alcoria.fr').id;
    await tom('/admin/utilisateurs', { form: { csrf, id: idGabriel, actif: '0' } });
    expect((await echanger(monde.s, { grant_type: 'refresh_token', refresh_token: jetons.refresh_token, client_id: id, client_secret: secret })).status).toBe(400);
    expect((await gabriel('/')).status).toBe(303);
    expect((await gabriel('/connexion', { form: { email: 'gabriel@alcoria.fr' } })).status).toBe(400);
  });
});

test('les pages refusent d\'être encadrées et ne sont pas mises en cache', async () => {
  const r = await monter().s.fetch(new Request(`${ISSUER}/connexion`));
  expect(r.headers.get('x-frame-options')).toBe('DENY');
  expect(r.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
  expect(r.headers.get('cache-control')).toBe('no-store');
});

test('le favicon, les polices et le symbole du SSO sont ceux du site', () => {
  const racine = path.join(import.meta.dir, '..', '..');
  const lire = f => readFileSync(path.join(racine, f));
  for (const f of ['favicon.svg', 'f/sora-latin-wght-normal.woff2', 'f/red-hat-text-latin-wght-normal.woff2']) {
    expect(lire(`sso/public/${f}`).equals(lire(`site/public/${f}`))).toBe(true);
  }
  const trace = s => (s.match(/SYMBOLE = '([^']+)'/) ?? s.match(/ d="([^"]+)"/))[1];
  expect(trace(lire('sso/src/pages.js').toString())).toBe(trace(lire('site/src/app/Symbole.jsx').toString()));
});
