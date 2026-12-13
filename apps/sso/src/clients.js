// The applications that may ask for a login. Three kinds, as the MCP authorization spec lists them:
// - added by an admin (/admin): the site, WorkOS, internal tools; `interne` skips the consent screen;
// - registered by themselves (RFC 7591, POST /register), for MCP clients that still use it;
// - a Client ID Metadata Document: the client_id is an https URL serving the client's metadata (claude.ai).
// Only the admin's clients are trusted: the others always go through the consent screen.
import { aleatoire, sha256 } from './jeton.js';

const SCHEMAS_INTERDITS = new Set(['javascript:', 'data:', 'file:', 'vbscript:', 'blob:', 'about:', 'ws:', 'wss:', 'ftp:']);
const BOUCLES = new Set(['localhost', '127.0.0.1', '[::1]']);

// https anywhere, http only on the loopback (RFC 8252), or an app's own scheme (cursor://, vscode://)
export function redirectionValide(uri) {
  if (typeof uri !== 'string' || uri.length > 2000) return false;
  let u;
  try { u = new URL(uri); } catch { return false; }
  if (u.hash || uri.includes('#') || u.username || u.password) return false;
  if (u.protocol === 'https:') return !!u.hostname;
  if (u.protocol === 'http:') return BOUCLES.has(u.hostname);
  return /^[a-z][a-z0-9+.-]*:$/.test(u.protocol) && !SCHEMAS_INTERDITS.has(u.protocol);
}

// exact match, except the port of a loopback address, which a native app picks at each launch (RFC 8252 §7.3)
export function redirectionEnregistree(client, uri) {
  if (client.redirections.includes(uri)) return true;
  let u;
  try { u = new URL(uri); } catch { return false; }
  if (u.protocol !== 'http:' || !BOUCLES.has(u.hostname)) return false;
  const sansPort = x => { const v = new URL(x); v.port = ''; return v.href; };
  return client.redirections.some(r => { try { return new URL(r).protocol === 'http:' && sansPort(r) === sansPort(uri); } catch { return false; } });
}

export const estDocumentClient = id => typeof id === 'string' && id.startsWith('https://');

function urlDocumentValide(id) {
  let u;
  try { u = new URL(id); } catch { return false; }
  return u.protocol === 'https:' && u.href === id && u.pathname !== '/' && !u.hash && !u.username && !u.password
    && !u.pathname.split('/').some(s => s === '.' || s === '..');
}

const depuisLigne = l => l && {
  id: l.id, secret: l.secret, nom: l.nom, redirections: JSON.parse(l.redirections), deconnexions: JSON.parse(l.deconnexions),
  rafraichir: !!l.rafraichir, interne: !!l.interne, origine: l.origine,
};

// Checks registration metadata (RFC 7591 §2) and returns what we keep of it, or the reason it is refused.
export function lireMetadonnees(m) {
  if (!m || typeof m !== 'object') return { erreur: 'Métadonnées absentes.' };
  const redirections = m.redirect_uris;
  if (!Array.isArray(redirections) || !redirections.length || redirections.length > 10 || !redirections.every(redirectionValide)) {
    return { erreur: 'redirect_uris : de 1 à 10 adresses https, http sur la boucle locale ou propres à une application.', code: 'invalid_redirect_uri' };
  }
  const types = m.grant_types ?? ['authorization_code'];
  if (!Array.isArray(types) || !types.includes('authorization_code') || types.some(t => t !== 'authorization_code' && t !== 'refresh_token')) {
    return { erreur: 'grant_types : authorization_code, et refresh_token au besoin.' };
  }
  if (m.response_types && (!Array.isArray(m.response_types) || m.response_types.some(t => t !== 'code'))) return { erreur: 'response_types : code seulement.' };
  const methode = m.token_endpoint_auth_method ?? 'client_secret_basic';
  if (!['none', 'client_secret_basic', 'client_secret_post'].includes(methode)) return { erreur: 'token_endpoint_auth_method : none, client_secret_basic ou client_secret_post.' };
  const deconnexions = m.post_logout_redirect_uris ?? [];
  if (!Array.isArray(deconnexions) || deconnexions.length > 10 || !deconnexions.every(redirectionValide)) return { erreur: 'post_logout_redirect_uris invalides.' };
  const nom = typeof m.client_name === 'string' ? m.client_name.trim().slice(0, 80) : '';
  return { redirections, deconnexions, types, methode, nom, rafraichir: types.includes('refresh_token') };
}

export async function enregistrer(db, { nom, redirections, deconnexions = [], rafraichir, interne = false, confidentiel, origine }, maintenant) {
  const id = aleatoire(16);
  const secret = confidentiel ? aleatoire(32) : null;
  db.run('INSERT INTO clients (id, secret, nom, redirections, deconnexions, rafraichir, interne, origine, cree) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    id, secret && await sha256(secret), nom, JSON.stringify(redirections), JSON.stringify(deconnexions), rafraichir ? 1 : 0, interne ? 1 : 0, origine, maintenant);
  return { id, secret };
}

const DOCUMENT_MAX = 10_000;
const CACHE_MIN = 5 * 60_000, CACHE_MAX = 24 * 3600_000, CACHE_DEFAUT = 3600_000;

async function lireDocument(url, chercher) {
  const r = await chercher(url, { redirect: 'manual', headers: { accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
  if (r.status !== 200) return null;
  const corps = await r.text();
  if (corps.length > DOCUMENT_MAX) return null;
  const age = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1]) * 1000;
  try { return { document: JSON.parse(corps), duree: Math.min(CACHE_MAX, Math.max(CACHE_MIN, age || CACHE_DEFAUT)) }; } catch { return null; }
}

// Returns the client, or null when it is unknown or its metadata document is missing or invalid.
export async function trouverClient(db, id, { chercher, maintenant }) {
  if (typeof id !== 'string' || !id) return null;
  if (!estDocumentClient(id)) return depuisLigne(db.get('SELECT * FROM clients WHERE id = ?', id));
  if (!urlDocumentValide(id)) return null;
  let doc = db.get('SELECT document FROM documents_clients WHERE url = ? AND expire > ?', id, maintenant)?.document;
  if (doc) doc = JSON.parse(doc);
  else {
    let lu;
    try { lu = await lireDocument(id, chercher); } catch { return null; }
    if (!lu) return null;
    doc = lu.document;
    db.run('INSERT OR REPLACE INTO documents_clients (url, document, expire) VALUES (?, ?, ?)', id, JSON.stringify(doc), maintenant + lu.duree);
  }
  if (doc?.client_id !== id) return null;
  const m = lireMetadonnees({ ...doc, token_endpoint_auth_method: doc.token_endpoint_auth_method ?? 'none' });
  if (m.erreur || m.methode !== 'none') return null;
  return { id, secret: null, nom: m.nom || new URL(id).hostname, redirections: m.redirections, deconnexions: m.deconnexions, rafraichir: m.rafraichir, interne: false, origine: 'document' };
}

export const listerClients = db => db.all("SELECT * FROM clients ORDER BY origine, cree").map(depuisLigne);
