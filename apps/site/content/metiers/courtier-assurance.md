---
titre: "IA pour un courtier en assurance : ce qu'elle peut reprendre"
description: "Lettre de conseil, comparatif de garanties, compte rendu de rendez-vous : ce que l'IA prépare chez un courtier, et les données qui restent au cabinet."
metier: "courtier en assurance"
famille: dossier
metier_pluriel: "courtiers en assurance"
taille: "2 à 30 personnes"
taches:
  - tache: "Rédiger les motifs de la lettre de conseil"
    aujourdhui: "Un modèle Word repris pour chaque client, complété à la main à partir du recueil des besoins"
    ia: "Un premier jet des motifs, phrase par phrase, rattaché aux réponses du questionnaire et au tableau de garanties"
    reste: "Le choix du contrat, la vérification de chaque motif et la signature"
    donnees: sensibles
    outil: skill
  - tache: "Comparer les garanties de plusieurs propositions d'assureurs"
    aujourdhui: "Lecture des conditions générales et particulières, report à la main dans un tableau"
    ia: "Un tableau qui aligne plafonds, franchises et exclusions, avec la page source de chaque ligne"
    reste: "Le contrôle de chaque chiffre dans le document de l'assureur"
    donnees: internes
    outil: skill
  - tache: "Tenir le compte rendu du rendez-vous client"
    aujourdhui: "Notes manuscrites ou dictées, retapées le soir ou jamais"
    ia: "Un compte rendu structuré à partir des notes, qui sert ensuite au recueil des besoins"
    reste: "La relecture, et le tri de ce qui n'a rien à faire dans le dossier"
    donnees: sensibles
    outil: assistant
  - tache: "Signaler les réponses incohérentes ou manquantes du recueil"
    aujourdhui: "Repérées à la relecture du dossier, parfois après la souscription"
    ia: "Une liste des questions sans réponse et des contradictions entre deux réponses"
    reste: "Le rappel du client et la mise à jour du questionnaire"
    donnees: sensibles
    outil: skill
  - tache: "Préparer la relance de renouvellement d'un contrat d'entreprise"
    aujourdhui: "Un courrier type et un tableau Excel des échéances"
    ia: "Un courrier qui reprend la sinistralité de l'année et les points à revoir"
    reste: "La décision de remettre le contrat en concurrence"
    donnees: internes
    outil: assistant
documents:
  - "recueil des exigences et des besoins"
  - "lettre de conseil (motifs écrits sur support durable)"
  - "tableau comparatif de garanties"
  - "compte rendu de rendez-vous"
  - "courrier de renouvellement"
donnees_sensibles: "Les questionnaires de santé et les déclarations de sinistre corporel sont des données de santé. Leur traitement est en principe interdit sauf dérogation, et un outil grand public qui réutilise les saisies n'a rien à en voir."
cadre:
  - texte: "Code des assurances, article L521-4 : recueil des exigences et besoins, conseil motivé"
    url: "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006073984/2026-05-28"
    consulte: 2026-12-03
  - texte: "Recommandation ACPR 2024-R-02 sur le recueil des informations et le devoir de conseil"
    url: "https://acpr.banque-france.fr/sites/default/files/media/2024/11/22/20241121_recommandation_acpr_devoir_de_conseil.pdf"
    consulte: 2026-12-03
  - texte: "CNIL, minimisation et données de santé dans le secteur de l'assurance"
    url: "https://www.cnil.fr/fr/le-principe-de-minimisation-et-les-traitements-du-nir-et-des-donnees-de-sante-dans-le-secteur-de"
    consulte: 2026-12-03
ne_pas_faire: "Choisir le contrat à la place du courtier, inventer un motif que le dossier ne justifie pas, ou recevoir un questionnaire de santé dans un outil qui garde les saisies."
voisins: [conseiller-gestion-patrimoine, cabinet-comptable]
formation: ia-redaction-rapports
exemple: modele-ia-local-dossiers-confidentiels
articles: []
sources:
  - titre: "ACPR, recommandation 2024-R-02 sur le recueil des informations relatives au client pour le devoir de conseil"
    url: "https://acpr.banque-france.fr/sites/default/files/media/2024/11/22/20241121_recommandation_acpr_devoir_de_conseil.pdf"
    date: 2024-11-21
  - titre: "CNIL, le principe de minimisation et les traitements du NIR et des données de santé dans le secteur de l'assurance"
    url: "https://www.cnil.fr/fr/le-principe-de-minimisation-et-les-traitements-du-nir-et-des-donnees-de-sante-dans-le-secteur-de"
    date: 2021-07-16
  - titre: "Club Patrimoine, un conseiller peut-il utiliser l'IA générative pour rédiger une lettre de conseil ?"
    url: "https://www.clubpatrimoine.com/faq/faq-contenus/utiliser-ia-generative-conseil"
    date: 2026-11-18
  - titre: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative"
    url: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
    date: 2024-07-18
questions:
  - "Peut-on faire rédiger la lettre de conseil par l'IA ?"
  - "Peut-on mettre un questionnaire de santé dans ChatGPT ?"
  - "L'IA peut-elle comparer les offres de plusieurs assureurs ?"
  - "Faut-il prévenir les clients que le cabinet utilise l'IA ?"
