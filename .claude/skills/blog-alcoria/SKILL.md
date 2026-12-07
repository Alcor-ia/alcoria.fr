---
name: blog-alcoria
description: Écrire ou retravailler un article du blog Alcoria (depuis un post LinkedIn de Gabriel, un post X de Tom, le manifeste ou une idée), et sa version LinkedIn, au bon format Markdown, avec les règles de copy et SEO/AEO du projet.
---

# Article de blog Alcoria

**Rubriques en pause.** Le blog et les guides ne sont ni construits ni liés depuis le 7 décembre 2026 (Tom : « on l'activera plus tard quand on aura vraiment des articles à écrire »). Pour les réactiver, retire `blog` ou `guides` de `enPause` dans `apps/site/site.config.json`. D'ici là, un article s'écrit en brouillon et aucune autre page ne le lie. Les fiches de formation et les pages métiers sont en pause aussi (`formations`, `metiers`) : un article ne les lie pas.

Lire d'abord `.claude/product-marketing.md` (faits, interdits, ton), `.claude/rules/copy.md`, `.claude/rules/contenu.md` et `docs/audience.md`. Le sujet vient de `docs/seo/calendrier.md` ou de `docs/seo/mots-cles.md`.

## Les sources
Règles complètes : `.claude/rules/contenu.md`, section Sources.
- **Les réponses de Tom et Gabriel** dans la page de questions du projet : la seule source pour tout ce qui concerne Alcoria. L'article est signé par l'auteur des réponses utilisées.
- **Posts X et blog de Tom, posts LinkedIn de Gabriel** : seulement ceux que l'auteur a désignés. Sans désignation, on n'en reprend rien.
- Un post de développeur se réécrit pour un dirigeant : on garde ce que l'IA a fait ou raté, on retire le jargon, on vouvoie le lecteur. Le vécu reste celui de l'auteur, mot pour mot sur le fond.
- Chaque paragraphe se rattache à une réponse (id dans `faits:`) ou à un lien public. Ce qui ne se rattache à rien est supprimé.

## Étapes

1. **Choisir la question.** Un article répond à une question qu'un dirigeant du Vaucluse taperait dans Google ou poserait à ChatGPT. Le titre reprend ses mots (« Combien coûte un audit IA pour une PME ? »), pas un slogan.
2. **Partir des réponses.** Rassemble les réponses de l'auteur sur le sujet. Il en manque : ajoute la question dans la page de questions et arrête-toi là. Ne rien ajouter qui ne soit pas dans une réponse, une source désignée ou un fait public lié.
3. **Écrire le fichier** `apps/site/content/blog/<slug>.md` à partir de `apps/site/content/blog/_exemple.md` :
   - frontmatter `titre`, `description` (150 caractères environ), `date`, `auteur` (`tom` ou `gabriel`), `tags`, `faits` (ids des réponses utilisées), `brouillon: true` tant que l'auteur n'a pas relu ;
   - premier paragraphe : la réponse directe, 40 à 60 mots, compréhensible seule ;
   - un `##` par sous-question, chaque section commence par sa réponse en une ou deux phrases ;
   - un exemple par section, tiré d'une réponse ou d'une source publique, jamais imaginé ;
   - 3 à 10 liens internes avec des ancres descriptives : vers `/#audit`, `/#formation`, `/#outils`, et vers d'autres articles (voir `references/internal-linking.md`) ;
   - si des questions reviennent, une section `## Questions fréquentes` avec des `### Question ?`. Le build en tire les données FAQ.
4. **Passe anti-IA.** `write-copy`, `humanizer`, `avoid-ai-writing` (et `unslop-seo` adapté au français), puis relire contre les règles de `.claude/product-marketing.md`. Supprimer les triades, les formules d'ouverture, les « ce n'est pas X, c'est Y », le vocabulaire gonflé (« révolutionner », « incontournable », « véritable »).
5. **Vérifier.** `bun test` (il bloque les mots interdits, les chiffres sans lien, les champs manquants), `bun run build --drafts`, ouvrir la page, contrôler que le titre fait moins de 65 caractères, la description moins de 160, et que l'auteur est le bon (signaux E-E-A-T : voir `references/eeat-signals.md`).
6. **Version LinkedIn.** Dans `docs/linkedin/<slug>.md` : 120 à 220 mots, voix de l'auteur, première ligne sur le vécu ou la question du lecteur, 2 hashtags au plus, lien vers l'article à la fin, `Statut : brouillon, à relire par <auteur>` en tête. Jamais une copie de l'article.
7. **Publier.** L'auteur relit et retire `brouillon: true`. On publie sur le site d'abord. Sur LinkedIn, on poste une version adaptée ou un résumé avec le lien, jamais une copie intégrale (LinkedIn devient sinon la page de référence).

## Ce que le build fait déjà

Balises canonical et Open Graph, BlogPosting, BreadcrumbList, FAQPage, Person pour l'auteur, sitemap.xml, rss.xml, llms.txt. Rien à ajouter à la main dans l'article.
