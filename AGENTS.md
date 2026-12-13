# Alcoria

Site d'Alcoria (conseil et formation IA, Avignon). Monorepo bun, dépôt destiné à être public. Deux associés travaillent ici avec leurs agents : Tom Andrieu et Gabriel Desbouis.

## Carte
- `apps/site/` : générateur statique (`build.js`), pages en React (`src/app/*.jsx`), données SEO (`site.config.json`).
- `apps/site/content/` : `blog/`, `guides/`, `formations/`, `exemples/`, `metiers/`. Markdown + frontmatter YAML. Formats : `.claude/rules/contenu.md`. `blog/`, `guides/`, `formations/` et `metiers/` sont en pause (`enPause` dans `site.config.json`) : ni construits ni liés, à réactiver en retirant la rubrique de la liste. Seule la rubrique « Exemples » est construite. Raison : Tom, 7 décembre 2026 (l'offre et les livrables d'abord, le SEO plus tard).
- `apps/site/public/demo/` : les démos montrées sur le site, `audit/` (le document remis après l'audit) et `outil/` (l'éditeur de rapports). Leur seule source est ici : tout ce que montre alcoria.fr vit dans ce dépôt (Tom, 7 décembre 2026).
- `apps/worker/` : le site en ligne sur Cloudflare (fichiers statiques + formulaire de contact). Mise en ligne par la CI à chaque fusion sur `main`.
- `apps/serveur/` : serveur bun (local ou autre hébergeur) ; `contact.js`, le formulaire, est partagé avec le Worker.
- `DESIGN.md` : le système visuel (couleurs, polices, formes, mouvement, composants), à lire avant de dessiner une page, une image ou un document.
- `docs/` : `audience.md` (pour qui on écrit), `seo/` (stratégie, mots-clés, programmatique, suivi AEO, calendrier).
- `.claude/` : `product-marketing.md` (faits et interdits), `rules/`, `skills/`, `agents/`.

## Commandes
`bun install` · `bun run dev` · `bun run build` (`--drafts` pour voir les brouillons) · `bun test` · `bun run test:ecrans`

## Règles fermes
- **Consignes des agents dans `AGENTS.md`**, jamais dans un `CLAUDE.md` (Claude Code lit `AGENTS.md` quand il n'y a pas de `CLAUDE.md`). Raison : Tom, 13 décembre 2026.
- **Langue : le technique en anglais, ce que voient les clients en français.** En anglais : noms de fichiers et de dossiers, variables, fonctions, composants, clés de données et de frontmatter, classes CSS, routes techniques, variables d'environnement, commentaires et tests. En français : tout texte visible, les e-mails, les adresses des pages publiques (elles servent aussi au référencement) et le contenu de `apps/site/content/`. La doc (`README.md`, `AGENTS.md`, `.claude/rules/`), les commits et les PR restent en français. Le code existant, écrit en français, sera traduit dans une PR à part. Raison : Tom, 13 décembre 2026 (« le code doit être en EN », « y'a que les trucs que les clients voient qui doivent être en français »).
- **bun seulement.** Jamais npm, npx, yarn ni pnpm. Outillage minimal : pas de dépendance sans raison écrite dans la PR.
- **Aucun secret, aucune donnée personnelle** dans le dépôt : variables dans `.env` (modèle `.env.example`), jamais de clé, d'IP, d'e-mail privé, de nom de client.
- **Aucun fait inventé.** Ce qu'Alcoria fait, pense, enseigne ou construit vient d'une réponse écrite de Tom ou de Gabriel, jamais d'une déduction. Un fait public porte son lien et sa date. Pas de client (aucun n'a signé), pas de prix hors de la grille (`site.config.json`), pas de vécu ni de citation prêtés à un associé, pas de document interne cité. Il manque un fait : pose la question, n'écris pas. Raison : la PR #2 en a inventé des centaines (audit du 3 décembre 2026).
- **Tout texte visible** suit `.claude/rules/copy.md`, même une ligne.
- **Le contenu naît en brouillon** (`brouillon: true`). Seul l'auteur nommé retire la ligne, après relecture.
- **Logo, nom, texte ou information de l'entreprise qui change : partout à la fois.** Cela vaut pour la marque, le wording (phrase d'accueil, ton, « nous ») et les faits sur l'entreprise (offre, prix, statut, associés). Chaque endroit (dépôt, `Alcor-ia/.github`, LinkedIn, GitHub, Cloudflare, fichiers de marque) est listé dans `.claude/rules/marque.md` ; la PR les reprend tous. Raison : Tom, 6 décembre 2026.
- **Un sujet touché, tous ses endroits vérifiés.** Une section, une phrase, une démo ou un commentaire de relecture sur l'audit, la formation, l'outil sur mesure, le rapport mensuel ou tout autre sujet du site renvoie à la carte de `.claude/rules/sujets.md` : chaque autre endroit du même sujet reçoit le même changement ou est vérifié, et la PR en donne la liste cochée. Un retour sur le style vaut pour tous les endroits semblables. `apps/site/tools/sujets.test.js` vérifie la carte et repère les copies. Raison : Tom, 9 décembre 2026 (« des fois on modifie une section et ça met pas à jour l'autre »).
- **Aucun commentaire inutile dans le code.** Un commentaire ne dit que ce que le code ne peut pas dire (une contrainte, un pourquoi non évident) ; il ne raconte ni la demande, ni la date, ni qui l'a voulu : ça va dans le message de commit ou la PR. Avant une PR, relis le diff dans l'esprit du skill `no-comments` de pstack (poteto). Raison : Tom, 6 décembre 2026.
- `bun test` vert avant chaque PR : il vérifie aussi le contenu (`apps/site/tools/contenu.test.js`). Ne contourne jamais un test : corrige le texte.

## Travailler à deux
- Push direct sur `main` autorisé : c'est le site vitrine, la CI le met en ligne seulement si la construction et les tests passent, et un retour en arrière prend un clic (README, « En ligne : Cloudflare »). Raison : décision de Tom du 3 décembre 2026. Une PR reste utile pour avoir une adresse d'aperçu avant la mise en ligne. Son titre doit alors être lisible par un non-développeur, avec des captures pour tout changement visible.
- **Un seul chantier ouvert pour le site.** Les améliorations du site vivent dans une seule PR, celle dont le titre commence par « Chantier site ». Tu pars de sa branche et tu y reviens : ta PR la vise comme base, jamais `main`, et elle y est fusionnée dès que ses tests passent. Pas de PR parallèle vers `main` pour le site. Raison : Tom, 7 décembre 2026 (« j'ai pas envie que ça se mélange entre plusieurs PR », « les agents d'une PR ils savent pas que c'est à jour dans une autre »).
- Avant de commencer : `git pull`, lis les PR ouvertes. Si une PR touche les mêmes fichiers, travaille dessus ou attends sa fusion.
- Qui relit : un article ou un post est validé par son auteur (`auteur:`). Les prix, l'offre et `product-marketing.md` par Gabriel. Le design, le code et l'outillage par Tom. Un changement de ces règles par les deux.
- Le code, le design, la CI et l'outillage ne demandent l'accord de personne. Ce qui publie du contenu ou change un prix ou l'offre attend l'accord de son relecteur (ci-dessus).
- Une décision prise en relecture devient une règle ici ou dans `.claude/rules/`, dans la même PR, avec sa raison.
