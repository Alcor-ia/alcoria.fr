---
titre: "IA pour un bureau d'études : CCTP, mémoires et comptes rendus"
description: "Ce que l'IA peut préparer dans un bureau d'études techniques, du CCTP au mémoire technique, et ce qui ne doit jamais partir dans un outil en ligne."
metier: "bureau d'études techniques"
famille: dossier
metier_pluriel: "bureaux d'études techniques"
taille: "5 à 40 personnes"
taches:
  - tache: "Adapter un CCTP de lot à un nouveau projet"
    ia: "La liste des articles qui contredisent le programme ou les choix de l'APD, avec une proposition de rédaction"
    reste: "Le choix technique, la référence aux normes et la validation par le chef de projet"
    donnees: internes
    outil: skill
  - tache: "Écrire le mémoire technique d'une réponse à appel d'offres"
    ia: "Un premier jet qui suit le règlement de consultation, critère par critère, à partir de vos références"
    reste: "La méthodologie propre à l'opération, les moyens réels et les noms de l'équipe"
    donnees: internes
    outil: skill
  - tache: "Rédiger le compte rendu de réunion de chantier ou de synthèse"
    ia: "Un compte rendu au format du bureau, avec les actions par lot et par intervenant"
    reste: "La relecture et la diffusion sous votre nom"
    donnees: internes
    outil: assistant
  - tache: "Analyser les devis des entreprises en phase VISA ou ACT"
    ia: "Un tableau qui aligne les postes, signale les oublis et les écarts de quantités"
    reste: "L'avis rendu au maître d'ouvrage"
    donnees: internes
    outil: skill
  - tache: "Relire une note de calcul avant envoi"
    ia: "Une relecture de forme : hypothèses manquantes, unités incohérentes, renvois cassés"
    reste: "Le calcul lui-même et sa vérification par l'ingénieur qui signe"
    donnees: sensibles
    outil: formation
documents:
  - "CCTP par lot"
  - "note de calcul"
  - "mémoire technique de réponse à appel d'offres"
  - "compte rendu de réunion de chantier"
  - "rapport d'analyse des offres"
  - "rapport de diagnostic d'installation existante"
donnees_sensibles: "Les plans, notes de calcul et rapports d'incident d'un maître d'ouvrage sont souvent couverts par une clause de confidentialité. Un outil gratuit qui réutilise les saisies peut les exposer, et le bureau en répond."
cadre:
  - texte: "Code de la commande publique, articles R2431-8 à R2431-18 : éléments de mission de maîtrise d'œuvre (APS, APD, PRO, ACT, VISA, DET, AOR)"
    url: "https://www.code-commande-publique.com/articles-r2431-8-a-r2431-18/"
    consulte: 2026-12-03
  - texte: "Syntec-Ingénierie, manifeste sur l'IA dans l'ingénierie (supervision humaine qualifiée, confidentialité des données confiées)"
    url: "https://www.syntec-ingenierie.fr/app/uploads/2025/10/SYNTEC-INGENIERIE_MANIFESTE-IA.pdf"
    consulte: 2026-12-03
  - texte: "AQC, responsabilités de la maîtrise d'œuvre : décennale et devoir de conseil"
    url: "https://qualiteconstruction.com/wp-content/uploads/2024/05/Plaquette-Responsabilites-Maitrise-Oeuvre-AQC.pdf"
    consulte: 2026-12-03
ne_pas_faire: "Dimensionner un ouvrage, produire une note de calcul que personne ne refait, ou citer une norme sans que l'ingénieur ait vérifié la version en vigueur."
voisins: [economiste-construction, maitre-oeuvre, architecte]
formation: ia-redaction-rapports
offres: [outils-sur-mesure, demo/outil]
exemple: skill-rapports-meme-format
articles: []
sources:
  - titre: "Syntec-Ingénierie, manifeste de l'ingénierie sur l'intelligence artificielle"
    url: "https://www.syntec-ingenierie.fr/app/uploads/2025/10/SYNTEC-INGENIERIE_MANIFESTE-IA.pdf"
    date: 2025-10-01
  - titre: "Techniques de l'Ingénieur, quand les ingénieurs automatisent leur travail sans le dire (enquêtes IESF, Cinov, ADESATT)"
    url: "https://www.techniques-ingenieur.fr/actualite/articles/quand-les-ingenieurs-automatisent-leur-travail-sans-le-dire-161507/"
    date: 2026-09-21
  - titre: "France Travail, offre d'ingénieur fluides en maîtrise d'œuvre à Marseille (missions : études jusqu'au DCE, rédaction des CCTP, visas)"
    url: "https://candidat.francetravail.fr/offres/recherche/detail/5349525"
    date: 2025-04-17
  - titre: "AQC, plaquette sur les responsabilités de la maîtrise d'œuvre"
    url: "https://qualiteconstruction.com/wp-content/uploads/2024/05/Plaquette-Responsabilites-Maitrise-Oeuvre-AQC.pdf"
    date: 2017-10-01
questions:
  - "L'IA peut-elle faire une note de calcul ?"
  - "Peut-on mettre les plans d'un client dans ChatGPT ?"
  - "L'IA connaît-elle les DTU et les Eurocodes ?"
  - "Nos ingénieurs utilisent déjà ChatGPT. Que faire ?"
