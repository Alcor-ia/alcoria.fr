// Alcoria's web server, for the VPS: serves the built site (apps/site/dist) and receives the contact
// form (POST /api/contact), which it mails to the team through Resend.
// Configured by environment variables only (see .env.example at the repo root): no secret in the repo.
import path from 'node:path';
import { envoyerParResend } from './mail.js';

const MAX_CORPS = 20_000;                // bytes accepted for one form
const FENETRE = 10 * 60_000, MAX_ENVOIS = 5;   // per address: 5 messages every 10 minutes
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const TYPES_LONGS = /\.(woff2|webp|jpg|png|svg|mp4)$/;

const ENVOYE = 'C\'est envoyé. On vous répond par mail.';

// the fields of the form, checked; returns { erreur } or { nom, email, message, robot }
export function lireMessage(d) {
  const t = k => (typeof d?.[k] === 'string' ? d[k].trim() : '');
  const nom = t('nom'), email = t('email'), message = t('message');
  if (t('site')) return { robot: true };   // honeypot: hidden field, left empty by people
  if (!nom || nom.length > 120) return { erreur: 'nom' };
  if (!EMAIL.test(email) || email.length > 200) return { erreur: 'email' };
  if (!message || message.length > 5000) return { erreur: 'message' };
  return { nom, email, message };
}

export function creerServeur({ dist, envoyer, faireConfianceAuProxy = false, port = 0 }) {
  const racine = path.resolve(dist);
  const envois = new Map();   // address -> timestamps of recent messages

  const trop = ip => {
    const now = Date.now(), recents = (envois.get(ip) || []).filter(t => now - t < FENETRE);
    if (recents.length >= MAX_ENVOIS) { envois.set(ip, recents); return true; }
    recents.push(now); envois.set(ip, recents);
    if (envois.size > 10_000) envois.clear();
    return false;
  };

  const entetes = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
  // fetch() from the page asks for JSON; a plain form post (no JavaScript) gets a short page
  const reponse = (corps, status, enJson) => enJson
    ? Response.json(corps, { status, headers: entetes })
    : new Response(page(corps.ok ? ENVOYE : 'L\'envoi n\'a pas marché. Écrivez-nous à contact@alcoria.fr.'), { status, headers: { ...entetes, 'content-type': 'text/html; charset=utf-8' } });

  async function contact(req, ip) {
    const enJson = (req.headers.get('accept') || '').includes('application/json');
    const origine = req.headers.get('origin');
    if (origine && new URL(origine).host !== req.headers.get('host')) return reponse({ ok: false }, 403, enJson);
    if (+(req.headers.get('content-length') || 0) > MAX_CORPS) return reponse({ ok: false }, 413, enJson);
    let d;
    try {
      const type = req.headers.get('content-type') || '';
      const brut = await req.text();
      if (brut.length > MAX_CORPS) return reponse({ ok: false }, 413, enJson);
      d = type.includes('application/json') ? JSON.parse(brut) : Object.fromEntries(new URLSearchParams(brut));
    } catch { return reponse({ ok: false }, 400, enJson); }
    const m = lireMessage(d);
    if (m.robot) return reponse({ ok: true }, 200, enJson);
    if (m.erreur) return reponse({ ok: false, champ: m.erreur }, 400, enJson);
    if (trop(ip)) return reponse({ ok: false }, 429, enJson);
    try { await envoyer(m); } catch (e) { console.error('contact:', e.message); return reponse({ ok: false }, 502, enJson); }
    return reponse({ ok: true }, 200, enJson);
  }

  async function fichier(pathname) {
    let p = decodeURIComponent(pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.resolve(racine, '.' + p);
    if (f !== racine && !f.startsWith(racine + path.sep)) return new Response('', { status: 404 });
    const file = Bun.file(f);
    if (!(await file.exists())) {
      // /blog -> /blog/
      if (!path.extname(f) && await Bun.file(path.join(f, 'index.html')).exists()) return Response.redirect(pathname + '/', 301);
      return new Response('Page introuvable', { status: 404, headers: { ...entetes, 'content-type': 'text/plain; charset=utf-8' } });
    }
    const cache = f.endsWith('.html') ? 'no-cache' : TYPES_LONGS.test(f) ? 'public, max-age=604800' : 'public, max-age=3600';
    return new Response(file, { headers: { ...entetes, 'cache-control': cache } });
  }

  return Bun.serve({
    port,
    async fetch(req, server) {
      const url = new URL(req.url);
      if (url.pathname === '/api/contact') {
        if (req.method !== 'POST') return new Response('', { status: 405, headers: { allow: 'POST' } });
        const ip = (faireConfianceAuProxy && req.headers.get('x-forwarded-for')?.split(',')[0].trim()) || server.requestIP(req)?.address || '?';
        return contact(req, ip);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405 });
      return fichier(url.pathname);
    },
  });
}

// the page shown after sending without JavaScript
const page = texte => `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Alcoria</title><link rel="stylesheet" href="/css/style.css"><body class="contact" style="min-height:100vh;display:grid;place-items:center;text-align:center"><div class="wrap" style="display:grid;gap:24px;justify-items:center"><p class="grand">${texte}</p><p><a class="btn or" href="/">Retour au site</a></p></div></body></html>`;

if (import.meta.main) {
  const env = Bun.env;
  const dist = env.SITE_DIST || path.join(import.meta.dir, '../site/dist');
  if (!env.RESEND_API_KEY) console.warn('RESEND_API_KEY absente : le formulaire de contact répondra par une erreur.');
  const envoyer = env.RESEND_API_KEY
    ? m => envoyerParResend(m, { cle: env.RESEND_API_KEY, de: env.CONTACT_FROM || 'Site Alcoria <site@alcoria.fr>', a: env.CONTACT_TO || 'contact@alcoria.fr' })
    : async () => { throw new Error('RESEND_API_KEY absente'); };
  const s = creerServeur({ dist, envoyer, faireConfianceAuProxy: env.TRUST_PROXY === '1', port: +(env.PORT || 3000) });
  console.log(`http://localhost:${s.port} (site : ${dist})`);
}
