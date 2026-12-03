---
titre: "IA pour un cabinet comptable : les mails, les pièces, les notes"
description: "Demandes de pièces, réponses aux questions des clients, notes de synthèse : ce que l'IA prépare dans un cabinet comptable, sous le secret professionnel."
metier: "cabinet comptable"
famille: dossier
metier_pluriel: "cabinets comptables"
taille: "5 à 40 personnes"
taches:
  - tache: "Relancer les clients pour les pièces manquantes"
    aujourdhui: "Liste tirée du logiciel, mail écrit à la main client par client, relance oubliée en période fiscale"
    ia: "Un mail par client qui reprend la liste exacte des pièces manquantes et la date limite"
    reste: "L'envoi, et le coup de téléphone quand le client ne répond pas"
    donnees: internes
    outil: skill
  - tache: "Répondre aux questions courantes des clients par mail"
    aujourdhui: "Le collaborateur répond entre deux révisions, ou la question attend"
    ia: "Un brouillon de réponse qui s'appuie sur les notes internes du cabinet et cite le texte de référence"
    reste: "La réponse engageante, relue et signée par le collaborateur"
    donnees: sensibles
    outil: assistant
  - tache: "Rédiger la note de synthèse qui accompagne les comptes annuels"
    aujourdhui: "Commentaires écrits à la main à partir de la plaquette et des écarts d'une année sur l'autre"
    ia: "Un premier jet qui commente les variations, poste par poste, à partir des chiffres validés"
    reste: "L'analyse, les conseils au dirigeant et le rendez-vous de restitution"
    donnees: sensibles
    outil: skill
  - tache: "Retrouver une position du cabinet ou une note interne"
    aujourdhui: "Recherche dans le serveur, question au collègue qui a traité un cas proche"
    ia: "Une réponse qui cite la note interne et le passage d'où elle vient"
    reste: "La vérification que la note est encore à jour"
    donnees: internes
    outil: assistant
  - tache: "Expliquer la réforme de la facturation électronique aux clients"
    aujourdhui: "Le même mail réécrit pour chaque client, selon sa taille et son logiciel"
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
exemple: assistant-documentaire-sources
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
auteur: gabriel
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un cabinet comptable, l'IA prend en charge l'écrit autour des comptes. Elle rédige les relances de pièces manquantes, client par client, et le premier jet des réponses aux questions courantes. La révision, le traitement fiscal et le conseil au dirigeant restent au collaborateur. Tout ce qu'elle touche relève du secret professionnel.

## Ce que l'IA peut reprendre chez un cabinet comptable

**Les relances de pièces.** En période de bilan, le collaborateur écrit des dizaines de fois le même mail, avec une liste différente. Un outil relié à la liste du logiciel prépare chaque mail : relevés de mars absents, factures d'immobilisations, contrat de prêt. Vous relisez et vous envoyez.

**Les questions des clients.** « Je peux passer ce repas en frais ? » « Comment j'embauche un apprenti ? » Un assistant qui lit les notes internes du cabinet propose une réponse et cite la note d'où elle vient. Le collaborateur la corrige et la signe. Rien ne part sans lui.

**La note de synthèse.** Une fois les comptes validés, l'IA commente les variations poste par poste : marge, charges de personnel, trésorerie. Vous ajoutez l'analyse et ce que vous direz au dirigeant en rendez-vous.

**La facturation électronique.** Depuis septembre 2026, toutes les entreprises doivent pouvoir recevoir des factures électroniques, selon le [ministère de l'Économie](https://economie.gouv.fr/actualites/facturation-electronique-entre-entreprises-coup-denvoi-de-la-reforme). Vos clients posent tous la même question avec un logiciel différent. L'IA adapte votre note à chaque catégorie de client.

## Ce qui ne doit pas sortir du cabinet

Les comptes d'un client, ses bulletins de paie et ses questions personnelles relèvent du secret professionnel. Il est prévu à l'article 21 de l'ordonnance du 19 septembre 1945. Un collaborateur qui colle un grand livre dans un compte ChatGPT personnel sort ces données du cabinet sans contrat.

Ce n'est pas rare. Selon le [baromètre du Groupe SVP relayé par L'Essentiel de l'Éco](https://lessentieldeleco.fr/8452-experts-comptables-lia-avance-plus-vite-que-les-cabinets/) le 17 septembre 2026, 54 % des cabinets laissent l'IA s'installer sans cadre. La [CNIL](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative) recommande des comptes professionnels, la réutilisation des données désactivée, et un outil installé en interne pour les documents sensibles.

## Ce qu'elle fait mal

Elle invente des règles fiscales. Un taux, un plafond ou une date de dépôt sortis de sa mémoire peuvent dater de deux ans. Elle doit répondre à partir de vos notes et du texte, jamais de ses souvenirs.

Elle ne fait pas la révision. Rapprocher un compte d'attente ou justifier un écart de TVA demande vos logiciels et votre jugement. Un texte bien écrit autour de chiffres faux reste faux.

Elle ignore le client. Elle ne sait pas que ce dirigeant préfère le téléphone ou que celui-là traverse un contrôle. Le ton de la relance se règle avec vous.

## Par où commencer

Commencez par les relances de pièces, le texte le plus répétitif du cabinet. La [formation d'initiation pour toute l'équipe](/formations/initiation-ia-equipe/) pose les règles communes, par groupes de huit au plus. L'[exemple d'assistant qui répond en citant vos documents internes](/exemples/assistant-documentaire-sources/) montre l'outil pour les questions des clients. Pour décider ce qui peut sortir, on peut [venir une ou deux journées au cabinet](/#audit). Et si vos clients vous parlent d'IA, la page sur les [cabinets de conseil](/ia-pour/cabinet-conseil/) montre ce que d'autres professions du dossier en font.

## Questions fréquentes

### Un collaborateur peut-il mettre un bilan dans ChatGPT ?
Pas dans un compte personnel ou gratuit. Le cabinet doit choisir un outil sous contrat, sans réutilisation des données, et le dire à l'équipe.

### L'IA peut-elle répondre aux questions fiscales des clients ?
Elle prépare un brouillon à partir de vos notes et des textes. Le collaborateur vérifie et signe chaque réponse, comme aujourd'hui.

### Que répondre au client qui demande quoi faire avec l'IA ?
Commencez par ce que vous faites au cabinet. Pour les clients qui veulent aller plus loin, on peut venir chez eux avec votre accord.
