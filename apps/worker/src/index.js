// Alcoria on Cloudflare: the built site (apps/site/dist) is served as static assets by Cloudflare itself,
// this Worker only runs for /api/* (see run_worker_first in wrangler.jsonc): the contact form, mailed through Resend.
// Config: vars in wrangler.jsonc, the Resend key as a Worker secret (RESEND_API_KEY), never in the repo.
import { traiterContact } from '../../serveur/contact.js';
import { envoyerParResend } from '../../serveur/mail.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/contact') return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return new Response('', { status: 405, headers: { allow: 'POST' } });
    const ip = req.headers.get('cf-connecting-ip') || '?';
    const envoyer = async m => {
      if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY absente');
      return envoyerParResend(m, { cle: env.RESEND_API_KEY, de: env.CONTACT_FROM, a: env.CONTACT_TO });
    };
    // Cloudflare rate limiting binding: 5 messages per minute per address (wrangler.jsonc)
    const depasse = async () => !(await env.LIMITE.limit({ key: ip })).success;
    return traiterContact(req, { envoyer, depasse });
  },
};
