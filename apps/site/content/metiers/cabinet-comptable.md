---
titre: "IA pour un cabinet comptable : les mails, les pièces, les notes"
description: "Demandes de pièces, réponses aux questions des clients, notes de synthèse : ce que l'IA prépare dans un cabinet comptable, sous le secret professionnel."
metier: "cabinet comptable"
famille: dossier
metier_pluriel: "cabinets comptables"
taille: "5 à 40 personnes"
taches:
  - tache: "Relancer les clients pour les pièces manquantes"
    ia: "Un mail par client qui reprend la liste exacte des pièces manquantes et la date limite"
    reste: "L'envoi, et le coup de téléphone quand le client ne répond pas"
    donnees: internes
    outil: skill
  - tache: "Répondre aux questions courantes des clients par mail"
    ia: "Un brouillon de réponse qui s'appuie sur les notes internes du cabinet et cite le texte de référence"
    reste: "La réponse engageante, relue et signée par le collaborateur"
    donnees: sensibles
    outil: assistant
  - tache: "Rédiger la note de synthèse qui accompagne les comptes annuels"
    ia: "Un premier jet qui commente les variations, poste par poste, à partir des chiffres validés"
    reste: "L'analyse, les conseils au dirigeant et le rendez-vous de restitution"
    donnees: sensibles
    outil: skill
  - tache: "Retrouver une position du cabinet ou une note interne"
    ia: "Une réponse qui cite la note interne et le passage d'où elle vient"
    reste: "La vérification que la note est encore à jour"
    donnees: internes
    outil: assistant
  - tache: "Expliquer la réforme de la facturation électronique aux clients"
    ia: "Un courrier adapté à chaque catégorie de client, à partir d'une note du cabinet"
    reste: "Le conseil sur la plateforme et l'accompagnement du client"
    donnees: publiques
    outil: formation
documents:
  - "lettre de mission"
  - "mail de demande de pièces"
  - "note de synthèse annuelle"
  - "réponse écrite à une question fiscale ou sociale"
  - "note interne de position du cabinet"
donnees_sensibles: "Les comptes, les bulletins de paie et les questions des dirigeants sont couverts par le secret professionnel. Une fois dans un outil qui garde les saisies, le cabinet ne sait plus où elles vont."
cadre:
  - texte: "Ordonnance du 19 septembre 1945 instituant l'Ordre des experts-comptables, article 21 : secret professionnel"
    url: "https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2022-01/ordonnance-n-45-2138-du-19-septembre-1945-portant-institution-de-l-ordre-des-experts-comptables-et-r-glementant-le-titre-et-la-profession-d-expert-com-16253.pdf"
    consulte: 2026-12-03
  - texte: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative"
    url: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
    consulte: 2026-12-03
  - texte: "Ministère de l'Économie, coup d'envoi de la réforme de la facturation électronique entre entreprises"
    url: "https://economie.gouv.fr/actualites/facturation-electronique-entre-entreprises-coup-denvoi-de-la-reforme"
    consulte: 2026-12-03
ne_pas_faire: "Arrêter un traitement fiscal à la place du collaborateur, envoyer une réponse non relue à un client, ou recevoir des bulletins de paie dans un compte gratuit."
voisins: [conseiller-gestion-patrimoine, cabinet-conseil]
formation: initiation-ia-equipe
offres: [agent-ia, outils-sur-mesure]
articles: []
sources:
  - titre: "L'Essentiel de l'Éco, experts-comptables : l'IA avance plus vite que les cabinets (baromètre Groupe SVP)"
    url: "https://lessentieldeleco.fr/8452-experts-comptables-lia-avance-plus-vite-que-les-cabinets/"
    date: 2026-09-17
  - titre: "Ordonnance n° 45-2138 du 19 septembre 1945 portant institution de l'Ordre des experts-comptables"
    url: "https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2022-01/ordonnance-n-45-2138-du-19-septembre-1945-portant-institution-de-l-ordre-des-experts-comptables-et-r-glementant-le-titre-et-la-profession-d-expert-com-16253.pdf"
    date: 1945-09-19
  - titre: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative"
    url: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
    date: 2024-07-18
questions:
  - "Un collaborateur peut-il mettre un bilan dans ChatGPT ?"
  - "L'IA peut-elle répondre aux questions fiscales des clients ?"
  - "Que répondre au client qui demande quoi faire avec l'IA ?"
faits: ["base:metiers-connus-gabriel", "base:audit-methode-gabriel", "base:document-remis-gabriel", "base:confidentialite", "base:formation-initiale"]
auteur: gabriel
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un cabinet comptable, l'IA prend l'écrit qui entoure les comptes. Elle rédige les relances de pièces manquantes, client par client. Elle prépare aussi le premier jet des réponses aux questions courantes et de la note de synthèse annuelle. La révision, le traitement fiscal et le conseil au dirigeant restent au collaborateur, sous le secret professionnel.

