---
titre: "IA pour un garage automobile : devis, accords, avis, relances"
description: "Ce que l'IA peut reprendre dans un garage : explication des réparations au client, demande d'accord pour un travail en plus, réponses aux avis, relances."
metier: "garage automobile"
famille: manuel
metier_pluriel: "garages automobiles"
taille: "2 à 20 personnes"
taches:
  - tache: "Expliquer le devis de réparation au client"
    ia: "Quelques lignes claires jointes au devis : ce qui est usé, ce qui presse, ce qui peut attendre"
    reste: "Le diagnostic, les pièces, le temps barème et le prix"
    donnees: internes
    outil: skill
  - tache: "Demander l'accord pour un travail non prévu"
    ia: "Un message prêt à partir avec la photo, le travail proposé, le prix et le choix entre pièce neuve et pièce de réemploi"
    reste: "Le constat et le prix ; aucun travail ne commence sans l'accord du client"
    donnees: internes
    outil: assistant
  - tache: "Répondre aux avis en ligne"
    ia: "Un brouillon de réponse pour chaque avis, posé, qui reprend les faits du dossier"
    reste: "Ce que vous reconnaissez, ce que vous proposez, et la publication"
    donnees: publiques
    outil: assistant
  - tache: "Relancer les factures des clients professionnels"
    ia: "La liste des factures en retard et une relance par client, au ton du garage"
    reste: "Le choix de relancer, d'appeler ou de garder un véhicule"
    donnees: internes
    outil: agent
  - tache: "Préparer les rappels d'entretien et de contrôle technique"
    ia: "La liste des véhicules à revoir et un message personnalisé pour chacun"
    reste: "Le choix des clients à relancer et le moment"
    donnees: internes
    outil: agent
documents:
  - "ordre de réparation"
  - "devis de réparation"
  - "facture (note) avec le kilométrage"
  - "demande d'accord pour travaux supplémentaires"
  - "réponse aux avis clients"
donnees_sensibles: "Les plaques d'immatriculation, numéros de série, kilométrages et coordonnées des clients restent hors des comptes gratuits. Même chose pour vos tarifs de pièces négociés."
cadre:
  - texte: "Obligations du garagiste : affichage des prix, devis, accord avant travaux supplémentaires, pièces de réemploi, note à partir de 25 euros"
    url: "https://www.inc-conso.fr/content/les-garagistes-en-20-questions-reponses"
    consulte: 2026-12-03
ne_pas_faire: "L'IA ne pose pas de diagnostic à la place du mécanicien et n'envoie jamais une demande d'accord ou une réponse publique sans relecture."
voisins: [transport-routier, serrurier-metallier, entreprise-nettoyage]
formation: ia-devis-factures-mails
offres: [agent-ia, outils-sur-mesure]
articles: []
sources:
  - titre: "ANFA, Autofocus n° 119 : enjeux et usages de l'intelligence artificielle dans les services de l'automobile"
    url: "https://www.anfa-auto.fr/sites/default/files/2025-12/Autofocus%20119%20-%20Enjeux%20et%20usages%20de%20l%27intelligence%20artificielle.pdf"
    date: 2025-12-01
  - titre: "INC, Les garagistes en 20 questions-réponses"
    url: "https://www.inc-conso.fr/content/les-garagistes-en-20-questions-reponses"
    date: 2025-07-31
  - titre: "France Travail, offre de secrétaire automobile (Clermont-l'Hérault)"
    url: "https://candidat.francetravail.fr/offres/recherche/detail/5450913"
    date: 2025-04-19
questions:
  - "L'IA peut-elle diagnostiquer une panne ?"
  - "Un client arrive avec un diagnostic de ChatGPT : que faire ?"
  - "Peut-on mettre une plaque d'immatriculation dans ChatGPT ?"
