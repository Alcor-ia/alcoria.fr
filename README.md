# Site Alcoria

Site statique d'Alcoria (landing + blog). Aucun serveur applicatif : `dist/` se pose tel quel sur n'importe quel serveur web (nginx, Caddy…) du VPS.

## Commandes
```
npm install
npm run dev          # rebuild auto + serveur local http://localhost:8080
npm run build        # produit dist/
npm run build -- --drafts  # inclut aussi les articles en brouillon
npm run test:ecrans  # captures sur 12 tailles d'écran (dans captures/) + débordements horizontaux
```

## Structure
- `site.config.json` : nom, domaine, description, ville, zones, prestations, auteurs. Source unique des données SEO.
- `build.mjs` : petit générateur. Assemble les pages, le blog, `sitemap.xml`, `robots.txt`, `llms.txt`, `blog/rss.xml` et les données structurées JSON-LD.
- `src/pages/accueil.html` : le contenu de la landing. `src/partials/` : barre du haut, pied de page, symbole.
- `content/blog/*.md` : les articles (voir plus bas).
- `.claude/skills/` : skills SEO/AEO et rédaction pour Claude (voir `.claude/skills/README.md`).
- `src/css/style.css` : styles. Palette et lockup de l'identité en usage ; polices Red Hat auto-hébergées.
- `src/js/main.js` : choisit le rendu des scènes 3D. Ordinateur : three.js en direct (`scenes3d.js`, chargé seulement là). Téléphone/tablette : vidéos mp4 en boucle (`public/v/`).
- `src/js/ui.js` : la barre du haut passe en clair hors des sections sombres.
- `src/js/pied.js` : pied de page (heure d'Avignon en direct ; « alcoria » géant fait d'étoiles en 3D, incliné par le pointeur, avec la Grande Ourse par-dessus et Alcor qui apparaît près de Mizar).
- `src/3d/` : copie des scènes du studio 3D (`studio-3d/`) utilisées ici : `fusion-or` (héros), `marque-conseil-audit` (audit), `marque-conseil-formation` (prestations).
- `public/` : image de partage `og.png`, polices (`f/`), affiches des scènes (`p/`), vidéos mobiles (`v/`), favicon.

## Scène du héros
`fusion-or` est rendue sur fond transparent, directement posée sur le bleu nuit du site (aucun masque ni fondu). La vidéo mobile `public/v/fusion-or.mp4` est rendue avec le studio 3D puis composée sur exactement `#0e1733` en RGB avant l'encodage BT.709, sinon le bleu dérive de quelques points et un carré apparaît. L'affiche `public/p/fusion-or.webp` garde la transparence.

## Règles de la page
Pas de cartes ni d'ombres, symbole à 3 endroits max (barre, héros, prestations), 3 animations, peu de texte, aucun effet d'apparition au défilement sur le texte.

## Écrire un article
1. Copier `content/blog/_exemple.md` en `content/blog/mon-sujet.md` (le nom du fichier donne l'adresse : `/blog/mon-sujet/`).
2. Remplir le frontmatter : `titre`, `description`, `date`, `auteur` (`tom` ou `gabriel`), `tags`. Garder `brouillon: true` jusqu'à la relecture.
3. Le premier paragraphe répond directement à la question du titre. Une section `## Questions fréquentes` avec des `### Question ?` devient des données FAQ.
4. `npm run build -- --drafts` pour relire, puis retirer `brouillon: true` et `npm run build`.

Le lien « Blog » n'apparaît dans la barre et le pied de page qu'à partir du premier article publié. On publie sur le site d'abord, puis une version adaptée sur LinkedIn avec le lien.
Avec Claude : demander d'utiliser le skill `blog-alcoria`.

## Après la mise en ligne
- Confirmer le domaine dans `site.config.json` (toutes les URL absolues en dépendent).
- Déclarer le sitemap dans Google Search Console et Bing Webmaster Tools (Bing alimente ChatGPT et Copilot).
- Créer la fiche Google Business Profile, Bing Places et Apple Business Connect, avec exactement le même nom, la même adresse et le même téléphone partout.

## Déploiement sur le VPS (exemple nginx)
```
npm run build
rsync -av --delete dist/ user@vps:/var/www/alcoria/
```
```
server {
  server_name alcoria.fr;
  root /var/www/alcoria;
  location ~* \.(js|css|woff2|jpg|mp4|svg)$ { expires 30d; add_header Cache-Control "public"; }
}
```

## Aperçu sur claude.ai

`npm run apercu` construit le site puis prépare `dist/apercu.html` (la page sans l'enveloppe du document, ni canonical, Open Graph ou JSON-LD) et `dist/apercu-fichiers.json` (les fichiers à publier avec). L'aperçu est publié depuis ces deux fichiers, sur le même lien à chaque fois.
