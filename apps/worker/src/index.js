// Alcoria on Cloudflare: the built site (apps/site/dist) is served as static assets by Cloudflare itself.
// The asset folders (images, videos, fonts, JS, CSS) never wake this Worker (run_worker_first in wrangler.jsonc);
// pages and agent files go through it, for what agents need (apps/serveur/agents.js): Markdown when asked,
// Link and Vary headers, the MCP server on /mcp, and the contact form, mailed through Resend.
// Config: vars in wrangler.jsonc, the Resend key as a Worker secret (RESEND_API_KEY), never in the repo.
import { traiterContact } from '../../serveur/contact.js';
import { envoyerParResend } from '../../serveur/mail.js';
import { servirSite, traiterMcp } from '../../serveur/agents.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const ip = req.headers.get('cf-connecting-ip') || '?';
    const envoyer = async m => {
      if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY absente');
      return envoyerParResend(m, { cle: env.RESEND_API_KEY, de: env.CONTACT_FROM, a: env.CONTACT_TO });
    };
    // Cloudflare rate limiting binding: 5 messages per minute per address (wrangler.jsonc), form and MCP together
    const depasse = async () => !(await env.LIMITE.limit({ key: ip })).success;
    const lire = (chemin, original) => env.ASSETS.fetch(original || new Request(new URL(chemin, url)));

    if (url.pathname === '/api/contact') {
      if (req.method !== 'POST') return new Response('', { status: 405, headers: { allow: 'POST' } });
      return traiterContact(req, { envoyer, depasse });
    }
    if (url.pathname === '/api/status') return Response.json({ status: 'ok', version: '1' }, { headers: { 'cache-control': 'no-store' } });
    if (url.pathname === '/mcp') return traiterMcp(req, { lirePage: c => lire(c), envoyer, depasse });
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405, headers: { allow: 'GET, HEAD' } });
    // a missing page gets dist/404.html with a 404 status from Cloudflare (not_found_handling), or Markdown
    return servirSite(req, lire);
  },
};
