---
titre: "IA pour un cabinet de conseil : propositions et livrables"
description: "Propositions, synthèses d'entretiens, rapports de diagnostic : ce que l'IA prépare dans un petit cabinet de conseil, et ce qui doit y rester."
metier: "cabinet de conseil"
famille: dossier
metier_pluriel: "cabinets de conseil"
taille: "3 à 30 personnes"
taches:
  - tache: "Répondre à un appel d'offres ou écrire une proposition commerciale"
    aujourdhui: "Une ancienne proposition reprise, adaptée à la main au cahier des charges du client"
    ia: "Un premier jet qui suit le cahier des charges point par point, à partir de vos propositions gagnées"
    reste: "La démarche, le chiffrage en jours et la lecture politique du client"
    donnees: internes
    outil: skill
  - tache: "Synthétiser une série d'entretiens de diagnostic"
    aujourdhui: "Relecture de vingt comptes rendus, grille d'analyse remplie à la main"
    ia: "Une grille par thème, avec pour chaque constat les entretiens qui le portent"
    reste: "L'interprétation, et ce qu'on choisit de dire au commanditaire"
    donnees: sensibles
    outil: skill
  - tache: "Mettre au propre les comptes rendus de comité de pilotage"
    aujourdhui: "Notes prises pendant la réunion, compte rendu envoyé avec plusieurs jours de retard"
    ia: "Un compte rendu au format du cabinet avec décisions, actions et porteurs"
    reste: "La relecture avant envoi au client"
    donnees: internes
    outil: assistant
  - tache: "Rédiger le rapport de diagnostic et le support de restitution"
    aujourdhui: "Un consultant écrit, l'associé réécrit la moitié la veille de la restitution"
    ia: "Un plan et des paragraphes au ton du cabinet, avec les preuves rattachées à chaque recommandation"
    reste: "Les recommandations et leur ordre"
    donnees: sensibles
    outil: skill
  - tache: "Retrouver une référence ou un livrable passé"
    aujourdhui: "Recherche dans le serveur partagé, ou question à l'associé qui se souvient"
    ia: "Une réponse qui cite le livrable et le passage d'où elle vient"
    reste: "Le choix de ce qui peut être réutilisé chez un autre client"
    donnees: internes
    outil: assistant
documents:
  - "proposition commerciale ou réponse à appel d'offres"
  - "grille d'entretien et comptes rendus d'entretiens"
  - "rapport de diagnostic"
  - "support de restitution"
  - "compte rendu de comité de pilotage"
donnees_sensibles: "Les entretiens de diagnostic contiennent des propos de salariés sur leur hiérarchie, souvent recueillis sous promesse d'anonymat. Les mettre dans un outil grand public, c'est trahir cette promesse et sortir des données personnelles du cadre prévu."
cadre:
  - texte: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative (données dans les requêtes, réutilisation par le fournisseur, contrat de sous-traitance)"
    url: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
    consulte: 2026-12-03
  - texte: "Fédération Cinov, étude sur l'IA générative dans les entreprises du conseil, de l'ingénierie et du numérique"
    url: "https://pressclub.fr/wp-content/uploads/2025/02/CP_20250221_Etude-IAG_Federation-Cinov.pdf"
    consulte: 2026-12-03
ne_pas_faire: "Écrire les recommandations à la place du consultant, réutiliser chez un client ce qui vient d'un autre, ou attribuer une citation d'entretien à une personne identifiable."
voisins: [cabinet-recrutement, organisme-formation, cabinet-comptable]
formation: claude-pour-equipe
exemple: synthese-comptes-rendus-reunion
articles: []
sources:
  - titre: "Fédération Cinov, communiqué sur son étude IA générative (628 salariés et 477 dirigeants interrogés)"
    url: "https://pressclub.fr/wp-content/uploads/2025/02/CP_20250221_Etude-IAG_Federation-Cinov.pdf"
    date: 2025-02-21
  - titre: "Consultor, l'IA bénéficie plus aux consultants qu'à leurs clients, selon le baromètre Conseil et IA de l'emlyon"
    url: "https://www.consultor.fr/articles/lia-beneficie-plus-aux-consultants-qua-leurs-clients-selon-le-premier-barometre-conseil-et-ia-de-lemlyon"
    date: 2026-07-15
  - titre: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative"
    url: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
    date: 2024-07-18
  - titre: "France Travail, offre de consultant en conduite du changement à Marseille (missions : appels d'offres, propositions commerciales)"
    url: "https://candidat.francetravail.fr/offres/recherche/detail/5598540"
    date: 2025-04-23
questions:
  - "Peut-on mettre les comptes rendus d'entretiens dans ChatGPT ?"
  - "Le client doit-il savoir que le livrable a été préparé avec l'IA ?"
  - "L'IA peut-elle écrire nos propositions commerciales ?"
