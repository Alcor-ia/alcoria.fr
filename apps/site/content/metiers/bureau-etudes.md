---
titre: "IA pour un bureau d'études : CCTP, mémoires et comptes rendus"
description: "Ce que l'IA peut préparer dans un bureau d'études techniques, du CCTP au mémoire technique, et ce qui ne doit jamais partir dans un outil en ligne."
metier: "bureau d'études techniques"
famille: dossier
metier_pluriel: "bureaux d'études techniques"
taille: "5 à 40 personnes"
taches:
  - tache: "Adapter un CCTP de lot à un nouveau projet"
    aujourdhui: "Copie du CCTP d'une opération proche, puis recherche à la main des articles à changer"
    ia: "La liste des articles qui contredisent le programme ou les choix de l'APD, avec une proposition de rédaction"
    reste: "Le choix technique, la référence aux normes et la validation par le chef de projet"
    donnees: internes
    outil: skill
  - tache: "Écrire le mémoire technique d'une réponse à appel d'offres"
    aujourdhui: "Un mémoire type recollé, réécrit la veille de la remise"
    ia: "Un premier jet qui suit le règlement de consultation, critère par critère, à partir de vos références"
    reste: "La méthodologie propre à l'opération, les moyens réels et les noms de l'équipe"
    donnees: internes
    outil: skill
  - tache: "Rédiger le compte rendu de réunion de chantier ou de synthèse"
    aujourdhui: "Notes prises en réunion, mises au propre le lendemain"
    ia: "Un compte rendu au format du bureau, avec les actions par lot et par intervenant"
    reste: "La relecture et la diffusion sous votre nom"
    donnees: internes
    outil: assistant
  - tache: "Analyser les devis des entreprises en phase VISA ou ACT"
    aujourdhui: "Lecture ligne à ligne, tableau comparatif dans Excel"
    ia: "Un tableau qui aligne les postes, signale les oublis et les écarts de quantités"
    reste: "L'avis rendu au maître d'ouvrage"
    donnees: internes
    outil: skill
  - tache: "Relire une note de calcul avant envoi"
    aujourdhui: "Relecture par un collègue quand il a le temps"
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
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Dans un bureau d'études, l'IA prépare surtout des textes. Elle repère dans un CCTP recopié les articles qui ne collent plus au projet. Elle écrit le premier jet d'un mémoire technique en suivant le règlement de consultation. Les calculs, le dimensionnement et la signature restent à l'ingénieur, comme la responsabilité décennale qui va avec.

## Ce que l'IA peut reprendre chez un bureau d'études techniques

**Le CCTP repris d'une autre opération.** C'est le document que tout le monde copie. Un CCTP de lot CVC repart souvent de l'opération précédente, avec ses chaudières qui n'existent plus dans le nouveau programme. Une [offre d'ingénieur fluides à Marseille](https://candidat.francetravail.fr/offres/recherche/detail/5349525) place cette rédaction au cœur du poste. L'IA compare le CCTP au programme et à l'APD, puis liste les articles à reprendre. L'ingénieur tranche.

**Le mémoire technique.** Pour une réponse à un marché public, l'outil lit le règlement de consultation et bâtit le plan sur ses critères. Il reprend vos références et vos moyens déjà décrits. La méthodologie propre au site, les contraintes d'accès ou de phasage, c'est à vous de les écrire.

**Le compte rendu de réunion.** Après une réunion de synthèse, l'IA remet vos notes au format du bureau, avec les actions classées par lot et par entreprise. Vous relisez avant la diffusion.

**L'analyse des devis.** En phase VISA ou ACT, elle aligne les postes de trois entreprises et signale un poste absent ou une quantité qui s'écarte du métré.

## Ce qui ne doit pas sortir du bureau

Un rapport d'incident, une note de conception ou un plan de réseau n'ont rien à faire dans un compte gratuit. [Techniques de l'Ingénieur](https://www.techniques-ingenieur.fr/actualite/articles/quand-les-ingenieurs-automatisent-leur-travail-sans-le-dire-161507/) les cite en exemple de ce qu'on ne confie pas à un service public d'IA, le 21 septembre 2026. L'article reprend aussi l'étude ADESATT. Parmi les ingénieurs qui utilisent l'IA, 39 % disent que leur hiérarchie le sait. Et 57 % n'ont aucun cadre dans leur entreprise.

Le [manifeste de Syntec-Ingénierie](https://www.syntec-ingenierie.fr/app/uploads/2025/10/SYNTEC-INGENIERIE_MANIFESTE-IA.pdf) d'octobre 2025 engage la branche sur la confidentialité des données confiées et une supervision humaine qualifiée. Pour un bureau de quinze personnes, cela se traduit simplement. On liste les marchés qui portent une clause de confidentialité. Leurs pièces restent sur un outil hébergé en Europe, voire installé au bureau.

## Ce qu'elle fait mal

Elle calcule mal et avec aplomb. Une perte de charge ou une section de câble sortie d'un assistant généraliste ne vaut rien sans contre-calcul. La note de calcul reste dans vos logiciels métier.

Elle cite des normes approximatives. Elle peut renvoyer à un DTU remplacé ou à un article d'Eurocode qui n'existe pas. Chaque référence se vérifie dans la version en vigueur.

Elle ne voit pas le site. Un CCTP propre sur le papier peut ignorer une gaine trop étroite ou une toiture inaccessible. Le diagnostic sur place reste le vôtre, et le [devoir de conseil du maître d'œuvre](https://qualiteconstruction.com/wp-content/uploads/2024/05/Plaquette-Responsabilites-Maitrise-Oeuvre-AQC.pdf) aussi.

## Par où commencer

Prenez un livrable que le bureau produit chaque semaine, le compte rendu ou le CCTP d'un lot. L'[exemple de skill qui met les rapports au même format](/exemples/skill-rapports-meme-format/) montre l'outil qu'on peut construire. La [formation pour rédiger vos rapports avec l'IA](/formations/ia-redaction-rapports/) se fait sur vos propres pièces, avec huit personnes au plus. Si vos techniciens écrivent déjà des scripts, la [formation Claude Code](/formations/claude-code-profils-techniques/) leur parle davantage. L'[audit sur place](/#audit) commence par recenser ce que vos ingénieurs font déjà avec l'IA.

## Questions fréquentes

### L'IA peut-elle faire une note de calcul ?
Elle peut relire la forme d'une note : hypothèses manquantes, unités, renvois. Le calcul se fait et se vérifie dans vos logiciels, par l'ingénieur qui signe.

### Peut-on mettre les plans d'un client dans ChatGPT ?
Pas dans un compte gratuit ou personnel. Regardez d'abord le contrat du maître d'ouvrage, puis choisissez un outil qui ne réutilise pas les saisies.

### L'IA connaît-elle les DTU et les Eurocodes ?
Elle en connaît des morceaux, parfois périmés. Pour qu'elle cite juste, il faut lui donner vos textes de référence et vérifier chaque renvoi.

### Nos ingénieurs utilisent déjà ChatGPT. Que faire ?
Ne l'interdisez pas sans proposer mieux. Faites l'inventaire des usages, fixez ce qui peut sortir, puis donnez à l'équipe un outil commun.
