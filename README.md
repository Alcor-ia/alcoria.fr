# Site Alcoria

Landing statique d'Alcoria. Aucun serveur applicatif : `dist/` se pose tel quel sur n'importe quel serveur web (nginx, Caddy…) du VPS.

## Commandes
```
npm install
npm run dev          # rebuild auto + serveur local http://localhost:8080
npm run build        # produit dist/
npm run test:ecrans  # captures sur 12 tailles d'écran (dans captures/) + débordements horizontaux
```

## Structure
- `src/index.html` : la page (texte final issu du cadrage v2).
- `src/css/style.css` : styles. Palette et lockup de l'identité en usage ; polices Red Hat auto-hébergées.
- `src/js/main.js` : choisit le rendu des scènes 3D. Ordinateur : three.js en direct (`scenes3d.js`, chargé seulement là). Téléphone/tablette : vidéos mp4 en boucle (`public/v/`).
- `src/js/ui.js` : la barre du haut passe en clair hors des sections sombres.
- `src/js/pied.js` : pied de page (heure d'Avignon en direct ; « alcoria » géant fait d'étoiles en 3D, incliné par le pointeur, avec la Grande Ourse par-dessus et Alcor qui apparaît près de Mizar).
- `src/3d/` : copie des scènes du studio 3D (`studio-3d/`) utilisées ici : `fusion-or` (héros), `marque-conseil-audit` (audit), `fusion-glisse` (prestations).
- `public/` : polices (`f/`), affiches des scènes (`p/`), vidéos mobiles (`v/`), favicon.

## Règles de la page
Pas de cartes ni d'ombres, symbole à 3 endroits max (barre, héros, prestations), 3 animations, peu de texte, aucun effet d'apparition au défilement sur le texte.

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