## Ce que l'IA peut reprendre chez un cabinet comptable

Elle reprend les textes que le collaborateur réécrit pour chaque dossier. En période de bilan, le même mail part des dizaines de fois avec une liste différente. Un outil relié au logiciel prépare chaque relance : relevés de mars absents, factures d'immobilisations, contrat de prêt. Le collaborateur relit, puis envoie.

Un client écrit : « Je peux passer ce repas en frais ? » Un autre veut embaucher un apprenti. Un assistant branché sur les notes internes du cabinet propose une réponse. Il cite la note d'où elle vient, et le collaborateur corrige puis signe.

Une fois les comptes validés, l'IA commente la note de synthèse poste par poste. Elle décrit l'évolution de la marge, des charges de personnel et de la trésorerie. Vous ajoutez l'analyse et ce que vous direz au dirigeant au rendez-vous.

Depuis septembre 2026, toutes les entreprises doivent pouvoir recevoir des factures électroniques, selon le [ministère de l'Économie](https://economie.gouv.fr/actualites/facturation-electronique-entre-entreprises-coup-denvoi-de-la-reforme). Vos clients posent tous la même question, chacun avec son logiciel. L'IA adapte votre note d'information au commerçant comme à la SCI.

## Ce qui ne doit pas sortir du cabinet

Les comptes d'un client, ses bulletins de paie et ses questions restent au cabinet. Ils relèvent du secret professionnel prévu à l'article 21 de l'ordonnance du 19 septembre 1945. Un grand livre collé dans un compte ChatGPT personnel quitte le cabinet sans contrat.

L'Essentiel de l'Éco a relayé le [baromètre du Groupe SVP](https://lessentieldeleco.fr/8452-experts-comptables-lia-avance-plus-vite-que-les-cabinets/) le 17 septembre 2026. Selon lui, 54 % des cabinets laissent l'IA s'installer sans cadre. La [CNIL](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative) recommande des comptes professionnels, avec la réutilisation des données désactivée. Pour les documents sensibles, elle préfère un outil installé en interne.

## Ce qu'elle fait mal

Elle invente des règles fiscales. Un plafond ou une date de dépôt tirés de sa mémoire peuvent dater de deux ans. Faites-la répondre depuis vos notes et le texte officiel.

Rapprocher un compte d'attente ou justifier un écart de TVA demande vos logiciels et votre jugement. La révision reste au collaborateur.

L'outil ignore aussi que tel dirigeant préfère le téléphone, ou que tel autre traverse un contrôle fiscal. Le ton de chaque relance se règle avec vous.

## Par où commencer

Commencez par les relances de pièces, le texte le plus répétitif du cabinet.

L'audit s'ouvre par un rendez-vous avec vous, sur votre vision de l'IA au cabinet et sur la nôtre. Nous l'illustrons avec vos propres tâches, les relances de pièces ou la note de synthèse annuelle.

Nous venons ensuite à deux au cabinet. Chaque collaborateur nous raconte sa journée : les mails reçus, les pièces attendues, le temps de chaque tâche. Le document que nous vous remettons classe ces tâches, en tête celles qui se confient facilement. La page [Comment se passe l'audit](/audit/) en dit plus.

Après l'audit, nous construisons avec vous. Pendant la [formation d'initiation pour toute l'équipe](/formations/initiation-ia-equipe/), chacun choisit une tâche, une relance par exemple, et fabrique son skill. Les relances peuvent aussi revenir à [un agent](/agent-ia/) branché sur votre logiciel, que le collaborateur valide avant l'envoi. Nous savons brancher l'IA sur vos logiciels, ou les remplacer par des [outils à vous](/outils-sur-mesure/).

Le secret professionnel fixe ce qui reste au cabinet. Nous classons vos documents avec vous, comme l'explique la page [Vos données et l'IA](/donnees-ia/).

## Questions fréquentes

### Un collaborateur peut-il mettre un bilan dans ChatGPT ?
Pas dans son compte personnel. Le cabinet choisit un outil sous contrat, sans réutilisation des données, et le dit à toute l'équipe.

### L'IA peut-elle répondre aux questions fiscales des clients ?
Elle prépare un brouillon depuis vos notes et les textes. Le collaborateur vérifie et signe chaque réponse, comme aujourd'hui.

### Que répondre au client qui demande quoi faire avec l'IA ?
Montrez-lui ce que le cabinet fait déjà, vos relances de pièces par exemple. S'il veut aller plus loin chez lui, la page [Comment se passe l'audit](/audit/) décrit la démarche.
