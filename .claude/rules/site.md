---
paths:
  - "apps/site/**"
  - "apps/serveur/**"
---
# Le site

- Page : pas de cartes ni d'ombres, symbole à 3 endroits au plus, 2 à 5 animations (la cinquième, la scène des modèles locaux, demandée par Tom le 4 décembre 2026), aucun effet d'apparition au défilement sur le texte. Logos d'une seule couleur (or : déjà avec l'IA ; noir : pas encore ; blanc : équipe pas encore formée).
- Tout le SEO (title, meta, canonical, JSON-LD) est produit en HTML au build, jamais injecté en JavaScript. Une page de contenu ajoutée apparaît dans le sitemap, `llms.txt` et le maillage interne.
- `site.config.json` est la source unique du nom, du domaine, des prestations, des prix et des auteurs.
- Après un changement visible : `bun run build`, vérification en navigateur sur ordinateur et téléphone, `bun run test:ecrans`, captures avant et après dans la PR.
