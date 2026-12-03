---
titre: "IA pour un plombier chauffagiste : entretiens, dépannages, devis"
description: "Ce que l'IA peut reprendre chez un plombier chauffagiste : attestations d'entretien de chaudière, rappels avant l'hiver, devis de dépannage, appels urgents."
metier: "plombier chauffagiste"
famille: manuel
metier_pluriel: "plombiers chauffagistes"
taille: "1 à 15 personnes"
taches:
  - tache: "Mettre au propre l'attestation d'entretien de chaudière"
    aujourdhui: "Remplie sur un carnet à souches ou une tablette, parfois retapée au bureau pour l'envoyer par mail"
    ia: "L'attestation rédigée depuis les mesures et les remarques dictées devant la chaudière, avec les conseils au client"
    reste: "Les mesures, le contrôle du monoxyde de carbone et la signature du technicien"
    donnees: internes
    outil: skill
  - tache: "Relancer les contrats d'entretien avant l'hiver"
    aujourdhui: "On reprend le fichier des clients de l'an dernier et on appelle, souvent quand les appels de panne ont déjà commencé"
    ia: "La liste des entretiens à prévoir, un message de rappel par client et une proposition de tournée par secteur"
    reste: "Le calage des rendez-vous et les clients qu'on rappelle soi-même"
    donnees: internes
    outil: agent
  - tache: "Trier les demandes de dépannage"
    aujourdhui: "Messages vocaux, SMS avec photo de fuite et mails, lus entre deux interventions"
    ia: "Un résumé de chaque demande, classée par urgence, avec les questions à poser avant de se déplacer"
    reste: "La décision de partir tout de suite ou de caler un créneau"
    donnees: internes
    outil: assistant
  - tache: "Rédiger le devis de dépannage ou de réparation"
    aujourdhui: "Écrit sur place à la main ou tapé le soir, avec le risque d'oublier une mention"
    ia: "Le descriptif rédigé depuis la note d'intervention, dans un modèle qui porte déjà les mentions obligatoires"
    reste: "Le diagnostic, les pièces, le prix et l'accord du client avant de commencer"
    donnees: internes
    outil: skill
  - tache: "Préparer le devis de remplacement de chaudière ou de pompe à chaleur"
    aujourdhui: "Comparaison de plusieurs matériels, fiches techniques à recopier, explication des aides au téléphone"
    ia: "Un devis rédigé en deux options, avec un mot clair au client sur ce qui change pour lui"
    reste: "Le dimensionnement, le choix du matériel et ce qu'on dit des aides"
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
exemple: devis-note-vocale-chantier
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
auteur: tom
verifie: false
date: 2026-12-03
brouillon: true
---

Chez un plombier chauffagiste, l'IA peut mettre au propre l'attestation d'entretien de chaudière et préparer les rappels de contrats avant l'hiver. Elle trie aussi les messages de dépannage arrivés pendant que vous étiez sous un évier. Les mesures, le diagnostic et le prix restent à vous. Elle écrit, vous signez.

## Ce que l'IA peut reprendre chez un plombier chauffagiste

L'année d'un chauffagiste a deux saisons. À l'automne, tout le monde veut son entretien et les premières pannes tombent. Le reste de l'année, ce sont les fuites, les chauffe-eau et les chantiers de remplacement.

Prenons l'attestation d'entretien. Le client doit la recevoir dans les 15 jours après la visite. Elle porte le rendement, les émissions et des conseils d'usage ([service-public.fr](https://www.service-public.gouv.fr/particuliers/vosdroits/F20760)). Devant la chaudière, vous dictez vos relevés et vos remarques : « vase d'expansion à regonfler, conduit à surveiller ». L'outil rédige l'attestation dans votre modèle et la prépare pour l'envoi. Vous relisez les chiffres avant qu'elle parte.

Viennent ensuite les rappels de contrats. En août, un agent lit votre fichier, sort les entretiens de l'année à refaire et prépare un message par client. Il les groupe par commune pour que les tournées tiennent la route. Les clients âgés que vous préférez appeler, vous les gardez.

Le tri des demandes de dépannage fait gagner des allers-retours. Un SMS avec la photo d'un raccord qui goutte, un vocal paniqué, un mail d'agence immobilière : l'assistant résume chaque demande et la classe. Il propose les questions à poser avant de partir, comme l'emplacement du robinet d'arrêt ou l'âge du ballon.

Dernier cas, le devis de remplacement de chaudière. L'outil rédige deux options à partir de vos notes et des fiches techniques. Il ajoute un paragraphe simple sur ce qui change pour le client : place, bruit, entretien.

## Ce qui ne doit pas sortir de l'entreprise

Votre fichier d'entretiens est le cœur de l'entreprise. Il contient l'adresse, le matériel installé, parfois le code d'accès ou la période où la maison est vide. Ce fichier ne se colle pas dans un ChatGPT gratuit, qui peut conserver ce qu'on y tape. Il passe par un outil payant sous contrat, ou installé sur votre poste.

Le devis de dépannage suit l'arrêté du 24 janvier 2017, rappelé sur [service-public.fr](https://entreprendre.service-public.gouv.fr/vosdroits/F31144?profil=societe). Mettez les mentions dans le modèle une fois. L'IA ne les invente pas à chaque devis.

## Ce qu'elle fait mal

Elle ne sent pas l'odeur de gaz et n'entend pas le brûleur qui claque. Sur une photo de fuite, elle peut se tromper avec aplomb et confondre condensation et raccord fendu. Elle ne connaît pas les aides du mois : les montants et les conditions bougent souvent, et un chiffre faux dans un devis vous engage. Sur une attestation, elle peut recopier une mesure de l'an dernier si on lui donne l'ancien document. Les valeurs se tapent du jour, et se relisent.

## Par où commencer

Commencez par les attestations : elles tombent toutes à l'automne et se ressemblent d'une chaudière à l'autre. La [formation devis, factures et mails](/formations/ia-devis-factures-mails/) travaille sur vos propres modèles. Pour les devis, voyez [l'outil qui part d'une note vocale](/exemples/devis-note-vocale-chantier/). Pour les messages de dépannage, [le tri des mails entrants](/exemples/tri-mails-entrants/) montre le principe. L'audit dit dans quel ordre avancer.

## Questions fréquentes

### L'IA peut-elle remplir l'attestation d'entretien à ma place ?
Elle met en forme ce que vous avez mesuré et constaté. Les valeurs, le contrôle du monoxyde de carbone et la signature restent ceux du technicien.

### Un client m'envoie une photo de fuite : l'IA peut-elle dire ce que c'est ?
Elle peut proposer des pistes et les questions à poser. Elle se trompe souvent sur une photo : le diagnostic se fait sur place.

### Peut-on mettre mon fichier de contrats d'entretien dans ChatGPT ?
Pas dans un compte gratuit ou personnel. Il contient les adresses et les habitudes de vos clients. Gardez-le dans votre logiciel ou un outil sous contrat.
