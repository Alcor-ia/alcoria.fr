---
titre: "IA pour un cabinet de conseil : propositions et livrables"
description: "Propositions, synthèses d'entretiens, rapports de diagnostic : ce que l'IA prépare dans un petit cabinet de conseil, et ce qui doit y rester."
metier: "cabinet de conseil"
famille: dossier
metier_pluriel: "cabinets de conseil"
taille: "3 à 30 personnes"
taches:
  - tache: "Répondre à un appel d'offres ou écrire une proposition commerciale"
    ia: "Un premier jet qui suit le cahier des charges point par point, à partir de vos propositions gagnées"
    reste: "La démarche, le chiffrage en jours et la lecture politique du client"
    donnees: internes
    outil: skill
  - tache: "Synthétiser une série d'entretiens de diagnostic"
    ia: "Une grille par thème, avec pour chaque constat les entretiens qui le portent"
    reste: "L'interprétation, et ce que vous choisissez de dire au commanditaire"
    donnees: sensibles
    outil: skill
  - tache: "Mettre au propre les comptes rendus de comité de pilotage"
    ia: "Un compte rendu au format du cabinet avec décisions, actions et porteurs"
    reste: "La relecture avant envoi au client"
    donnees: internes
    outil: assistant
  - tache: "Rédiger le rapport de diagnostic et le support de restitution"
    ia: "Un plan et des paragraphes au ton du cabinet, avec les preuves rattachées à chaque recommandation"
    reste: "Les recommandations et leur ordre"
    donnees: sensibles
    outil: skill
  - tache: "Retrouver une référence ou un livrable passé"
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
offres: [outils-sur-mesure, demo/outil, demo/audit]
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
faits: ["base:outils-cocreation-gabriel", "base:audit-methode-gabriel", "base:confidentialite", "base:formation-claude-tom"]
auteur: gabriel
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un cabinet de conseil, l'IA reprend d'abord la proposition commerciale. Elle la construit point par point sur le cahier des charges, à partir de vos propositions gagnées. Elle range aussi vingt entretiens de diagnostic dans une grille par thème. Les recommandations, leur ordre et la façon de les dire au client restent au consultant.

## Ce que l'IA peut reprendre chez un cabinet de conseil

Elle reprend les écrits qui encadrent une mission, avant et après les entretiens. Dans un petit cabinet, l'associé écrit souvent la proposition le soir, entre deux missions. Une [offre de consultant à Marseille](https://candidat.francetravail.fr/offres/recherche/detail/5598540) range « appels d'offres, propositions commerciales » dans les tâches courantes du poste. Un outil qui connaît vos propositions gagnées produit le premier jet : contexte reformulé, démarche, livrables, calendrier. Le chiffrage en jours et ce que vous avez compris du client restent à vous.

Après une vague d'entretiens, l'IA classe les constats par thème et note quels entretiens les portent. Vous voyez vite qu'un sujet revient dans douze entretiens sur vingt, ou qu'un seul service le soulève.

Pour le rapport de diagnostic, le junior écrit et l'associé réécrit. Un skill décrit votre façon de faire une tâche, pour que l'IA la refasse comme vous. Il peut porter le plan et le ton du cabinet. Le premier jet du junior se rapproche alors de ce que l'associé attend. Les comptes rendus de comité sortent le jour même, avec les décisions et leurs porteurs.

## Ce qui ne doit pas sortir du cabinet

Un compte rendu d'entretien contient ce qu'un salarié a dit de son chef, sous promesse d'anonymat. Cette donnée personnelle a été confiée pour une mission précise. La [CNIL](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative) déconseille d'en mettre dans un service grand public. Avec un outil en ligne, elle demande un contrat de sous-traitance.

L'[étude de la fédération Cinov](https://pressclub.fr/wp-content/uploads/2025/02/CP_20250221_Etude-IAG_Federation-Cinov.pdf) du 21 février 2025 porte sur le conseil, l'ingénierie et le numérique. Dans ces métiers, 57 % des salariés travaillent sans cadre fixé par l'entreprise, et 86 % ont appris seuls. Anonymisez donc les entretiens avant l'outil, ou gardez l'outil chez vous. Les livrables d'un client ne servent pas de modèle pour un autre sans son accord.

## Ce qu'elle fait mal

Elle lisse les désaccords. Une synthèse d'entretiens faite par l'IA tend vers le consensus. Elle gomme la phrase isolée qui pointe le vrai problème, alors relisez les verbatims bruts.

Le tri de l'information lui résiste aussi. Consultor a présenté le [baromètre Conseil et IA de l'emlyon](https://www.consultor.fr/articles/lia-beneficie-plus-aux-consultants-qua-leurs-clients-selon-le-premier-barometre-conseil-et-ia-de-lemlyon) le 15 juillet 2026. Selon lui, l'IA aide à produire des options, beaucoup moins à les classer. Hiérarchiser dix recommandations reste votre métier.

Sans vos propositions comme modèle, l'outil écrit celle que vos concurrents reçoivent aussi.

## Par où commencer

Choisissez le document que l'associé réécrit le plus souvent, la proposition ou le rapport de diagnostic.

Nous commençons par un rendez-vous avec vous, sur ce que vous attendez de l'IA. Nous vous disons aussi comment nous la voyons dans un cabinet. Puis nous passons du temps au cabinet, à deux, avec les consultants. L'[exemple de document d'audit](/demo/audit/) montre ce que nous remettons ensuite, pour un cabinet de conseil inventé. La page [Comment se passe l'audit](/audit/) décrit chaque étape.

Après l'audit, nous décidons avec vous de ce que le travail doit améliorer, et de ce que nous mesurerons. L'associé donne de son temps pour dire ce qu'il attend. Plus tard, nous redemandons à l'équipe le temps passé sur une proposition. Nous lui demandons aussi si elle préfère la nouvelle façon de faire.

Le plan et le ton d'un rapport tiennent dans un skill. Dans la [formation Claude pour l'équipe](/formations/claude-pour-equipe/), chacun fabrique le sien. L'[exemple de skill pour les comptes rendus de réunion](/exemples/synthese-comptes-rendus-reunion/) en montre un. Pour les propositions et les livrables, nous fabriquons un [outil sur mesure](/outils-sur-mesure/). C'est un logiciel avec un écran simple, où des agents font l'essentiel du travail. [La démo d'un éditeur de rapports](/demo/outil/) se passe dans un cabinet de conseil inventé.

Nous signons un accord de confidentialité dès le départ, ce qui compte quand les entretiens citent des noms. La page [Vos données et l'IA](/donnees-ia/) explique ce qui peut partir, anonymisé ou non, et ce qui ne sort jamais.

## Questions fréquentes

### Peut-on mettre les comptes rendus d'entretiens dans ChatGPT ?
Pas tels quels dans un compte personnel. Anonymisez-les, ou prenez un outil dont le contrat exclut la réutilisation des données.

### Le client doit-il savoir que le livrable a été préparé avec l'IA ?
Relisez votre contrat et ses clauses de confidentialité. L'écrire dans la proposition évite la question au moment de la restitution.

### L'IA peut-elle écrire nos propositions commerciales ?
Un premier jet, si vous lui donnez vos meilleures propositions et le cahier des charges. Le chiffrage et la démarche restent votre décision.