auteur: gabriel
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un courtier, l'IA peut écrire le premier jet des motifs de la lettre de conseil à partir du recueil des besoins. Elle peut aussi aligner dans un tableau les garanties de trois propositions d'assureurs. Le choix du contrat et la signature restent au courtier. Les questionnaires de santé, eux, ne passent pas dans un outil grand public.

## Ce que l'IA peut reprendre chez un courtier en assurance

**La lettre de conseil.** Avec la [recommandation 2024-R-02 de l'ACPR](https://acpr.banque-france.fr/sites/default/files/media/2024/11/22/20241121_recommandation_acpr_devoir_de_conseil.pdf), publiée le 21 novembre 2024, les motifs du conseil s'écrivent de façon spécifique au client. Les phrases toutes faites ne suffisent plus. L'IA rédige un brouillon où chaque motif renvoie à une réponse du questionnaire. Le [Club Patrimoine](https://www.clubpatrimoine.com/faq/faq-contenus/utiliser-ia-generative-conseil) en tire une règle simple, dans sa mise à jour du 18 novembre 2026. Une phrase qu'on ne relie à aucune pièce du dossier sort de la lettre.

**Le comparatif de garanties.** Pour une flotte de véhicules ou une multirisque de PME, vous recevez trois propositions aux formats différents. L'IA les lit et remplit le même tableau : plafonds, franchises, exclusions. Elle note la page d'où vient chaque ligne, pour que vous puissiez vérifier vite.

**Le compte rendu de rendez-vous.** Vous dictez vos notes en sortant de chez le client. L'outil en tire un compte rendu, puis prépare les réponses du recueil des besoins. Vous corrigez avant de l'envoyer.

**Le contrôle du recueil.** L'ACPR demande de repérer les réponses incohérentes ou incomplètes et de les signaler au client. L'IA peut lister les trous et les contradictions avant la souscription, au lieu de les découvrir au premier sinistre.

## Ce qui ne doit pas sortir du cabinet

Un questionnaire de santé de prévoyance ou d'assurance emprunteur contient des données de santé. La [fiche de la CNIL sur la minimisation dans l'assurance](https://www.cnil.fr/fr/le-principe-de-minimisation-et-les-traitements-du-nir-et-des-donnees-de-sante-dans-le-secteur-de) rappelle que leur traitement est en principe interdit, sauf dérogation. Hors protection sociale, il faut un consentement explicite du client.

Coller ce questionnaire dans un compte ChatGPT personnel l'envoie chez un éditeur américain, avec une réutilisation possible des saisies. La [CNIL](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative) déconseille d'y mettre des données personnelles et préfère un outil installé chez soi pour les documents sensibles. Les conditions particulières d'un client entreprise sont moins délicates. Elles restent couvertes par vos engagements de confidentialité.

En pratique, on trie les dossiers par type. Le comparatif de garanties anonymisé peut passer dans un outil en ligne hébergé en Europe. Le questionnaire médical reste sur un modèle qui tourne au cabinet.

## Ce qu'elle fait mal

Elle confond deux versions d'un même contrat. Si vous lui donnez les conditions générales de 2023 et l'avenant de 2025, elle peut mélanger les plafonds. Chaque chiffre se contrôle dans le document de l'assureur.

Elle ne connaît pas la souscription. Elle ignore qu'un assureur refuse telle activité dans votre département ou qu'un autre a durci ses exclusions ce trimestre. Ce savoir reste le vôtre, et c'est lui que le client paie.

Elle écrit des motifs trop lisses. Sans consigne, elle produit des phrases vraies pour n'importe quel client, exactement ce que l'ACPR ne veut plus lire.

## Par où commencer

Commencez par une seule lettre de conseil, sur un type de contrat que vous placez souvent. On l'écrit avec vous dans un [atelier de trois heures au cabinet](/formations/atelier-decouverte-ia/), sur un dossier anonymisé. Si l'équipe entière rédige, la [formation à la rédaction de rapports avec l'IA](/formations/ia-redaction-rapports/) travaille sur vos propres modèles. Pour les questionnaires de santé, regardez l'[exemple d'IA hébergée au cabinet](/exemples/modele-ia-local-dossiers-confidentiels/). L'[audit d'une ou deux journées](/#audit) fait le tri complet entre ce qui peut sortir et ce qui reste.

## Questions fréquentes

### Peut-on faire rédiger la lettre de conseil par l'IA ?
Oui, pour un premier jet, si chaque motif renvoie au dossier du client. Le texte final est le vôtre et vous en répondez.

### Peut-on mettre un questionnaire de santé dans ChatGPT ?
Non, pas dans un compte grand public. Ce sont des données de santé. Il leur faut un outil qui ne garde pas les saisies, idéalement installé chez vous.

### L'IA peut-elle comparer les offres de plusieurs assureurs ?
Elle remplit un tableau à partir des documents que vous lui donnez. Elle ne va pas chercher les offres et se trompe parfois de version. Vérifiez chaque ligne.

### Faut-il prévenir les clients que le cabinet utilise l'IA ?
Aucun texte propre au courtage ne l'impose à ce jour, à notre connaissance. Demandez à votre syndicat professionnel. Le dire simplement rassure souvent plus que le taire.
