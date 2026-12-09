# La marque : tous les endroits où vivent le logo, les textes et les informations de l'entreprise

Un changement se fait partout, dans la même passe, dès qu'il touche à la marque :
- le logo (forme, couleurs, police du nom), le nom ;
- le texte : la phrase d'accueil, la phrase courte, la présentation, le ton et la façon de parler (vouvoiement, « nous »), un mot qu'on décide de bannir ;
- les informations de l'entreprise : statut, adresse, zone d'intervention, associés et leurs rôles, offre, prix, e-mail, liens des comptes.

La PR reprend chaque ligne de ce fichier, cochée ou marquée « sans objet ». Ce qui demande un compte externe va dans la liste « À faire par un agent qui a accès à tout » de la PR. Raison : Tom, 6 décembre 2026 (« si jamais on refait le logo, qu'on soit obligés de s'en rappeler et de les changer à tous les endroits »), étendu au texte et aux informations de l'entreprise le même jour (« chaque fois qu'on va modifier quelques trucs, que ce soit le branding, le wording ou les trucs de l'entreprise, faudra le mettre à jour partout »).

`apps/site/tools/marque.test.js` fait échouer `bun test` quand un fichier du dépôt utilise le symbole sans figurer ici, ou quand le favicon ne reprend plus le tracé de `Symbole.jsx`. Un nouvel endroit (une image, un compte, un document) s'ajoute à ce fichier dans la PR qui le crée.