auteur: gabriel
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un cabinet de conseil, l'IA reprend d'abord la proposition commerciale. Elle suit le cahier des charges point par point, à partir de vos propositions gagnées. Elle range aussi vingt entretiens de diagnostic dans une grille par thème. Les recommandations, leur ordre et la façon de les dire au dirigeant client restent le travail du consultant.

## Ce que l'IA peut reprendre chez un cabinet de conseil

**La proposition commerciale.** Dans un petit cabinet, l'associé l'écrit le soir, entre deux missions. Une [offre de consultant à Marseille](https://candidat.francetravail.fr/offres/recherche/detail/5598540) range d'ailleurs « appels d'offres, propositions commerciales » dans les tâches courantes du poste. Un outil qui connaît vos propositions gagnées produit le premier jet : contexte reformulé, démarche, livrables, calendrier. Vous gardez la main sur le chiffrage en jours et sur ce que vous avez compris du client en rendez-vous.

**La synthèse des entretiens.** Après une vague d'entretiens, l'IA classe les constats par thème et note quels entretiens les portent. Vous voyez vite qu'un sujet revient dans douze entretiens sur vingt, ou qu'un seul service le soulève. L'analyse reste la vôtre.

**Le rapport de diagnostic.** Le consultant junior écrit, l'associé réécrit. Un skill, c'est-à-dire un fichier de consignes que l'IA suit, peut porter le plan et le ton du cabinet. Le junior sort alors un premier jet plus proche de ce que l'associé attend.

**Les comptes rendus de comité.** Les décisions, les actions et leurs porteurs sortent le jour même au format du cabinet.

## Ce qui ne doit pas sortir du cabinet

Un compte rendu d'entretien contient ce qu'un salarié a dit de son chef, sous promesse d'anonymat. C'est une donnée personnelle, et le client vous l'a confiée pour une mission précise. La [CNIL](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative) déconseille d'en mettre dans un service grand public, et demande un contrat de sous-traitance avec le fournisseur d'un outil en ligne.

Le risque est réel dans la profession. L'[étude de la fédération Cinov](https://pressclub.fr/wp-content/uploads/2025/02/CP_20250221_Etude-IAG_Federation-Cinov.pdf), publiée le 21 février 2025, porte sur le conseil, l'ingénierie et le numérique. 57 % des salariés y travaillent sans cadre fixé par l'entreprise. Et 86 % ont appris seuls.

Concrètement, on anonymise les entretiens avant l'outil, ou on garde l'outil chez vous. Les livrables d'un client ne servent pas d'exemple pour un autre sans son accord.

## Ce qu'elle fait mal

Elle lisse les désaccords. Une synthèse d'entretiens faite par l'IA tend vers le consensus et gomme la phrase isolée qui révèle le vrai problème. Relisez les verbatims bruts.

Elle hiérarchise mal. Le [baromètre Conseil et IA de l'emlyon](https://www.consultor.fr/articles/lia-beneficie-plus-aux-consultants-qua-leurs-clients-selon-le-premier-barometre-conseil-et-ia-de-lemlyon), présenté par Consultor le 15 juillet 2026, va dans ce sens. L'IA y aide à produire des options, beaucoup moins à trier l'information. Classer dix recommandations reste votre métier.

Elle écrit comme tout le monde. Sans vos propositions comme modèle, elle sort la proposition que vos concurrents reçoivent aussi.

## Par où commencer

Choisissez le document que l'associé réécrit le plus souvent, en général la proposition ou le rapport de diagnostic. L'[exemple de skill pour les comptes rendus de réunion](/exemples/synthese-comptes-rendus-reunion/) montre un premier outil simple. La [formation Claude pour l'équipe](/formations/claude-pour-equipe/) installe des projets partagés pour que chacun parte des mêmes modèles. L'[audit d'entreprise](/#audit) dit quels dossiers peuvent passer dans un outil en ligne et lesquels non.

## Questions fréquentes

### Peut-on mettre les comptes rendus d'entretiens dans ChatGPT ?
Pas tels quels dans un compte personnel. Anonymisez-les d'abord, ou utilisez un outil couvert par un contrat qui exclut la réutilisation des données.

### Le client doit-il savoir que le livrable a été préparé avec l'IA ?
Relisez votre contrat et ses clauses de confidentialité. Beaucoup de cabinets l'écrivent dans la proposition, ce qui évite la question au moment de la restitution.

### L'IA peut-elle écrire nos propositions commerciales ?
Elle écrit un premier jet solide si vous lui donnez vos meilleures propositions et le cahier des charges. Le chiffrage et la démarche restent votre décision.