faits: ["base:premiere-conversation", "base:premiere-conversation-tom", "base:confidentialite", "base:formation-initiale"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un garage, l'IA peut reprendre ce qui s'écrit autour de la réparation. Elle traduit un devis en mots que le client comprend. Elle prépare la demande d'accord quand le démontage révèle autre chose, et rédige les réponses aux avis et les relances. Le diagnostic reste à l'atelier.

## Ce que l'IA peut reprendre dans un garage automobile

Elle reprend les messages au client et les écrits du secrétariat. Peu de garages s'en servent pour l'instant. Environ 6 % des entreprises des services de l'automobile utilisent l'IA. Chez celles de 1 à 5 salariés, c'est 4 %. Le chiffre vient de l'observatoire de la branche ([ANFA, Autofocus n° 119, décembre 2025](https://www.anfa-auto.fr/sites/default/files/2025-12/Autofocus%20119%20-%20Enjeux%20et%20usages%20de%20l%27intelligence%20artificielle.pdf)). Le même document note que beaucoup d'outils vendus « avec IA » à l'atelier n'en contiennent pas.

Un devis de garage aligne des références et des temps barème, alors que le client veut savoir si ça presse. L'outil ajoute quelques lignes claires. Les plaquettes sont à la limite, les disques tiennent encore un entretien, la courroie se fait avant l'été. Vous relisez avant l'envoi.

Avant un travail non prévu, le garagiste doit obtenir l'accord du client. Il doit aussi lui proposer des pièces issues de l'économie circulaire, sauf exceptions ([INC](https://www.inc-conso.fr/content/les-garagistes-en-20-questions-reponses)). Le mécanicien photographie le silent-bloc fendu. L'outil prépare le message avec la photo, le travail et les deux prix, en pièce neuve et en réemploi. Le client répond par écrit, l'accord reste au dossier, et la voiture n'attend pas sur le pont.

Un client met une étoile pour un délai de pièce. L'IA rédige une réponse calme qui reprend les faits : commande le lundi, livraison le jeudi, client prévenu. Vous décidez de ce que vous reconnaissez.

Les [offres d'emploi de secrétaire de garage](https://candidat.francetravail.fr/offres/recherche/detail/5450913) publiées en avril 2025 listent la facturation et les commandes de pièces. L'outil sort du logiciel les factures en retard des clients professionnels. Il prépare aussi les rappels de vidange ou de contrôle technique à partir de l'historique.

## Ce qui ne doit pas sortir du garage

La plaque, le numéro de série, le kilométrage et le nom du propriétaire forment une fiche complète sur une personne. Vos remises fournisseurs intéressent aussi le garage d'en face. Ni l'un ni l'autre ne va dans un compte gratuit.

## Ce qu'elle fait mal

Elle ne diagnostique pas. Elle propose une piste à partir d'un bruit décrit au téléphone, et se trompe souvent. Le défaut intermittent ne se trouve qu'à l'atelier. L'ANFA rapporte aussi des clients qui arrivent avec un diagnostic d'IA contredisant le technicien. En carrosserie, un test de la branche a donné une estimation fiable pour l'extérieur. Elle restait aveugle aux dégâts internes et aux réglages de géométrie (même source).

## Par où commencer

Commencez par la demande d'accord pour les travaux en plus.

Le premier rendez-vous part de ce que vous pensez de l'IA, méfiant ou curieux. Nous vous expliquons ensuite comment travaille un garage où des agents d'IA préparent les messages et les relances. Puis nous venons à deux, passer du temps à l'atelier et au secrétariat. Le [déroulé de l'audit](/audit/) est sur sa page.

Après l'audit, nous construisons avec vous, en commençant par cette demande d'accord. Chaque message passe par vous avant de partir chez le client. La [formation devis, factures et relances](/formations/ia-devis-factures-mails/) se fait sur vos propres devis d'atelier. Les relances de factures et les rappels d'entretien conviennent à [un agent](/agent-ia/), branché sur votre logiciel. Nous pouvons aussi remplacer ce logiciel par un [outil fait pour votre garage](/outils-sur-mesure/).

Pour la plaque, le kilométrage et vos remises, nous décidons avec vous de [ce qui peut quitter le garage](/donnees-ia/). Les relances de factures sont aussi traitées sur la page [entreprise du bâtiment](/ia-pour/entreprise-batiment/).

## Questions fréquentes

### L'IA peut-elle diagnostiquer une panne ?
Non. Elle aide à formuler des questions ou à lire un code défaut. Le diagnostic se fait sur le véhicule, par le mécanicien.

### Un client arrive avec un diagnostic de ChatGPT : que faire ?
Écoutez-le, puis montrez ce que vous avez trouvé, photo à l'appui.

### Peut-on mettre une plaque d'immatriculation dans ChatGPT ?
Avec le nom du client, c'est une donnée personnelle. Pas de compte gratuit : un service sous contrat, ou un outil branché sur votre logiciel.
