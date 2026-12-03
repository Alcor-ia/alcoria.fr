# SEO programmatique

3 décembre 2026. Formats de base et adresses : `.claude/rules/contenu.md` (fait foi, vérifié par `apps/site/tools/contenu.test.js`). Ce document ajoute les champs, les règles de qualité, le maillage et les listes de départ. Le skill `pages-metiers` cité par `contenu.md` n'existe pas encore dans `.claude/skills/` : ce document lui sert de cahier des charges.

## Gabarits retenus

| Gabarit | Dossier | Adresse | Décision |
|---|---|---|---|
| L'IA pour [métier] | `content/metiers/` | `/ia-pour/<slug>/` | Retenu. Cœur du programmatique |
| Formation [outil ou usage] | `content/formations/` | `/formations/<slug>/` | Retenu, limité à l'offre réelle. Format déjà fixé, repris tel quel |
| Exemple d'outil | `content/exemples/` | `/exemples/<slug>/` | Retenu. Format déjà fixé, repris tel quel |
| [Service] à [ville] | `content/villes/` (à créer seulement le jour où une page passe les conditions) | `/ia-entreprise-<ville>/` | Gelé. Conditions de déblocage plus bas |
| Formation [outil] à [ville], [outil] vs [outil] en série, glossaire « qu'est-ce que » | | | Refusés : pages fines, cannibalisation avec `/formations/`, un seul versus autorisé (`seo-content`) |

## Règles communes aux pages générées

1. **Brouillon d'abord.** Tout fichier naît avec `brouillon: true`. Seul l'auteur nommé retire la ligne.
2. **Une requête, une page** : vérifier `mots-cles.md` et le dossier avant de créer.
3. **Aucun chiffre sans lien et date dans le même paragraphe. Aucun prix dans le corps** : `offre` renvoie à la grille.
4. **Vocabulaire interdit** testé par `contenu.test.js`, qui bloque aussi `expert` et `expertise` partout. Conséquence pour le nommage des métiers : « cabinet comptable » et non « expert-comptable », « géomètre » et non « géomètre-expert », « cabinet de règlement de sinistres » et non « expert d'assuré ». Une exception à ce test se décide à deux (règle de `CLAUDE.md`).
5. **Publication par vagues de 4 à 6 pages**, puis contrôle d'indexation dans Search Console et Bing Webmaster Tools. Une page non indexée ou sans impression 8 semaines après sa publication est enrichie, fusionnée avec un voisin ou passée en `noindex`. On ne publie pas la vague suivante tant que plus de la moitié de la précédente n'est pas indexée.
6. **Le titre, la description, le H1 et la réponse d'ouverture sont écrits à la main** pour chaque page. Le gabarit fournit la structure, jamais les phrases.
7. Le texte passe par `write-copy`, `humanizer`, `avoid-ai-writing` (`.claude/rules/copy.md`).

---

## Gabarit 1 : L'IA pour [métier]

### Intention servie
Un dirigeant tape « IA pour [son métier] » ou demande à un assistant « comment un [métier] peut utiliser l'IA ». Il veut savoir quelles tâches de son métier l'IA reprend, ce qu'elle fait mal, ce qui ne doit pas sortir de chez lui, et par quoi commencer.

### Champs YAML

Les quatre premiers sont exigés par `contenu.test.js` ; les autres sont à ajouter au test et au build (voir « Contrôles automatiques »).

