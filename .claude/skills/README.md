# Skills du projet

En cas de conflit, les règles du projet (`CLAUDE.md`, `.claude/rules/`) gagnent sur un skill tiers. Un skill tiers garde sa LICENSE à côté et se met à jour depuis l'amont.

## Alcoria
| Skill | Rôle |
|---|---|
| `blog-alcoria` | Article du blog (depuis un post X de Tom, un post LinkedIn de Gabriel ou une idée) et sa version LinkedIn. Blog et guides en pause : à réactiver en retirant la rubrique de `enPause` (`site.config.json`) |
| `pages-metiers` | Pages « L'IA pour [métier] » (SEO programmatique). Rubrique en pause depuis le 7 décembre 2026 : à réactiver en retirant `metiers` de `enPause` |
| `suivi-seo` | Relevé AEO mensuel, pas SEO de la semaine |

## Méthode de Tom (github.com/Seeyko/skills, MIT)
| Skill / agent | Rôle |
|---|---|
| `write-copy` | Tout texte visible : règle des 75 %, échelle de suppression, promesses permises |
| `seo-content` | Article qui se classe et se fait citer, comparatifs, un pas par jour |
| `audience-study`, agent `audience-researcher` | Étude d'audience (résultat : `docs/audience.md`) |
| agents `copy-cutter`, `story-reviewer` | Relecture d'un texte par deux regards neufs en parallèle |

## Tiers (MIT)
| Skill | Rôle | Origine |
|---|---|---|
| `humanizer` | Retirer les signes d'un texte écrit par une IA | blader/humanizer |
| `avoid-ai-writing` | Audit et réécriture anti-IA (contexte blog, linkedin) | conorbronsdon/avoid-ai-writing |
| `copywriting`, `copy-editing` | Écrire et relire une page | coreyhaines31/marketingskills |
| `content-strategy`, `site-architecture`, `programmatic-seo` | Plan de contenu, arborescence, pages générées | coreyhaines31/marketingskills |
| `ai-seo`, `schema`, `seo-audit` | Citations par les IA, données structurées, audit | coreyhaines31/marketingskills |
| `seo-local`, `seo-schema`, `seo-geo` | SEO local, données structurées, AEO | AgriciDaniel/claude-seo |
| `unslop-seo` | Relecture anti-style IA (à appliquer en français) | Illyism/seo-skills |
| `audit-website-aeo` | Score AEO d'un site en ligne | onvoyage-ai/gtm-engineer-skills |

Copiés les 2 et 3 décembre 2026. Les skills claude-seo appellent parfois des scripts Python du plugin d'origine, absents ici : ignorer ces étapes. `write-copy` est écrit en tutoiement : sur ce site, on vouvoie (`.claude/rules/copy.md`).
