---
titre: "IA pour un plombier chauffagiste : entretiens, dépannages, devis"
description: "Ce que l'IA peut reprendre chez un plombier chauffagiste : attestations d'entretien de chaudière, rappels avant l'hiver, devis de dépannage, appels urgents."
metier: "plombier chauffagiste"
famille: manuel
metier_pluriel: "plombiers chauffagistes"
taille: "1 à 15 personnes"
taches:
  - tache: "Mettre au propre l'attestation d'entretien de chaudière"
    ia: "L'attestation rédigée depuis les mesures et les remarques dictées devant la chaudière, avec les conseils au client"
    reste: "Les mesures, le contrôle du monoxyde de carbone et la signature du technicien"
    donnees: internes
    outil: skill
  - tache: "Relancer les contrats d'entretien avant l'hiver"
    ia: "La liste des entretiens à prévoir, un message de rappel par client et une proposition de tournée par secteur"
    reste: "Le calage des rendez-vous et les clients que vous rappelez vous-même"
    donnees: internes
    outil: agent
  - tache: "Trier les demandes de dépannage"
    ia: "Un résumé de chaque demande, classée par urgence, avec les questions à poser avant de se déplacer"
    reste: "La décision de partir tout de suite ou de caler un créneau"
    donnees: internes
    outil: assistant
  - tache: "Rédiger le devis de dépannage ou de réparation"
    ia: "Le descriptif rédigé depuis la note d'intervention, dans un modèle qui porte déjà les mentions obligatoires"
    reste: "Le diagnostic, les pièces, le prix et l'accord du client avant de commencer"
    donnees: internes
    outil: skill
  - tache: "Préparer le devis de remplacement de chaudière ou de pompe à chaleur"
    ia: "Un devis rédigé en deux options, avec un mot clair au client sur ce qui change pour lui"
    reste: "Le dimensionnement, le choix du matériel et ce que vous dites des aides"
    donnees: internes
    outil: skill
documents:
  - "attestation d'entretien de chaudière"
  - "contrat d'entretien annuel"
  - "devis de dépannage"
  - "devis de remplacement de chaudière ou de pompe à chaleur"
  - "rapport d'intervention"
donnees_sensibles: "Le fichier des contrats d'entretien dit qui habite où, quel matériel est installé et quand la maison est vide. Il ne doit pas aller dans un compte gratuit ou personnel."
cadre:
  - texte: "Entretien annuel des chaudières : attestation remise sous 15 jours (code de l'environnement, articles R224-41-4 à R224-41-9 ; arrêté du 15 septembre 2009)"
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F20760"
    consulte: 2026-12-03
  - texte: "Devis obligatoire pour le dépannage, la réparation et l'entretien dans le bâtiment (arrêté du 24 janvier 2017)"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe"
    consulte: 2026-12-03
ne_pas_faire: "L'IA ne pose pas de diagnostic à partir d'une photo, ne remplit pas une mesure de combustion qu'on ne lui a pas donnée et ne promet pas de montant d'aide à un client."
voisins: [electricien, entreprise-batiment, climatisation-frigoriste]
formation: ia-devis-factures-mails
offres: [agent-ia, outils-sur-mesure]
articles: []
sources:
  - titre: "Service-public.fr, Entretien annuel de la chaudière : quelles règles ?"
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F20760"
    date: 2025-05-19
  - titre: "Service-public.fr, Devis obligatoire : activités concernées"
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe"
    date: 2022-09-09
  - titre: "CAPEB, baromètre Artisanté 2025 : santé et conditions de travail des artisans du BTP"
    url: "https://www.capeb.fr/actualites/barometre-artisante-2025-la-capeb-alerte"
    date: 2026-05-26
questions:
  - "L'IA peut-elle remplir l'attestation d'entretien à ma place ?"
  - "Un client m'envoie une photo de fuite : l'IA peut-elle dire ce que c'est ?"
  - "Peut-on mettre mon fichier de contrats d'entretien dans ChatGPT ?"
faits: ["base:audit-methode-gabriel", "base:confidentialite", "base:formation-initiale"]
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un plombier chauffagiste, l'IA peut mettre au propre l'attestation d'entretien de chaudière. Elle prépare les rappels de contrats avant l'hiver. Elle trie aussi les messages de dépannage arrivés pendant que vous étiez sous un évier. Les mesures, le diagnostic et le prix restent à vous.

## Ce que l'IA peut reprendre chez un plombier chauffagiste

