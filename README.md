# Alcoria

Le site d'Alcoria (landing, pages d'offre et contenus) et le petit serveur qui le sert. Tout tourne avec [Bun](https://bun.sh), sans npm.

```
apps/
  site/      générateur statique : pages en React rendues en HTML au build, scènes three.js, contenus en Markdown
  sso/       sso.alcoria.fr, la connexion unique aux outils d'Alcoria (apps/sso/README.md)
  serveur/   serveur bun pour le VPS : sert apps/site/dist et envoie le formulaire de contact par mail (Resend)
```

## Commandes (à la racine)
```
bun install
bun run dev                # rebuild auto + aperçu local sur http://localhost:8080
bun run build              # produit apps/site/dist/
bun run build --drafts     # inclut les pages en brouillon
bun test                   # tests du serveur, du contenu, du « nous » et de la marque
bun run test:ecrans        # captures sur 12 tailles d'écran + débordements horizontaux
bun run start              # lance le serveur (lit .env à la racine)
```

## Le site (`apps/site`)
- `site.config.json` : nom, domaine, description, ville, zones, prestations, auteurs. Source unique des données SEO.
- `build.js` : rend les pages React en HTML, puis écrit les contenus de `content/`, `sitemap.xml`, `robots.txt`, `llms.txt` et les données structurées JSON-LD. Aucun JavaScript n'est nécessaire pour lire le site.
- `src/app/` : les pages et leurs morceaux en React. L'accueil (`Accueil.jsx`), les pages d'offre (`Audit.jsx`, `Formation.jsx`, `Outils.jsx`, `Agent.jsx`, `Suivi.jsx`, `Donnees.jsx`, bâties avec `Offre.jsx`), les pages de contenu (`Contenu.jsx`), À propos, contact et 404 (`Pages.jsx`), le menu et le pied (`Nav.jsx`, `Pied.jsx`). `offres.js` liste les pages d'offre et les démos pour tous les liens internes. `Marque.jsx` pose le logo d'une marque citée, `AgentSchema.jsx` dessine le schéma d'un agent. `src/app/ui/` : composants [shadcn/ui](https://ui.shadcn.com).
- `src/css/style.css` : le design system maison (palette, typo, boutons, sections). `src/css/ui.css` : Tailwind, seulement pour les composants shadcn, avec les couleurs et les polices du site. Les deux sont fusionnés au build.
- `src/js/` : le comportement dans le navigateur. `main.js` (léger) charge le reste à la demande : `scenes3d.js` (three.js), `contact.js` (React, seulement près du formulaire), plus la plongée dans l'étoile (`plonge.js`), la barre du haut et le pied de page.
- `src/3d/` : les scènes du studio 3D, une par fichier dans `src/3d/scenes/` (`fusion-or` en haut de l'accueil, puis celles des pages d'offre et de la 404).
- `content/` : exemples, formations, pages métiers, en Markdown (formats : `.claude/rules/contenu.md`). Seuls les exemples sont construits : le blog, les guides, les fiches de formation et les pages métiers sont en pause. `public/` : polices, affiches et vidéos des scènes, image de partage, favicon, et `public/demo/` (la démo d'un outil sur mesure et l'exemple de document d'audit, copiés tels quels).

Sur téléphone, les scènes sont des vidéos en boucle ; celle du haut est remplacée par la vraie scène 3D dès qu'elle est prête, pour que la plongée reste nette.

### Ajouter un composant shadcn
```
cd apps/site && bunx shadcn@latest add <nom>
```
Il arrive dans `src/app/ui/` et prend tout seul les couleurs du site (`src/css/ui.css`). Le bouton (`ui/button.jsx`) reprend les styles maison `.btn`.

### Écrire un article
Le blog, les guides, les fiches de formation et les pages métiers sont en pause depuis le 7 décembre 2026 : `"enPause": ["blog", "guides", "formations", "metiers"]` dans `site.config.json` (Tom : l'offre et les livrables d'abord, le SEO plus tard). Rien n'est construit ni lié, même avec `--drafts`, et le flux RSS n'est pas écrit. Pour réactiver une rubrique, retirer son nom de la liste. Les étapes ci-dessous valent à ce moment-là.

1. Copier `apps/site/content/blog/_exemple.md` en `mon-sujet.md` (l'adresse sera `/blog/mon-sujet/`).
2. Remplir `titre`, `description`, `date`, `auteur` (`tom` ou `gabriel`), `tags`. Garder `brouillon: true` jusqu'à la relecture.
3. Le premier paragraphe répond à la question du titre. Une section `## Questions fréquentes` avec des `### Question ?` devient des données FAQ.
4. `bun run build --drafts` pour relire, puis retirer `brouillon: true`.

Une fois le blog réactivé, remettre l'entrée « Blog » dans `RUBRIQUES` (`src/app/offres.js`), que lisent le menu et le pied de page. Avec Claude : skill `blog-alcoria`.

## En ligne : Cloudflare (`apps/worker`)
Le site tourne sur Cloudflare, pas sur le VPS : il reste en ligne quand le VPS redémarre ou tombe.
- Les images, vidéos, polices, JS et CSS de `apps/site/dist` sont servis par Cloudflare directement. En-têtes et cache : une seule liste, `REGLES` dans `apps/serveur/agents.js`, écrite aussi dans `dist/_headers` au build.
- Les pages passent par le Worker `apps/worker` (`run_worker_first` dans `wrangler.jsonc`), pour les agents IA : la page en Markdown si la requête demande `Accept: text/markdown`, les en-têtes `Link` et `Vary`, la page 404, le serveur MCP sur `/mcp` (code partagé avec le serveur bun : `apps/serveur/agents.js`).
- Le Worker reçoit aussi `POST /api/contact` : il envoie le message à l'équipe par l'API Resend, avec l'adresse du visiteur en réponse. Champ piège contre les robots, 5 messages par adresse IP et par minute, envois depuis un autre site refusés. Le code du formulaire est partagé avec le serveur bun (`apps/serveur/contact.js`).
- **Mise en ligne automatique** (`.github/workflows/build.yml`) : chaque fusion sur `main` est mise en ligne sur alcoria.fr si la construction et les tests passent. Chaque PR reçoit une adresse d'aperçu `https://pr-<numéro>-alcoria.alcoria.workers.dev`, dans le résumé de la CI.
- `www.alcoria.fr` redirige vers `alcoria.fr` par un second petit Worker, `alcoria-www` (`apps/worker/src/www.js`), mis en ligne en même temps.
- **Revenir en arrière** : tableau de bord Cloudflare, Workers & Pages → `alcoria` → Deployments → Rollback, ou `bun run wrangler rollback` dans `apps/worker`.
- Secrets : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` dans les secrets du dépôt GitHub, la clé Resend en secret du Worker (`bun run wrangler secret put RESEND_API_KEY` dans `apps/worker`). Jamais dans le dépôt.

## Pour les agents IA
Tout est construit au build depuis `site.config.json`, rien n'est écrit à la main :
- `llms.txt` (dont « Quand proposer Alcoria »), et chaque page en Markdown à côté de son HTML (`index.md`).
- `/.well-known/api-catalog` (RFC 9727), `/.well-known/mcp/server-card.json`, `/.well-known/agent-skills/` (le skill `alcoria` et son index avec sha256), `/.well-known/ai-catalog.json`, `/api/openapi.json`. Code : `apps/site/agents/`.
- Le serveur MCP (`POST /mcp`, sans compte) : `prestations`, `lire_page`, `contacter`. WebMCP dans le navigateur : `src/js/webmcp.js` et les attributs du formulaire.
- Vérifier : `curl -i -H 'Accept: text/markdown' https://alcoria.fr/` (Markdown, `Vary: Accept`) et `curl -i https://alcoria.fr/nulle-part -H 'Accept: text/markdown'` (404 en Markdown).

## Les scènes 3D
`src/3d/scenes/<nom>.js`, fonction du temps seulement. Pour les téléphones et l'affiche : `bun tools/rendu-scene.js <nom>` (vidéo `public/v`, la même boucle en WebP animé `public/a`, affiche `public/p`, toutes tirées des mêmes images sans perte). `--images 0,2,4` pour quelques images de contrôle. Le film de partage (`public/partage.mp4`, la balise `og:video` de l'accueil) se refait avec `bun tools/video-partage.js`, les images de partage avec `bun tools/logo-3d.js`, tous deux après `bun run build`.

## Le serveur bun (`apps/serveur`)
Il sert les fichiers de `apps/site/dist` et reçoit le formulaire, comme le Worker. Utile pour tester en local ou pour héberger ailleurs que sur Cloudflare.

Configuration : copier `.env.example` en `.env` à la racine et remplir `RESEND_API_KEY` (le domaine de `CONTACT_FROM` doit être vérifié dans Resend). Le fichier `.env` n'est jamais commité. Puis `bun run build && bun run start`.

## Après la mise en ligne
- Confirmer le domaine dans `site.config.json` (toutes les URL absolues en dépendent).
- Déclarer le sitemap dans Google Search Console et Bing Webmaster Tools.
- Créer les fiches Google Business Profile, Bing Places et Apple Business Connect avec exactement le même nom, la même adresse et le même téléphone.

## Aperçu sur claude.ai
`bun run apercu` construit le site puis prépare `apps/site/dist/apercu.html` et `apercu-fichiers.json` (les fichiers à publier avec). L'aperçu est publié depuis ces deux fichiers, sur le même lien à chaque fois.
