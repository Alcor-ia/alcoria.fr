// The identity provider: OAuth 2.1 and OpenID Connect, authorization code with PKCE only.
// Follows the MCP authorization spec (https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization):
// RFC 8414 and OIDC discovery, Client ID Metadata Documents, RFC 7591 registration, RFC 8707 resources (the
// access token's audience), RFC 9207 `iss` in every authorization response, RFC 9068 JWT access tokens.
// Login: a 6-digit code mailed to an address of the company's domain.
//
// creerServeur({ db, config, envoyerCode, chercher, maintenant }) returns fetch(request) => Response.
// config: { issuer, domaine, admins: [emails], ressources: [URLs] }.
import { migrer, nettoyer } from './base.js';
import { trouverClient, enregistrer, lireMetadonnees, listerClients, redirectionEnregistree, redirectionValide } from './clients.js';
import { aleatoire, genererCle, sha256, signer, verifier } from './jeton.js';
import * as P from './pages.js';

const MIN = 60_000, JOUR = 24 * 3600_000;
const DUREES = { demande: 10 * MIN, essai: 10 * MIN, code: MIN, acces: 3600, session: 14 * JOUR, rafraichir: 30 * JOUR, cleRetiree: 7 * JOUR };
const SCOPES = ['openid', 'profile', 'email', 'offline_access'];
const COOKIE_SESSION = '__Host-sso', COOKIE_ESSAI = '__Host-sso-essai';
const ESSAIS_PAR_HEURE = 5, TENTATIVES = 5;

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type, mcp-protocol-version', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
const SANS_CACHE = { 'cache-control': 'no-store', pragma: 'no-cache' };
const json = (corps, statut = 200, entetes = {}) => Response.json(corps, { status: statut, headers: { ...CORS, ...SANS_CACHE, ...entetes } });
const erreurOAuth = (error, description, statut = 400, entetes = {}) => json({ error, error_description: description }, statut, entetes);
const rediriger = (url, entetes = {}) => new Response(null, { status: 303, headers: { location: url, ...SANS_CACHE, ...entetes } });

const lireCookies = req => Object.fromEntries((req.headers.get('cookie') || '').split(';').map(c => c.trim().split('=')).filter(c => c[0]).map(([k, ...v]) => [k, v.join('=')]));
const cookie = (nom, valeur, duree) => `${nom}=${valeur}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(duree / 1000)}`;
const scopesDe = s => [...new Set(String(s || '').split(' ').filter(Boolean))];