```yaml
---
titre: "IA pour un courtier en assurance : ce qu'elle reprend"   # ≤ 65 car., écrit à la main
description: "…"                      # ≤ 160 car., écrit à la main
metier: "courtier en assurance"       # singulier, minuscules, tel qu'un dirigeant le tape
famille: dossier                      # manuel | dossier (mêmes valeurs que exemples/, sans « tous »)
metier_pluriel: "courtiers en assurance"
taille: "2 à 30 personnes"            # taille typique visée, facultatif
taches:                               # 4 à 8, propres au métier
  - tache: "Rédiger la lettre de devoir de conseil"
    aujourdhui: "Recopiée d'un modèle Word, adaptée à la main pour chaque client"
    ia: "Un premier jet à partir du questionnaire client et du tableau de garanties"
    reste: "Le choix de la garantie et la signature restent au courtier"
    donnees: sensibles                # sensibles | internes | publiques
    outil: skill                      # skill | assistant | agent | formation | logiciel-existant
documents:                            # 3 au moins : les documents réels du métier
  - "lettre de devoir de conseil"
  - "tableau comparatif de garanties"
  - "compte rendu de rendez-vous"
donnees_sensibles: "…"                # une ou deux phrases : ce qui ne doit pas sortir, et pourquoi, pour CE métier
cadre:                                # textes et règles propres au métier ; 1 au moins pour famille dossier
  - texte: "Directive sur la distribution d'assurances : devoir de conseil"
    url: "https://…"
    consulte: 2026-12-03
ne_pas_faire: "…"                     # ce que l'IA ne doit pas faire dans ce métier
voisins: [cabinet-conseil, conseiller-gestion-patrimoine]   # 2 à 4 slugs de metiers/
formation: ia-redaction-rapports      # slug de formations/, obligatoire
exemple: skill-lettre-devoir-conseil  # slug d'exemples/, facultatif tant qu'il n'existe pas
articles: []                          # slugs de blog/ sur ce métier, tenus à jour
sources:                              # 2 au moins, dont 1 propre au métier (fédération, texte officiel, presse métier)
  - titre: "…"
    url: "https://…"
    date: 2026-10-09                  # date de la source, pas de la consultation
questions:                            # 3 au moins ; reprises en FAQ dans le corps
  - "Peut-on mettre un contrat client dans ChatGPT ?"
auteur: gabriel                       # tom | gabriel
verifie: false                        # true quand l'auteur a relu les tâches avec une personne du métier ou sur source
date: 2026-12-15
# maj: 2027-02-01
brouillon: true
---
```

### Corps Markdown (écrit à la main, propre à la page)

1. Premier paragraphe : la réponse, 40 à 60 mots, qui nomme deux tâches précises du métier.
2. `## Ce que l'IA peut reprendre chez un [métier]` : le build rend le tableau des `taches` ; le corps ajoute un paragraphe par tâche principale, avec un document réel du métier.
3. `## Ce qui ne doit pas sortir de [l'agence / du chantier / du cabinet]` : développe `donnees_sensibles` et `cadre`.
4. `## Ce qu'elle fait mal` : au moins deux limites propres au métier.
5. `## Par où commencer` : renvoi vers l'atelier, la formation liée, l'audit.
6. `## Questions fréquentes` : les `questions`, chacune avec une réponse de 1 à 3 phrases.

Le bloc d'appel à l'action, le fil d'Ariane, les liens vers les voisins et les mentions de prix viennent du gabarit React, pas du corps.

### Ce qui interdit de publier une page (bloquant)
- Moins de 4 tâches, de 3 documents, de 2 sources ou de 3 questions ; `formation` absente ou pointant vers un slug inexistant.
- Corps de moins de 350 mots, FAQ exclue.
- **Test de substitution** : on remplace le nom du métier par celui d'un voisin. Si la page reste vraie, elle n'est pas publiée. Contrôle automatique approché : similarité de Jaccard sur des 5-grammes de mots entre deux corps de `metiers/` supérieure à 0,25, ou une phrase de 12 mots ou plus identique dans deux pages.
- Un chiffre (%, €, heures, minutes) sans lien dans le même paragraphe.
- Un client, un résultat ou un témoignage, même hypothétique, présenté comme réel.
- `verifie: false` au moment de retirer `brouillon`.
- Une page dont le seul contenu propre est le nom du métier : pas de page plutôt qu'une page fine.

### Maillage
- Hub `/ia-pour/` : deux listes (métiers manuels, métiers du dossier), une phrase par métier, lien vers chaque page. Lié depuis la navigation et depuis `/audit-ia/`.
- Chaque page métier renvoie à : `/audit-ia/`, sa `formation`, son `exemple` s'il existe, ses 2 à 4 `voisins`, le guide `/guides/ia-donnees-confidentielles/`, et ses `articles`.
- Chaque page formation et chaque exemple listent les métiers qui les citent (calculé au build depuis `formation` et `exemple`).
- Un article sur un métier est ajouté à `articles` dans la même PR.
- Fil d'Ariane : Accueil > L'IA par métier > [Métier]. Données structurées : décidées dans recherche-skills.md (3.2) ; la FAQ est extraite du corps par le build.

