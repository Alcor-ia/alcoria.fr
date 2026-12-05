// Alcoria's web server, for the VPS: serves the built site (apps/site/dist) and receives the contact
// form (POST /api/contact), which it mails to the team through Resend.
// Configured by environment variables only (see .env.example at the repo root): no secret in the repo.
import path from 'node:path';
import { envoyerParResend } from './mail.js';
import { lireMessage, traiterContact, ENTETES as entetes } from './contact.js';

const FENETRE = 10 * 60_000, MAX_ENVOIS = 5;   // per address: 5 messages every 10 minutes
const TYPES_LONGS = /\.(woff2|webp|jpg|png|svg|mp4|avif)$/;
const TEXTES = /\.(html|css|js|svg|txt|xml|json)$/;   // compressed when the browser accepts gzip

export { lireMessage };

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

  // versioned: a link with ?v=<hash> (build.js) never changes, so it is kept a year, like on Cloudflare (_headers)
  async function fichier(pathname, versionne = false, gzip = false) {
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
    const cache = f.endsWith('.html') ? 'no-cache' : versionne ? 'public, max-age=31536000, immutable'
      : TYPES_LONGS.test(f) ? 'public, max-age=604800' : 'public, max-age=3600';
    const h = { ...entetes, 'cache-control': cache, 'content-type': file.type };
    if (gzip && TEXTES.test(f)) return new Response(Bun.gzipSync(await file.bytes()), { headers: { ...h, 'content-encoding': 'gzip', vary: 'accept-encoding' } });
    return new Response(file, { headers: h });
  }

  return Bun.serve({
    port,
    async fetch(req, server) {
      const url = new URL(req.url);
      if (url.pathname === '/api/contact') {
        if (req.method !== 'POST') return new Response('', { status: 405, headers: { allow: 'POST' } });
        const ip = (faireConfianceAuProxy && req.headers.get('x-forwarded-for')?.split(',')[0].trim()) || server.requestIP(req)?.address || '?';
        return traiterContact(req, { envoyer, depasse: async () => trop(ip) });
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405 });
      return fichier(url.pathname, url.searchParams.has('v'), /\bgzip\b/.test(req.headers.get('accept-encoding') || ''));
    },
  });
}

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
