---
name: pages-metiers
description: Écrire ou enrichir une page « L'IA pour [métier] » (apps/site/content/metiers/), le SEO programmatique d'Alcoria. À utiliser pour « fais les pages métiers », « ajoute le métier X », ou pour la vague suivante de pages.
---

# Une page métier

**Rubrique en pause.** Les pages métiers ne sont ni construites ni liées depuis le 7 décembre 2026 (Tom : l'offre et les livrables d'abord, le SEO plus tard). Pour les réactiver, retire `metiers` de `enPause` dans `apps/site/site.config.json` et remets l'entrée dans `RUBRIQUES` (`apps/site/src/app/offres.js`). Les fiches de formation sont en pause aussi : une page métier ne lie plus de fiche.

Le gabarit, les champs, la liste des métiers et les règles bloquantes sont dans `docs/seo/programmatique.md` (gabarit 1). Le texte suit `.claude/rules/copy.md`. Les lecteurs : `docs/audience.md`.

## Le principe
Une page métier ne vaut que par ce qu'elle dit de ce métier-là. Si on remplace « courtier » par « architecte » et que la page reste vraie, elle n'existe pas. Le gabarit donne la structure, jamais les phrases.

## Étapes
1. **Choisis le métier** parmi ceux que Tom ou Gabriel connaissent (page de questions, `met-1`), puis dans l'ordre de `programmatique.md`. Vérifie qu'aucune page ni aucun article ne vise déjà la même requête.
2. **Cherche avant d'écrire** (30 minutes de lecture minimum par métier) : fédération ou chambre du métier, texte réglementaire qui encadre ses documents, presse métier, offres d'emploi (elles listent les vraies tâches), forums de la profession. Note chaque source avec son URL et sa date.
3. **Liste les documents réels** du métier (devis, lettre de devoir de conseil, CCTP, compte rendu de chantier…) et les tâches qui les produisent. Pour chaque tâche : comment elle se fait aujourd'hui, ce que l'IA reprend, ce qui reste à la personne, la sensibilité des données. N'écris pas une tâche que tu ne peux pas rattacher à un document ou une source. Ce qu'Alcoria propose à ce métier vient des réponses de Tom ou Gabriel (`faits:`), jamais du gabarit.
4. **Écris le frontmatter puis le corps** dans `apps/site/content/metiers/<slug>.md`, avec `brouillon: true` et `verifie: false`. Lie `formation` (obligatoire) et `exemple` aux slugs existants de `formations/` et `exemples/`.
5. **Passe le texte** par `write-copy`, `humanizer`, `avoid-ai-writing`.
6. **Contrôle** : `bun test`. Le test bloque les champs manquants, les liens morts vers formations ou voisins, un corps de moins de 350 mots, un chiffre sans lien et deux pages trop proches (Jaccard > 0,25). Corrige le texte, jamais le test.
7. **Fais le test de substitution à la main** avec les deux voisins listés. Réécris toute phrase qui resterait vraie.

## Ce qu'on n'écrit jamais
- Un nombre d'heures gagnées, un client, un cas « inspiré d'un client ».
- Un conseil juridique : on renvoie vers le texte et l'organisme du métier.
- Une page pour un métier exclu (avocats, notaires, santé, restauration) sans décision des deux associés.

## Publier
`verifie: true` seulement quand l'auteur a relu les tâches avec une personne du métier ou sur source. Puis l'auteur retire `brouillon`. Les pages sortent par vagues de 4 à 6 ; la suivante attend que la moitié de la précédente soit indexée (`programmatique.md`, règle 5).
