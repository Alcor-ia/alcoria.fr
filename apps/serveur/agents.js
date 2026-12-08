// What AI agents get from alcoria.fr, shared by the Cloudflare Worker (apps/worker) and the bun server.
// Web standards only (Request, Response, URL, Headers), like contact.js, so both runtimes can import it.
// - Markdown for agents: a request with `Accept: text/markdown` gets the page as Markdown (dist/<page>/index.md,
//   written by the build), browsers keep the HTML. Both carry `Vary: Accept`. A missing page answers 404 in
//   Markdown too. Check: curl -i -H 'Accept: text/markdown' https://alcoria.fr/
// - Link headers (RFC 8288) on the home page, pointing to the files agents look for.
// - The headers of every response (security, cache, types of the .well-known files): one list, also written to
//   dist/_headers by the build for the files Cloudflare serves without the Worker.
// - A small MCP server (POST /mcp, Streamable HTTP without sessions, JSON answers): read the offer and the
//   pages, and write to Alcoria. Its card is /.well-known/mcp/server-card.json.
import cfg from '../site/site.config.json';
import { lireMessage } from './contact.js';

export const VERSION = '1.0.0';
export const MCP_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

// ---------- headers ----------
// [path pattern, headers]; a pattern ending in * matches every path that starts with what comes before it
export const REGLES = [
  ['/*', {
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  }],
  // fonts, images, videos and scripts are linked with ?v=<hash of the file> (build.js, tools/vitesse.js): a new file
  // gets a new address, so they are kept a year (PageSpeed: "Use efficient cache lifetimes")
  ...['/f/*', '/p/*', '/v/*', '/a/*', '/js/*', '/favicon.svg'].map(m => [m, { 'Cache-Control': 'public, max-age=31536000, immutable' }]),
  // style.css is written into each page; the file itself (no-JavaScript contact reply, preview) keeps a week
  ['/css/*', { 'Cache-Control': 'public, max-age=604800' }],
  // the machine-readable files: any site or agent may read them
  ['/.well-known/*', { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }],
  ['/.well-known/api-catalog', { 'Content-Type': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"' }],
  ['/.well-known/agent-skills/*', { 'Content-Type': 'text/markdown; charset=utf-8' }],
  ['/.well-known/agent-skills/index.json', { 'Content-Type': 'application/json' }],
  ['/llms.txt', { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/markdown; charset=utf-8' }],
  ['/api/openapi.json', { 'Access-Control-Allow-Origin': '*' }],
  ['/', { Link: liensAccueil() }],
];

// Link header of the home page (RFC 8288; api-catalog: RFC 9727; service-doc, describedby, alternate: IANA)
export function liensAccueil() {
  return [
    '</.well-known/api-catalog>; rel="api-catalog"',
    '</llms.txt>; rel="service-doc"; type="text/markdown"',
    '</llms.txt>; rel="describedby"; type="text/markdown"',
    '</index.md>; rel="alternate"; type="text/markdown"',
    '</.well-known/ai-catalog.json>; rel="ai-catalog"; type="application/json"',
    '</sitemap.xml>; rel="sitemap"; type="application/xml"',
  ].join(', ');
}

const correspond = (motif, chemin) => motif.endsWith('*') ? chemin.startsWith(motif.slice(0, -1)) : chemin === motif;
export const entetesPour = chemin => Object.assign({}, ...REGLES.filter(([m]) => correspond(m, chemin)).map(([, h]) => h));
// the same rules in Cloudflare's _headers format
export const fichierHeaders = () => '# Written by apps/site/build.js from apps/serveur/agents.js (REGLES): edit there.\n' +
  REGLES.map(([m, h]) => `${m}\n${Object.entries(h).map(([k, v]) => `  ${k}: ${v}`).join('\n')}`).join('\n\n') + '\n';

// ---------- Markdown negotiation ----------
// Markdown only when text/markdown is asked at least as strongly as text/html (browsers never ask for it)
export function veutMarkdown(accept = '') {
  const q = type => {
    for (const part of accept.toLowerCase().split(',')) {
      const [t, ...params] = part.split(';').map(s => s.trim());
      if (t !== type) continue;
      const p = params.find(s => s.startsWith('q='));
      return p ? Number(p.slice(2)) || 0 : 1;
    }
    return -1;
  };
  const md = q('text/markdown');
  return md > 0 && md >= q('text/html');
}

// /audit/, /audit and /audit/index.html -> /audit/index.md ; files (images, xml...) have no Markdown version
export function cheminMarkdown(chemin) {
  if (chemin.endsWith('/')) return chemin + 'index.md';
  if (chemin.endsWith('.html')) return chemin.slice(0, -5) + '.md';
  if (chemin.endsWith('.md')) return chemin;
  const dernier = chemin.split('/').pop();
  return dernier.includes('.') ? null : chemin + '/index.md';
}

export function reponseMarkdown(texte, { status = 200, canonique, tete = false } = {}) {
  const h = { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept', 'X-Markdown-Tokens': String(Math.ceil(texte.length / 4)) };
  if (canonique) h.Link = `<${canonique}>; rel="canonical"`;
  return new Response(tete ? null : texte, { status, headers: h });
}

export const markdown404 = (chemin, origine) => `# Page introuvable

Il n'y a pas de page à l'adresse \`${chemin.replace(/`/g, '')}\` sur le site d'Alcoria.

- Accueil : ${origine}/
- Plan du site : ${origine}/sitemap.xml
- Pour les agents, ce que fait Alcoria et comment lui écrire : ${origine}/llms.txt
`;

// old or common addresses: the trust pages, and the vision page first published at /regard-gabriel/
export const REDIRECTIONS = { '/about': '/a-propos/', '/about/': '/a-propos/', '/privacy': '/confidentialite/', '/privacy/': '/confidentialite/', '/mentions-legales': '/confidentialite/#mentions', '/regard-gabriel': '/vision/', '/regard-gabriel/': '/vision/' };

// The static site with what agents need. lire(path, req) returns the stored file (or a 404) as a Response.
export async function servirSite(req, lire) {
  const url = new URL(req.url), chemin = url.pathname;
  if (REDIRECTIONS[chemin]) return Response.redirect(url.origin + REDIRECTIONS[chemin], 301);
  const tete = req.method === 'HEAD';
  const cheminMd = cheminMarkdown(chemin);
  if (veutMarkdown(req.headers.get('accept') || '')) {
    if (cheminMd) {
      const r = await lire(cheminMd);
      if (r.ok) return reponseMarkdown(await r.text(), { canonique: url.origin + cheminMd.replace(/index\.md$/, '').replace(/\.md$/, '.html'), tete });
      if (r.status !== 404) return r;
      return reponseMarkdown(markdown404(chemin, url.origin), { status: 404, tete });
    }
  }
  const r = await lire(chemin, req);
  if (r.status === 404 && veutMarkdown(req.headers.get('accept') || '')) return reponseMarkdown(markdown404(chemin, url.origin), { status: 404, tete });
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(entetesPour(chemin))) h.set(k, v);
  if (cheminMd) h.append('Vary', 'Accept');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

// ---------- MCP ----------
export const OUTILS = [
  {
    name: 'prestations',
    title: "L'offre d'Alcoria",
    description: "Ce que fait Alcoria (conseil et formation IA près d'Avignon), ses prestations avec des prix d'exemple, ses fondateurs, où elle intervient et comment la joindre.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'lire_page',
    title: 'Lire une page du site',
    description: "Une page de alcoria.fr en Markdown. Chemin depuis la racine, par exemple / (accueil), /audit/, /agent-ia/, /a-propos/ ou /contact/. La liste des pages est dans /llms.txt.",
    inputSchema: { type: 'object', properties: { chemin: { type: 'string', description: 'Chemin de la page, par exemple /audit/' } }, required: ['chemin'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'contacter',
    title: 'Écrire à Alcoria',
    description: "Envoie un message à Alcoria, qui répond par e-mail sous 24 heures. Seulement à la demande de la personne, avec son vrai nom, sa vraie adresse et un message qu'elle a relu.",
    inputSchema: {
      type: 'object',
      properties: {
        nom: { type: 'string', maxLength: 120, description: 'Nom de la personne (et de son entreprise)' },
        email: { type: 'string', format: 'email', maxLength: 200, description: 'Adresse e-mail où Alcoria répondra' },
        message: { type: 'string', maxLength: 5000, description: 'Le message, relu par la personne' },
      },
      required: ['nom', 'email', 'message'], additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];

export const INSTRUCTIONS = "Alcoria fait du conseil et de la formation en IA, fabrique des outils sur mesure et des agents, et choisit avec l'entreprise où vont ses données, pour les entreprises du Vaucluse, des Bouches-du-Rhône et du Gard. Lisez l'offre avec `prestations`, une page avec `lire_page`. N'utilisez `contacter` qu'à la demande de la personne.";

export function texteOffre(origine = cfg.url) {
  return [
    `# ${cfg.nom}`, '', cfg.resume, '',
    `Basée à ${cfg.ville} (${cfg.departement}). Intervient en ${cfg.zones.join(', ')}.`, '',
    "## Prestations (prix d'exemple et minimums, hors taxes)",
    ...cfg.prestations.map(p => `- ${p.nom} : ${p.description}${p.prix ? ` Prix : ${p.prix}.` : ''}`), '',
    '## Fondateurs',
    ...Object.values(cfg.auteurs).map(a => `- ${a.nom}, ${a.role} : ${a.linkedin}`), '',
    `Contact : ${cfg.email}, ou le formulaire ${origine}/contact/`,
  ].join('\n');
}

const rpc = (id, result) => ({ jsonrpc: '2.0', id, result });
const rpcErreur = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
const texte = (t, isError = false) => ({ content: [{ type: 'text', text: t }], ...(isError ? { isError: true } : {}) });

// lirePage(path) -> Response of the stored file; envoyer(m) mails a message; depasse() -> true when this caller sent too much
export async function traiterMcp(req, { lirePage, envoyer, depasse }) {
  const url = new URL(req.url);
  const origine = req.headers.get('origin');
  try { if (origine && new URL(origine).host !== url.host) return new Response('', { status: 403 }); }
  catch { return new Response('', { status: 403 }); }
  // no server-to-client stream and no session: GET and DELETE are not offered (Streamable HTTP allows it)
  if (req.method !== 'POST') return new Response('', { status: 405, headers: { Allow: 'POST' } });
  let corps;
  try { corps = JSON.parse(await req.text()); } catch { return Response.json(rpcErreur(null, -32700, 'JSON illisible'), { status: 400 }); }
  const appels = Array.isArray(corps) ? corps : [corps];
  const reponses = [];
  for (const a of appels) {
    const r = await appel(a, { url, lirePage, envoyer, depasse });
    if (r) reponses.push(r);
  }
  if (!reponses.length) return new Response(null, { status: 202 });   // notifications only
  return Response.json(Array.isArray(corps) ? reponses : reponses[0], { headers: { 'Cache-Control': 'no-store' } });
}

async function appel(a, { url, lirePage, envoyer, depasse }) {
  if (!a || a.jsonrpc !== '2.0' || typeof a.method !== 'string') return rpcErreur(a?.id, -32600, 'Requête invalide');
  const notification = !('id' in a);
  if (notification) return null;
  const { id, method, params = {} } = a;
  if (method === 'initialize') {
    const demandee = params.protocolVersion;
    return rpc(id, {
      protocolVersion: MCP_VERSIONS.includes(demandee) ? demandee : MCP_VERSIONS[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'alcoria', title: cfg.nom, version: VERSION, websiteUrl: `${url.origin}/` },
      instructions: INSTRUCTIONS,
    });
  }
  if (method === 'ping') return rpc(id, {});
  if (method === 'tools/list') return rpc(id, { tools: OUTILS });
  if (method === 'tools/call') {
    const { name, arguments: args = {} } = params;
    if (name === 'prestations') return rpc(id, texte(texteOffre(url.origin)));
    if (name === 'lire_page') {
      let chemin = typeof args.chemin === 'string' ? args.chemin.trim() : '';
      try { chemin = new URL(chemin, url.origin).pathname; } catch { chemin = ''; }
      const md = chemin && cheminMarkdown(chemin);
      if (!md || md.includes('..')) return rpc(id, texte(`Chemin invalide : ${args.chemin}`, true));
      const r = await lirePage(md);
      return rpc(id, r.ok ? texte(await r.text()) : texte(markdown404(chemin, url.origin), true));
    }
    if (name === 'contacter') {
      const m = lireMessage(args);
      if (m.erreur || m.robot) return rpc(id, texte(`Champ invalide : ${m.erreur || 'site'}.`, true));
      if (await depasse()) return rpc(id, texte('Trop de messages envoyés. Réessayez dans quelques minutes.', true));
      try { await envoyer(m); } catch { return rpc(id, texte(`L'envoi n'a pas marché. Écrivez à ${cfg.email}.`, true)); }
      return rpc(id, texte(`Message envoyé à Alcoria. Nous répondrons à ${m.email}.`));
    }
    return rpcErreur(id, -32602, `Outil inconnu : ${name}`);
  }
  return rpcErreur(id, -32601, `Méthode inconnue : ${method}`);
}
