---
titre: "IA pour un paysagiste : contrats d'entretien, devis, planning"
description: "Ce que l'IA peut reprendre chez un paysagiste : devis de création, contrats d'entretien, planning qui suit la météo, attestations fiscales de fin d'année."
metier: "paysagiste"
famille: manuel
metier_pluriel: "paysagistes"
taille: "2 à 25 personnes"
taches:
  - tache: "Rédiger le devis d'un aménagement de jardin"
    aujourdhui: "Croquis et mesures pris chez le client, liste des végétaux et des matériaux retapée le soir"
    ia: "Un devis rédigé depuis la note de visite et la liste des plantes, avec une description du projet que le client comprend"
    reste: "Le projet, le choix des végétaux selon le sol et l'exposition, les prix"
    donnees: internes
    outil: agent
  - tache: "Préparer les contrats d'entretien de l'année"
    aujourdhui: "On reprend le contrat de l'an dernier pour chaque client et on ajuste à la main le nombre de passages"
    ia: "Le contrat et le calendrier des passages (tontes, tailles, ramassage des feuilles) pour chaque jardin"
    reste: "Le nombre de passages, le prix et ce qu'on accepte de faire"
    donnees: internes
    outil: skill
  - tache: "Refaire le planning quand la météo change"
    aujourdhui: "Une semaine de pluie ou une canicule, et tout le planning se refait au téléphone"
    ia: "Un planning recalé qui tient compte des passages reportés, et les messages aux clients décalés"
    reste: "L'ordre des chantiers et ce qu'on dit à chaque client"
    donnees: internes
    outil: assistant
  - tache: "Écrire la fiche de conseils remise au client"
    aujourdhui: "Rarement faite, ou un document générique pour tout le monde"
    ia: "Une fiche propre au jardin créé : arrosage des premières semaines, taille, ce qu'il ne faut pas faire"
    reste: "Les conseils eux-mêmes, qui dépendent des plantes posées et du terrain"
    donnees: publiques
    outil: skill
  - tache: "Préparer les attestations fiscales de fin d'année"
    aujourdhui: "Faites en mars, client par client, à partir des factures de l'année"
    ia: "Le contrôle des montants par client et la préparation des attestations à partir des factures"
    reste: "La vérification des sommes payées et l'envoi"
    donnees: sensibles
    outil: skill
documents:
  - "devis d'aménagement"
  - "contrat d'entretien annuel"
  - "planning des passages"
  - "fiche de conseils d'entretien"
  - "attestation fiscale annuelle de services à la personne"
donnees_sensibles: "Les montants payés par chaque particulier, qui servent à son crédit d'impôt, et les clés ou codes de portail confiés à l'équipe. Ces informations ne vont pas dans un compte gratuit."
cadre:
  - texte: "Crédit d'impôt pour les petits travaux de jardinage chez un particulier : taux et plafond"
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F12"
    consulte: 2026-12-03
  - texte: "Attestation fiscale annuelle remise par les organismes de services à la personne avant le 31 mars"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/R32522?profil=societe"
    consulte: 2026-12-03
ne_pas_faire: "L'IA ne choisit pas une plante pour un sol qu'elle n'a pas vu et ne dit pas à un client à quoi il a droit en impôts."
voisins: [entreprise-batiment, entreprise-nettoyage, domaine-viticole]
formation: ia-devis-factures-mails
exemple: devis-note-vocale-chantier
articles: []
sources:
  - titre: "Batiweb, Entreprises du paysage : bilan du premier semestre 2026 (Unep)"
    url: "https://www.batiweb.com/actualites/vie-des-societes/entreprises-paysage-activite-1er-semestre-2026-49278"
    date: 2026-09-11
  - titre: "Service-public.fr, Crédit d'impôt pour l'emploi d'un salarié à domicile"
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F12"
    date: 2026-04-15
  - titre: "Service-public.fr, Modèle d'attestation fiscale annuelle de services à la personne"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/R32522?profil=societe"
    date: 2020-07-13
