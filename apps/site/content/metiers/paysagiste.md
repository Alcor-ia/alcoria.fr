---
titre: "IA pour un paysagiste : contrats d'entretien, devis, planning"
description: "Ce que l'IA peut reprendre chez un paysagiste : devis de création, contrats d'entretien, planning qui suit la météo, attestations fiscales de fin d'année."
metier: "paysagiste"
famille: manuel
metier_pluriel: "paysagistes"
taille: "2 à 25 personnes"
taches:
  - tache: "Rédiger le devis d'un aménagement de jardin"
    ia: "Un devis rédigé depuis la note de visite et la liste des plantes, avec une description du projet que le client comprend"
    reste: "Le projet, le choix des végétaux selon le sol et l'exposition, les prix"
    donnees: internes
    outil: agent
  - tache: "Préparer les contrats d'entretien de l'année"
    ia: "Le contrat et le calendrier des passages (tontes, tailles, ramassage des feuilles) pour chaque jardin"
    reste: "Le nombre de passages, le prix et ce qu'on accepte de faire"
    donnees: internes
    outil: skill
  - tache: "Refaire le planning quand la météo change"
    ia: "Un planning recalé qui tient compte des passages reportés, et les messages aux clients décalés"
    reste: "L'ordre des chantiers et ce qu'on dit à chaque client"
    donnees: internes
    outil: assistant
  - tache: "Écrire la fiche de conseils remise au client"
    ia: "Une fiche propre au jardin créé : arrosage des premières semaines, taille, ce qu'il ne faut pas faire"
    reste: "Les conseils eux-mêmes, qui dépendent des plantes posées et du terrain"
    donnees: publiques
    outil: skill
  - tache: "Préparer les attestations fiscales de fin d'année"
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
faits: ["base:outils-iterer-tom", "base:skill-tom", "base:formation-initiale"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

> **Question pour Tom et Gabriel :** cette page parle d'un métier que vous n'avez pas cité. Qui la relit avec une personne du métier ?

Chez un paysagiste, l'IA peut reprendre le devis d'aménagement tiré de la visite et préparer les contrats d'entretien de l'année. Elle aide aussi à recaler le planning quand la pluie ou la chaleur bouscule la semaine. Le choix des plantes, le projet et les prix restent les vôtres.

## Ce que l'IA peut reprendre chez un paysagiste

Elle reprend les écrits de la création comme ceux de l'entretien. La création se chiffre au projet, l'entretien se planifie à l'année. Selon l'Unep, l'entretien a progressé de 4 % au premier semestre 2026 ([Batiweb, 11 septembre 2026](https://www.batiweb.com/actualites/vie-des-societes/entreprises-paysage-activite-1er-semestre-2026-49278)). Les particuliers sont restés la clientèle la plus active. Plus de jardins suivis, c'est plus de passages et de reports à caler.

Pour un aménagement, vous faites le tour du terrain, vous prenez les cotes et vous notez les plantes. L'outil en tire le devis, du terrassement à la liste des végétaux avec leur taille de pot. Il ajoute quelques lignes qui décrivent au client le jardin fini.

En hiver, l'IA reprend les contrats d'entretien de l'an dernier. Elle prépare le calendrier des passages, des tontes d'avril à octobre aux feuilles de novembre. Vous changez le nombre de passages et le prix.

Le planning casse dès que le temps change. L'Unep cite les canicules et les incendies comme la première préoccupation des dirigeants du secteur ([Batiweb, 11 septembre 2026](https://www.batiweb.com/actualites/vie-des-societes/entreprises-paysage-activite-1er-semestre-2026-49278)). Après trois jours de pluie, l'outil propose un planning recalé. Il prépare les messages aux clients dont le passage glisse.

Après une création, le client reçoit une fiche de conseils propre à son jardin. L'IA la rédige à partir de la liste des plantes posées : arrosage du gazon semé, paillage, première taille.

## Ce qui ne doit pas sortir de l'entreprise

Beaucoup de particuliers paient l'entretien du jardin avec un crédit d'impôt de 50 % des dépenses. Les petits travaux de jardinage sont retenus jusqu'à 5 000 € par an ([service-public.fr, avril 2026](https://www.service-public.gouv.fr/particuliers/vosdroits/F12)). Une entreprise de services à la personne remet à chaque client une attestation annuelle avant le 31 mars. Le [modèle est sur service-public.fr](https://entreprendre.service-public.gouv.fr/vosdroits/R32522?profil=societe). Liés au nom et à l'adresse, ces montants sont des données personnelles et fiscales. Les clés et les codes de portail confiés aux équipes le sont aussi. Tout cela reste dans votre logiciel de facturation, jamais dans un compte gratuit.

## Ce qu'elle fait mal

Elle connaît les plantes en général, pas votre terrain. Elle propose sans sourciller un érable du Japon en plein soleil, sur un sol calcaire du Vaucluse. Elle ignore si la commune a restreint l'arrosage. Sur les règles fiscales, l'outil mélange les années et les plafonds, alors vérifiez sur service-public.fr.

## Par où commencer

Commencez par les contrats d'entretien, qui reviennent chaque hiver et se ressemblent d'un jardin à l'autre. L'outil se construit avec vous, et vous l'essayez tout de suite sur les contrats de l'an dernier. Tom enchaîne ensuite les étapes : le calendrier des passages, puis les messages de report après la pluie. Vous validez chaque étape avant tout envoi au client. La [formation devis, factures et relances](/formations/ia-devis-factures-mails/) apprend à l'équipe à s'en servir l'hiver suivant. Pour les devis de maçonnerie paysagère, voyez aussi la page [entreprise du bâtiment](/ia-pour/entreprise-batiment/). Les prix sont sur [nos tarifs](/#prix), la démarche sur [la page d'accueil](/#audit).

## Questions fréquentes

### L'IA peut-elle choisir les plantes d'un massif ?
Elle peut proposer des idées. Elle ne voit ni le sol, ni l'exposition, ni le vent, et le choix reste au paysagiste.

### Peut-elle faire mes attestations fiscales ?
Elle peut contrôler les montants et préparer les documents depuis vos factures. Vous vérifiez chaque somme avant l'envoi.

### Mon planning dépend de la météo : l'IA peut-elle suivre ?
Dites-lui ce qui a sauté, elle recale le planning et prépare les messages aux clients. Sortir ou non reste votre décision.
