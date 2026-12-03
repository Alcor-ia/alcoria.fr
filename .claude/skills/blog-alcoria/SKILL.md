---
name: blog-alcoria
description: Écrire ou retravailler un article du blog Alcoria (depuis un post LinkedIn, le manifeste de Gabriel ou une idée) au bon format Markdown, avec les règles de copy d'Alcoria et les règles SEO/AEO du projet.
---

# Article de blog Alcoria

Lire d'abord `.claude/product-marketing.md` (faits, interdits, ton).

## Étapes

1. **Choisir la question.** Un article répond à une question qu'un dirigeant du Vaucluse taperait dans Google ou poserait à ChatGPT. Le titre reprend ses mots (« Combien coûte un audit IA pour une PME ? »), pas un slogan.
2. **Partir de la source.** Post LinkedIn, passage du manifeste, note de Tom ou Gabriel. Ne rien ajouter qui ne soit pas dans la source ou dans `.claude/product-marketing.md`. Un chiffre sans source vérifiable ne passe pas.
3. **Écrire le fichier** `apps/site/content/blog/<slug>.md` à partir de `apps/site/content/blog/_exemple.md` :
   - frontmatter `titre`, `description` (150 caractères environ), `date`, `auteur` (`tom` ou `gabriel`), `tags`, `brouillon: true` tant que l'auteur n'a pas relu ;
   - premier paragraphe : la réponse directe, 40 à 60 mots, compréhensible seule ;
   - un `##` par sous-question, chaque section commence par sa réponse en une ou deux phrases ;
   - un exemple réel par section (un métier, une tâche, une durée constatée) ;
   - 3 à 10 liens internes avec des ancres descriptives : vers `/#audit`, `/#prestations`, et vers d'autres articles (voir `references/internal-linking.md`) ;
   - si des questions reviennent, une section `## Questions fréquentes` avec des `### Question ?`. Le build en tire les données FAQ.
4. **Passe anti-IA.** Appliquer `unslop-seo` adapté au français, puis relire contre les règles de `.claude/product-marketing.md`. Supprimer les triades, les formules d'ouverture, les « ce n'est pas X, c'est Y », le vocabulaire gonflé (« révolutionner », « incontournable », « véritable »).
5. **Vérifier.** `bun run build --drafts`, ouvrir la page, contrôler que le titre fait moins de 65 caractères, la description moins de 160, et que l'auteur est le bon (signaux E-E-A-T : voir `references/eeat-signals.md`).
6. **Publier.** L'auteur relit et retire `brouillon: true`. On publie sur le site d'abord. Sur LinkedIn, on poste une version adaptée ou un résumé avec le lien, jamais une copie intégrale (LinkedIn devient sinon la page de référence).

## Ce que le build fait déjà

Balises canonical et Open Graph, BlogPosting, BreadcrumbList, FAQPage, Person pour l'auteur, sitemap.xml, rss.xml, llms.txt. Rien à ajouter à la main dans l'article.