export function creerServeur({ db, config, envoyerCode, chercher = fetch, maintenant = () => Date.now() }) {
  migrer(db);
  const { issuer, domaine } = config;
  const admins = new Set((config.admins || []).map(a => a.toLowerCase()));
  const url = chemin => `${issuer}${chemin}`;

  // ---- signing keys
  async function cleActive() {
    const l = db.get('SELECT * FROM cles WHERE retiree IS NULL ORDER BY cree DESC LIMIT 1');
    if (l) return { kid: l.kid, prive: JSON.parse(l.prive) };
    const c = await genererCle();
    db.run('INSERT INTO cles (kid, prive, public, cree) VALUES (?, ?, ?, ?)', c.kid, JSON.stringify(c.prive), JSON.stringify(c.public), maintenant());
    return { kid: c.kid, prive: c.prive };
  }
  const clesPubliques = () => db.all('SELECT public FROM cles WHERE retiree IS NULL OR retiree > ? ORDER BY cree DESC', maintenant() - DUREES.cleRetiree).map(l => JSON.parse(l.public));
  async function changerCle() {
    db.run('UPDATE cles SET retiree = ? WHERE retiree IS NULL', maintenant());
    await cleActive();
  }

  // ---- sessions and people
  async function session(req) {
    const id = lireCookies(req)[COOKIE_SESSION];
    if (!id) return null;
    const s = db.get('SELECT * FROM sessions WHERE hash = ? AND expire > ?', await sha256(id), maintenant());
    if (!s) return null;
    const utilisateur = db.get('SELECT * FROM utilisateurs WHERE id = ? AND actif = 1', s.utilisateur);
    return utilisateur && { ...s, utilisateur };
  }
  async function ouvrirSession(utilisateurId) {
    const id = aleatoire();
    db.run('INSERT INTO sessions (hash, utilisateur, csrf, connexion, expire) VALUES (?, ?, ?, ?, ?)', await sha256(id), utilisateurId, aleatoire(), maintenant(), maintenant() + DUREES.session);
    return cookie(COOKIE_SESSION, id, DUREES.session);
  }
  const estAdmin = u => admins.has(u.email);
  const nomComplet = u => [u.prenom, u.nom].filter(Boolean).join(' ');

  // ---- forms
  async function formulaire(req) {
    const type = req.headers.get('content-type') || '';
    if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) return null;
    try { return await req.formData(); } catch { return null; }
  }
  // forms are posted from our own pages only: same origin, and the session's token
  const memeOrigine = req => { const o = req.headers.get('origin'); return !o || o === issuer; };

  // ---- authorization requests
  const demandeParId = id => {
    const l = id && db.get('SELECT * FROM demandes WHERE id = ? AND expire > ?', String(id), maintenant());
    return l && { id: l.id, cree: l.cree, ...JSON.parse(l.params) };
  };

  // the error goes back to the client, with state and iss (RFC 9207), once client and redirect_uri are trusted
  function retour(d, params) {
    const u = new URL(d.redirect_uri);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    if (d.state) u.searchParams.set('state', d.state);
    u.searchParams.set('iss', issuer);
    return rediriger(u.href);
  }

  function ressourceAutorisee(r) {
    let u;
    try { u = new URL(r); } catch { return false; }
    if (u.hash || r.includes('#') || !['https:', 'http:'].includes(u.protocol)) return false;
    const brut = r.replace(/\/$/, '');
    return (config.ressources || []).some(a => brut === a || brut.startsWith(`${a}/`));
  }

  async function autoriser(req) {
    const p = req.method === 'POST' ? await formulaire(req) : new URL(req.url).searchParams;
    if (!p) return P.erreur('Demande illisible.');
    const lire = k => p.get(k) ?? '';
    const client = await trouverClient(db, lire('client_id'), { chercher, maintenant: maintenant() });
    if (!client) return P.erreur("Cette application n'est pas enregistrée.");
    const redirect_uri = lire('redirect_uri');
    if (!redirect_uri || !redirectionEnregistree(client, redirect_uri)) return P.erreur("L'adresse de retour de cette application n'est pas enregistrée.");
    const d = { client_id: client.id, redirect_uri, state: lire('state') };
    if (lire('response_type') !== 'code') return retour(d, { error: 'unsupported_response_type', error_description: 'response_type=code seulement' });
    if (p.has('request') || p.has('request_uri')) return retour(d, { error: 'request_not_supported' });
    const defi = lire('code_challenge');
    if (lire('code_challenge_method') !== 'S256' || !/^[A-Za-z0-9._~-]{43,128}$/.test(defi)) {
      return retour(d, { error: 'invalid_request', error_description: 'PKCE obligatoire : code_challenge et code_challenge_method=S256' });
    }
    const ressources = p.getAll('resource');
    if (ressources.length > 1 || (ressources.length && !ressourceAutorisee(ressources[0]))) {
      return retour(d, { error: 'invalid_target', error_description: 'Ressource inconnue de ce serveur' });
    }
    const scopes = scopesDe(lire('scope')).filter(s => SCOPES.includes(s));
    if (scopes.includes('offline_access') && !client.rafraichir) scopes.splice(scopes.indexOf('offline_access'), 1);
    const prompt = scopesDe(lire('prompt'));
    if (prompt.includes('none') && prompt.length > 1) return retour(d, { error: 'invalid_request', error_description: 'prompt=none seul' });
    Object.assign(d, { scope: scopes.join(' '), nonce: lire('nonce').slice(0, 512), code_challenge: defi, resource: ressources[0] || '', prompt, login_hint: lire('login_hint').slice(0, 200) });
    const id = aleatoire(16);
    db.run('INSERT INTO demandes (id, params, cree, expire) VALUES (?, ?, ?, ?)', id, JSON.stringify(d), maintenant(), maintenant() + DUREES.demande);
    return poursuivre(req, { id, cree: maintenant(), ...d });
  }

  // after each step (login, name, consent), come back here until a code can be issued
  async function poursuivre(req, d) {
    const s = await session(req);
    const connecte = s && !(d.prompt.includes('login') && s.connexion < d.cree);
    if (!connecte) {
      if (d.prompt.includes('none')) return retour(d, { error: 'login_required' });
      return rediriger(`/connexion?demande=${d.id}`);
    }
    const u = s.utilisateur;
    if (!u.prenom || !u.nom) {
      if (d.prompt.includes('none')) return retour(d, { error: 'interaction_required' });
      return rediriger(`/profil?demande=${d.id}`);
    }
    const client = await trouverClient(db, d.client_id, { chercher, maintenant: maintenant() });
    if (!client) return P.erreur("Cette application n'est plus enregistrée.");
    const deja = db.get('SELECT scope FROM accords WHERE utilisateur = ? AND client = ? AND ressource = ?', u.id, client.id, d.resource)?.scope;
    const accorde = client.interne || (deja !== undefined && scopesDe(d.scope).every(x => scopesDe(deja).includes(x)));
    if (!accorde || d.prompt.includes('consent')) {
      if (d.prompt.includes('none')) return retour(d, { error: 'consent_required' });
      return P.accord({
        demande: d.id, csrf: s.csrf, client: client.nom, hoteRetour: hote(d.redirect_uri),
        ressource: d.resource && hote(d.resource), scopes: scopesDe(d.scope),
      });
    }
    return emettreCode(d, s);
  }
  const hote = u => { try { const x = new URL(u); return x.host || x.protocol; } catch { return u; } };

  async function emettreCode(d, s) {
    db.run('DELETE FROM demandes WHERE id = ?', d.id);
    const code = aleatoire();
    const donnees = { client_id: d.client_id, redirect_uri: d.redirect_uri, scope: d.scope, resource: d.resource, nonce: d.nonce, code_challenge: d.code_challenge, utilisateur: s.utilisateur.id, connexion: s.connexion };
    db.run('INSERT INTO codes (hash, donnees, famille, expire) VALUES (?, ?, ?, ?)', await sha256(code), JSON.stringify(donnees), aleatoire(16), maintenant() + DUREES.code);
    return retour(d, { code });
  }

  async function decider(req) {
    const f = await formulaire(req);
    const s = await session(req);
    const d = f && demandeParId(f.get('demande'));
    if (!memeOrigine(req) || !s || !d || f.get('csrf') !== s.csrf) return P.erreur('Cette demande a expiré. Recommencez depuis l\'application.');
    if (f.get('decision') !== 'oui') {
      db.run('DELETE FROM demandes WHERE id = ?', d.id);
      return retour(d, { error: 'access_denied' });
    }
    const avant = scopesDe(db.get('SELECT scope FROM accords WHERE utilisateur = ? AND client = ? AND ressource = ?', s.utilisateur.id, d.client_id, d.resource)?.scope);
    db.run('INSERT OR REPLACE INTO accords (utilisateur, client, ressource, scope) VALUES (?, ?, ?, ?)', s.utilisateur.id, d.client_id, d.resource, [...new Set([...avant, ...scopesDe(d.scope)])].join(' '));
    return emettreCode(d, s);
  }

  // ---- login by code
  const emailValide = m => /^[^\s@]+@[^\s@]+$/.test(m) && m.length <= 200;

  async function pageConnexion(req) {
    const q = new URL(req.url).searchParams;
    const d = demandeParId(q.get('demande'));
    return P.connexion({ demande: d?.id, email: d?.login_hint || '' });
  }

  async function demanderCode(req) {
    const f = await formulaire(req);
    if (!f || !memeOrigine(req)) return P.erreur('Demande illisible.');
    const d = demandeParId(f.get('demande'));
    const email = String(f.get('email') || '').trim().toLowerCase();
    if (!emailValide(email) || !email.endsWith(`@${domaine}`)) return P.connexion({ demande: d?.id, email, erreur: `Utilisez votre adresse @${domaine}.` });
    const bloque = db.get('SELECT 1 FROM utilisateurs WHERE email = ? AND actif = 0', email);
    if (bloque) return P.connexion({ demande: d?.id, email, erreur: 'Cette adresse est bloquée. Demandez à un administrateur.' });
    const recents = db.get('SELECT count(*) AS n FROM essais WHERE email = ? AND cree > ?', email, maintenant() - 60 * MIN).n;
    if (recents >= ESSAIS_PAR_HEURE) return P.connexion({ demande: d?.id, email, erreur: 'Trop de codes demandés. Réessayez dans une heure.' });
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
    const essai = aleatoire();
    db.run('INSERT INTO essais (hash, email, code, expire, cree) VALUES (?, ?, ?, ?, ?)', await sha256(essai), email, await sha256(`${essai}:${code}`), maintenant() + DUREES.essai, maintenant());
    try { await envoyerCode({ email, code }); } catch {
      return P.connexion({ demande: d?.id, email, erreur: "Le code n'a pas pu partir. Réessayez dans un instant." });
    }
    return P.saisieCode({ email, demande: d?.id }, { 'set-cookie': cookie(COOKIE_ESSAI, essai, DUREES.essai) });
  }

  async function verifierCode(req) {
    const f = await formulaire(req);
    const essai = lireCookies(req)[COOKIE_ESSAI];
    if (!f || !memeOrigine(req) || !essai) return P.erreur('Ce code a expiré. Demandez-en un nouveau.');
    const d = demandeParId(f.get('demande'));
    const hash = await sha256(essai);
    const e = db.get('SELECT * FROM essais WHERE hash = ? AND expire > ?', hash, maintenant());
    if (!e || e.tentatives >= TENTATIVES) return P.connexion({ demande: d?.id, erreur: 'Ce code a expiré. Demandez-en un nouveau.' });
    const saisi = String(f.get('code') || '').replace(/\s/g, '');
    if (await sha256(`${essai}:${saisi}`) !== e.code) {
      db.run('UPDATE essais SET tentatives = tentatives + 1 WHERE hash = ?', hash);
      return P.saisieCode({ email: e.email, demande: d?.id, erreur: 'Ce code ne correspond pas.' });
    }
    db.run('DELETE FROM essais WHERE hash = ?', hash);
    let u = db.get('SELECT * FROM utilisateurs WHERE email = ?', e.email);
    if (!u) {
      db.run('INSERT INTO utilisateurs (id, email, cree) VALUES (?, ?, ?)', crypto.randomUUID(), e.email, maintenant());
      u = db.get('SELECT * FROM utilisateurs WHERE email = ?', e.email);
    }
    if (!u.actif) return P.erreur('Cette adresse est bloquée. Demandez à un administrateur.', 403);
    const entetes = new Headers({ location: d ? `/suite?demande=${d.id}` : '/', ...SANS_CACHE });
    entetes.append('set-cookie', await ouvrirSession(u.id));
    entetes.append('set-cookie', cookie(COOKIE_ESSAI, '', 0));
    return new Response(null, { status: 303, headers: entetes });
  }

  async function pageProfil(req) {
    const s = await session(req);
    if (!s) return rediriger('/connexion');
    const d = demandeParId(new URL(req.url).searchParams.get('demande'));
    return P.profil({ demande: d?.id, csrf: s.csrf, prenom: s.utilisateur.prenom || '', nom: s.utilisateur.nom || '' });
  }

  async function enregistrerProfil(req) {
    const f = await formulaire(req);
    const s = await session(req);
    if (!f || !s || !memeOrigine(req) || f.get('csrf') !== s.csrf) return P.erreur('Cette page a expiré. Reconnectez-vous.');
    const d = demandeParId(f.get('demande'));
    const prenom = String(f.get('prenom') || '').trim().slice(0, 60), nom = String(f.get('nom') || '').trim().slice(0, 60);
    if (!prenom || !nom) return P.profil({ demande: d?.id, csrf: s.csrf, prenom, nom, erreur: 'Indiquez votre prénom et votre nom.' });
    db.run('UPDATE utilisateurs SET prenom = ?, nom = ? WHERE id = ?', prenom, nom, s.utilisateur.id);
    return rediriger(d ? `/suite?demande=${d.id}` : '/');
  }

  // ---- token endpoint
  async function authentifierClient(req, f) {
    let id = f.get('client_id'), secret = f.get('client_secret'), basique = false;
    const auth = req.headers.get('authorization') || '';
    if (auth.startsWith('Basic ')) {
      basique = true;
      let brut;
      try { brut = atob(auth.slice(6)); } catch { return { erreur: 'invalid_client' }; }
      const i = brut.indexOf(':');
      if (i < 0) return { erreur: 'invalid_client' };
      try {
        const [bid, bsecret] = [brut.slice(0, i), brut.slice(i + 1)].map(x => decodeURIComponent(x.replace(/\+/g, ' ')));
        if (id && id !== bid) return { erreur: 'invalid_client' };
        id = bid; secret = bsecret;
      } catch { return { erreur: 'invalid_client' }; }
    }
    const client = await trouverClient(db, id, { chercher, maintenant: maintenant() });
    const bon = client && (client.secret ? !!secret && await sha256(secret) === client.secret : !secret);
    return bon ? { client } : { erreur: 'invalid_client', basique };
  }

  function claimsProfil(u, scopes) {
    const c = {};
    if (scopes.includes('email')) Object.assign(c, { email: u.email, email_verified: true });
    if (scopes.includes('profile')) Object.assign(c, { name: nomComplet(u), given_name: u.prenom, family_name: u.nom });
    return c;
  }

  async function emettreJetons({ client, u, scope, resource, nonce, connexion, famille }) {
    const t = Math.floor(maintenant() / 1000);
    const scopes = scopesDe(scope);
    const cle = await cleActive();
    const acces = await signer({
      iss: issuer, sub: u.id, aud: resource || issuer, client_id: client.id, scope, iat: t, exp: t + DUREES.acces,
      jti: aleatoire(16), auth_time: Math.floor(connexion / 1000), ...claimsProfil(u, scopes),
    }, cle, 'at+jwt');
    const r = { access_token: acces, token_type: 'Bearer', expires_in: DUREES.acces, scope };
    if (scopes.includes('openid')) {
      r.id_token = await signer({
        iss: issuer, sub: u.id, aud: client.id, iat: t, exp: t + DUREES.acces, auth_time: Math.floor(connexion / 1000),
        ...(nonce ? { nonce } : {}), ...claimsProfil(u, scopes),
      }, cle);
    }
    if (client.rafraichir) {
      const jeton = aleatoire();
      db.run('INSERT INTO jetons (hash, famille, client, utilisateur, scope, ressource, connexion, expire) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        await sha256(jeton), famille, client.id, u.id, scope, resource, connexion, maintenant() + DUREES.rafraichir);
      r.refresh_token = jeton;
    }
    return json(r);
  }

  async function jeton(req) {
    const f = await formulaire(req);
    if (!f) return erreurOAuth('invalid_request', 'Corps application/x-www-form-urlencoded attendu');
    const a = await authentifierClient(req, f);
    if (a.erreur) return erreurOAuth('invalid_client', 'Client inconnu ou secret faux', 401, a.basique ? { 'www-authenticate': 'Basic realm="sso"' } : {});
    const { client } = a;
    const type = f.get('grant_type');

    if (type === 'authorization_code') {
      const hash = await sha256(String(f.get('code') || ''));
      const l = db.get('UPDATE codes SET utilise = 1 WHERE hash = ? AND utilise = 0 AND expire > ? RETURNING donnees, famille', hash, maintenant());
      if (!l) {
        // a code presented twice: the tokens it gave are revoked (OAuth 2.1 §4.1.3)
        const reutilise = db.get('SELECT famille FROM codes WHERE hash = ? AND utilise = 1', hash);
        if (reutilise) db.run('DELETE FROM jetons WHERE famille = ?', reutilise.famille);
        return erreurOAuth('invalid_grant', 'Code inconnu, expiré ou déjà utilisé');
      }
      const c = JSON.parse(l.donnees);
      if (c.client_id !== client.id || f.get('redirect_uri') !== c.redirect_uri) return erreurOAuth('invalid_grant', 'Code émis pour une autre application ou une autre adresse de retour');
      const verif = String(f.get('code_verifier') || '');
      if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verif) || await sha256(verif) !== c.code_challenge) return erreurOAuth('invalid_grant', 'code_verifier faux');
      const ressource = f.get('resource');
      if (ressource && ressource !== c.resource) return erreurOAuth('invalid_target', 'Ressource différente de celle de la demande');
      const u = db.get('SELECT * FROM utilisateurs WHERE id = ? AND actif = 1', c.utilisateur);
      if (!u) return erreurOAuth('invalid_grant', 'Compte bloqué');
      return emettreJetons({ client, u, scope: c.scope, resource: c.resource, nonce: c.nonce, connexion: c.connexion, famille: l.famille });
    }

    if (type === 'refresh_token') {
      const hash = await sha256(String(f.get('refresh_token') || ''));
      const t = db.get('UPDATE jetons SET utilise = 1 WHERE hash = ? AND utilise = 0 AND expire > ? RETURNING *', hash, maintenant());
      if (!t) {
        // a refresh token used twice was stolen or replayed: the whole family goes (OAuth 2.1 §4.3.1)
        const vole = db.get('SELECT famille FROM jetons WHERE hash = ? AND utilise = 1', hash);
        if (vole) db.run('DELETE FROM jetons WHERE famille = ?', vole.famille);
        return erreurOAuth('invalid_grant', 'Jeton inconnu, expiré ou déjà utilisé');
      }
      if (t.client !== client.id) return erreurOAuth('invalid_grant', 'Jeton émis pour une autre application');
      const ressource = f.get('resource');
      if (ressource && ressource !== t.ressource) return erreurOAuth('invalid_target', 'Ressource différente de celle du jeton');
      const demande = f.get('scope') ? scopesDe(f.get('scope')) : scopesDe(t.scope);
      if (demande.some(x => !scopesDe(t.scope).includes(x))) return erreurOAuth('invalid_scope', 'Plus de droits que le jeton d\'origine');
      const u = db.get('SELECT * FROM utilisateurs WHERE id = ? AND actif = 1', t.utilisateur);
      if (!u) return erreurOAuth('invalid_grant', 'Compte bloqué');
      return emettreJetons({ client, u, scope: demande.join(' '), resource: t.ressource, nonce: '', connexion: t.connexion, famille: t.famille });
    }

    return erreurOAuth('unsupported_grant_type', 'authorization_code ou refresh_token');
  }

  async function revoquer(req) {
    const f = await formulaire(req);
    if (!f) return erreurOAuth('invalid_request', 'Corps application/x-www-form-urlencoded attendu');
    const a = await authentifierClient(req, f);
    if (a.erreur) return erreurOAuth('invalid_client', 'Client inconnu ou secret faux', 401);
    const t = db.get('SELECT famille, client FROM jetons WHERE hash = ?', await sha256(String(f.get('token') || '')));
    if (t && t.client === a.client.id) db.run('DELETE FROM jetons WHERE famille = ?', t.famille);
    return json({});
  }

  async function infosUtilisateur(req) {
    const auth = req.headers.get('authorization') || '';
    const refus = d => new Response(null, { status: 401, headers: { ...CORS, ...SANS_CACHE, 'www-authenticate': `Bearer error="invalid_token", error_description="${d}"` } });
    if (!auth.startsWith('Bearer ')) return new Response(null, { status: 401, headers: { ...CORS, 'www-authenticate': 'Bearer' } });
    const v = await verifier(auth.slice(7), clesPubliques(), maintenant());
    if (!v || v.entete.typ !== 'at+jwt' || v.charge.iss !== issuer || v.charge.aud !== issuer) return refus('Jeton invalide');
    if (!scopesDe(v.charge.scope).includes('openid')) return refus('Scope openid absent');
    const u = db.get('SELECT * FROM utilisateurs WHERE id = ? AND actif = 1', v.charge.sub);
    if (!u) return refus('Compte bloqué');
    return json({ sub: u.id, ...claimsProfil(u, scopesDe(v.charge.scope)) });
  }

  async function inscrire(req) {
    let m;
    try { m = await req.json(); } catch { return erreurOAuth('invalid_client_metadata', 'JSON attendu'); }
    const l = lireMetadonnees(m);
    if (l.erreur) return erreurOAuth(l.code || 'invalid_client_metadata', l.erreur);
    const { id, secret } = await enregistrer(db, { nom: l.nom || 'Application sans nom', redirections: l.redirections, deconnexions: l.deconnexions, rafraichir: l.rafraichir, confidentiel: l.methode !== 'none', origine: 'inscription' }, maintenant());
    return json({
      client_id: id, ...(secret ? { client_secret: secret, client_secret_expires_at: 0 } : {}), client_id_issued_at: Math.floor(maintenant() / 1000),
      client_name: l.nom || undefined, redirect_uris: l.redirections, post_logout_redirect_uris: l.deconnexions, grant_types: l.types,
      response_types: ['code'], token_endpoint_auth_method: l.methode,
    }, 201);
  }

  // ---- logout (OpenID Connect RP-Initiated Logout): a confirmation, unless the client proves who asks
  async function deconnexion(req) {
    const s = await session(req);
    const p = req.method === 'POST' ? await formulaire(req) : new URL(req.url).searchParams;
    if (!p) return P.erreur('Demande illisible.');
    if (req.method === 'POST' && (!memeOrigine(req) || !s || p.get('csrf') !== s.csrf)) {
      return s ? P.erreur('Cette page a expiré.') : P.deconnecte();
    }
    let client = null;
    const indice = p.get('id_token_hint');
    if (indice) {
      const v = await verifier(indice, clesPubliques(), 0);
      if (v?.charge.iss === issuer) client = await trouverClient(db, v.charge.aud, { chercher, maintenant: maintenant() });
    } else if (p.get('client_id')) client = await trouverClient(db, p.get('client_id'), { chercher, maintenant: maintenant() });
    const retourDemande = p.get('post_logout_redirect_uri');
    const destination = retourDemande && client?.deconnexions.includes(retourDemande) ? retourDemande : null;
    if (req.method === 'GET' && s && !indice) {
      const params = Object.fromEntries(['client_id', 'post_logout_redirect_uri', 'state'].map(k => [k, p.get(k)]).filter(([, v]) => v));
      return P.confirmerDeconnexion({ csrf: s.csrf, params });
    }
    const entetes = { 'set-cookie': cookie(COOKIE_SESSION, '', 0) };
    if (s) db.run('DELETE FROM sessions WHERE hash = ?', s.hash);
    if (!destination) return P.deconnecte(entetes);
    const u = new URL(destination);
    if (p.get('state')) u.searchParams.set('state', p.get('state'));
    return rediriger(u.href, entetes);
  }

  // ---- admin
  async function administrer(req, chemin) {
    const s = await session(req);
    if (!s) return rediriger('/connexion');
    if (!estAdmin(s.utilisateur)) return P.erreur('Cette page est réservée aux administrateurs.', 403);
    const vue = nouveau => P.admin({ csrf: s.csrf, clients: listerClients(db), utilisateurs: db.all('SELECT * FROM utilisateurs ORDER BY email'), nouveau });
    if (req.method === 'GET') return vue();
    const f = await formulaire(req);
    if (!f || !memeOrigine(req) || f.get('csrf') !== s.csrf) return P.erreur('Cette page a expiré.');
    const lignes = k => String(f.get(k) || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (chemin === '/admin/clients') {
      const nom = String(f.get('nom') || '').trim().slice(0, 80);
      const redirections = lignes('redirections'), deconnexions = lignes('deconnexions');
      if (!nom || !redirections.length || ![...redirections, ...deconnexions].every(redirectionValide)) return P.erreur('Nom ou adresses invalides : https, ou http sur la boucle locale.');
      const r = await enregistrer(db, { nom, redirections, deconnexions, interne: f.has('interne'), confidentiel: f.has('confidentiel'), rafraichir: f.has('rafraichir'), origine: 'admin' }, maintenant());
      return vue({ nom, ...r });
    }
    if (chemin === '/admin/clients/supprimer') {
      const id = String(f.get('id'));
      for (const t of ['clients WHERE id', 'jetons WHERE client', 'accords WHERE client']) db.run(`DELETE FROM ${t} = ?`, id);
      return rediriger('/admin');
    }
    if (chemin === '/admin/utilisateurs') {
      const id = String(f.get('id')), actif = f.get('actif') === '1' ? 1 : 0;
      if (id === s.utilisateur.id) return P.erreur('Vous ne pouvez pas bloquer votre propre compte.');
      db.run('UPDATE utilisateurs SET actif = ? WHERE id = ?', actif, id);
      if (!actif) for (const t of ['sessions', 'jetons']) db.run(`DELETE FROM ${t} WHERE utilisateur = ?`, id);
      return rediriger('/admin');
    }
    if (chemin === '/admin/cles') { await changerCle(); return rediriger('/admin'); }
    return new Response('', { status: 404 });
  }

  // ---- discovery
  const metadonnees = () => ({
    issuer,
    authorization_endpoint: url('/authorize'),
    token_endpoint: url('/token'),
    userinfo_endpoint: url('/userinfo'),
    jwks_uri: url('/.well-known/jwks.json'),
    registration_endpoint: url('/register'),
    revocation_endpoint: url('/revoke'),
    end_session_endpoint: url('/deconnexion'),
    scopes_supported: SCOPES,
    response_types_supported: ['code'],
    response_modes_supported: ['query'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    subject_types_supported: ['public'],
    id_token_signing_alg_values_supported: ['RS256'],
    token_endpoint_auth_methods_supported: ['client_secret_basic', 'client_secret_post', 'none'],
    revocation_endpoint_auth_methods_supported: ['client_secret_basic', 'client_secret_post', 'none'],
    code_challenge_methods_supported: ['S256'],
    prompt_values_supported: ['none', 'login', 'consent'],
    claims_supported: ['sub', 'iss', 'aud', 'exp', 'iat', 'auth_time', 'nonce', 'email', 'email_verified', 'name', 'given_name', 'family_name'],
    authorization_response_iss_parameter_supported: true,
    client_id_metadata_document_supported: true,
    request_parameter_supported: false,
    request_uri_parameter_supported: false,
    claims_parameter_supported: false,
  });

  const ROUTES = {
    'GET /.well-known/openid-configuration': () => json(metadonnees(), 200, { 'cache-control': 'public, max-age=3600' }),
    'GET /.well-known/oauth-authorization-server': () => json(metadonnees(), 200, { 'cache-control': 'public, max-age=3600' }),
    'GET /.well-known/jwks.json': async () => { await cleActive(); return json({ keys: clesPubliques() }, 200, { 'cache-control': 'public, max-age=300' }); },
    'GET /authorize': autoriser,
    'POST /authorize': autoriser,
    'GET /suite': async req => {
      const d = demandeParId(new URL(req.url).searchParams.get('demande'));
      return d ? poursuivre(req, d) : P.erreur('Cette demande a expiré. Recommencez depuis l\'application.');
    },
    'POST /accord': decider,
    'GET /connexion': pageConnexion,
    'POST /connexion': demanderCode,
    'POST /connexion/code': verifierCode,
    'GET /profil': pageProfil,
    'POST /profil': enregistrerProfil,
    'POST /token': jeton,
    'GET /userinfo': infosUtilisateur,
    'POST /userinfo': infosUtilisateur,
    'POST /register': inscrire,
    'POST /revoke': revoquer,
    'GET /deconnexion': deconnexion,
    'POST /deconnexion': deconnexion,
    'GET /': async req => {
      const s = await session(req);
      if (!s) return rediriger('/connexion');
      if (!s.utilisateur.prenom || !s.utilisateur.nom) return rediriger('/profil');
      return P.accueil({ utilisateur: s.utilisateur, csrf: s.csrf, admin: estAdmin(s.utilisateur) });
    },
  };

  async function traiter(req) {
    const { pathname } = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'access-control-max-age': '86400' } });
    const route = ROUTES[`${req.method} ${pathname}`];
    if (route) return route(req);
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return administrer(req, pathname);
    if (Object.keys(ROUTES).some(r => r.endsWith(` ${pathname}`))) return new Response('', { status: 405 });
    return P.erreur('Cette page n\'existe pas.', 404);
  }

  return {
    fetch: async req => {
      try { return await traiter(req); } catch (err) {
        console.error(err);
        return P.erreur('Une erreur est survenue. Réessayez dans un instant.', 500);
      }
    },
    nettoyer: () => nettoyer(db, maintenant()),
  };
}

