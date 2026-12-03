---
titre: "IA pour un électricien : devis, attestations, plannings"
description: "Ce que l'IA peut reprendre chez un électricien : devis de rénovation pièce par pièce, dossier d'attestation de conformité, rapports d'intervention, planning."
metier: "électricien"
famille: manuel
metier_pluriel: "électriciens"
taille: "1 à 20 personnes"
taches:
  - tache: "Chiffrer une rénovation électrique pièce par pièce"
    aujourdhui: "Le relevé des prises, points lumineux et circuits est noté pendant la visite, puis recompté le soir dans le logiciel"
    ia: "Un devis rédigé depuis le relevé dicté, pièce par pièce, avec vos ouvrages et vos prix"
    reste: "Les choix techniques, le tableau, les prix et la signature"
    donnees: internes
    outil: agent
  - tache: "Préparer le dossier de l'attestation de conformité"
    aujourdhui: "Liste des circuits, repérage du tableau et schéma refaits à la main pour chaque chantier"
    ia: "La liste des circuits et les étiquettes du tableau tirées des notes de chantier, prêtes à reporter sur le schéma"
    reste: "L'attestation, signée par l'électricien qui a fait les travaux, puis visée par l'organisme agréé"
    donnees: internes
    outil: skill
  - tache: "Écrire le rapport d'intervention"
    aujourdhui: "Quelques mots sur le bon d'intervention, réécrits plus tard pour le client ou le syndic"
    ia: "Un rapport lisible depuis la note vocale du technicien : panne trouvée, travaux faits, ce qui reste à prévoir"
    reste: "Le constat technique et ce qu'on recommande au client"
    donnees: internes
    outil: skill
  - tache: "Monter le planning des interventions"
    aujourdhui: "Calé au téléphone, ajusté à chaque urgence ou retard de livraison de matériel"
    ia: "Une proposition de planning par technicien, qui regroupe les interventions par secteur et signale les conflits"
    reste: "L'ordre des urgences et qui part où"
    donnees: internes
    outil: assistant
  - tache: "Préparer une demande de borne de recharge"
    aujourdhui: "Plusieurs échanges avec le client pour connaître l'abonnement, la distance au tableau et l'usage"
    ia: "Le questionnaire à envoyer avant la visite, puis une synthèse des réponses pour préparer le chiffrage"
    reste: "La visite, le dimensionnement et le choix du matériel"
    donnees: internes
    outil: assistant
  - tache: "Rassembler le dossier des ouvrages exécutés d'un client professionnel"
    aujourdhui: "Fiches techniques, plans et notices cherchés dans les mails et les dossiers du chantier"
    ia: "Le sommaire du dossier, la liste des pièces manquantes et les textes d'accompagnement"
    reste: "Les plans de récolement et la vérification des pièces"
    donnees: internes
    outil: skill
documents:
  - "devis de rénovation électrique"
  - "attestation de conformité et schéma de l'installation"
  - "rapport d'intervention"
  - "planning des interventions"
  - "dossier des ouvrages exécutés"
donnees_sensibles: "Le schéma d'une installation, l'emplacement du tableau, de l'alarme ou des caméras disent comment entrer chez quelqu'un. Ces documents ne vont pas dans un compte gratuit."
cadre:
  - texte: "Attestation de conformité obligatoire pour une installation neuve ou entièrement rénovée, avant la mise sous tension (décret du 14 décembre 1972, décret du 6 mars 2001)"
    url: "https://www.ecologie.gouv.fr/politiques-publiques/securite-installations-electriques-gaz"
    consulte: 2026-12-03
  - texte: "Devis obligatoire pour le dépannage, la réparation et l'entretien dans le bâtiment (arrêté du 24 janvier 2017)"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe"
    consulte: 2026-12-03
ne_pas_faire: "L'IA ne dimensionne pas une ligne, ne choisit pas une protection et ne remplit jamais seule une attestation de conformité."
voisins: [plombier-chauffagiste, entreprise-batiment, climatisation-frigoriste]
formation: ia-devis-factures-mails
exemple: devis-note-vocale-chantier
articles: []
sources:
  - titre: "Ministère de la Transition écologique, Sécurité des installations électriques et gaz"
    url: "https://www.ecologie.gouv.fr/politiques-publiques/securite-installations-electriques-gaz"
    date: 2020-09-28
  - titre: "France Travail, offre d'assistant commercial et administratif en entreprise d'électricité (Vincennes)"
    url: "https://candidat.francetravail.fr/offres/recherche/detail/3522691"
    date: 2025-03-13
  - titre: "Service-public.fr, Devis obligatoire : activités concernées"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe"
    date: 2022-09-09
