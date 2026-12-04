---
titre: "IA pour une entreprise du bâtiment : devis, situations, relances"
description: "Ce que l'IA peut reprendre dans une entreprise du bâtiment de 5 à 30 personnes : devis après visite, situations de travaux, relances, planning des équipes."
metier: "entreprise du bâtiment"
famille: manuel
metier_pluriel: "entreprises du bâtiment"
taille: "5 à 30 personnes"
taches:
  - tache: "Rédiger le devis après la visite"
    ia: "Un premier devis rédigé depuis la note de visite, avec les ouvrages de votre bibliothèque et vos prix"
    reste: "Les quantités, les prix, la marge et la signature restent au chef d'entreprise"
    donnees: internes
    outil: agent
  - tache: "Préparer les situations de travaux"
    ia: "Le tableau d'avancement pré-rempli depuis les comptes rendus de chantier, et le mail d'envoi au maître d'ouvrage"
    reste: "Le pourcentage d'avancement validé sur place et le montant facturé"
    donnees: internes
    outil: skill
  - tache: "Relancer les factures et les situations impayées"
    ia: "La liste des retards tirée du logiciel, et une relance écrite au bon ton pour chaque client"
    reste: "Le choix d'appeler, d'attendre ou d'envoyer une mise en demeure"
    donnees: internes
    outil: agent
  - tache: "Monter le planning des équipes de la semaine"
    ia: "Une proposition de planning depuis les chantiers en cours, les absences et les livraisons annoncées"
    reste: "Les arbitrages entre chantiers et le choix de qui part où"
    donnees: internes
    outil: assistant
  - tache: "Écrire le compte rendu de chantier et la liste des réserves"
    ia: "Un compte rendu au format de l'entreprise depuis les notes et les photos, avec la liste des réserves à lever"
    reste: "Ce qui est constaté, et ce qu'on signe au procès-verbal de réception"
    donnees: internes
    outil: skill
  - tache: "Préparer le mémoire technique d'un appel d'offres"
    ia: "Un premier jet qui suit le plan demandé par l'acheteur, à partir de vos anciens mémoires et de vos références"
    reste: "Le prix, les moyens réellement engagés et la décision de répondre"
    donnees: internes
    outil: skill
documents:
  - "devis"
  - "situation de travaux"
  - "lettre de relance et mise en demeure"
  - "planning des équipes"
  - "compte rendu de chantier"
  - "procès-verbal de réception avec réserves"
  - "mémoire technique"
donnees_sensibles: "Les adresses des clients particuliers, leurs coordonnées et les codes d'accès aux chantiers ne vont pas dans un compte gratuit. Vos prix et vos marges non plus : c'est ce qu'un concurrent voudrait voir."
cadre:
  - texte: "Devis obligatoire pour les travaux et le dépannage dans le bâtiment (arrêté du 24 janvier 2017) : mentions à porter"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe"
    consulte: 2026-12-03
  - texte: "Facturation électronique : réception obligatoire depuis le 1er septembre 2026, émission au 1er septembre 2027 pour les TPE et PME, nouvelles mentions"
    url: "https://www.impots.gouv.fr/foire-aux-questions-je-decouvre-la-facturation-electronique"
    consulte: 2026-12-03
ne_pas_faire: "L'IA ne fixe pas un prix, ne calcule pas une quantité qu'on ne lui a pas donnée et n'envoie aucun devis ni aucune relance sans relecture."
voisins: [plombier-chauffagiste, electricien, menuisier, maitre-oeuvre]
formation: ia-devis-factures-mails
articles: []
sources:
  - titre: "CAPEB, baromètre Artisanté 2025 : santé et conditions de travail des artisans du BTP"
    url: "https://www.capeb.fr/actualites/barometre-artisante-2025-la-capeb-alerte"
    date: 2026-05-26
  - titre: "CAPEB, L'IA, votre nouvel apprenti pour gagner du temps au quotidien"
    url: "https://www.capeb.fr/actualites/l-ia-votre-nouvel-apprenti-pour-gagner-du-temps-au-quotidien"
    date: 2026-05-12
  - titre: "DGE, Intelligence artificielle et artisanat : usages et conditions de réussite"
    url: "https://www.entreprises.gouv.fr/decryptages-de-nos-experts/intelligence-artificielle-et-artisanat-usages-conditions-de-reussite-et"
    date: 2026-10-07
  - titre: "Service-public.fr, Devis obligatoire : activités concernées"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe"
    date: 2022-09-09
  - titre: "impots.gouv.fr, Je découvre la facturation électronique"
    url: "https://www.impots.gouv.fr/foire-aux-questions-je-decouvre-la-facturation-electronique"
    date: 2026-09-01
