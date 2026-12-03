---
titre: "IA pour une entreprise du bâtiment : devis, situations, relances"
description: "Ce que l'IA peut reprendre dans une entreprise du bâtiment de 5 à 30 personnes : devis après visite, situations de travaux, relances, planning des équipes."
metier: "entreprise du bâtiment"
famille: manuel
metier_pluriel: "entreprises du bâtiment"
taille: "5 à 30 personnes"
taches:
  - tache: "Rédiger le devis après la visite"
    aujourdhui: "Le métré est pris sur un carnet, le devis est tapé le soir dans le logiciel, ouvrage par ouvrage"
    ia: "Un premier devis rédigé depuis la note de visite, avec les ouvrages de votre bibliothèque et vos prix"
    reste: "Les quantités, les prix, la marge et la signature restent au chef d'entreprise"
    donnees: internes
    outil: agent
  - tache: "Préparer les situations de travaux"
    aujourdhui: "L'avancement est estimé lot par lot, puis recopié dans un tableau ou le logiciel chaque fin de mois"
    ia: "Le tableau d'avancement pré-rempli depuis les comptes rendus de chantier, et le mail d'envoi au maître d'ouvrage"
    reste: "Le pourcentage d'avancement validé sur place et le montant facturé"
    donnees: internes
    outil: skill
  - tache: "Relancer les factures et les situations impayées"
    aujourdhui: "On s'en aperçoit en regardant la trésorerie, puis on appelle ou on écrit quand on a un moment"
    ia: "La liste des retards tirée du logiciel, et une relance écrite au bon ton pour chaque client"
    reste: "Le choix d'appeler, d'attendre ou d'envoyer une mise en demeure"
    donnees: internes
    outil: agent
  - tache: "Monter le planning des équipes de la semaine"
    aujourdhui: "Sur un tableau blanc ou un tableur, refait chaque vendredi et à chaque imprévu"
    ia: "Une proposition de planning depuis les chantiers en cours, les absences et les livraisons annoncées"
    reste: "Les arbitrages entre chantiers et le choix de qui part où"
    donnees: internes
    outil: assistant
  - tache: "Écrire le compte rendu de chantier et la liste des réserves"
    aujourdhui: "Des photos et des notes vocales sur le téléphone, mises au propre quand on y pense"
    ia: "Un compte rendu au format de l'entreprise depuis les notes et les photos, avec la liste des réserves à lever"
    reste: "Ce qui est constaté, et ce qu'on signe au procès-verbal de réception"
    donnees: internes
    outil: skill
  - tache: "Préparer le mémoire technique d'un appel d'offres"
    aujourdhui: "Repris du dernier mémoire, adapté à la main au règlement de consultation"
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
exemple: relance-factures-impayees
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
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans une entreprise du bâtiment, l'IA peut écrire le premier jet de la paperasse du soir. Elle tire le devis de la note de visite et prépare la situation de travaux de fin de mois. Elle rédige aussi la relance d'une facture en retard. Vous vérifiez les quantités et les prix avant que rien ne parte.

## Ce que l'IA peut reprendre chez une entreprise du bâtiment

Le soir, il reste les devis. Chez les artisans du BTP et du paysage interrogés par la CAPEB, 77 % disent que le travail empiète sur leur vie privée. Et 48 % travaillent régulièrement le week-end ([baromètre Artisanté, CAPEB, 26 mai 2026](https://www.capeb.fr/actualites/barometre-artisante-2025-la-capeb-alerte)). L'administratif figure parmi les causes de stress citées.

Le devis d'abord. En sortant de chez le client, vous dictez vos relevés : « cuisine, dépose carrelage sol, quatorze mètres carrés, ragréage, pose grès fourni ». L'outil retrouve chaque ligne dans votre bibliothèque d'ouvrages et applique vos prix. Ce qu'il ne trouve pas, il le signale. Les mentions de l'arrêté du 24 janvier 2017, rappelées sur [service-public.fr](https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe), vont dans le modèle une fois pour toutes.

Sur un chantier de plusieurs mois, chaque fin de mois demande l'avancement lot par lot. L'IA reprend vos comptes rendus de la période et pré-remplit le tableau de la situation. Vous corrigez le pourcentage du gros œuvre que vous avez vu sur place.

Pour les impayés, un agent lit les échéances dans votre logiciel et prépare une relance par client en retard, au ton de l'entreprise. Il vous la soumet. Le client avec qui un litige est en cours, vous l'appelez vous-même.

Le vendredi, l'outil propose le planning de la semaine suivante. Il part des chantiers ouverts et des absences. Le compte rendu de chantier part des photos et des notes vocales. Il liste les réserves à lever avant la réception.

## Ce qui ne doit pas sortir du chantier

Les données des particuliers restent chez vous : adresse, téléphone, code du portail, dates d'absence. Vos prix et vos marges aussi. Un compte gratuit de ChatGPT peut garder ce que vous y tapez. Il faut un abonnement professionnel qui l'interdit par contrat, avec des serveurs en Europe.

Côté factures, le calendrier est fixé. Depuis le 1er septembre 2026, toute entreprise doit pouvoir recevoir ses factures par une plateforme agréée. Les TPE et PME émettront au plus tard le 1er septembre 2027 ([impots.gouv.fr](https://www.impots.gouv.fr/foire-aux-questions-je-decouvre-la-facturation-electronique)). L'outil d'IA prépare le texte ; la facture, elle, part de votre logiciel.

## Ce qu'elle fait mal

Elle ne voit pas le chantier. Si la note oublie qu'il faut un échafaudage côté rue, le devis l'oubliera aussi. Demandez-lui un métré depuis une photo et elle se trompe. Un mur de biais ou une trémie suffisent. Elle ne connaît ni les délais réels d'un fournisseur ni l'humeur d'un maître d'ouvrage. Le planning qu'elle propose reste une proposition.

## Par où commencer

Commencez par le document qui vous prend le plus de soirées, souvent le devis. Notre formation sur [les devis, les factures et les mails](/formations/ia-devis-factures-mails/) se fait sur vos propres devis. Pour les impayés, voyez [l'exemple d'agent de relance](/exemples/relance-factures-impayees/) ; pour les devis, [celui qui part d'une note vocale](/exemples/devis-note-vocale-chantier/). L'audit, un ou deux jours chez vous, dit quoi confier à l'IA et dans quel ordre.

## Questions fréquentes

### L'IA peut-elle faire mes devis à ma place ?
Elle prépare le texte et les lignes depuis votre note. Les quantités, les prix et la signature restent à vous, et chaque devis se relit avant de partir.

### Ça remplace mon logiciel de devis et de facturation ?
Non. Le logiciel garde la numérotation, la TVA et l'envoi. L'IA lui prépare le contenu, par import quand il le permet.

### Peut-on mettre l'adresse d'un client dans ChatGPT ?
Pas dans un compte gratuit ou personnel. Utilisez un service sous contrat professionnel, ou retirez le nom et l'adresse avant de coller la note.

### Et pour la facture électronique ?
C'est votre logiciel de facturation et votre plateforme agréée qui s'en chargent. L'IA n'émet pas de facture.
