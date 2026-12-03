---
paths:
  - "apps/site/content/**"
  - "docs/seo/**"
---
# Le contenu

Stratégie, mots-clés et calendrier : `docs/seo/`. Une requête, une page : cherche dans `docs/seo/mots-cles.md` et dans `apps/site/content/` avant de créer, et mets à jour l'existant plutôt que d'en faire un deuxième.

## Formats (vérifiés par `bun test`)
Nom de fichier = adresse : minuscules, sans accents, tirets. Les fichiers `_*.md` ne sont jamais publiés. `titre` ≤ 65 caractères, `description` ≤ 160. Tout fichier neuf porte `brouillon: true`.

| Dossier | Adresse | Champs obligatoires | Skill |
|---|---|---|---|
| `blog/` | `/blog/<slug>/` | titre, description, date, auteur (`tom`, `gabriel`), tags | `blog-alcoria` |
| `guides/` | `/guides/<slug>/` | comme `blog/` ; page pilier tenue à jour (`maj:`) | `blog-alcoria`, `seo-content` |
| `formations/` | `/formations/<slug>/` | titre, description, public, niveau (`initiation`, `pratique`, `avance`), duree, format, outils, prerequis, objectifs, offre | `blog-alcoria` (structure), `seo-content` |
| `exemples/` | `/exemples/<slug>/` | titre, description, pour, famille (`manuel`, `dossier`, `tous`), outil, offre | idem |
| `metiers/` | `/ia-pour/<slug>/` | voir `docs/seo/programmatique.md` | `pages-metiers` |

`offre` renvoie à une ligne de la grille dans `site.config.json` : ne recopie jamais un prix dans le corps.

## Structure d'une page
Premier paragraphe : la réponse à la question du titre, 40 à 60 mots, compréhensible seule. Un `##` par sous-question, qui commence par sa réponse. `## Questions fréquentes` avec des `### Question ?` (le build en tire le FAQPage). 3 à 10 liens internes à ancre descriptive, tous vérifiés.

## Sources
- Un article part d'une source : post LinkedIn de Gabriel, post X de Tom, note d'un associé, ou un fait public vérifié. Les sources brutes vivent hors du dépôt (dossier projet partagé) ; le frontmatter peut citer `source:` par un lien public.
- Une statistique porte son lien et sa date dans le texte. Un outil (Claude, Le Chat, Mistral, ChatGPT…) se vérifie en ligne le jour de l'écriture : ils changent chaque mois.
- Publier : l'auteur relit et retire `brouillon: true`. Sur le site d'abord, puis une version adaptée sur LinkedIn avec le lien, jamais une copie intégrale.