questions:
  - "L'IA peut-elle choisir les plantes d'un massif ?"
  - "Peut-elle faire mes attestations fiscales ?"
  - "Mon planning dépend de la météo : l'IA peut-elle suivre ?"
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un paysagiste, l'IA peut reprendre le devis d'aménagement tiré de la visite et la préparation des contrats d'entretien de l'année. Elle aide aussi à recaler le planning quand la pluie ou la chaleur bouscule la semaine. Le choix des plantes, le projet et les prix restent les vôtres.

## Ce que l'IA peut reprendre chez un paysagiste

Le métier a deux rythmes : la création, qui se chiffre au projet, et l'entretien, qui se planifie à l'année. Au premier semestre 2026, l'entretien a progressé de 4 % et les particuliers sont restés la clientèle la plus active, selon l'Unep ([Batiweb, 11 septembre 2026](https://www.batiweb.com/actualites/vie-des-societes/entreprises-paysage-activite-1er-semestre-2026-49278)). Plus de jardins suivis, c'est plus de contrats, de passages et de reports à gérer.

Pour un aménagement, vous faites le tour du terrain, vous prenez les cotes et vous notez les plantes. L'outil transforme cette note en devis : terrassement, apport de terre, bordures, liste des végétaux avec les tailles de pot. Il ajoute un texte qui décrit le jardin fini en mots simples.

En hiver, il faut refaire les contrats d'entretien. L'IA reprend le contrat de l'an dernier et prépare le calendrier des passages. Tontes d'avril à octobre, taille des haies, feuilles en novembre. Vous changez le nombre de passages et le prix.

Le planning se casse dès que le temps change. L'Unep cite les canicules et les incendies comme la première préoccupation des dirigeants du secteur, devant la conjoncture ([Batiweb, 11 septembre 2026](https://www.batiweb.com/actualites/vie-des-societes/entreprises-paysage-activite-1er-semestre-2026-49278)). Après trois jours de pluie, l'assistant propose un planning recalé et prépare les messages aux clients dont le passage glisse.

Après une création, le client reçoit une fiche de conseils propre à son jardin : arrosage du gazon semé, paillage, première taille. L'IA la rédige à partir de la liste des plantes posées.

## Ce qui ne doit pas sortir de l'entreprise

Les particuliers paient souvent leur entretien de jardin avec un crédit d'impôt. Il vaut 50 % des dépenses, retenues jusqu'à 5 000 € par an pour les petits travaux de jardinage ([service-public.fr, avril 2026](https://www.service-public.gouv.fr/particuliers/vosdroits/F12)). Si votre entreprise est déclarée en services à la personne, vous remettez à chaque client une attestation annuelle avant le 31 mars ([modèle sur service-public.fr](https://entreprendre.service-public.gouv.fr/vosdroits/R32522?profil=societe)). Ces montants, liés au nom et à l'adresse, sont des données personnelles et fiscales. Les clés et les codes de portail confiés aux équipes aussi. Ils restent dans votre logiciel de facturation, jamais dans un compte gratuit.

## Ce qu'elle fait mal

Elle connaît les plantes en général, pas votre terrain. Elle propose sans sourciller un érable du Japon en plein soleil sur un sol calcaire du Vaucluse. Elle ne sait pas si une restriction d'arrosage est en cours dans la commune. Sur les règles fiscales, elle mélange les années et les plafonds : on vérifie sur service-public.fr.

## Par où commencer

Commencez par les contrats d'entretien, parce qu'ils reviennent chaque hiver et se ressemblent d'un jardin à l'autre. La [formation sur les devis, les factures et les mails](/formations/ia-devis-factures-mails/) se fait sur vos propres contrats et devis. [L'exemple du devis dicté sur place](/exemples/devis-note-vocale-chantier/) montre l'outil qu'on peut fabriquer pour les créations. L'audit dit le reste, dans l'ordre.

## Questions fréquentes

### L'IA peut-elle choisir les plantes d'un massif ?
Elle peut proposer des idées. Elle ne voit ni le sol, ni l'exposition, ni le vent : le choix reste au paysagiste.

### Peut-elle faire mes attestations fiscales ?
Elle peut contrôler les montants et préparer les documents à partir de vos factures. Vous vérifiez chaque somme avant l'envoi.

### Mon planning dépend de la météo : l'IA peut-elle suivre ?
Elle peut recaler le planning et préparer les messages aux clients quand vous lui dites ce qui a sauté. La décision de sortir ou non reste la vôtre.
