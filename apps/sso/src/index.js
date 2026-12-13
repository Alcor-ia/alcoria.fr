// sso.alcoria.fr: the Worker limits the login and registration forms per address, then hands every request to the
// single Durable Object (src/coffre.js). Fonts, favicon and style come from public/ without waking the Worker.
export { Coffre } from './coffre.js';

const LIMITES = new Set(['POST /connexion', 'POST /connexion/code', 'POST /register']);

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (LIMITES.has(`${req.method} ${pathname}`)) {
      const ip = req.headers.get('cf-connecting-ip') || '?';
      if (!(await env.LIMITE.limit({ key: `${pathname} ${ip}` })).success) {
        return new Response('Trop de demandes. Réessayez dans une minute.', { status: 429, headers: { 'retry-after': '60', 'content-type': 'text/plain; charset=utf-8' } });
      }
    }
    return env.COFFRE.get(env.COFFRE.idFromName('principal')).fetch(req);
  },
};
