# Carte des requêtes

3 décembre 2026. Une ligne = une requête = une page (règle : `strategie.md`, section 4). Avant de créer une page, cherche ici la requête et sa page cible. Une requête nouvelle s'ajoute avec sa date.

## Lire le tableau

- **Intention** : info (comprendre), comm (comparer, choisir un prestataire), trans (acheter, demander un devis), local (prestataire près de chez soi), marque.
- **Volume** : estimation qualitative, aucun outil payant. Fort : plusieurs acteurs nationaux y consacrent des pages dédiées, souvent plusieurs, et les agrégateurs déclinent la requête. Moyen : quelques pages dédiées, présence d'agrégateurs ou d'organismes publics. Faible : peu ou pas de page dédiée, requête de traîne ou purement locale. Relevé fait le 3 décembre 2026 avec une recherche web (résultats non géolocalisés : le classement réel à Avignon reste à vérifier dans Search Console).
- **Priorité** : P1 = 0 à 90 jours ; P2 = 3 à 9 mois ; P3 = quand l'autorité le permet ; X = jamais.
- **Page** : adresse cible. Formations : slugs déjà écrits dans `apps/site/content/formations/` ; « (à créer) » = slug proposé. Métiers : `/ia-pour/<slug>/` (liste dans `programmatique.md`).
- **Classés aujourd'hui** : qui sort sur la requête ; T = Tensoria, TIA = The Intelligence Academy, MF = MaFormation, LFN = La Fabrique du Net.

## C1. Audit et conseil IA

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle pour mieux répondre |
|---|---|---|---|---|---|---|
| audit ia pme | comm | fort | /audit-ia/ | P3 | T, TIA, guides génériques | Le seul à dire ce que contient le document, en combien de jours, à quel prix, et qui vient (deux noms, deux visages) |
| audit ia entreprise prix / combien coûte un audit ia | comm | moyen | /tarifs/ (section audit) | P1 | T (« méthode et coût 2026 »), TIA (fourchettes 2 000 à 8 000 €) | Un prix réel publié, la règle de déduction écrite, ce qui est inclus et ce qui ne l'est pas |
| que contient un audit ia | info | faible | /blog/que-contient-un-audit-ia/ | P2 | T (PDF de 10 à 20 pages décrit), TIA | Une page type montrée, sur une entreprise fictive annoncée comme telle ; renvoie à /audit-ia/ |
| audit ia avignon / audit ia vaucluse | local | faible | /audit-ia/ | P1 | Data Lumen, Versatik (page ville générique) | Un ou deux jours sur place dans le Vaucluse, Gard, Bouches-du-Rhône ; dirigeant présent ; page signée |
| consultant ia avignon / consultant intelligence artificielle vaucluse | local | faible | / (accueil) | P1 | Data Lumen, Barberin, SAB84, Vpcrazy | Fondateurs nommés, faits vérifiables, prix publics, GBP |
| diagnostic ia gratuit pme | comm | moyen | /guides/financer-formation-ia/ (section Mon assistant IA) | P2 | Région Sud via les-aides.fr, Opco EP, CCI | Dire honnêtement ce que couvrent les dispositifs gratuits et quand un audit payant apporte autre chose |
| par où commencer avec l'ia dans une pme | info | moyen | /guides/ia-pme-par-ou-commencer/ | P2 | T (guide pilier projet IA), TIA | Une méthode courte, par tâche, avec la question « quelles données peuvent sortir » posée en premier |
| que faire du temps gagné grâce à l'ia | info | faible | /blog/temps-gagne-ia-que-faire/ | P1 | Peu de pages dédiées | Le sujet propre à Alcoria (l'avis donné au dirigeant) : plus de clients, plus de qualité, autre organisation |
| l'ia va-t-elle remplacer mes salariés | info | moyen | /blog/ia-remplacer-salaries-pme/ | P2 | Presse généraliste | Réponse par tâche, sans peur ni promesse ; renvoi vers le garde-fou du cadrage (pas de mission « réduire l'équipe sans plan ») |
| cas d'usage ia pme | info | fort | /guides/ia-pme-par-ou-commencer/ | P3 | T, TIA, CNIL (fiche TPE PME), DGE | Cas classés par famille de métier, renvoyant aux pages `/ia-pour/` |
| responsable ia temps partagé / direction ia externalisée | comm | faible | /direction-ia/ | P2 | AY Automate, quelques cabinets | Prix publiés (grille), rythme des points, ce qui se passe entre deux points |

