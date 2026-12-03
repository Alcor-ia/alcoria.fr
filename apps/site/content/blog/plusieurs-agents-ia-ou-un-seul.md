---
titre: "Faut-il plusieurs agents IA ou un seul bien piloté ?"
description: "J'ai fait travailler sept agents IA ensemble pendant des semaines, puis j'ai arrêté. Pourquoi un seul agent bien outillé m'a donné de meilleurs résultats."
date: 2026-12-03
auteur: tom
tags: [agents, methode]
source:
  - https://tomandrieu.com/blog/olympus-ai-agents-dashboard/
  - https://tomandrieu.com/blog/un-an-apres-hello-world/
  - https://x.com/TomAndrieu96707/status/2104685238823907708
brouillon: true
---

Commencez par un seul. Début 2026, j'ai fait travailler sept agents IA spécialisés qui se passaient le travail. C'était plus lent et plus difficile à corriger qu'un seul agent bien piloté, équipé des bons outils à chaque étape. J'ai arrêté au bout de quelques semaines. Plusieurs agents ont du sens seulement sur des sujets séparés.

## L'expérience

Entre janvier et mars 2026, j'ai construit une petite équipe de sept agents. Chacun avait son rôle : la recherche, la conception, le développement, les tests, la rédaction. Un agent chef recevait mes demandes et distribuait le travail.

Au début, tout passait par une messagerie. Le chef envoyait les tâches dans des fils de discussion et récupérait les réponses. Très vite, je n'avais plus de vue d'ensemble. Quand un agent devait passer la main à un autre, c'est moi qui faisais l'intermédiaire.

J'ai donc construit un tableau de tâches dédié, avec une base de données. Le chef se réveillait plusieurs fois par jour, lisait la liste, créait des tâches pour les autres. Chaque agent se réveillait à son tour, faisait sa tâche, notait le résultat et se rendormait.

L'idée était séduisante. Des agents qui collaborent et se passent la main, chacun dans son rôle.

## Ce qui a coincé

La coordination coûtait plus cher que le travail. Gérer sept agents qui se parlent demande un effort énorme, et les gains n'étaient pas clairs.

Quand quelque chose ratait, je ne savais pas quel agent avait fait l'erreur, ni à quel passage. Parfois, l'ensemble allait plus lentement qu'un seul agent bien guidé. Le système créait environ 50 tâches par heure, avec un taux d'échec d'environ 40 % ([mon bilan de février 2026](https://tomandrieu.com/blog/olympus-ai-agents-dashboard/)). La moitié des tâches servaient à rattraper les ratés d'avant.

Petit à petit, j'ai arrêté de m'en servir. Les tâches étaient de moins en moins assignées et les agents dormaient. Un seul agent, Claude Code, faisait le travail.

## Le problème de la patate chaude

Un travail qui passe de main en main perd de l'information à chaque passage. C'est vrai pour les agents comme pour les gens.

Ma leçon principale : évitez de faire circuler une patate chaude entre plusieurs agents. Laissez-en un seul la porter du début à la fin, en plusieurs étapes. Donnez-lui les outils et les consignes dont il a besoin à chaque étape.

Prenez un dossier de sinistre dans un cabinet. Une personne le reçoit, une autre l'instruit, une troisième rédige le rapport. À chaque passage, un détail se perd ou se répète. Un seul agent qui suit le dossier du début à la fin, avec une consigne par étape, garde tout le contexte. C'est aussi plus simple à surveiller : quand ça rate, vous savez où regarder.

## Diriger une équipe de robots ?

Je n'ai pas envie de parler à huit robots. Je ne pense pas que l'avenir du travail consiste à devenir le manager d'une équipe d'agents.

Certains outils poussent dans ce sens, avec des tableaux de bord où l'on surveille plusieurs agents à la fois. Pour moi, ça ajoute de la gestion sans ajouter de résultat. Je préfère un agent qui connaît bien le sujet et à qui je parle comme à un collègue.

Pour un dirigeant de PME, c'est rassurant. Vous n'avez pas besoin d'une architecture compliquée pour commencer. Un assistant bien réglé sur une tâche précise suffit.

## Quand plusieurs agents ont du sens

Plusieurs agents marchent bien quand chacun travaille sur un sujet séparé, sans dépendre des autres. C'est ce que je fais aujourd'hui.

J'ai un agent qui surveille les erreurs d'une application, un autre qui s'occupe de la vitesse du site, un autre du référencement. Ils ne se passent rien. Chacun a son objectif, ses données et son compte rendu. Je le raconte dans [un agent IA peut-il travailler seul, en continu ?](/blog/agent-ia-travail-continu/).

Dans une entreprise du bâtiment, ce serait un agent pour les relances de devis et un autre pour le tri des mails. Deux sujets, deux agents, aucune passation. [Un agent qui trie les mails entrants](/exemples/tri-mails-entrants/) en donne un exemple.

## Ce que j'en garde pour plus tard

Mon expérience a laissé quelques règles que j'applique encore :

- commencer petit et n'ajouter une fonction que quand le besoin est prouvé ;
- obliger l'agent à expliquer par écrit pourquoi il bloque ;
- limiter le nombre d'actions possibles par minute ;
- garder un bouton d'arrêt qui ne dépend pas de la bonne volonté de l'agent.

Les deux dernières règles, je les ai apprises à mes dépens. Je raconte l'incident dans [les garde-fous à mettre sur un agent IA](/blog/garde-fous-agent-ia/).

## Questions fréquentes

### Un seul agent peut-il tout faire ?

Pas tout, mais beaucoup plus qu'on ne le croit. Avec des consignes par étape et les bons accès, un seul agent suit un dossier du début à la fin.

### Combien coûte un système à plusieurs agents ?

Chaque agent consomme de l'IA, et la coordination en consomme aussi. Dans mon cas, une bonne partie du travail servait à rattraper des tâches ratées. Un seul agent bien guidé faisait le même travail sans ces rattrapages.

### Par quoi commencer dans ma PME ?

Par un assistant réglé sur une tâche qui revient, comme le rapport ou le devis. Le [coaching IA individuel de 2 h](/formations/coaching-ia-individuel/) permet de le régler sur votre poste. [L'audit](/#audit) sert à choisir la tâche.
