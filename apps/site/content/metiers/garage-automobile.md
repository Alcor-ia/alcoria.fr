---
titre: "IA pour un garage automobile : devis, accords, avis, relances"
description: "Ce que l'IA peut reprendre dans un garage : explication des réparations au client, demande d'accord pour un travail en plus, réponses aux avis, relances."
metier: "garage automobile"
famille: manuel
metier_pluriel: "garages automobiles"
taille: "2 à 20 personnes"
taches:
  - tache: "Expliquer le devis de réparation au client"
    aujourdhui: "Le devis sort du logiciel avec des références de pièces, et on réexplique tout au téléphone"
    ia: "Quelques lignes claires jointes au devis : ce qui est usé, ce qui presse, ce qui peut attendre"
    reste: "Le diagnostic, les pièces, le temps barème et le prix"
    donnees: internes
    outil: skill
  - tache: "Demander l'accord pour un travail non prévu"
    aujourdhui: "Le mécanicien trouve autre chose en démontant, on appelle le client, il ne répond pas, la voiture attend sur le pont"
    ia: "Un message prêt à partir avec la photo, le travail proposé, le prix et le choix entre pièce neuve et pièce de réemploi"
    reste: "Le constat et le prix ; aucun travail ne commence sans l'accord du client"
    donnees: internes
    outil: assistant
  - tache: "Répondre aux avis en ligne"
    aujourdhui: "On y pense une fois par mois, et l'avis négatif reste sans réponse ou reçoit une réponse énervée"
    ia: "Un brouillon de réponse pour chaque avis, posé, qui reprend les faits du dossier"
    reste: "Ce qu'on reconnaît, ce qu'on propose, et la publication"
    donnees: publiques
    outil: assistant
  - tache: "Relancer les factures des clients professionnels"
    aujourdhui: "Les flottes et les artisans paient à trente jours, et les retards se voient tard"
    ia: "La liste des factures en retard et une relance par client, au ton du garage"
    reste: "Le choix de relancer, d'appeler ou de garder un véhicule"
    donnees: internes
    outil: agent
  - tache: "Préparer les rappels d'entretien et de contrôle technique"
    aujourdhui: "Rarement faits, faute de temps, alors que l'historique est dans le logiciel"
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
exemple: relance-factures-impayees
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
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un garage, l'IA peut reprendre ce qui se dit et s'écrit autour de la réparation. Elle traduit un devis en mots que le client comprend et prépare la demande d'accord quand le démontage révèle autre chose. Elle rédige aussi les réponses aux avis et les relances. Le diagnostic reste à l'atelier.

## Ce que l'IA peut reprendre dans un garage automobile

Peu de garages s'en servent pour l'instant. Selon l'observatoire de la branche, 6 % environ des entreprises des services de l'automobile utilisent l'IA. Chez celles de 1 à 5 salariés, c'est 4 % ([ANFA, Autofocus n° 119, décembre 2025](https://www.anfa-auto.fr/sites/default/files/2025-12/Autofocus%20119%20-%20Enjeux%20et%20usages%20de%20l%27intelligence%20artificielle.pdf)). Le même document note que beaucoup d'outils vendus « avec IA » à l'atelier n'en contiennent pas.

Le devis expliqué, d'abord. Un devis de garage aligne des références et des temps barème. Le client, lui, veut savoir si ça presse. L'outil ajoute trois lignes : les plaquettes sont à la limite, les disques tiennent encore un entretien, la courroie est à faire avant l'été. Vous relisez avant l'envoi.

Puis la demande d'accord. Le garagiste doit obtenir l'accord du client avant un travail non prévu. Il doit aussi lui proposer des pièces issues de l'économie circulaire, sauf exceptions ([INC](https://www.inc-conso.fr/content/les-garagistes-en-20-questions-reponses)). Le mécanicien prend la photo du silent-bloc fendu. L'assistant prépare le message avec la photo, le travail, le prix en pièce neuve et en pièce de réemploi. Le client répond par écrit. La voiture n'attend pas sur le pont qu'il rappelle, et l'accord reste au dossier.

Les avis en ligne. Un client met une étoile pour un délai de pièce. L'IA rédige une réponse calme qui reprend les faits : commande le lundi, livraison le jeudi, client prévenu. Vous décidez de ce que vous reconnaissez.

Enfin, les relances et les rappels. Les offres d'emploi de secrétaire de garage listent la facturation, les rendez-vous, le planning et les commandes de pièces ([France Travail, avril 2025](https://candidat.francetravail.fr/offres/recherche/detail/5450913)). Un agent peut sortir du logiciel les factures en retard des clients professionnels. Il prépare aussi les rappels de vidange ou de contrôle technique à partir de l'historique.

## Ce qui ne doit pas sortir du garage

La plaque, le numéro de série, le kilométrage et le nom du propriétaire forment une fiche complète sur une personne. Ajoutez vos remises fournisseurs, que vos concurrents aimeraient connaître. Rien de tout ça ne va dans un compte gratuit. L'outil se branche sur votre logiciel de garage, avec un service d'IA sous contrat qui ne garde pas les données.

## Ce qu'elle fait mal

Elle ne diagnostique pas. Elle peut proposer une piste à partir d'un bruit décrit au téléphone, mais elle se trompe souvent, et le défaut intermittent ne se trouve qu'à l'atelier. L'ANFA rapporte aussi le cas inverse : des clients arrivent avec un diagnostic fait par une IA qui contredit le technicien. Sur la carrosserie, un test de la branche a montré une estimation fiable pour l'extérieur, mais aveugle aux dégâts internes et aux réglages de géométrie (même source).

## Par où commencer

Commencez par la demande d'accord pour les travaux en plus : elle revient chaque jour et bloque des ponts. La [formation devis, factures et mails](/formations/ia-devis-factures-mails/) se fait sur vos devis et vos messages réels. Pour les retards de paiement des flottes, voyez [l'agent qui prépare les relances](/exemples/relance-factures-impayees/). L'audit, chez vous, dit par quoi continuer.

## Questions fréquentes

### L'IA peut-elle diagnostiquer une panne ?
Non. Elle peut aider à formuler des questions ou à relire un code défaut, mais le diagnostic se fait sur le véhicule, par le mécanicien.

### Un client arrive avec un diagnostic de ChatGPT : que faire ?
Écoutez-le, puis montrez ce que vous avez trouvé, photo à l'appui. Un devis bien expliqué répond mieux qu'une discussion.

### Peut-on mettre une plaque d'immatriculation dans ChatGPT ?
Pas dans un compte gratuit ou personnel. Avec le nom du client, c'est une donnée personnelle : utilisez un service sous contrat ou un outil branché sur votre logiciel.
