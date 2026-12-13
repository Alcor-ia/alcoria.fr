# sso.alcoria.fr

La connexion unique aux outils d'Alcoria : un fournisseur d'identité OAuth 2.1 et OpenID Connect, sur Cloudflare. Il sert le site, WorkOS, les outils internes et les serveurs MCP comme brain.alcoria.fr, auxquels claude.ai se connecte.

## Ce qu'il fait
- **Connexion** : un code à 6 chiffres envoyé par Resend à une adresse `@alcoria.fr`, valable 10 minutes, 5 essais par code, 5 codes par heure et par adresse. Le code ne marche que dans le navigateur qui l'a demandé. Au premier passage, la personne donne son prénom et son nom.
- **Flux** : code d'autorisation avec PKCE S256, obligatoire pour tous. Pas de flux implicite, pas de mot de passe, pas de `plain`.
- **Jetons** : jeton d'accès JWT RS256 d'une heure (RFC 9068, `typ: at+jwt`), `id_token` si `openid` est demandé, jeton de rafraîchissement de 30 jours qui change à chaque usage. Un jeton de rafraîchissement ou un code présenté deux fois révoque toute sa famille.
- **Audience** : un client qui envoie `resource` (RFC 8707) reçoit un jeton dont `aud` est exactement cette adresse. Seules les ressources de `RESSOURCES` (`wrangler.jsonc`) sont acceptées. Sans `resource`, `aud` est l'émetteur et le jeton ne sert qu'à `/userinfo`.
- **Applications** : ajoutées par un admin sur `/admin` (le site, WorkOS, un outil interne), enregistrées seules par `POST /register` (RFC 7591), ou décrites par un document à leur adresse (Client ID Metadata Document, ce qu'utilise claude.ai). Seules les applications ajoutées par un admin et cochées « interne » passent sans écran d'accord ; les autres le demandent une fois par personne et par ressource.
- **Clé de signature** : créée au premier besoin, gardée dans la base, changée d'un bouton sur `/admin`. L'ancienne reste publiée 7 jours.

## Adresses
| | |
|---|---|
| Découverte | `/.well-known/openid-configuration` et `/.well-known/oauth-authorization-server` (le même document) |
| Clés publiques | `/.well-known/jwks.json` |
| Autorisation | `/authorize` |
| Jetons | `/token` (`client_secret_basic`, `client_secret_post` ou `none`) |
| Profil | `/userinfo` |
| Enregistrement | `/register` |
| Révocation | `/revoke` |
| Déconnexion | `/deconnexion` (RP-Initiated Logout) |
| Compte, administration | `/`, `/admin` |

Chaque réponse d'autorisation porte `iss` (RFC 9207).

## Brancher une application
- **Un outil interne ou le site** : `/admin`, « Ajouter une application », avec son adresse de retour. Garder « Avec un secret » pour une application qui tourne sur un serveur. L'émetteur est `https://sso.alcoria.fr`.
- **WorkOS** (connexion OIDC personnalisée) : sur `/admin`, ajouter « WorkOS » avec l'adresse de retour donnée par WorkOS, puis donner à WorkOS l'adresse de découverte `https://sso.alcoria.fr/.well-known/openid-configuration`, le `client_id` et le `client_secret`, méthode `client_secret_basic`, scopes `openid profile email`.
- **Un serveur MCP** (brain.alcoria.fr) : rien à enregistrer ici, claude.ai et les autres clients MCP s'enregistrent seuls. L'adresse du serveur doit être dans `RESSOURCES`. Le serveur MCP, lui :
  1. sert `/.well-known/oauth-protected-resource` (et `/.well-known/oauth-protected-resource/mcp` si le point MCP est `/mcp`) :
     ```json
     { "resource": "https://brain.alcoria.fr/mcp", "authorization_servers": ["https://sso.alcoria.fr"], "bearer_methods_supported": ["header"] }
     ```
  2. répond `401` sans jeton valide, avec `WWW-Authenticate: Bearer resource_metadata="https://brain.alcoria.fr/.well-known/oauth-protected-resource"` ;
  3. vérifie chaque jeton : signature RS256 avec `https://sso.alcoria.fr/.well-known/jwks.json`, `typ` à `at+jwt`, `iss` à `https://sso.alcoria.fr`, `aud` égal à sa propre adresse (`resource` ci-dessus), `exp` dans le futur. `sub` est l'identifiant stable de la personne ; `email` et `name` y sont si ces scopes ont été accordés.

## Code
- `src/index.js` : le Worker. Limite les formulaires de connexion et d'enregistrement (10 par minute et par adresse IP), puis passe tout au Durable Object.
- `src/coffre.js` : le Durable Object unique, sa base SQLite et le ménage quotidien des lignes expirées.
- `src/serveur.js` : toutes les routes. `src/clients.js` : les trois sortes d'applications. `src/jeton.js` : JWT et clés. `src/base.js` : les tables. `src/pages.js` : les écrans, en HTML sans JavaScript. `src/mail.js` : l'envoi du code.
- `public/` : favicon, polices et style, servis par Cloudflare sans réveiller le Worker.

Rien n'est stocké en clair : sessions, codes, jetons de rafraîchissement, secrets des applications et codes de connexion sont gardés en SHA-256.

## Commandes
```
bun test apps/sso                 # depuis la racine
cd apps/sso && bun run dev        # http://localhost:8787, avec une base locale
```
Mise en ligne : la CI, à chaque fusion sur `main` (`.github/workflows/build.yml`). Pas d'aperçu par PR : une migration de Durable Object ne passe pas par une version d'aperçu.

Secrets du Worker, jamais dans le dépôt, à poser une fois dans `apps/sso` :
```
bun run wrangler secret put RESEND_API_KEY   # une clé Resend qui envoie depuis alcoria.fr
bun run wrangler secret put ADMINS           # les adresses qui ouvrent /admin, séparées par des virgules
```
