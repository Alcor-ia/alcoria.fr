---
titre: "IA pour un architecte : notices, comptes rendus, analyse d'offres"
description: "Notice de permis, compte rendu de chantier, analyse des offres : ce que l'IA prépare en agence, et les garde-fous posés par l'Ordre en 2026."
metier: "architecte"
famille: dossier
metier_pluriel: "architectes"
taille: "1 à 20 personnes"
taches:
  - tache: "Rédiger la notice du dossier de permis de construire"
    aujourdhui: "Une notice d'un projet précédent reprise et réécrite, souvent à la dernière minute"
    ia: "Un premier jet qui suit les rubriques de l'article R431-8, à partir de vos notes sur le terrain et le parti architectural"
    reste: "Le parti, le choix des matériaux, la cohérence avec les plans et la signature"
    donnees: internes
    outil: skill
  - tache: "Tenir le compte rendu de réunion de chantier"
    aujourdhui: "Notes sur le chantier, compte rendu tapé le soir, observations reprises de la semaine précédente"
    ia: "Un compte rendu au format de l'agence, avec les observations par entreprise et les réserves encore ouvertes"
    reste: "Les constats sur place, la relecture et la diffusion"
    donnees: internes
    outil: assistant
  - tache: "Préparer le rapport d'analyse des offres des entreprises"
    aujourdhui: "Lecture de chaque offre, tableau comparatif, rapport écrit à la main pour le maître d'ouvrage"
    ia: "Un tableau qui aligne les prix par lot et signale les postes absents, en parallèle de votre propre lecture"
    reste: "Les critères, le classement et la recommandation au maître d'ouvrage"
    donnees: internes
    outil: skill
  - tache: "Répondre aux mails des clients particuliers et des entreprises"
    aujourdhui: "Le soir, entre deux esquisses"
    ia: "Un brouillon de réponse à partir de l'historique du projet"
    reste: "Tout ce qui engage l'agence sur un délai, un coût ou une responsabilité"
    donnees: internes
    outil: formation
  - tache: "Résumer les pièces longues d'un dossier"
    aujourdhui: "Lecture complète d'un règlement de PLU, d'un rapport de sol ou d'un cahier des charges de lotissement"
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
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans une agence d'architecture, l'IA prépare les textes qui entourent le projet. Elle écrit le premier jet de la notice du permis de construire et met au propre le compte rendu de chantier. Elle aligne aussi les offres des entreprises. La conception, les choix structurants et le devoir de conseil restent à l'architecte, comme l'Ordre l'a rappelé en 2026.

## Ce que l'IA peut reprendre chez un architecte

**La notice du permis de construire.** L'[article R431-8 du code de l'urbanisme](https://www.doctrine.fr/l/texts/codes/LEGITEXT000006074075/articles/LEGIARTI000006820085) fixe ce que la notice décrit : le terrain, l'insertion du projet, les matériaux, les accès. L'IA suit ces rubriques à partir de vos notes de visite et du parti retenu. Vous relisez pour que la notice dise la même chose que les plans.

**Le compte rendu de chantier.** Chaque semaine, les observations par entreprise reviennent avec leurs dates. L'outil reprend le compte rendu précédent et vos notes du jour. Il produit le nouveau en gardant les réserves encore ouvertes. Les constats, vous les faites sur place.

**L'analyse des offres.** L'IA aligne les prix des entreprises lot par lot et signale un poste absent. Le [rapport du Conseil national de l'Ordre](https://www.architectes.org/sites/cnoa/files/2026-07/CNOA%20-%20Rapport%20IA%20-%20mai%202026.pdf) demande de mener en parallèle une analyse classique, avec des critères explicites. L'outil sert alors de deuxième lecture.

**Les pièces longues.** Un règlement de PLU ou un rapport de sol se résument en une page, avec le renvoi à chaque article. Vous lisez l'article avant de dessiner.

## Ce qui ne doit pas sortir de l'agence

Les plans d'une maison, son adresse et le budget du client sont confidentiels. [Économie Matin](https://www.economiematin.fr/?p=228752) a rendu compte du rapport le 23 juillet 2026. L'Ordre y situe le risque dans les plans envoyés à des services extérieurs mal sécurisés. Il vise aussi les outils gratuits dont on ignore les conditions de réutilisation.

Le rapport demande à chaque agence de fixer les outils autorisés, les données utilisables et les validations exigées. Dans une agence de six personnes, cela tient en une page. On y écrit par exemple que les plans clients ne vont que dans l'outil choisi par l'agence, hébergé en Europe.

## Ce qu'elle fait mal

Elle ne connaît pas votre parcelle. Elle propose une notice générique pour un terrain en pente, en zone inondable ou près d'un monument historique. Les contraintes du site viennent de vous.

Elle produit des images qui ressemblent à des projets existants. Le rapport de l'Ordre recommande d'archiver les instructions données à l'outil, sans que cela dispense de vérifier les ressemblances. Une image générée ne se présente jamais comme un projet réalisé.

Elle mélange les phases. Un compte rendu rédigé sans consigne confond une observation de DET et une réserve de réception. Le format de l'agence doit le lui imposer.

## Par où commencer

Partez du compte rendu de chantier, que vous écrivez chaque semaine. L'[exemple de skill pour les comptes rendus de réunion](/exemples/synthese-comptes-rendus-reunion/) montre l'outil. La [formation pour rédiger vos rapports avec l'IA](/formations/ia-redaction-rapports/) se fait sur vos notices et vos comptes rendus. Si vous travaillez avec un [bureau d'études](/ia-pour/bureau-etudes/), les mêmes règles de partage des plans valent des deux côtés. L'[audit d'une ou deux journées](/#audit) écrit la charte que demande l'Ordre.

## Questions fréquentes

### Un architecte peut-il utiliser l'IA pour un dossier de permis ?
Oui, pour rédiger un premier jet de la notice ou résumer le PLU. Les plans, le parti et la signature restent les vôtres, et vous en répondez.

### Peut-on envoyer les plans d'un client dans un outil d'IA ?
Vérifiez d'abord que votre contrat le permet, comme le demande l'Ordre. Choisissez ensuite un outil qui ne réutilise pas les données.

### Qui est responsable si une image générée ressemble à un projet existant ?
L'architecte qui la diffuse. L'Ordre conseille de garder les instructions données à l'outil et de vérifier les ressemblances avant toute diffusion.
