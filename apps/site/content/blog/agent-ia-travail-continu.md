---
titre: "Un agent IA peut-il travailler seul sur un projet, en continu ?"
description: "Depuis octobre, des agents IA travaillent chaque jour sur mes projets. Ce qu'ils font bien, ce qui a échoué avant, et quel sujet confier dans une PME."
date: 2026-12-03
auteur: tom
tags: [agents, methode]
source:
  - https://x.com/TomAndrieu96707/status/2111420499053994386
  - https://x.com/TomAndrieu96707/status/2118858945280520405
  - https://tomandrieu.com/blog/olympus-ai-agents-dashboard/
brouillon: true
---

Oui, sur un objectif précis qui se mesure. Depuis octobre 2026, des agents IA travaillent chaque jour sur mes projets. Ils lisent les erreurs d'une application, mesurent la vitesse d'un site, et proposent des corrections que je relis. Ça marche quand l'objectif se mesure et qu'un humain valide. Sans ces deux conditions, j'ai vu l'agent tourner à vide.

## Comment je m'en sers aujourd'hui

Je crée un projet par sujet, avec un objectif clair et l'accès aux données qui le mesurent. L'agent y revient chaque jour, seul.

Le premier projet a pour objectif « une application sans bug ». Chaque jour, l'agent lit les erreurs remontées par l'application. Il ferme celles qui ne reviennent plus. Pour les autres, il prépare une correction que je relis avant qu'elle parte.

Le deuxième vise la vitesse du site. L'agent mesure les temps de chargement avec les outils publics de Google et nos propres statistiques. Il améliore ce qu'il peut, un peu chaque jour. Il vérifie aussi que les changements de la veille n'ont rien ralenti.

J'ai ensuite ouvert un projet par sujet important : le référencement, le nombre de contributions des utilisateurs. L'idée m'est venue d'un post de Felix Rieseberg, qui travaillait déjà de cette façon.

## Ce qu'une journée de travail peut donner

En novembre, j'ai confié à l'IA la chaîne de vérifications automatiques qui tourne avant chaque mise en ligne d'un de mes projets. Elle prenait trop de temps.

J'ai fait lire à l'agent les 600 derniers passages de cette chaîne pour établir des statistiques. Il a trouvé où ça bloquait : certains tests trop longs et une file d'attente unique pour tout le monde. En une journée de travail avec lui, une modification passait de 45 minutes d'attente à environ 10. Une mise en ligne partait en 27 minutes au lieu de 70 à 96.

Ensuite, j'ai créé un projet dédié avec une tâche planifiée chaque semaine. L'agent relit les derniers passages, cherche d'autres pistes et surveille les nouveautés du marché. Quand je vois passer une idée utile, je la lui envoie.

Ces chiffres valent pour une machine et un projet précis. Ils montrent surtout qu'un agent sait lire beaucoup de données répétitives et en tirer des pistes concrètes.

## Une part de mécanique, une part d'essais

Sur chaque sujet, une bonne partie du travail est mécanique : lire des données, suivre un parcours d'utilisateur, améliorer petit à petit. L'agent le fait sans se lasser.

Il y a aussi une part d'essais. L'agent peut tester deux versions d'une page et mesurer laquelle marche le mieux. Il cherche des idées sur internet. S'il veut tester quelque chose de nouveau, il me demande l'accès à un autre outil.

Prenez une PME de services qui veut répondre plus vite aux demandes de devis. La partie mécanique : relever chaque semaine le délai de réponse et les demandes restées sans suite. La partie essais : tester deux formulations de relance et voir laquelle obtient plus de réponses. La décision d'envoyer reste au dirigeant.

## Ce qui n'a pas marché avant

Début 2026, j'ai essayé un système plus ambitieux, avec sept agents qui se passaient les tâches entre eux. Il créait beaucoup de tâches et en terminait peu.

J'avais environ 50 tâches créées par heure, avec un taux d'échec d'environ 40 % ([bilan publié en février 2026](https://tomandrieu.com/blog/olympus-ai-agents-dashboard/)). Au final, la moitié des tâches servaient à rattraper les précédentes. Certains réveils programmés des agents sautaient sans prévenir. C'était devenu invivable et inutile, j'ai arrêté.

J'en ai tiré une règle : on mesure ce qui est terminé et utile, jamais ce qui a été lancé. Une liste de tâches qui s'allonge donne une impression d'avancement. Je raconte cette expérience dans [faut-il plusieurs agents IA ou un seul ?](/blog/plusieurs-agents-ia-ou-un-seul/).

## Quel sujet confier dans une PME

Choisissez un sujet avec des données qui arrivent régulièrement et un résultat que vous savez mesurer. Gardez la décision finale.

Quelques sujets s'y prêtent. Le tri des mails entrants, avec un brouillon de réponse. La relance des devis non signés. Le suivi des délais sur les dossiers en cours. Dans chaque cas, l'agent prépare et vous validez. [Un agent qui trie les mails entrants et prépare les réponses](/exemples/tri-mails-entrants/) montre à quoi ça ressemble.

Un agent qui agit seul a aussi besoin de limites : ce qu'il peut envoyer, à quelle fréquence, et comment l'arrêter. [Les garde-fous d'un agent IA](/blog/garde-fous-agent-ia/) détaillent ce que j'ai mis en place après un incident.

## Questions fréquentes

### Quelle différence entre un agent et ChatGPT ?

ChatGPT répond quand vous lui écrivez. Un agent peut agir seul : lire des données, revenir sur un sujet chaque jour, utiliser des outils. Il travaille sans qu'on lui reparle à chaque étape.

### Faut-il savoir programmer pour mettre en place un agent ?

Pour un agent simple dans Claude, non. Pour le brancher sur vos logiciels, il faut quelqu'un qui sache le faire. C'est une partie des [outils sur mesure qu'on fabrique](/#prestations).

### Un agent peut-il envoyer des mails à mes clients tout seul ?

Il peut, mais je ne le conseille pas au début. Commencez par des brouillons que vous relisez. Vous lui donnerez plus de liberté quand vous aurez vu ce qu'il fait.

### Comment savoir si mon entreprise a un sujet qui s'y prête ?

On se pose la question pendant [l'audit d'un ou deux jours](/#audit). Quelles tâches reviennent, avec quelles données ? Et qu'est-ce qu'un agent peut en reprendre ?