faits: ["base:audit-approche-tom", "base:premiere-conversation-gabriel", "base:metiers-connus-gabriel", "base:outils-iterer-tom"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un bureau d'études, l'IA prépare surtout des textes. Elle repère dans un CCTP recopié les articles qui ne collent plus au projet. Elle écrit le premier jet d'un mémoire technique sur les critères du règlement de consultation. Les calculs, le dimensionnement et la signature restent à l'ingénieur, avec sa responsabilité décennale.

## Ce que l'IA peut reprendre chez un bureau d'études techniques

Elle reprend les pièces écrites qui repartent d'une opération précédente. Un CCTP de lot CVC garde souvent les chaudières d'un ancien programme. Une [offre d'ingénieur fluides à Marseille](https://candidat.francetravail.fr/offres/recherche/detail/5349525) place cette rédaction au cœur du poste. L'IA compare le CCTP au programme et à l'APD, puis liste les articles à reprendre. L'ingénieur tranche.

Pour le mémoire technique d'un marché public, l'outil lit le règlement de consultation et bâtit le plan sur ses critères. Il reprend vos références et vos moyens déjà décrits. La méthodologie propre au site, les contraintes d'accès ou de phasage, c'est à vous de les écrire.

Après une réunion de synthèse, l'IA remet vos notes au format du bureau. Elle classe les actions par lot et par entreprise. En phase VISA ou ACT, elle aligne les postes de trois entreprises. Elle signale un poste absent ou une quantité qui s'écarte du métré.

## Ce qui ne doit pas sortir du bureau

Les rapports d'incident, les notes de conception et les plans de réseau restent au bureau. [Techniques de l'Ingénieur](https://www.techniques-ingenieur.fr/actualite/articles/quand-les-ingenieurs-automatisent-leur-travail-sans-le-dire-161507/) les citait en exemple le 21 septembre 2026, d'après l'étude ADESATT. Parmi les ingénieurs qui utilisent l'IA, 39 % disent que leur hiérarchie le sait. Et 57 % n'ont aucun cadre dans leur entreprise.

Le [manifeste de Syntec-Ingénierie](https://www.syntec-ingenierie.fr/app/uploads/2025/10/SYNTEC-INGENIERIE_MANIFESTE-IA.pdf) d'octobre 2025 engage la branche sur la confidentialité des données confiées. Il demande aussi une supervision humaine qualifiée. Dans un bureau de quinze personnes, listez les marchés qui portent une clause de confidentialité. Leurs pièces restent sur un outil hébergé en Europe, voire installé au bureau.

## Ce qu'elle fait mal

Elle calcule mal, et avec aplomb. Une perte de charge sortie d'un assistant généraliste ne vaut rien sans contre-calcul dans vos logiciels métier.

Ses renvois aux normes sont approximatifs : un DTU remplacé, un article d'Eurocode qui n'existe pas. Chaque référence se vérifie dans la version en vigueur.

Surtout, l'outil ne voit pas le site. Un CCTP propre sur le papier peut ignorer une gaine trop étroite ou une toiture inaccessible. Le diagnostic sur place reste le vôtre, comme le [devoir de conseil du maître d'œuvre](https://qualiteconstruction.com/wp-content/uploads/2024/05/Plaquette-Responsabilites-Maitrise-Oeuvre-AQC.pdf).

## Par où commencer

Prenez un livrable que le bureau produit chaque semaine, le compte rendu ou le CCTP d'un lot.

Lors du premier rendez-vous, vous nous dites ce que vous pensez de l'IA au bureau. Nous vous expliquons comment travaille une entreprise où des agents d'IA préparent une partie des pièces écrites. Nous prenons nos exemples chez vous, comme le CCTP ou le mémoire technique.

Nous passons ensuite du temps avec vos chargés d'affaires, à deux, dans vos locaux. Chacun nous montre son travail, par exemple les allers-retours entre le CCTP, le programme et l'APD. Le [déroulé de l'audit](/audit/) est sur sa page.

Après l'audit, nous construisons avec vous, et vous essayez l'outil sur un CCTP en cours. Un format de rapport tient dans un skill, que chacun fabrique pendant la [formation à la rédaction de rapports](/formations/ia-redaction-rapports/). L'[exemple de skill qui met les rapports au même format](/exemples/skill-rapports-meme-format/) en montre un. Pour aller plus loin, nous fabriquons un [outil sur mesure](/outils-sur-mesure/), branché sur vos logiciels métier. [La démo d'un éditeur de rapports](/demo/outil/) donne une idée du résultat.

Pour les marchés à clause de confidentialité, nous décidons avec vous de [ce qui peut partir en ligne](/donnees-ia/).

## Questions fréquentes

### L'IA peut-elle faire une note de calcul ?
Elle peut en relire la forme : hypothèses manquantes, unités, renvois. Le calcul se fait et se vérifie dans vos logiciels, par l'ingénieur qui signe.

### Peut-on mettre les plans d'un client dans ChatGPT ?
Regardez d'abord le contrat du maître d'ouvrage. Ensuite, prenez un outil qui ne réutilise pas les saisies, jamais un compte gratuit.

### L'IA connaît-elle les DTU et les Eurocodes ?
Par morceaux, parfois périmés. Pour qu'elle cite juste, donnez-lui vos textes de référence et vérifiez chaque renvoi.

### Nos ingénieurs utilisent déjà ChatGPT. Que faire ?
Demandez-leur d'abord à quoi ils s'en servent. Fixez ensuite ce qui peut sortir du bureau, et donnez à l'équipe un outil commun.