### Liste de départ (26 métiers)

Ordre de publication : P1 d'abord, puis vagues. La famille dossier passe en premier, parce que la seule piste commerciale est là (cadrage v2). Les sources indiquées sont des points de départ vérifiés le 3 décembre 2026 ; chaque page en ajoute.

| # | slug | metier | famille | Prio | Point de départ propre au métier |
|---|---|---|---|---|---|
| 1 | courtier-assurance | courtier en assurance | dossier | P1 | Devoir de conseil, données de santé et contrats |
| 2 | bureau-etudes | bureau d'études techniques | dossier | P1 | Rapports, notes de calcul, mémoires techniques ; IA-tlas d'Atlas pour la branche |
| 3 | cabinet-conseil | cabinet de conseil | dossier | P1 | Propositions, livrables, comptes rendus ; temps gagné et organisation |
| 4 | conseiller-gestion-patrimoine | conseiller en gestion de patrimoine | dossier | P1 | Lettre de mission, déclaration d'adéquation ; FAQ Club Patrimoine sur l'IA et la lettre de conseil |
| 5 | cabinet-comptable | cabinet comptable | dossier | P2 | Aussi cible relais : page qui sert de porte d'entrée au partenariat |
| 6 | economiste-construction | économiste de la construction | dossier | P2 | Métrés, CCTP, DPGF |
| 7 | maitre-oeuvre | maître d'œuvre | dossier | P2 | Comptes rendus de chantier, suivi des réserves |
| 8 | architecte | architecte | dossier | P2 | Notices, dossiers de permis, comptes rendus |
| 9 | diagnostiqueur-immobilier | diagnostiqueur immobilier | dossier | P2 | Rapports normés, relecture |
| 10 | geometre | géomètre | dossier | P3 | Rapports, courriers aux riverains |
| 11 | cabinet-recrutement | cabinet de recrutement | dossier | P2 | Fiches de poste, synthèses ; cas « offres d'emploi » de la fiche CNIL TPE PME (novembre 2024) ; vigilance sur la notation de personnes (garde-fou d'octobre) |
| 12 | organisme-formation | organisme de formation | dossier | P3 | Programmes, supports, dossiers Qualiopi |
| 13 | bureau-etudes-environnement | bureau d'études environnement | dossier | P3 | À créer seulement si la page se distingue de `bureau-etudes` (test de substitution) |
| 14 | entreprise-batiment | entreprise du bâtiment | manuel | P1 | Devis, relances, plannings ; fiches DGE artisans (9 octobre 2026) ; formation CAPEB |
| 15 | plombier-chauffagiste | plombier chauffagiste | manuel | P2 | Devis après visite, entretien de chaudières, relances |
| 16 | electricien | électricien | manuel | P2 | Devis, attestations, plannings d'intervention |
| 17 | menuisier | menuisier | manuel | P2 | Devis sur mesure, fiches de fabrication |
| 18 | couvreur-charpentier | couvreur charpentier | manuel | P3 | Devis après photos, dossiers d'assurance après sinistre |
| 19 | peintre-batiment | peintre en bâtiment | manuel | P3 | Devis au mètre carré, relances |
| 20 | paysagiste | paysagiste | manuel | P2 | Devis, contrats d'entretien, planning saisonnier |
| 21 | climatisation-frigoriste | frigoriste et climaticien | manuel | P3 | Contrats d'entretien, obligations sur les fluides (source à trouver) |
| 22 | serrurier-metallier | serrurier métallier | manuel | P3 | Devis sur plan, urgences |
| 23 | garage-automobile | garage automobile | manuel | P2 | Devis de réparation, relances, avis clients |
| 24 | domaine-viticole | domaine viticole | manuel | P2 | Le bureau : commandes, export, déclarations ; ancrage Vaucluse et Gard ; Réussir Vigne |
| 25 | entreprise-nettoyage | entreprise de nettoyage | manuel | P3 | Plannings, réponses aux appels d'offres, contrôles qualité |
| 26 | transport-routier | PME de transport routier | manuel | P3 | Plannings, documents de transport, relances |

