# Site Alcoria : règles pour Claude

- **Tout texte visible ajouté ou modifié passe par les skills de copy, sans exception** (règle de Tom) : `write-copy` de github.com/Seeyko/skills (règle des 75 %, échelle de suppression, test du doigt), puis humanizer et avoid-ai-writing. Même pour une ligne ou une note de prix.
- Contexte, faits vérifiables et interdits : `.claude/product-marketing.md`. Articles : skill `blog-alcoria`.
- Pas de surtitre ni de sous-titre décoratif. Jamais « expert », jamais « ingénieurs IA ». Pas de prix inventé : la grille de Gabriel fait foi (formation par groupes de 8 au plus).
- Après un changement : `bun run build`, vérifier en navigateur (ordinateur et téléphone), `bun run test:ecrans`.