questions:
  - "L'IA peut-elle faire mes devis à ma place ?"
  - "Ça remplace mon logiciel de devis et de facturation ?"
  - "Peut-on mettre l'adresse d'un client dans ChatGPT ?"
  - "Et pour la facture électronique ?"
faits: ["base:audit-methode-gabriel", "base:outils-iterer-tom", "base:formation-initiale"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

> **Question pour Tom et Gabriel :** cette page parle d'un métier que vous n'avez pas cité. Qui la relit avec une personne du métier ?

Dans une entreprise du bâtiment, l'IA peut écrire le premier jet de la paperasse du soir. Elle tire le devis de la note de visite et prépare la situation de travaux de fin de mois. Elle rédige aussi la relance d'une facture en retard. Vous vérifiez les quantités et les prix avant que quoi que ce soit parte.

## Ce que l'IA peut reprendre chez une entreprise du bâtiment

Elle reprend les écrits du bureau, du devis au compte rendu de chantier. Le soir, il reste les devis. La CAPEB a interrogé des artisans du BTP et du paysage pour son [baromètre Artisanté du 26 mai 2026](https://www.capeb.fr/actualites/barometre-artisante-2025-la-capeb-alerte). Parmi eux, 77 % disent que le travail empiète sur leur vie privée. Et 48 % travaillent régulièrement le week-end, l'administratif figurant parmi les causes de stress citées.

En sortant de chez le client, vous dictez vos relevés. Par exemple : « cuisine, dépose carrelage sol, quatorze mètres carrés, ragréage, pose grès fourni ». L'outil en tire les lignes du devis avec vos ouvrages et vos prix. Les mentions de l'arrêté du 24 janvier 2017, rappelées sur [service-public.fr](https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe), vont dans le modèle une fois pour toutes.

Sur un chantier de plusieurs mois, chaque fin de mois demande l'avancement lot par lot. L'IA reprend vos comptes rendus de la période et pré-remplit le tableau de la situation. Vous corrigez le pourcentage du gros œuvre que vous avez vu sur place.

Pour les impayés, l'outil lit les échéances dans votre logiciel. Il prépare une relance par client en retard, au ton de l'entreprise, et vous la soumet avant l'envoi. Le client avec qui vous êtes en litige, vous l'appelez vous-même.

Le compte rendu de chantier part des photos et des notes vocales. Il liste les réserves à lever avant la réception.

## Ce qui ne doit pas sortir du chantier

Les données des particuliers restent chez vous : adresse, téléphone, code du portail, dates d'absence. Vos prix unitaires et vos marges aussi, puisqu'un concurrent chiffrerait avec. Un ChatGPT gratuit peut garder le devis qu'un salarié y tape. Prenez un abonnement professionnel qui l'interdit par contrat, avec des serveurs en Europe.

Pour les factures, le calendrier est fixé. Depuis le 1er septembre 2026, toute entreprise doit pouvoir recevoir ses factures par une plateforme agréée. Les TPE et PME émettront au plus tard le 1er septembre 2027 ([impots.gouv.fr](https://www.impots.gouv.fr/foire-aux-questions-je-decouvre-la-facturation-electronique)). L'IA prépare le texte, mais la facture part de votre logiciel.

## Ce qu'elle fait mal

Elle ne voit pas le chantier. Si la note oublie l'échafaudage côté rue, le devis l'oubliera aussi. Un métré tiré d'une photo sera faux dès qu'il y a un mur de biais ou une trémie. Les délais réels d'un fournisseur et l'humeur d'un maître d'ouvrage lui échappent aussi.

## Par où commencer

Commencez par le document qui vous prend le plus de soirées, souvent le devis. Avec la méthode de Gabriel, le conducteur de travaux et la personne du bureau racontent leur journée. Chacun dit ce qu'il reçoit, ce qu'il produit, et le temps estimé de chaque tâche. Le devis du soir ou la situation de fin de mois ressortent alors avec leur vrai poids. On fabrique ensuite l'outil, et vous l'essayez sur la note de visite d'un vrai chantier. La [formation devis, factures et relances](/formations/ia-devis-factures-mails/) apprend à l'équipe à s'en servir. Le prix est affiché sur [nos tarifs](/#prix), et la démarche sur [la page d'accueil](/#audit).

## Questions fréquentes

### L'IA peut-elle faire mes devis à ma place ?
Elle prépare le texte et les lignes depuis votre note. Les quantités, les prix et la signature restent à vous.

### Ça remplace mon logiciel de devis et de facturation ?
Non. Le logiciel garde la numérotation, la TVA et l'envoi. L'IA lui prépare le contenu, par import quand il le permet.

### Peut-on mettre l'adresse d'un client dans ChatGPT ?
Retirez d'abord le nom et l'adresse de la note, ou passez par un service sous contrat professionnel.

### Et pour la facture électronique ?
Votre logiciel de facturation et votre plateforme agréée s'en chargent. L'IA n'émet aucune facture.