questions:
  - "L'IA peut-elle remplir l'attestation de conformité ?"
  - "Peut-elle calculer une section de câble ou choisir un disjoncteur ?"
  - "Je peux envoyer le schéma d'un client à ChatGPT ?"
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un électricien, l'IA peut rédiger le devis de rénovation à partir du relevé pièce par pièce. Elle met aussi au propre le rapport d'intervention et la liste des circuits pour l'attestation de conformité. Elle ne calcule ni une section ni une protection. Le choix technique et la signature restent à vous.

## Ce que l'IA peut reprendre chez un électricien

Une rénovation se chiffre au relevé. Trois prises et deux points lumineux dans la chambre, un circuit spécialisé pour le four, le tableau à remplacer. Vous dictez ce relevé en faisant le tour de la maison. L'outil le range pièce par pièce, retrouve vos ouvrages et vos prix, et rédige le devis. Ce qu'il ne sait pas classer, il le signale au lieu de l'inventer.

Une installation neuve ou entièrement rénovée demande une attestation de conformité visée avant la mise sous tension ([ministère de la Transition écologique](https://www.ecologie.gouv.fr/politiques-publiques/securite-installations-electriques-gaz)). Le dossier demande un travail de recopie : la liste des circuits, le repérage du tableau, le schéma. L'IA prépare la liste et les étiquettes depuis vos notes de chantier. Vous les reportez sur le schéma, vous vérifiez, vous signez.

Le rapport d'intervention suit le même chemin. Le technicien dicte en partant : « différentiel 30 mA qui déclenche, défaut d'isolement sur le circuit extérieur, câble à reprendre ». L'outil en tire un rapport clair pour le particulier ou le syndic, avec ce qui reste à prévoir.

Le planning, enfin. Une offre d'assistant en entreprise d'électricité décrit le poste : rendez-vous, planning de l'équipe, ajustements selon l'urgence ([France Travail, mars 2025](https://candidat.francetravail.fr/offres/recherche/detail/3522691)). L'assistant d'IA propose un planning qui regroupe les interventions par secteur. Il prévient quand deux chantiers tombent sur le même technicien.

## Ce qui ne doit pas sortir de l'atelier

Un schéma électrique et des photos de tableau montrent où sont l'alarme, les caméras et l'entrée de service. Chez un professionnel, le dossier des ouvrages exécutés décrit tout un bâtiment. Ces pièces restent hors des comptes gratuits ou personnels. Pour un client tertiaire, demandez-vous aussi ce que son contrat vous autorise à transmettre.

## Ce qu'elle fait mal

Elle répond avec assurance à des questions de norme et se trompe. Une section de câble, un pouvoir de coupure, une règle de salle de bain : tout ça se vérifie dans la norme, jamais dans une réponse de ChatGPT. Elle compte mal sur une photo de tableau chargé, où les repères se confondent. Elle ne sait pas si le client a l'abonnement suffisant pour une borne tant que vous ne lui avez pas donné la facture d'électricité.

## Par où commencer

Commencez par le rapport d'intervention ou le devis de rénovation. Ce sont les textes que vous écrivez le plus souvent, et l'erreur se voit tout de suite à la relecture. La [formation devis, factures et mails](/formations/ia-devis-factures-mails/) se fait sur vos devis et vos rapports. [L'outil de devis à partir d'une note vocale](/exemples/devis-note-vocale-chantier/) montre ce qu'on peut fabriquer ensuite. Avant de vous fier à une réponse technique, lisez [comment vérifier le travail d'une IA](/blog/verifier-travail-ia/).

## Questions fréquentes

### L'IA peut-elle remplir l'attestation de conformité ?
Non. Elle peut préparer la liste des circuits et les textes du dossier. L'attestation est signée par l'électricien qui a fait les travaux.

### Peut-elle calculer une section de câble ou choisir un disjoncteur ?
Elle donne une réponse, parfois fausse, toujours sûre d'elle. Ces choix se font avec la norme et votre logiciel de calcul.

### Je peux envoyer le schéma d'un client à ChatGPT ?
Évitez. Le schéma dit comment la maison est protégée. Retirez le nom et l'adresse, ou passez par un outil sous contrat qui ne garde rien.
