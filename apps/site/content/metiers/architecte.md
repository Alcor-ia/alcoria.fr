---
titre: "IA pour un architecte : notices, comptes rendus, analyse d'offres"
description: "Notice de permis, compte rendu de chantier, analyse des offres : ce que l'IA prépare en agence, et les garde-fous posés par l'Ordre en 2026."
metier: "architecte"
famille: dossier
metier_pluriel: "architectes"
taille: "1 à 20 personnes"
taches:
  - tache: "Rédiger la notice du dossier de permis de construire"
    ia: "Un premier jet qui suit les rubriques de l'article R431-8, à partir de vos notes sur le terrain et le parti architectural"
    reste: "Le parti, le choix des matériaux, la cohérence avec les plans et la signature"
    donnees: internes
    outil: skill
  - tache: "Tenir le compte rendu de réunion de chantier"
    ia: "Un compte rendu au format de l'agence, avec les observations par entreprise et les réserves encore ouvertes"
    reste: "Les constats sur place, la relecture et la diffusion"
    donnees: internes
    outil: assistant
  - tache: "Préparer le rapport d'analyse des offres des entreprises"
    ia: "Un tableau qui aligne les prix par lot et signale les postes absents, en parallèle de votre propre lecture"
    reste: "Les critères, le classement et la recommandation au maître d'ouvrage"
    donnees: internes
    outil: skill
  - tache: "Répondre aux mails des clients particuliers et des entreprises"
    ia: "Un brouillon de réponse à partir de l'historique du projet"
    reste: "Tout ce qui engage l'agence sur un délai, un coût ou une responsabilité"
    donnees: internes
    outil: formation
  - tache: "Résumer les pièces longues d'un dossier"
    ia: "Un résumé des règles qui touchent la parcelle, avec le renvoi à l'article"
    reste: "La lecture de l'article lui-même avant de concevoir"
    donnees: publiques
    outil: assistant
documents:
  - "notice architecturale du permis de construire"
  - "compte rendu de réunion de chantier"
  - "rapport d'analyse des offres"
  - "CCTP et descriptif par lot"
  - "procès-verbal de réception et liste des réserves"
donnees_sensibles: "Les plans d'un client, l'adresse de sa maison et le détail de son budget sont confidentiels. L'Ordre rappelle le secret professionnel, et le risque des plans envoyés à des services mal sécurisés."
cadre:
  - texte: "Conseil national de l'Ordre des architectes, rapport sur l'intelligence artificielle (dix garde-fous)"
    url: "https://www.architectes.org/sites/cnoa/files/2026-07/CNOA%20-%20Rapport%20IA%20-%20mai%202026.pdf"
    consulte: 2026-12-03
  - texte: "Code de l'urbanisme, article R431-8 : contenu de la notice du projet architectural"
    url: "https://www.doctrine.fr/l/texts/codes/LEGITEXT000006074075/articles/LEGIARTI000006820085"
    consulte: 2026-12-03
ne_pas_faire: "Prendre une décision de conception, présenter comme réalisé un projet généré, inventer une référence ou analyser seule les offres sans lecture classique en parallèle."
voisins: [maitre-oeuvre, bureau-etudes, economiste-construction]
formation: ia-redaction-rapports
offres: [outils-sur-mesure, demo/outil]
exemple: synthese-comptes-rendus-reunion
articles: []
sources:
  - titre: "Conseil national de l'Ordre des architectes, rapport IA"
    url: "https://www.architectes.org/sites/cnoa/files/2026-07/CNOA%20-%20Rapport%20IA%20-%20mai%202026.pdf"
    date: 2026-05-01
  - titre: "Économie Matin, IA : le CNOA trace une ligne rouge pour chaque architecte"
    url: "https://www.economiematin.fr/?p=228752"
    date: 2026-07-23
  - titre: "CNIL, questions-réponses sur l'utilisation d'un système d'IA générative"
    url: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
    date: 2024-07-18
questions:
  - "Un architecte peut-il utiliser l'IA pour un dossier de permis ?"
  - "Peut-on envoyer les plans d'un client dans un outil d'IA ?"
  - "Qui est responsable si une image générée ressemble à un projet existant ?"
