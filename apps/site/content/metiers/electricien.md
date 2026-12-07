---
titre: "IA pour un électricien : devis, attestations, plannings"
description: "Ce que l'IA peut reprendre chez un électricien : devis de rénovation pièce par pièce, dossier d'attestation de conformité, rapports d'intervention, planning."
metier: "électricien"
famille: manuel
metier_pluriel: "électriciens"
taille: "1 à 20 personnes"
taches:
  - tache: "Chiffrer une rénovation électrique pièce par pièce"
    ia: "Un devis rédigé depuis le relevé dicté, pièce par pièce, avec vos ouvrages et vos prix"
    reste: "Les choix techniques, le tableau, les prix et la signature"
    donnees: internes
    outil: agent
  - tache: "Préparer le dossier de l'attestation de conformité"
    ia: "La liste des circuits et les étiquettes du tableau tirées des notes de chantier, prêtes à reporter sur le schéma"
    reste: "L'attestation, signée par l'électricien qui a fait les travaux, puis visée par l'organisme agréé"
    donnees: internes
    outil: skill
  - tache: "Écrire le rapport d'intervention"
    ia: "Un rapport lisible depuis la note vocale du technicien : panne trouvée, travaux faits, ce qui reste à prévoir"
    reste: "Le constat technique et ce que vous recommandez au client"
    donnees: internes
    outil: skill
  - tache: "Monter le planning des interventions"
    ia: "Une proposition de planning par technicien, qui regroupe les interventions par secteur et signale les conflits"
    reste: "L'ordre des urgences et qui part où"
    donnees: internes
    outil: assistant
  - tache: "Préparer une demande de borne de recharge"
    ia: "Le questionnaire à envoyer avant la visite, puis une synthèse des réponses pour préparer le chiffrage"
    reste: "La visite, le dimensionnement et le choix du matériel"
    donnees: internes
    outil: assistant
  - tache: "Rassembler le dossier des ouvrages exécutés d'un client professionnel"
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
offres: [agent-ia, outils-sur-mesure]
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
faits: ["base:audit-approche-tom", "base:outils-iterer-tom", "base:confidentialite", "base:formation-initiale"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un électricien, l'IA peut rédiger le devis de rénovation à partir du relevé pièce par pièce. Elle met aussi au propre le rapport d'intervention et la liste des circuits du dossier d'attestation. Elle ne calcule ni une section ni une protection. Le choix technique et la signature restent à vous.

## Ce que l'IA peut reprendre chez un électricien

Elle reprend les écrits qui suivent la visite ou le chantier. Une rénovation se chiffre au relevé. Dans la chambre, trois prises et deux points lumineux. Puis un circuit spécialisé pour le four et le tableau à remplacer. Vous dictez ce relevé en faisant le tour de la maison. L'outil rédige le devis pièce par pièce avec vos ouvrages et vos prix.

Une installation neuve ou entièrement rénovée demande une attestation de conformité visée avant la mise sous tension. Le [ministère de la Transition écologique](https://www.ecologie.gouv.fr/politiques-publiques/securite-installations-electriques-gaz) le rappelle. Le dossier oblige à recopier la liste des circuits et le repérage du tableau. L'IA les prépare depuis vos notes de chantier. Vous les reportez sur le schéma, vous vérifiez et vous signez.

Le technicien peut aussi dicter son rapport d'intervention en partant. Par exemple : « différentiel 30 mA qui déclenche, défaut d'isolement sur le circuit extérieur, câble à reprendre ». L'outil en tire un rapport clair pour le particulier ou le syndic, avec ce qui reste à prévoir.

Reste le planning. Une [offre d'assistant en entreprise d'électricité](https://candidat.francetravail.fr/offres/recherche/detail/3522691) publiée sur France Travail en mars 2025 décrit le poste. On y lit rendez-vous, planning de l'équipe, ajustements selon l'urgence. L'outil regroupe les interventions par secteur, et prévient quand deux chantiers tombent sur le même technicien.

## Ce qui ne doit pas sortir de l'atelier

Un schéma électrique et des photos de tableau montrent où sont l'alarme, les caméras et l'entrée de service. Chez un professionnel, le dossier des ouvrages exécutés décrit tout un bâtiment. Ces pièces n'entrent pas dans un compte gratuit ou personnel. Pour un client tertiaire, vérifiez aussi ce que son contrat vous permet de transmettre.

## Ce qu'elle fait mal

Elle répond avec aplomb à des questions de norme, et se trompe. Une section de câble ou un pouvoir de coupure se vérifient dans la norme, jamais dans ChatGPT. Sur la photo d'un tableau chargé, l'outil confond les repères. Pour une borne de recharge, il ignore si l'abonnement suffit, sauf si vous lui donnez la facture d'électricité.

## Par où commencer

Commencez par le rapport d'intervention ou le devis de rénovation. Vous les écrivez souvent, et une erreur s'y voit vite à la relecture.

Au premier rendez-vous, nous parlons de ce que vous pensez de l'IA et de ce qu'elle pourrait préparer chez vous. Puis nous venons à deux, et chacun nous dit quelles tâches lui prennent du temps ou lui pèsent. Si c'est le dossier d'attestation tapé après le chantier, nous commençons par là. La page [Comment se passe l'audit](/audit/) décrit ces étapes.

Après l'audit, nous construisons avec vous, et vous essayez l'outil sur le relevé d'un vrai chantier. Dans la [formation devis, factures et relances](/formations/ia-devis-factures-mails/), chacun fabrique un skill sur ses propres devis. Pour le planning des interventions, nous pouvons brancher [un agent](/agent-ia/) sur votre logiciel, ou fabriquer un [outil sur mesure](/outils-sur-mesure/).

Pour les schémas et les photos de tableau, nous voyons avec vous [ce qui peut quitter l'atelier](/donnees-ia/). Les dépannages de chauffage sont traités sur la page [plombier chauffagiste](/ia-pour/plombier-chauffagiste/).

## Questions fréquentes

### L'IA peut-elle remplir l'attestation de conformité ?
Non. Elle prépare la liste des circuits et les textes du dossier. L'attestation est signée par l'électricien qui a fait les travaux.

### Peut-elle calculer une section de câble ou choisir un disjoncteur ?
Elle vous donnera une réponse, sûre d'elle et parfois fausse. Ces choix se font avec la norme et votre logiciel de calcul.

### Je peux envoyer le schéma d'un client à ChatGPT ?
Évitez, le schéma dit comment la maison est protégée. Retirez le nom et l'adresse, ou passez par un outil sous contrat qui ne garde rien.
