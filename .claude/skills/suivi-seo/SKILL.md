---
name: suivi-seo
description: Faire le relevé mensuel de ce que les assistants IA répondent sur Alcoria (AEO) et le pas SEO de la semaine. À utiliser pour « fais le relevé AEO », « est-ce que ChatGPT nous cite ? », « le pas SEO de la semaine », ou depuis une tâche planifiée.
---

# Le suivi SEO et AEO

La méthode générale est dans le skill `seo-content` (« Un pas par jour », « Être cité par les IA »). Le jeu de requêtes, la grille et la procédure d'Alcoria sont dans `docs/seo/aeo-suivi.md`. Ce skill dit seulement où ranger les résultats et comment rendre le travail.

## Le relevé mensuel (premier lundi du mois)
1. Pose le jeu de requêtes figé de `aeo-suivi.md` à chaque moteur que tu peux interroger, sans le reformuler. Note ceux que tu n'as pas pu interroger : ils restent à faire à la main.
2. Remplis la grille dans `docs/seo/releves/AAAA-MM.md` : pour chaque requête et moteur, Alcoria nommée, citée en source, ou absente, et qui est cité à la place.
3. Compare au relevé précédent. Les réponses perdues et les sources citées où Alcoria manque deviennent des lignes du calendrier (`docs/seo/calendrier.md`) ou des profils tiers à créer (`strategie.md`, section 5).
4. Une PR par relevé, titre « Relevé AEO <mois> ». Elle ne change aucun texte publié.

## Le pas SEO de la semaine
1. Une requête, un changement, une ligne dans `docs/seo/journal.md` : date, requête, position, changement, date de recontrôle (+14 jours).
2. Sans accès à Search Console, prends la plus ancienne ligne du calendrier dont la source est disponible et écris le brouillon (skill `blog-alcoria` ou `pages-metiers`). Saute les lignes d'une rubrique en pause (`enPause` dans `apps/site/site.config.json` : le blog, les guides, les fiches de formation et les pages métiers depuis le 7 décembre 2026).
3. Tout texte passe par `.claude/rules/copy.md` et reste en brouillon.
