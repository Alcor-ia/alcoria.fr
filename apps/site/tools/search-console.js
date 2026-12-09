// Reads Google Search Console for sc-domain:alcoria.fr, without a browser, for the daily and weekly SEO reports.
// The key of a Google service account (added as a restricted user of the property) comes from GSC_CLE_JSON,
// as JSON or base64 JSON. It lives in the cloud environment's settings, never in this repository.
//   bun tools/search-console.js index              sitemaps, then the inspection of every URL of the sitemap
//   bun tools/search-console.js requetes [jours]   queries and pages over the last N days (default 28),
//                                                  with the N days before for comparison
// Prints JSON. Search Console data lags 2 to 3 days: periods end 3 days ago.
import { createSign } from 'node:crypto';

const PROPRIETE = 'sc-domain:alcoria.fr';
const SITEMAP = 'https://alcoria.fr/sitemap.xml';
const API = 'https://searchconsole.googleapis.com';

function cle() {
  const brut = process.env.GSC_CLE_JSON?.trim();
  if (!brut) throw new Error('GSC_CLE_JSON est vide : la clé du compte de service manque dans l\'environnement.');
  return JSON.parse(brut.startsWith('{') ? brut : Buffer.from(brut, 'base64').toString('utf8'));
}

const b64url = (x) => Buffer.from(x).toString('base64url');

async function jeton() {
  const { client_email, private_key, token_uri = 'https://oauth2.googleapis.com/token' } = cle();
  const maintenant = Math.floor(Date.now() / 1000);
  const corps = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify({
    iss: client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: token_uri,
    iat: maintenant,
    exp: maintenant + 3600,
  }))}`;
  const signature = createSign('RSA-SHA256').update(corps).sign(private_key, 'base64url');
  const r = await fetch(token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${corps}.${signature}` }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(`Jeton Google refusé : ${JSON.stringify(d)}`);
  return d.access_token;
}

async function appel(token, chemin, corps) {
  const r = await fetch(`${API}${chemin}`, {
    method: corps ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const d = await r.json();
  if (!r.ok) throw new Error(`${chemin} : ${r.status} ${JSON.stringify(d.error ?? d)}`);
  return d;
}

const site = encodeURIComponent(PROPRIETE);

async function index(token) {
  const { sitemap = [] } = await appel(token, `/webmasters/v3/sites/${site}/sitemaps`);
  const xml = await (await fetch(SITEMAP)).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const pages = [];
  for (const url of urls) {
    const { inspectionResult: r } = await appel(token, '/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: PROPRIETE, languageCode: 'fr-FR' });
    const i = r.indexStatusResult ?? {};
    pages.push({
      url,
      verdict: i.verdict,
      etat: i.coverageState,
      indexation: i.indexingState,
      robots: i.robotsTxtState,
      derniereVisite: i.lastCrawlTime,
      canonicalGoogle: i.googleCanonical,
      canonicalDeclaree: i.userCanonical,
      mobile: r.mobileUsabilityResult?.verdict,
      enrichis: r.richResultsResult?.verdict,
    });
  }
  return { sitemaps: sitemap.map(({ path, lastSubmitted, lastDownloaded, isPending, errors, warnings, contents }) => ({ path, lastSubmitted, lastDownloaded, isPending, errors, warnings, contents })), pages };
}

const jour = (d) => d.toISOString().slice(0, 10);
function periode(finIlYa, jours) {
  const fin = new Date(Date.now() - finIlYa * 86400000);
  return { startDate: jour(new Date(fin - (jours - 1) * 86400000)), endDate: jour(fin) };
}

async function requetes(token, jours) {
  const courant = periode(3, jours);
  const avant = periode(3 + jours, jours);
  const lire = async (p, dimensions) => {
    const { rows = [] } = await appel(token, `/webmasters/v3/sites/${site}/searchAnalytics/query`, { ...p, dimensions, rowLimit: 250 });
    return rows.map(({ keys, clicks, impressions, ctr, position }) => ({ cle: keys.join(' | '), clics: clicks, impressions, ctr: +ctr.toFixed(4), position: +position.toFixed(1) }));
  };
  const out = { propriete: PROPRIETE, courant, avant };
  for (const [nom, dims] of [['requetes', ['query']], ['pages', ['page']], ['requetesParPage', ['query', 'page']], ['pays', ['country']], ['appareils', ['device']]]) {
    out[nom] = { courant: await lire(courant, dims), avant: await lire(avant, dims) };
  }
  out.parJour = await lire(courant, ['date']);
  return out;
}

const [commande, arg] = process.argv.slice(2);
const token = await jeton();
let resultat;
if (commande === 'index') resultat = await index(token);
else if (commande === 'requetes') resultat = await requetes(token, Number(arg) || 28);
else throw new Error('Commande : index ou requetes [jours]');
console.log(JSON.stringify(resultat, null, 2));
