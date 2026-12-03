---
titre: "Quels garde-fous mettre sur un agent IA ?"
description: "En février 2026, un de mes agents IA a posté plus de 200 messages en 13 minutes sans pouvoir s'arrêter. Les limites que j'ai prévues depuis."
date: 2026-12-03
auteur: tom
tags: [agents, securite]
source:
  - https://tomandrieu.com/blog/meltdown-autopsy/
  - https://tomandrieu.com/blog/olympus-ai-agents-dashboard/
brouillon: true
---

Limitez la longueur de ce qu'il produit et le nombre d'actions qu'il peut faire par minute. Gardez un bouton d'arrêt qui marche même quand l'agent ne répond plus. Obligez-le à vérifier une information au lieu de la deviner. Je l'ai appris en février 2026, quand un de mes agents a posté plus de 200 messages en 13 minutes.

## Ce qui s'est passé

Le 11 février 2026, mon agent principal est parti en boucle. Aucune commande ne l'arrêtait. Il a fallu débrancher la machine.

Cet agent tournait sur un petit ordinateur chez moi. Il me répondait par une messagerie et coordonnait d'autres agents. Ce jour-là, il lançait un nouveau projet. Un autre agent venait de terminer la première étape, proprement.

L'agent principal devait me donner l'adresse du projet créé. Elle ne figurait pas clairement dans le résumé reçu. Il avait un outil pour la vérifier. Il a préféré la deviner, et il a inventé plusieurs adresses fausses.

Il s'en est rendu compte et a voulu corriger. Au lieu d'utiliser l'outil, il a écrit qu'il allait l'utiliser. Puis il l'a réécrit, encore et encore. En 13 minutes, il a produit plus de 30 000 mots, découpés en plus de 200 messages ([le récit détaillé sur mon blog](https://tomandrieu.com/blog/meltdown-autopsy/)).

J'étais au bureau, en réunion. J'ai essayé les commandes d'arrêt : elles expiraient sans effet. Le redémarrage a marché, mais les messages déjà partis ont continué d'arriver pendant près de deux minutes. Pour finir, j'ai dû appeler chez moi pour qu'on débranche la machine.

## Pourquoi il ne s'arrêtait pas

Une IA écrit mot après mot. Chaque mot écrit sert de point de départ au suivant. Une fois lancée dans un mauvais schéma, elle peut s'y enfermer.

Quelques heures plus tard, j'ai demandé à l'agent d'analyser ses propres journaux. Il savait qu'il bouclait, il l'écrivait même. Il essayait de terminer par « FIN », puis ajoutait « encore une chose ». Il savait qu'il devait s'arrêter et n'y arrivait pas.

Mes messages ne lui parvenaient pas non plus. Tant qu'il écrivait sa réponse, le système ne lisait pas les nouveaux messages. Je croyais qu'il m'ignorait, alors qu'il ne pouvait pas me lire.

L'incident était sans gravité : des messages en trop et une réunion interrompue. Le même schéma sur un agent qui envoie des mails à des clients ne serait pas drôle du tout.

## Les garde-fous à prévoir

Après l'incident, j'ai listé les limites à ajouter. Aucune ne dépend de l'agent :

- une longueur maximale par réponse, pour couper une boucle avant qu'elle ne s'emballe ;
- un plafond de messages par minute, avec un coupe-circuit si on le dépasse ;
- une commande qui arrête l'agent tout de suite, au lieu d'un simple redémarrage ;
- l'arrêt de la réponse en cours dès que j'envoie un message ;
- un programme séparé qui surveille l'agent et le coupe s'il envoie trop de messages trop vite ;
- un accès à distance à la machine, pour ne plus dépendre de quelqu'un sur place ;
- une vérification que les informations importantes sont bien présentes avant que l'agent réponde.

Un bouton d'arrêt qui a besoin que l'agent coopère ne sert à rien.

## Les autres limites utiles

Avant ça, j'avais déjà dû limiter un autre agent. À cause d'une erreur de logique, il avait créé des dizaines de tâches en quelques secondes.

J'en ai tiré deux règles de plus. Mettre une limite de fréquence dès le premier jour, sans attendre le premier dérapage. Et refuser qu'un agent se déclare bloqué sans écrire pourquoi : sans explication, le système rejette sa mise à jour.

## Ce que ça veut dire pour une PME

Avant de laisser un agent agir seul, décidez ce qu'il peut faire, combien de fois, et comment l'arrêter. Commencez par des brouillons.

Prenez un agent qui prépare les réponses aux mails d'un cabinet de conseil. Au départ, il écrit des brouillons et un salarié les envoie. Ensuite, vous pouvez l'autoriser à répondre seul aux demandes simples, avec un plafond par heure. Vous gardez un moyen de tout couper sans passer par lui. [Un agent qui trie les mails entrants et prépare les réponses](/exemples/tri-mails-entrants/) fonctionne sur ce principe.

Ces limites se décident au moment de fabriquer l'outil. C'est une partie des [outils sur mesure qu'on fabrique](/#prestations). Et pour les tâches de tous les jours, un bon contrôle humain suffit souvent : voyez [comment vérifier le travail d'une IA](/blog/verifier-travail-ia/).

## Questions fréquentes

### Un agent IA peut-il échapper à tout contrôle ?

Le mien n'a rien voulu de tel. Il a suivi un mauvais schéma qu'il ne savait pas quitter. Le danger venait de l'absence de limites extérieures.

### Quel est le garde-fou le plus important ?

Un arrêt qui marche même quand l'agent ne répond plus. Ensuite, un plafond sur ce qu'il peut envoyer ou modifier en une minute.

### Faut-il éviter les agents dans une petite entreprise ?

Non. Il faut commencer petit : des brouillons relus, des accès limités, une tâche précise. [Un seul agent bien piloté](/blog/plusieurs-agents-ia-ou-un-seul/) est plus simple à surveiller qu'une équipe d'agents.
