// The contact form (POST /api/contact), shared by the bun server (VPS, local) and the Cloudflare Worker (apps/worker).
// Only web standards here (Request, Response, URL): no Bun or Node API, so both runtimes can import it.

export const MAX_CORPS = 20_000;   // bytes accepted for one form
export const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const TELEPHONE = /^\+?[\d\s.()-]{8,25}$/;
const telephone = v => TELEPHONE.test(v) && v.replace(/\D/g, '').length >= 9;
const ENVOYE = 'C\'est envoyé. Nous vous répondons sous 24 heures.';
const ECHEC = 'L\'envoi n\'a pas marché. Écrivez-nous à contact@alcoria.fr.';

export const ENTETES = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };

// the fields of the form, checked; returns { erreur } or { nom, email, message, robot }.
// `email` holds an e-mail address or a phone number; `entreprise` is optional and joins the name.
export function lireMessage(d) {
  const t = k => (typeof d?.[k] === 'string' ? d[k].trim() : '');
  const personne = t('nom'), entreprise = t('entreprise'), email = t('email'), message = t('message');
  if (t('site')) return { robot: true };   // honeypot: hidden field, left empty by people
  if (!personne || personne.length > 120 || entreprise.length > 120) return { erreur: 'nom' };
  if (!(EMAIL.test(email) || telephone(email)) || email.length > 200) return { erreur: 'email' };
  const nom = entreprise ? `${personne}, ${entreprise}` : personne;
  if (!message || message.length > 5000) return { erreur: 'message' };
  return { nom, email, message };
}

// fetch() from the page asks for JSON; a plain form post (no JavaScript) gets a short page
const reponse = (corps, status, enJson) => enJson
  ? Response.json(corps, { status, headers: ENTETES })
  : new Response(page(corps.ok ? ENVOYE : ECHEC, corps.ok ? 'Message envoyé' : 'Message non envoyé'), { status, headers: { ...ENTETES, 'content-type': 'text/html; charset=utf-8' } });

// req: the POST request; envoyer(m) mails the message; depasse() resolves true when this visitor sent too much
export async function traiterContact(req, { envoyer, depasse }) {
  const enJson = (req.headers.get('accept') || '').includes('application/json');
  const origine = req.headers.get('origin');
  const hote = req.headers.get('host') || new URL(req.url).host;
  try { if (origine && new URL(origine).host !== hote) return reponse({ ok: false }, 403, enJson); }
  catch { return reponse({ ok: false }, 403, enJson); }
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
  if (await depasse()) return reponse({ ok: false }, 429, enJson);
  try { await envoyer(m); } catch (e) { console.error('contact:', e.message); return reponse({ ok: false }, 502, enJson); }
  return reponse({ ok: true }, 200, enJson);
}

// the page shown after sending without JavaScript
const page = (texte, titre) => `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titre} · Alcoria</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="stylesheet" href="/css/style.css"><body class="contact" style="min-height:100vh;display:grid;place-items:center;text-align:center"><div class="wrap" style="display:grid;gap:24px;justify-items:center"><p class="grand">${texte}</p><p><a class="btn or" href="/">Retour au site</a></p><p><a href="/audit/">Comment se passe l'audit</a></p></div></body></html>`;