## C2. Formations

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle |
|---|---|---|---|---|---|---|
| formation ia entreprise | comm | fort | /formations/ | P3 | T, TIA, Orsys, CCI, MF | Sur vos propres documents, dans vos locaux, 8 personnes au plus, prix publics |
| formation ia avignon | local | moyen | /formations/ | P1 | MF (page ville), CMA PACA (1 jour, 273 €), Université d'Avignon (diplômes), SAB84 | Intra dans vos locaux, sur vos cas ; dire en face ce que fait la CMA et pour qui c'est mieux |
| formation ia vaucluse / formation ia carpentras, orange, cavaillon | local | faible | /formations/ | P2 | MF | Zone et déplacement écrits sur la page, pas de page par commune |
| formation ia nimes | local | faible | /formations/ | P2 | Formalive (page ville), MF, Malt | Idem ; page dédiée seulement aux conditions de `programmatique.md` |
| formation ia salariés / formation ia pour toute l'équipe | comm | moyen | /formations/initiation-ia-equipe/ | P2 | TIA, organismes nationaux | Une journée, des exercices sur les documents de l'équipe, la règle des données qui ne sortent pas |
| encadrer l'usage de chatgpt en entreprise / équipe qui utilise chatgpt en désordre | info | moyen | /blog/equipe-chatgpt-chacun-dans-son-coin/ | P1 | Cabinets d'avocats (charte), TIA | Le déclencheur de la famille dossier (cadrage v2) : remettre de l'ordre sans interdire ; renvoie à /formations/initiation-ia-equipe/ |
| atelier ia entreprise / atelier découverte ia | comm | faible | /formations/atelier-decouverte-ia/ | P1 | CCI, CMA | 3 h chez vous, sortie claire : rien, une formation, ou un outil |
| formation ia dirigeant tpe | comm | moyen | /formations/coaching-ia-dirigeant/ (à créer, offre coaching de la grille) | P2 | TIA (« meilleure formation IA dirigeants »), CCI | Séances de 2 h sur les tâches du dirigeant |
| formation claude entreprise | comm | moyen | /formations/claude-pour-equipe/ | P1 | T, Studeria (« top 10 formations Claude [ville] ») | Projets, skills, connecteurs, réglages de données : ce qu'une équipe configure vraiment |
| formation claude code / formation claude code entreprise | comm | moyen | /formations/claude-code-equipe/ (à créer) | P1 | T (programme PDF), Learni, Jedha, Hackceleration, MF | Donnée par des gens qui s'en servent tous les jours ; ouvert aux non-développeurs qui fabriquent des outils internes |
| formation claude code avignon / marseille | local | faible | /formations/claude-code-equipe/ | P1 | Studeria (Marseille, Montpellier) | Présentiel dans le Sud-Est |
| claude code sans être développeur | info | faible | /blog/claude-code-sans-etre-developpeur/ | P2 | Quelques blogs | Ce qu'un non-développeur fabrique vraiment ; renvoie à /formations/claude-code-equipe/ |
| formation le chat mistral / formation mistral entreprise | comm | moyen | /formations/vibe-mistral-entreprise/ | P1 | T (plusieurs pages Mistral), Gereso, Elephorm | Outil européen ; ce qu'on peut y mettre et ce qu'on garde ; l'ancien nom « Le Chat » reste dans le texte tant que les gens le tapent (nom de produit à revérifier le jour de l'écriture) |
| formation mistral vibe | comm | faible | /formations/vibe-mistral-entreprise/ | P1 | Peu de pages | Premier contenu pratique en français sur le sujet, si c'est toujours vrai le jour de la publication |
| formation skills claude / créer un skill claude | comm | faible | /formations/claude-pour-equipe/ (section skills) puis article | P1 | Peu de pages FR | Le savoir-faire propre (skills de rapports de la grille), exemples réels du dépôt open source |
| formation ia rédaction rapports | comm | faible | /formations/ia-redaction-rapports/ | P1 | Peu de pages dédiées | Famille dossier : un rapport de l'entreprise refait en séance |
| formation ia devis factures artisans | comm | moyen | /formations/ia-devis-factures-mails/ | P1 | CAPEB (1 jour), CMA, TIA (« IA devis artisan ») | Sur les vrais devis de l'entreprise ; ce qui reste dans le logiciel de facturation |
| formation chatgpt entreprise | comm | fort | aucune | X (pour l'instant) | MF, Learni, CNFCE, Orsys | Hors offre affichée (Le Chat/Vibe, Claude, Claude Code). À rouvrir seulement si Tom et Gabriel ajoutent ChatGPT à l'offre |
| formation ia gratuite | info | fort | aucune | X | | Hors cible |
| formation ia cpf | info | fort | aucune | X | TIA, MF | Non éligible, et la cible n'est pas le salarié seul |

## C3. Financement

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle |
|---|---|---|---|---|---|---|
| financement opco formation ia | info | fort | /guides/financer-formation-ia/ | P2 | TIA (une dizaine d'articles), Studeria, OpcoDirect | Par OPCO réel des métiers cibles (Atlas, AKTO, Constructys, Opco EP…), sources officielles datées, et ce qu'Alcoria peut faire financer aujourd'hui (rien tant qu'elle n'est pas Qualiopi) |
| mon assistant ia région sud | info | faible | /guides/financer-formation-ia/ (section dédiée) | P1 | les-aides.fr, Infogreffe, Région | Qui y a droit (PME de 2 actifs et plus, plus d'un an, hors micro-entreprises), ce que contient la prestation, comment déposer (fiche du 7 juillet 2026) |
| aide ia pme paca / aide numérique vaucluse | info | faible | /guides/financer-formation-ia/ | P1 | France Num, les-aides.fr | Tableau des dispositifs Région Sud (Mon assistant IA, Move2Digital), État, OPCO, CMA |
| ia-tlas atlas | info | faible | /guides/financer-formation-ia/ | P2 | Global Knowledge, Atlas | Concerne bureaux d'études et conseil (famille dossier) ; dates limites à recontrôler (dépôt avant le 15 décembre 2026 pour l'édition 2026) |
| akto suspension financement formation 2026 | info | faible | /guides/financer-formation-ia/ | P2 | AKTO | Ce qui reste finançable (brève du 22 septembre 2026) |

## C4. Données, souveraineté, conformité

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle |
|---|---|---|---|---|---|---|
| ia et rgpd entreprise | info | fort | /guides/ia-donnees-confidentielles/ | P2 | CNIL, cabinets d'avocats, TIA | Ce qui peut sortir, ce qui doit rester, par type de document ; renvoi CNIL ; vécu des modèles gardés en interne |
| chatgpt confidentialité données entreprise / peut-on mettre des données clients dans chatgpt | info | fort | /guides/ia-donnees-confidentielles/ | P2 | TIA, presse | Réponse directe en tête, puis réglages réels des offres (à vérifier le jour de l'écriture) |
| ia souveraine pme | info | moyen | /guides/ia-donnees-confidentielles/ (section) | P2 | T, TIA, Agence Scroll, Reply | Concret : où tourne le modèle, qui peut lire, combien ça coûte en vrai ; pas de discours |
| mistral ou chatgpt entreprise / mistral vs chatgpt | comm | fort | /blog/mistral-ou-chatgpt-pme/ | P2 | TIA, T, JDN, Tech-insider, Walter Learning | Un seul versus (règle `seo-content`) ; testé sur des documents de PME, méthode et date écrites |
| claude ou chatgpt pour une pme | comm | moyen | /blog/claude-ou-chatgpt-pme/ | P2 | Walter Learning, comparateurs | Idem, par usage (rapports, devis, mails) |
| modèle ia local entreprise / ia hébergée en interne | info | faible | /blog/modele-ia-local-entreprise/ | P2 | T (coût migration Mistral on-premise) | Ce que les fondateurs ont déployé ; matériel modeste ; quand ça ne vaut pas le coup |
| ai act pme obligations | info | fort | /guides/ai-act-pme/ | P2 | TIA, Nordflux, cabinets, JDN | Daté et sourcé : l'article 4 réécrit (règlement 2026/1744 d'après le JDN du 13 novembre 2026), ce qu'une PME doit pouvoir montrer (inventaire des usages, registre de formation) |
| ai act formation obligatoire / article 4 ai act | info | moyen | /guides/ai-act-pme/ (section) | P2 | TIA, France FG, données personnelles | Obligation de moyens, pas de résultat ; un registre simple à tenir ; pas d'argument de peur |
| charte ia entreprise modèle | info | moyen | /blog/charte-ia-entreprise/ | P2 | CMS (cabinet), modèles en ligne | Une charte courte qu'une PME peut adopter, issue de l'audit |

## C5. Métiers (programmatique, détail dans `programmatique.md`)

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle |
|---|---|---|---|---|---|---|
| ia pour artisans / ia artisanat | info | fort | /ia-pour/ (hub, section manuel) | P3 | DGE (8 fiches, 9 octobre 2026), CAPEB, Obat, T, TIA | Les fiches DGE citées, puis ce qu'on regarde chez un artisan du Vaucluse |
| ia btp / ia bâtiment devis | info | fort | /ia-pour/entreprise-batiment/ | P3 | Obat, T (guide BTP), TIA, CAPEB | Tâches réelles d'une PME de 10 à 30 personnes ; ce que fait déjà le logiciel de devis |
| ia plombier, ia électricien, ia menuisier… | info | faible à moyen | /ia-pour/<metier>/ | P2 | T, TIA, éditeurs de logiciels | Une page par métier seulement si elle passe les règles de qualité |
| ia courtier assurance | info | moyen | /ia-pour/courtier-assurance/ | P1 | T (DDA, outils, comparateur), TIA, Forvis Mazars | Devoir de conseil, documents types, données de santé et contrats : ce qui peut sortir |
| ia bureau d'études / ia rapport technique | info | moyen | /ia-pour/bureau-etudes/ | P1 | T (une dizaine de pages BET) | Rapports qui se ressemblent : le skill de rapport (grille) |
| ia cabinet de conseil | info | moyen | /ia-pour/cabinet-conseil/ | P1 | Cabinets, presse | Le temps gagné et ce qu'on en fait (l'avis) |
| ia domaine viticole / ia vigneron administratif | info | faible | /ia-pour/domaine-viticole/ | P2 | Réussir Vigne, Vinetur | Local (Vaucluse, Gard) ; le bureau, pas la vigne |

## C6. Outils sur mesure

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle |
|---|---|---|---|---|---|---|
| outil ia sur mesure pme / développement outil ia | comm | moyen | /outils-sur-mesure/ | P2 | Agences d'automatisation, T | Prix du premier skill publié ; l'outil appartient au client et tourne sans Alcoria |
| skill claude entreprise / skill de rapport | comm | faible | /outils-sur-mesure/ (section skills) | P1 | Peu de pages FR | Exemples dans `/exemples/` ; fonctionne dans Claude, ChatGPT, Copilot ou un modèle européen (grille) |
| qu'est-ce qu'un skill claude | info | faible | /blog/skill-claude-exemple-rapport/ | P1 | Documentation de l'éditeur, peu de pages FR | Définition en une phrase, puis un vrai skill du dépôt public ; renvoie à /outils-sur-mesure/ et /formations/claude-pour-equipe/ |
| automatiser rapports ia | comm | faible | /exemples/<slug-rapport>/ | P1 | T | Démonstration annoncée comme telle, avant/après |
| assistant ia base documentaire / rag pme | comm | faible | /outils-sur-mesure/ (section assistant documentaire) | P2 | Agences, éditeurs | Citation des sources, hébergement chez le client ou en Europe, prix d'entrée publiés |
| agent ia pme | comm | moyen | /outils-sur-mesure/ | P3 | Barberin, LNEWG, Versatik, T | Ce qu'un agent fait vraiment dans une PME en 2026, avec ses limites |

## C7. Local hors Avignon

| Requête | Intention | Volume | Page | Prio | Classés aujourd'hui | Angle |
|---|---|---|---|---|---|---|
| agence ia marseille | local | moyen | aucune | X tant qu'il n'y a pas de présence réelle | LFN, T (page Marseille), TIA (guide pour choisir), Iatch, MyAiFactory | Profil LFN complet à la place |
| consultant ia nimes | local | faible | / et GBP | P2 | Malt, Formalive | Zone écrite, pas de page |
| ia entreprise aix-en-provence / arles | local | faible | aucune | P3 | | Page seulement si un événement ou un partenaire réel le justifie |

## C8. Marque

| Requête | Intention | Volume | Page | Prio | Note |
|---|---|---|---|---|---|
| alcoria / alcoria avignon / alcoria ia | marque | faible | / | P1 | Vérifier les homonymes à l'immatriculation ; description d'une phrase identique partout |
| tom andrieu / gabriel desbouis | marque | faible | /auteurs/tom-andrieu/, /auteurs/gabriel-desbouis/ | P1 | LinkedIn sortira devant : les deux pages se renvoient |
| alcoria avis / alcoria tarifs | marque | faible | GBP, /tarifs/ | P1 | Avis réels uniquement, jamais filtrés |