faits: ["base:audit-approche-tom", "base:document-remis-tom", "base:formation-initiale"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans une agence d'architecture, l'IA prépare les textes qui entourent le projet. Elle écrit le premier jet de la notice du permis de construire. Elle met au propre le compte rendu de chantier et aligne les offres des entreprises. La conception et le devoir de conseil restent à l'architecte, comme l'Ordre l'a rappelé en 2026.

## Ce que l'IA peut reprendre chez un architecte

Elle reprend les pièces écrites du dossier, une fois le parti arrêté. L'[article R431-8 du code de l'urbanisme](https://www.doctrine.fr/l/texts/codes/LEGITEXT000006074075/articles/LEGIARTI000006820085) fixe le contenu de la notice du permis. Elle décrit le terrain, l'insertion du projet, les matériaux et les accès. L'IA suit ces rubriques à partir de vos notes de visite et du parti retenu. Vous relisez pour que la notice dise la même chose que les plans.

Chaque semaine, le compte rendu de chantier reprend les observations par entreprise, avec leurs dates. L'outil part du compte rendu précédent et de vos notes du jour, et garde les réserves encore ouvertes. Les constats, vous les faites sur place.

Pour l'analyse des offres, l'IA aligne les prix des entreprises lot par lot et signale un poste absent. Le [rapport du Conseil national de l'Ordre](https://www.architectes.org/sites/cnoa/files/2026-07/CNOA%20-%20Rapport%20IA%20-%20mai%202026.pdf) demande de mener en parallèle une analyse classique, avec des critères explicites. L'outil sert alors de deuxième lecture.

Un règlement de PLU ou un rapport de sol se résume en une page, avec le renvoi à chaque article. Vous lisez l'article avant de dessiner.

## Ce qui ne doit pas sortir de l'agence

Les plans d'une maison, son adresse et le budget du client restent à l'agence. [Économie Matin](https://www.economiematin.fr/?p=228752) a rendu compte du rapport de l'Ordre le 23 juillet 2026. L'Ordre y situe le risque dans les plans envoyés à des services mal sécurisés. Il vise aussi les outils gratuits dont on ignore les conditions de réutilisation.

Le rapport demande à chaque agence de fixer les outils autorisés, les données utilisables et les validations exigées. Dans une agence de six personnes, cela tient en une page. Vous y écrivez par exemple que les plans clients ne vont que dans l'outil choisi par l'agence, hébergé en Europe.

## Ce qu'elle fait mal

Elle ne connaît pas votre parcelle. Elle propose la même notice pour un terrain en pente, inondable ou voisin d'un monument historique. Les contraintes du site viennent de vous.

Ses images ressemblent parfois à des projets existants. Le rapport de l'Ordre recommande d'archiver les instructions données à l'outil. Cela ne dispense pas de vérifier les ressemblances, et une image générée ne se présente jamais comme un projet réalisé.

Sans consigne, l'outil confond une observation de DET et une réserve de réception. Le format de l'agence doit le lui imposer.

## Par où commencer

Partez du compte rendu de chantier, que vous écrivez chaque semaine.

Nous commençons par un rendez-vous avec vous. Vous nous dites comment vous voyez l'IA dans votre agence. Nous vous montrons ensuite ce que des agents d'IA pourraient y préparer, comme la notice du permis.

Puis nous venons à deux dans l'agence. Chacun nous dit ce qu'il reçoit, ce qu'il transmet et le temps que ça prend. Le document que nous vous remettons dessine ce circuit, puis le même avec l'IA. La page [Comment se passe l'audit](/audit/) le détaille.

Après l'audit, nous construisons avec vous. Le format de vos comptes rendus tient dans un skill. Chacun fabrique le sien pendant la [formation à la rédaction de rapports](/formations/ia-redaction-rapports/). L'[exemple de skill pour les comptes rendus de réunion](/exemples/synthese-comptes-rendus-reunion/) montre à quoi il ressemble. Quand une tâche touche vos autres logiciels, nous fabriquons un [outil sur mesure](/outils-sur-mesure/).

Si vous travaillez avec un [bureau d'études](/ia-pour/bureau-etudes/), les mêmes règles de partage des plans valent des deux côtés. La page [Vos données et l'IA](/donnees-ia/) explique comment nous classons vos plans avec vous.

## Questions fréquentes

### Un architecte peut-il utiliser l'IA pour un dossier de permis ?
Oui, pour un premier jet de la notice ou un résumé du PLU. Les plans, le parti et la signature restent les vôtres, et vous en répondez.

### Peut-on envoyer les plans d'un client dans un outil d'IA ?
Vérifiez d'abord que votre contrat le permet, comme le demande l'Ordre. Choisissez ensuite un outil qui ne réutilise pas les données.

### Qui est responsable si une image générée ressemble à un projet existant ?
L'architecte qui la diffuse. Gardez les instructions données à l'outil et vérifiez les ressemblances avant de publier.