Exclus pour l'instant : avocats et notaires (règles déontologiques à traiter avec un professionnel avant d'écrire), métiers de santé (l'éditeur de santé ne doit pas être reconnaissable), restauration (hors des deux familles du cadrage).

---

## Gabarit 2 : Formation [outil ou usage]

### Champs YAML (format fixé par `contenu.md`, repris tel quel)

```yaml
---
titre: "…"                 # ≤ 65 car.
description: "…"           # ≤ 160 car.
public: "…"
niveau: pratique           # initiation | pratique | avance
duree: "1 jour (7 h)"
format: "Dans vos locaux, groupe de 8 personnes au plus"
outils: [claude]           # claude, vibe, chatgpt, copilot… (nom vérifié en ligne le jour de l'écriture)
prerequis: "…"
objectifs:                 # verbes observables
  - "…"
offre: formation-intra     # identifiant d'une ligne de la grille (les formations écrites utilisent formation-intra et atelier-decouverte ; ces identifiants doivent exister dans site.config.json, qui n'en porte pas encore au 3 décembre 2026)
brouillon: true
---
```

### Règles de qualité
- Une formation existe parce qu'elle est dans l'offre réelle. Pas de page pour un outil qu'Alcoria ne forme pas (ChatGPT ou Copilot en formation dédiée : non, tant que l'offre ne les cite pas ; ils peuvent figurer dans `outils` d'une formation par usage).
- Au moins 3 objectifs observables ; un exercice sur les documents du client ; groupe de 8 personnes au plus (règle de Tom ; la grille de Gabriel indique 12 pour l'intra, écart à trancher par Gabriel).
- Aucune mention de financement OPCO ni de Qualiopi (test bloquant) tant qu'Alcoria n'est pas certifiée.
- Pas de déclinaison par ville ni par taille d'entreprise.
- Le nom d'un outil change souvent : le vérifier le jour de l'écriture et à chaque `maj`.

### Maillage
`/formations/` liste tout, groupé par niveau. Chaque formation renvoie à `/tarifs/`, à l'atelier découverte, aux métiers qui la citent (calculé), et à un article qui la prolonge.

### Liste de départ (11)

| slug | État | Requête principale |
|---|---|---|
| atelier-decouverte-ia | écrit | atelier ia entreprise |
| initiation-ia-equipe | écrit | formation ia salariés |
| claude-pour-equipe | écrit | formation claude entreprise (+ skills) |
| vibe-mistral-entreprise | écrit | formation le chat mistral / formation mistral vibe (vérifier le nom actuel du produit et l'ancien nom à garder dans le texte) |
| ia-redaction-rapports | écrit | formation ia rédaction rapports |
| ia-devis-factures-mails | écrit | formation ia devis factures artisans |
| claude-code-equipe | à créer | formation claude code entreprise |
| coaching-ia-dirigeant | à créer | formation ia dirigeant tpe (offre coaching individuel de la grille) |
| skills-equipe | à décider | créer des skills d'entreprise. Risque de cannibalisation avec `claude-pour-equipe` : ne la créer que si le programme diffère vraiment |
| ia-reunions-comptes-rendus | à décider | comptes rendus de réunion et de chantier, si l'offre le prévoit |
| ia-donnees-confidentielles-equipe | à décider | demi-journée sur ce qui peut sortir, si l'offre le prévoit |

---

## Gabarit 3 : Exemple d'outil

### Champs YAML (format fixé par `contenu.md`, repris tel quel)

```yaml
---
titre: "…"
description: "…"
pour: "…"                  # qui s'en sert
famille: dossier           # manuel | dossier | tous
outil: skill               # skill | assistant | agent | …
offre: …                  # identifiant de la ligne de la grille (ex. « Pilote : 1 skill »), tel que défini dans site.config.json
brouillon: true
---
```

### Règles de qualité
- **Aucun client** : chaque exemple est une démonstration sur des données fictives, annoncée comme telle dans le premier paragraphe.
- Un artefact réel existe (capture, extrait de sortie, extrait du skill) et apparaît sur la page en texte ou en image avec texte alternatif.
- Chaque exemple est cité par au moins une page métier (`exemple:`), sinon il n'est pas publié.

### Liste de départ (8)

| slug proposé | famille | outil | Métiers qui le citent |
|---|---|---|---|
| skill-rapport-visite | dossier | skill | bureau-etudes, diagnostiqueur-immobilier, maitre-oeuvre |
| skill-lettre-devoir-conseil | dossier | skill | courtier-assurance, conseiller-gestion-patrimoine |
| skill-proposition-commerciale | dossier | skill | cabinet-conseil, cabinet-recrutement |
| devis-depuis-note-vocale | manuel | skill | entreprise-batiment, plombier-chauffagiste, electricien, paysagiste |
| relances-factures | manuel | skill | entreprise-batiment, garage-automobile, entreprise-nettoyage |
| tri-mails-demandes | tous | assistant | tous |
| assistant-documentaire-cabinet | dossier | assistant | cabinet-comptable, bureau-etudes, cabinet-conseil |
| passerelle-anonymisation | tous | outil | courtier-assurance, cabinet-recrutement (le filtre d'anonymisation existe d'après le cadrage v2 ; faire valider ce qu'on peut en montrer) |

---

## Gabarit 4 : [service] à [ville] (gelé)

Avignon n'a pas de page dédiée : c'est le sujet de l'accueil. Les autres villes n'en ont pas tant qu'une page ne remplit pas **toutes** les conditions suivantes :

1. Au moins deux preuves locales réelles et publiables : une intervention dans la ville (CCI, CMA, club, université) avec sa page, un partenaire local qui accepte d'être nommé, un lieu de formation utilisé.
2. Au moins trois faits locaux sourcés et datés qui changent le conseil : dispositif de la chambre ou de l'agglomération, tissu économique (Insee local), agence CMA ou CCI territoriale.
3. Une FAQ locale de 3 questions qui ne se transpose pas à une autre ville.
4. Le test de substitution échoue (remplacer la ville rend la page fausse).

Champs, le jour où une page passe :

```yaml
titre: "…"
description: "…"
ville: "Nîmes"
departement: "Gard"
deplacement: "…"            # délai et conditions réels
preuves: [{ texte, url, date }]          # 2 au moins
faits_locaux: [{ texte, url, date }]     # 3 au moins
questions: ["…"]                         # 3 au moins
auteur: tom
brouillon: true
```

Candidates, dans l'ordre où une preuve locale a le plus de chances d'arriver : Nîmes, Marseille et Aix, Arles, Carpentras, Orange, Cavaillon. Six au plus : au-delà, la zone d'intervention de trois départements tient sur la page d'accueil.

---

## Contrôles automatiques à ajouter

À coder dans `apps/site/tools/contenu.test.js` (bun test), avant la première page métier :

- `metiers/` : champs `taches` (4 à 8, chacun avec `tache`, `ia`, `reste`, `donnees`), `documents` (≥ 3), `sources` (≥ 2, chacune avec `url` et `date`), `questions` (≥ 3), `formation` (slug existant dans `formations/`), `voisins` (2 à 4 slugs existants ou annoncés dans ce document), `auteur`, `verifie`.
- `famille` dans `manuel | dossier` pour `metiers/`, `manuel | dossier | tous` pour `exemples/`.
- Corps de `metiers/` : 350 mots au moins hors FAQ ; section `## Questions fréquentes` présente.
- Similarité entre corps de `metiers/` : Jaccard sur 5-grammes ≤ 0,25 ; aucune phrase de 12 mots ou plus partagée.
- Chiffre suivi de `%`, `€`, `heures` ou `minutes` sans lien Markdown dans le même paragraphe : échec.
- `brouillon` absent alors que `verifie` vaut `false` : échec.
