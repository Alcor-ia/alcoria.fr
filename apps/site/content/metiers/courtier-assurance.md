---
titre: "IA pour un courtier en assurance : ce qu'elle peut reprendre"
description: "Lettre de conseil, comparatif de garanties, compte rendu de rendez-vous : ce que l'IA prépare chez un courtier, et les données qui restent au cabinet."
metier: "courtier en assurance"
famille: dossier
metier_pluriel: "courtiers en assurance"
taille: "2 à 30 personnes"
taches:
  - tache: "Rédiger les motifs de la lettre de conseil"
    ia: "Un premier jet des motifs, phrase par phrase, rattaché aux réponses du questionnaire et au tableau de garanties"
    reste: "Le choix du contrat, la vérification de chaque motif et la signature"
    donnees: sensibles
    outil: skill
  - tache: "Comparer les garanties de plusieurs propositions d'assureurs"
    ia: "Un tableau qui aligne plafonds, franchises et exclusions, avec la page source de chaque ligne"
    reste: "Le contrôle de chaque chiffre dans le document de l'assureur"
    donnees: internes
    outil: skill
  - tache: "Tenir le compte rendu du rendez-vous client"
    ia: "Un compte rendu structuré à partir des notes, qui sert ensuite au recueil des besoins"
    reste: "La relecture, et le tri de ce qui n'a rien à faire dans le dossier"
    donnees: sensibles
    outil: assistant
  - tache: "Signaler les réponses incohérentes ou manquantes du recueil"
    ia: "Une liste des questions sans réponse et des contradictions entre deux réponses"
    reste: "Le rappel du client et la mise à jour du questionnaire"
    donnees: sensibles
    outil: skill
  - tache: "Préparer la relance de renouvellement d'un contrat d'entreprise"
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
offres: [outils-sur-mesure, demo/outil]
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
faits: ["base:premiere-conversation-gabriel", "base:confidentialite", "base:preuves-fondateurs", "base:formation-initiale"]
auteur: gabriel
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un courtier, l'IA peut écrire le premier jet des motifs de la lettre de conseil. Elle part du recueil des besoins. Elle aligne aussi dans un tableau les garanties de trois propositions d'assureurs. Le choix du contrat et la signature restent au courtier. Les questionnaires de santé ne passent pas dans un outil grand public.

## Ce que l'IA peut reprendre chez un courtier en assurance

Elle reprend surtout ce qui s'écrit après un rendez-vous client. La [recommandation 2024-R-02 de l'ACPR](https://acpr.banque-france.fr/sites/default/files/media/2024/11/22/20241121_recommandation_acpr_devoir_de_conseil.pdf) a été publiée le 21 novembre 2024. Depuis, les motifs du conseil s'écrivent pour chaque client, et les phrases toutes faites ne suffisent plus. L'IA rédige un brouillon où chaque motif renvoie à une réponse du questionnaire. Le [Club Patrimoine](https://www.clubpatrimoine.com/faq/faq-contenus/utiliser-ia-generative-conseil) en tire une règle simple dans sa mise à jour du 18 novembre 2026. Une phrase qu'on ne relie à aucune pièce du dossier sort de la lettre.

Pour une flotte de véhicules ou une multirisque de PME, vous recevez trois propositions aux formats différents. L'IA les lit et remplit le même tableau : plafonds, franchises, exclusions. Elle note la page d'où vient chaque ligne, pour que vous vérifiiez vite.

Vous dictez vos notes en sortant de chez le client. L'outil en tire un compte rendu et prépare les réponses du recueil des besoins, que vous corrigez avant l'envoi.

L'ACPR demande aussi de repérer les réponses incohérentes ou incomplètes et de les signaler au client. L'IA liste les trous et les contradictions avant la souscription, plutôt qu'au premier sinistre.

## Ce qui ne doit pas sortir du cabinet

Un questionnaire de santé de prévoyance ou d'assurance emprunteur reste au cabinet. La [fiche de la CNIL sur la minimisation dans l'assurance](https://www.cnil.fr/fr/le-principe-de-minimisation-et-les-traitements-du-nir-et-des-donnees-de-sante-dans-le-secteur-de) rappelle que leur traitement est en principe interdit, sauf dérogation. Hors protection sociale, il faut le consentement explicite du client.

Collé dans un compte ChatGPT personnel, ce questionnaire part chez un éditeur américain qui peut réutiliser les saisies. La [CNIL](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative) déconseille d'y mettre des données personnelles. Pour les documents sensibles, elle préfère un outil installé chez soi. Les conditions particulières d'un client entreprise sont moins délicates, mais vos engagements de confidentialité les couvrent.

## Ce qu'elle fait mal

Elle confond deux versions d'un même contrat. Donnez-lui les conditions générales de 2023 et l'avenant de 2025, et elle peut mélanger les plafonds. Chaque chiffre se contrôle dans le document de l'assureur.

La souscription lui échappe. Elle ignore qu'un assureur refuse telle activité dans votre département, ou qu'un autre a durci ses exclusions ce trimestre. Ce savoir reste le vôtre.

Sans consigne, l'outil écrit des motifs vrais pour n'importe quel client, exactement ce que l'ACPR ne veut plus lire.

## Par où commencer

Commencez par une seule lettre de conseil, sur un type de contrat que vous placez souvent.

Le premier rendez-vous porte sur votre regard sur l'IA. Nous vous expliquons ensuite comment travaille un cabinet où des agents d'IA préparent une partie des écrits. Nous l'illustrons avec vos lettres de conseil et vos tableaux de garanties. Nous venons ensuite à deux au cabinet, passer du temps avec vos collaborateurs. Le [déroulé de l'audit](/audit/) est sur sa page.

Après l'audit, nous construisons avec vous. La [formation à la rédaction de rapports](/formations/ia-redaction-rapports/) se fait sur vos propres lettres, et chacun y fabrique son skill. Pour comparer les propositions des assureurs, nous pouvons fabriquer un [outil sur mesure](/outils-sur-mesure/). C'est un écran simple, avec des agents derrière. [La démo d'un éditeur de rapports](/demo/outil/) montre le principe.

Les questionnaires de santé restent sur une IA installée chez vous. Tom et Gabriel ont déjà déployé des modèles qui gardent les données en interne. La page [Vos données et l'IA](/donnees-ia/) détaille ce choix.

Si vous conseillez aussi en placement, voyez la page [conseiller en gestion de patrimoine](/ia-pour/conseiller-gestion-patrimoine/).

## Questions fréquentes

### Peut-on faire rédiger la lettre de conseil par l'IA ?
Le premier jet, oui, si chaque motif renvoie au dossier du client. Le texte final est le vôtre et vous en répondez.

### Peut-on mettre un questionnaire de santé dans ChatGPT ?
Non, ce sont des données de santé. Il leur faut un outil qui ne garde pas les saisies, idéalement installé chez vous.

### L'IA peut-elle comparer les offres de plusieurs assureurs ?
Elle remplit un tableau depuis les documents que vous lui donnez, sans aller chercher les offres. Elle se trompe parfois de version : vérifiez chaque ligne.

### Faut-il prévenir les clients que le cabinet utilise l'IA ?
Posez la question à votre syndicat professionnel, qui suit les textes du courtage.
