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

**Rubriques en pause.** `blog/`, `guides/`, `formations/` et `metiers/` ne sont ni construits ni liés, même avec `--drafts` : leurs noms sont dans `enPause` (`apps/site/site.config.json`). Les fichiers restent et `bun test` les vérifie toujours. Une page construite ne lie pas une rubrique en pause : le build et `bun test` échouent sinon. Pour réactiver une rubrique, retire son nom de `enPause` et remets son entrée dans `RUBRIQUES` (`src/app/offres.js`). Ce que les fiches de formation avaient d'utile est sur `/formation-ia/`. Raison : Tom, 7 décembre 2026 (« tu peux virer la partie blog et guide, ça on l'activera plus tard quand on aura vraiment des articles à écrire » ; pour les fiches de formation et les pages métiers : l'offre et les livrables d'abord, le SEO plus tard).

`offre` renvoie à une offre de `site.config.json` (`offres`), par son identifiant. Aucun prix dans un contenu, ni dans le corps ni en lien : Aucun prix sur le site, nulle part et sous aucune forme : ni montant, ni grille, ni « à partir de », ni « devis » à demander, ni lien vers des prix, ni prix dans le JSON-LD, `llms.txt` ou les fichiers lus par les agents. `apps/site/tools/contenu.test.js` le vérifie. Raison : Tom, 13 décembre 2026 (« Vire tout ce qui est en rapport avec les prix etc... ne met jamais les prix »). Un exemple de skill porte `offre: formation-intra` : le skill se fabrique pendant la formation, c'est compris. Une fiche sans offre laisse `offre:` vide. Offres supprimées, à ne pas recréer : toute demi-journée, le « pilote : un skill », le skill supplémentaire hors formation, le suivi des skills, le coaching individuel, l'assistant documentaire, la direction IA externalisée. Aucun financement (OPCO, CPF) n'est mentionné.

## Structure d'une page
Premier paragraphe : la réponse à la question du titre, 40 à 60 mots, compréhensible seule. Un `##` par sous-question, qui commence par sa réponse. `## Questions fréquentes` avec des `### Question ?` (le build en tire le FAQPage). 3 à 10 liens internes à ancre descriptive, tous vérifiés.

## Sources
- **Alcoria** (offre, méthode, formations, outils, avis) : seulement ce que Tom ou Gabriel ont écrit, dans la page de questions du projet (`reponses`, une réponse = un auteur) ou un texte qu'ils ont fourni. Le frontmatter liste ces réponses dans `faits:` ; `bun test` refuse une page publiée sans. Une réponse marquée privée ne sort jamais.
- **L'auteur** d'une page est celui dont viennent les réponses. On ne prête à personne une anecdote, une citation, un « je » ou un avis qu'il n'a pas écrit, et on ne fusionne pas les avis de Tom et de Gabriel.
- **Le blog et les posts X de Tom** ne sont pas la position d'Alcoria : on n'en reprend que ce que Tom a désigné. Les documents internes (stratégie, grille de travail) ne se citent pas.
- **Faits publics** (loi, chiffre, outil) : lien et date dans le paragraphe. Un outil se vérifie en ligne le jour de l'écriture.
- Il manque un fait : ajoute une question dans la page de questions et laisse la section vide. Un article sans matière ne s'écrit pas.
- Publier : l'auteur relit et retire `brouillon: true`. Sur le site d'abord, puis une version adaptée sur LinkedIn avec le lien, jamais une copie intégrale.