## La marque aujourd'hui
- Symbole : quatre pales (quarts de disque de rayon 38, coins en 16 et 84, tournés de 14°), l'étoile creuse au centre. Une seule couleur par symbole (règle de `.claude/rules/site.md`).
- Nom : « Alcoria » avec sa majuscule, Sora 500, interlettrage -0,035 em, symbole à 1,18 em à gauche. Les titres du site sont aussi en Sora. Raison : Tom, 6 décembre 2026 (« Sora pour les H1 », « le A est majuscule »).
- Couleurs : encre #151514, gris #8A8984, papier #EFEDE8, nuit #0E1733, or #FABB3C, or pâle #F6E7BD.
- Logo en 3D : le même symbole, épaissi et à peine incliné. Noir sur fond blanc pour tout ce qui est courant (icônes, avatars, logo des comptes), plus épais et plus éclairé pour que le relief se voie à la taille d'un avatar (Tom, 6 décembre 2026), or sur nuit pour les endroits à part et les bannières (image de partage, bannières). Raison : Tom, 6 décembre 2026 (« en noir sur fond blanc pour tous les trucs corpo, le or c'est pour les endroits un peu spéciaux ou en bannière »). Réglages choisis par Tom dans le studio logo 3D le 6 décembre 2026 (« ce logo partout, il est top »), gardés dans `apps/site/tools/logo-3d.js`. L'or a ensuite pris l'épaisseur, la pose et la lumière du noir (Tom, 6 décembre 2026 : « fais pareil sur le doré »). À plat et d'une seule couleur partout où il est petit ou change de couleur (barre du haut, favicon, flocage).
- Toujours le symbole fusionné, d'une seule pièce : en 3D, les quatre pales sont réunies en 2D avant l'extrusion (`apps/site/src/3d/core/fused.js`, `createSolidLogo` de `solid.js`, l'union de `public/demo/audit/js/symbole3d.js`), sans joint entre elles. Aucune scène, image ni démo ne montre les pales séparées, qui s'écartent ou s'assemblent. Le code qui le permettait (`createLogo`, `bladeGeometry`, `createFusedLogo` en plusieurs pièces) a été retiré, et `apps/site/tools/marque.test.js` échoue s'il revient. Raison : Tom, 8 décembre 2026 (« vire le logo à 4 pales du code source, faut toujours utiliser le fusionné »).
- Phrase courte : « Conseil et formation IA près d'Avignon ». Présentation longue : `resume` dans `site.config.json`.

## 1. Dans ce dépôt
Les sources, à changer d'abord :
- `apps/site/src/3d/core/brand.js` : couleurs, géométrie du symbole, police du nom, pour toute la 3D.
- `apps/site/src/3d/core/` : `logo.js`, `fused.js`, `solid.js`, `flocage.js`, `fx.js` (l'étoile seule), `materials.js` construisent le symbole depuis `brand.js`. À relire si la forme change.
- `apps/site/src/app/Symbole.jsx` : le tracé SVG du symbole (`#alc`), repris par la barre du haut et l'essaim.
- `apps/site/public/favicon.svg` : le même tracé, en or.
- `apps/site/src/css/style.css` : `--or`, `--orfonce`, `--lg`, `--f-marque`, `.lockup`, `.essaim`, le grand nom du pied.
- `apps/site/public/f/sora-latin-wght-normal.woff2` : la police du nom et des titres (Sora variable, 100 à 800, licence OFL). Sora n'a pas d'italique : les deux lignes en italique gardent Red Hat Display (`style.css`).

Les pages et le navigateur :
- `apps/site/src/app/Nav.jsx` (logo de la barre), `apps/site/src/app/Pied.jsx` (nom, ©), `apps/site/src/app/offres.js` (nom et phrase de chaque offre, des démos et des rubriques, pour le menu, le pied et les liens), `apps/site/src/js/pied.js`, `apps/site/src/js/essaim.js`.

Les images :
- `apps/site/public/signature/` : images de la signature d'e-mail (logo noir en 3D, copie de `icone-192.png`, et symbole et nom à plat en PNG transparents, 3x), appelées par https://alcoria.fr/signature/ depuis les signatures. Sources et HTML dans le dossier partagé du projet Claude de Gabriel, `alcoria-signature/` (`source/assets.py` refait les PNG à plat). À refaire si le logo change, puis recoller la signature dans chaque boîte mail.
- `apps/site/tools/logo-3d.js` refait d'une commande les images du logo en 3D : `apps/site/public/og.png` (image de partage de l'accueil, 1200 × 630 : nom, titre de l'accueil, les quatre lignes de la grille de prix, phrase courte, symbole en or coulé à droite ; le titre et les noms des offres sont écrits dans l'outil, à reprendre quand le h1 de l'accueil ou la grille change), `apps/site/public/og/` (la même image pour chaque autre page, avec son titre ; à refaire après `bun run build` quand une page est ajoutée ou change de titre, sinon la page garde l'image de l'accueil), `apps/site/public/apple-touch-icon.png`, `apps/site/public/icone-192.png` et `apps/site/public/icone-512.png`, nommées par `apps/site/public/site.webmanifest`. Avec `--export <dossier>`, il sort aussi les avatars, la bannière LinkedIn (titre de l'accueil et symbole en or coulé de l'accueil, l'affiche de la scène `fusion-or`) et les variantes de couleur pour les comptes externes.
- `apps/site/tools/symbole-or-coule.png` : le symbole en or coulé de l'accueil (la scène `fusion-or` à son affiche), posé à droite sur chaque image de partage. Après un changement du symbole : `bun tools/rendu-scene.js fusion-or --images 5 --w 1920 --h 1080`, recadrer l'image sur le symbole, puis refaire les images de partage.
- `apps/site/tools/video-partage.js` refait d'une commande, après `bun run build`, le film de partage `apps/site/public/partage.mp4` (61 s, 1920 × 1080, sans son), nommé par la balise `og:video` de l'accueil : la phrase d'accueil, le symbole en or coulé, les logos des logiciels et des IA (`apps/site/public/logos/`), un plan par étape de l'offre avec les scènes du site, la carte et l'éditeur de rapports de l'exemple d'audit (filmés dans `apps/site/public/demo/audit/`), la frise « Un exemple, étape par étape », et le nom à la fin. Ses phrases sont copiées de `Accueil.jsx`, de `offres.js` et, pour la frise, de `Audit.jsx` (`#exemple`), et écrites dans l'outil : à reprendre, puis refaire le film, quand la phrase d'accueil, un titre de section de l'accueil, une étape de la frise, la phrase courte ou les deux chiffres de la formation changent (la note s'y écrit 4,8/5 : Tom, 7 décembre 2026), ou quand une scène, un logo ou l'exemple d'audit est refait. Le même fichier se publie à la main sur LinkedIn.
- `apps/site/public/demo/audit/` : l'exemple fictif du document remis après l'audit (Miralande Conseil), montré sur l'accueil et sur `/audit/`. Le symbole y est tracé en SVG (`#alc`, repris de `Symbole.jsx`) et en 3D sur la couverture (`js/symbole3d.js`). Sa source est ce dossier : on le modifie ici, nulle part ailleurs.
- `apps/site/public/demo/outil/` : la démo de l'éditeur de rapports, montrée sur l'accueil et sur `/outils-sur-mesure/`. Pendant la visite guidée, l'étiquette des agents porte le logo 3D en or (`agent.webp`).
- `apps/site/public/p/demo-audit.webp`, `demo-audit-ia.webp` et `demo-outil.webp` : les images de chaque démo sur l'accueil, au téléphone (la carte de l'audit aujourd'hui puis avec l'IA, fondues l'une dans l'autre, et l'éditeur ouvert). Après un changement d'une démo : `bun run build`, puis `bun tools/apercus-demo.js`.
- `apps/site/public/logos/alcoria.webp` : le logo 3D en or (« Un outil sur mesure, fait par Alcoria », schéma de `/agent-ia/`, `apps/site/src/app/AgentSchema.jsx`), réduit à 192 px de `symbole-3d-or-transparent-2048.png`, que sort `bun tools/logo-3d.js --export <dossier>` avec les réglages du logo noir. Le même fichier réduit à 48 px donne `agent.webp` de la démo outil. Après un changement du symbole : refaire l'export, puis ces deux réductions. Raison : Tom, 8 décembre 2026 (l'ancien rendu par `tools/logos-3d.js` était « moche comparé au 3D noir »).
- `apps/site/src/3d/scenes/` : toutes les scènes montrent le symbole, entier ou floqué sur les outils, et la bannière GitHub (`github-banniere.js`, PR #19). Après un changement, chaque scène se refait avec `apps/site/tools/rendu-scene.js` : vidéos `apps/site/public/v/`, boucles WebP `apps/site/public/a/` et affiches `apps/site/public/p/`.

Les textes et les données :
- `apps/site/site.config.json` : `nom`, `titre`, `description`, `resume`, `email`, `profils` (page LinkedIn de l'entreprise et organisation GitHub, repris dans le `sameAs` du JSON-LD). `apps/site/build.js` en tire title, meta, Open Graph, le JSON-LD de l'organisation (`logo` pointe vers `icone-512.png`, `image` vers `og.png`), les liens `apple-touch-icon` et `manifest`, `llms.txt` et le flux RSS.
- `apps/site/agents/fichiers.js` (le skill `alcoria`, les fichiers `.well-known`, l'OpenAPI) et `apps/serveur/agents.js` (serveur MCP, `ai-catalog.json`, en-têtes) : présentation reprise en partie à la main dans les descriptions.
- `apps/site/src/js/webmcp.js`, `apps/site/src/app/ContactForm.jsx` (description de l'outil), `apps/site/src/app/Pages.jsx` (page À propos), `apps/serveur/contact.js` (titre de la page de réponse).
- `apps/worker/wrangler.jsonc` nomme `/favicon.svg`, `/og.png`, `/og/*`, `/partage.mp4`, les trois icônes PNG et `/site.webmanifest` (fichiers servis sans le Worker) ; `apps/serveur/agents.js` nomme `/favicon.svg` (cache d'un an, son lien porte une empreinte). Un fichier renommé ou ajouté s'ajoute au premier.
- `apps/worker/wrangler.jsonc` et `.env.example` : nom d'expéditeur des e-mails, « Site Alcoria ».
- `DESIGN.md` : le système visuel au format DESIGN.md de Google Labs (couleurs, polices, formes, mouvement, composants, ton) pour les agents qui construisent une page ou une image. `apps/site/tools/design.test.js` vérifie que ses couleurs restent celles de `style.css` et de `brand.js`. L'artefact « Design system Alcoria » en est la présentation (lien dans la mémoire du projet Claude, note `marque-emplacements`).
- `README.md`, `.claude/rules/site.md` (code couleur du logo), `.claude/product-marketing.md`.

### Les textes et les informations de l'entreprise, partout dans le dépôt
Un changement de texte ou d'information se cherche dans tout le dépôt (`grep`), pas seulement dans la liste ci-dessus. Les endroits où il revient le plus :
- `apps/site/src/app/` : toutes les pages, dont `Accueil.jsx` (phrase d'accueil, offre, prix affichés, associés), `Audit.jsx`, `Formation.jsx`, `Outils.jsx`, `Agent.jsx`, `Suivi.jsx`, `Donnees.jsx`, `Pages.jsx` (À propos, contact, 404), `Pied.jsx`, `Legal.jsx` (mentions légales), `ContactForm.jsx`.
- `apps/site/site.config.json` (`titre`, `description`, `resume`, `offres`, `email`, `profils`) et les descriptions de rubriques dans `apps/site/build.js`.
- `apps/site/content/` : chaque article, guide, formation, exemple et page métier, brouillons compris.
- `apps/serveur/contact.js` (message après envoi), `apps/site/agents/fichiers.js` et `apps/serveur/agents.js` (textes lus par les agents IA).
- `apps/site/tools/logo-3d.js` : la phrase d'accueil y est écrite en dur pour `og.png` et la bannière LinkedIn. Après un changement de titre, refaire les images (`og.png`, `og/`, bannière). `apps/site/tools/video-partage.js` porte aussi la phrase d'accueil, les titres de section de l'accueil et les chiffres de la formation : refaire le film.
- Les règles qui fixent le texte : `.claude/rules/copy.md`, `.claude/product-marketing.md`, `docs/audience.md`.

## 2. Hors du dépôt, joignables par un agent
- Dépôt `Alcor-ia/.github` : `profile/README.md` (texte repris mot pour mot de l'accueil : phrase d'accueil, offre, associés), `profile/images/` (bannière et quatre scènes en WebP animé), `source/avatar.png` (avatar de l'organisation), `source/titre.html` et `source/titre.js` (nom sur la bannière, Sora 500).
- Dossier partagé du projet Claude de Tom : `studio-3d/` (copie du cœur 3D, `core/brand.js` à garder égal à celui du dépôt), `logo-3d-icone/` (le studio du logo 3D et, dans `export/`, la série sortie par `logo-3d.js --export`), `github-org/` (copies de la bannière et de l'avatar), `site-alcoria-final/`. `branding-alcoria/` contient la charte v1 du 15 novembre 2026, une ancienne identité : à ne plus utiliser.
- Artefacts claude.ai : identité en usage, revue du logo, options de logotype, galerie du studio 3D, studio logo 3D, aperçu du site. Les liens sont dans la mémoire du projet Claude (note `marque-emplacements`).

## 3. Comptes externes, à changer à la main
- GitHub, organisation `Alcor-ia` : avatar, description (« Conseil et formation IA près d'Avignon »), site web.
- LinkedIn, page de l'entreprise (https://www.linkedin.com/company/alcoria/, créée par Tom le 6 décembre 2026) : logo, bannière (porte la phrase d'accueil), slogan, « À propos » (repris de l'accueil, même ton), site web. Profils de Tom et de Gabriel : bannière s'ils reprennent la marque.
- Cloudflare : rien de visible hors du site aujourd'hui. Une page d'erreur ou d'accès personnalisée créée plus tard s'ajoute ici.
- Resend : nom d'expéditeur des e-mails du formulaire.
- Fiches Google Business Profile, Bing Places, Apple Business Connect (pas encore créées, README) : logo, photo de couverture, description.
- Imprimés et signatures (cartes de visite, signature d'e-mail) : à refaire, ceux de la charte v1 sont périmés.
