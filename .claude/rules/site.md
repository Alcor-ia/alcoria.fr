---
paths:
  - "apps/site/**"
  - "apps/serveur/**"
---
# Le site

- Page : pas de cartes ni d'ombres, symbole à 3 endroits au plus, 2 à 5 animations (la cinquième, la scène des modèles locaux, demandée par Tom le 4 décembre 2026), aucun effet d'apparition au défilement sur le texte. Logos d'une seule couleur (or : déjà avec l'IA ; noir : pas encore ; blanc : équipe pas encore formée).
- Dans les scènes 3D, l'IA d'Alcoria se voit comme de petits outils qui existent (bibliothèque de classeurs, fichier à fiches, imprimante, armoire serveur claire, écran), en plâtre clair, chacun floqué du symbole en or (`src/3d/core/flocage.js`). Jamais de boîte noire, jamais de centre unique, jamais d'humain : raison, Tom le 5 décembre 2026 (« représenter l'IA par le logo Alcoria, incrusté dedans », puis « que ce soit des trucs tangibles et que ce soit pas des boîtes noires », « vire les humains sur toutes les animations »). Ce flocage ne compte pas dans les 3 endroits du symbole. Le symbole se pose sur ce que nous avons refait dans l'entreprise ou que nous intégrons ; une IA qui n'est pas celle d'Alcoria (le modèle ou le nuage d'un fournisseur) reste sans symbole. Raison : Tom, 7 décembre 2026 (« le logo doit être posé quand c'est un truc qu'on a "refait" dans l'entreprise ou que c'est nous qui intégrons »).
- Tout le SEO (title, meta, canonical, JSON-LD) est produit en HTML au build, jamais injecté en JavaScript. Une page de contenu ajoutée apparaît dans le sitemap, `llms.txt` et le maillage interne.
- `site.config.json` est la source unique du nom, du domaine, des prestations, des prix et des auteurs.
- Après un changement visible : `bun run build`, vérification en navigateur sur ordinateur et téléphone, `bun run test:ecrans`, captures avant et après dans la PR.
- Une frise en serpentin se lit toujours de gauche à droite : à la fin d'une ligne, le trait repasse sous elle et repart à gauche avec l'étape suivante (`src/js/frise.js`). Raison : Tom, 7 décembre 2026 (« sinon on lit de droite à gauche la seconde ligne, c'est bizarre »).