Elle reprend surtout la paperasse de la saison de chauffe. À l'automne, tout le monde veut son entretien et les premières pannes tombent. Le reste de l'année, ce sont les fuites, les chauffe-eau et les remplacements.

Le client doit recevoir son attestation d'entretien dans les 15 jours après la visite. Elle porte le rendement, les émissions et des conseils d'usage ([service-public.fr](https://www.service-public.gouv.fr/particuliers/vosdroits/F20760)). Devant la chaudière, vous dictez vos relevés et vos remarques : « vase d'expansion à regonfler, conduit à surveiller ». L'outil rédige l'attestation dans votre modèle. Vous relisez les chiffres avant qu'elle parte.

En août, l'outil lit votre fichier de contrats et sort les entretiens à refaire. Il prépare un message par client et les groupe par commune, pour que les tournées tiennent. Les clients âgés que vous préférez appeler, vous les gardez.

Un SMS montre un raccord qui goutte, un vocal paniqué suit, puis un mail d'agence immobilière. L'outil résume chaque demande et la classe par urgence. Il propose les questions à poser avant de partir, comme l'emplacement du robinet d'arrêt ou l'âge du ballon.

Pour un remplacement de chaudière, il rédige le devis en deux options, d'après vos notes et les fiches techniques. Il ajoute un paragraphe simple sur ce qui change pour le client : la place, le bruit, l'entretien.

## Ce qui ne doit pas sortir de l'entreprise

Votre fichier d'entretiens contient l'adresse, le matériel installé, parfois le code d'accès ou la période où la maison est vide. Il ne se colle pas dans un ChatGPT gratuit, qui peut conserver ce que vous y tapez. Il passe par un outil payant sous contrat, ou installé sur votre poste.

Le devis de dépannage suit l'arrêté du 24 janvier 2017, rappelé sur [service-public.fr](https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe). Mettez les mentions obligatoires dans votre modèle plutôt que de compter sur l'IA pour s'en souvenir.

## Ce qu'elle fait mal

Elle ne sent pas l'odeur de gaz et n'entend pas le brûleur qui claque. Sur une photo, elle peut confondre condensation et raccord fendu. Les aides du mois lui échappent, et un montant faux dans un devis vous engage. Si vous lui donnez l'attestation de l'an dernier, l'outil peut en recopier une mesure. Les valeurs se tapent le jour même.

## Par où commencer

Commencez par les attestations : elles tombent toutes à l'automne et se ressemblent d'une chaudière à l'autre.

Au premier rendez-vous, vous nous dites ce que vous pensez de l'IA. Nous vous expliquons comment travaille une entreprise où des agents d'IA préparent la paperasse. Puis nous venons à deux, et passons du temps avec vos techniciens et le bureau. Nous ne leur imposons rien au nom du rendement. Pour nous, une tâche plus rapide mais plus pénible pour le technicien est une mauvaise solution. Le détail est sur la page [Comment se passe l'audit](/audit/).

Après l'audit, nous construisons avec vous. Après l'essai, nous redemandons au technicien le temps passé sur une attestation, et ce qu'il en pense. La [formation devis, factures et relances](/formations/ia-devis-factures-mails/) se fait sur vos propres attestations et devis. Les rappels de contrats avant l'hiver conviennent à [un agent](/agent-ia/), qui lit votre fichier et vous soumet chaque message. Nous branchons l'IA sur vos logiciels, ou les remplaçons par des [outils à vous](/outils-sur-mesure/).

Votre fichier d'entretiens dit où vivent vos clients. Nous décidons avec vous [où il peut aller, et où il reste](/donnees-ia/). Pour les tableaux et les attestations de conformité, voyez la page [électricien](/ia-pour/electricien/).

## Questions fréquentes

### L'IA peut-elle remplir l'attestation d'entretien à ma place ?
Elle met en forme ce que vous avez mesuré. Les valeurs, le contrôle du monoxyde de carbone et la signature restent ceux du technicien.

### Un client m'envoie une photo de fuite : l'IA peut-elle dire ce que c'est ?
Elle propose des pistes et les questions à poser, mais se trompe souvent sur photo. Le diagnostic se fait sur place.

### Peut-on mettre mon fichier de contrats d'entretien dans ChatGPT ?
Pas dans la version gratuite. Ce fichier dit où vivent vos clients et quand ils s'absentent. Gardez-le dans votre logiciel ou dans un outil sous contrat.
