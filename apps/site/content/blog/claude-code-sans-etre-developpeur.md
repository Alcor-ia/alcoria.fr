---
titre: "Claude Code sans être développeur : à quoi ça sert ?"
description: "Claude Code travaille dans un dossier de votre ordinateur : il lit, modifie et range des fichiers. Ce qu'un non-développeur en fait, et les réglages à poser."
date: 2026-12-03
auteur: tom
tags: [claude-code, outils, methode]
source:
  - https://x.com/TomAndrieu96707/status/2115543688344736068
  - https://x.com/TomAndrieu96707/status/2111420499053994386
  - https://x.com/TomAndrieu96707/status/2108543800931152101
  - https://code.claude.com/docs/en/overview
  - https://code.claude.com/docs/en/desktop
brouillon: true
---

À travailler sur vos fichiers sans écrire une ligne de code. Claude Code travaille dans un dossier de votre ordinateur. Il lit les fichiers, les modifie et lance des commandes. L'application de bureau évite le terminal. Un non-développeur s'en sert pour ranger des fichiers, transformer des documents ou fabriquer un petit outil interne.

## Ce que c'est, en clair

Claude Code est la version de Claude qui agit sur vos fichiers, au lieu de seulement vous répondre. Vous lui décrivez le résultat, il fait le travail dans le dossier choisi.

D'après la [présentation officielle de Claude Code](https://code.claude.com/docs/en/overview), consultée le 3 décembre 2026, il tourne dans le terminal, les éditeurs de code, une application de bureau et le navigateur. L'application de bureau l'inclut dans l'onglet Code, sans rien installer d'autre. Elle demande un abonnement Claude payant.

La différence avec Claude dans le navigateur se voit vite. Dans une conversation, vous copiez un texte et vous recopiez la réponse. Avec Claude Code, vous lui montrez un dossier de 200 fichiers et il les traite lui-même.

## Ce que j'en fais, hors du code

Je suis développeur, mais je m'en sers aussi pour des choses qui n'ont rien à voir avec le code. Le meilleur exemple est un meuble.

En octobre, j'ai acheté trop de bois pour ma mezzanine. J'ai créé un projet dans Claude Code avec l'objectif du chantier, mes photos, mes mesures et la qualité attendue. J'ai presque tout fait à la voix. Après quelques allers-retours, j'avais des plans en 3D avec les cotes, puis un pas-à-pas pour savoir par où commencer.

J'ai aussi des projets qui tournent chaque jour sur un sujet, avec un objectif écrit. Je le raconte dans [un agent IA peut-il travailler seul, en continu ?](/blog/agent-ia-travail-continu/). Le principe est le même pour un non-développeur : un dossier, un objectif clair, et Claude qui revient dessus.

## Ce qu'un non-développeur peut lui demander

Tout ce qui revient à manipuler beaucoup de fichiers selon une règle, ou à produire des documents à partir d'un modèle. Le gain apparaît sur les tâches que vous feriez à la main pendant une après-midi.

Quelques demandes qu'on peut lui faire dans une PME :

- renommer les photos d'un chantier avec le numéro de dossier et la date ;
- transformer un export de logiciel en tableau propre, avec les colonnes dont vous avez besoin ;
- produire une fiche par client à partir d'un tableau et d'un modèle Word ;
- fabriquer une petite page interne qui calcule un devis simple avec votre grille de prix ;
- relire un dossier de 40 documents et lister les pièces manquantes.

Pour un [cabinet de courtage](/ia-pour/courtier-assurance/), la dernière demande sert à chaque renouvellement de contrat. À condition que les documents aient le droit d'être lus par l'outil.

## Les réglages à poser avant de commencer

Travaillez sur une copie et gardez le mode où Claude demande avant d'agir. Ne lui donnez pas de dossiers que vos clients refuseraient de voir sortir.

L'application de bureau propose plusieurs modes, décrits dans la [documentation de l'application](https://code.claude.com/docs/en/desktop). En mode Manual, Claude demande avant de modifier un fichier ou de lancer une commande, et vous montre chaque changement. En mode Plan, il explore et propose une démarche sans rien modifier. Pour débuter, alternez les deux : un plan d'abord, puis l'exécution avec validation.

Copiez le dossier avant de commencer. Si le résultat ne va pas, vous n'avez rien perdu. Pour des fichiers clients sensibles, regardez d'abord où vont les données, ou travaillez sur des exemples anonymisés.

Un assistant qui agit seul a besoin de limites. J'en ai fait l'expérience, je la raconte dans [les garde-fous à mettre sur un agent IA](/blog/garde-fous-agent-ia/).

## Ce qui reste difficile sans savoir coder

Juger si le résultat est bon. Vous ne lirez pas le code, donc vérifiez autrement : sur des cas dont vous connaissez la réponse.

C'est ce que je fais aussi, même en tant que développeur. Je ne valide plus en relisant chaque ligne. Je valide avec des contrôles tirés de mes objectifs et du monde réel. Pour votre page de devis, prenez cinq devis déjà faits à la main et comparez les montants. S'ils tombent juste, l'outil fait le travail. S'ils ne tombent pas juste, vous savez où chercher.

La deuxième difficulté arrive avec le temps. Un petit outil qui grossit, que trois personnes utilisent et dont dépend la facturation, mérite quelqu'un qui sait le maintenir. Tant qu'il sert à une personne et se refait en une heure, vous pouvez le garder seul.

## Par où commencer

Choisissez une tâche répétitive sur des fichiers non sensibles, et faites-la avec Claude Code en mode Plan, puis Manual.

Pour un référent, le [coaching individuel de 2 h](/formations/coaching-ia-individuel/) peut porter sur Claude Code, réglé sur votre poste. La [formation Claude Code pour profils techniques](/formations/claude-code-profils-techniques/) s'adresse plutôt à ceux qui utilisent déjà un terminal. Pour produire le même document à chaque fois, un skill suffit souvent. Voyez [ce qu'est un skill Claude, avec un exemple sur un rapport](/blog/skill-claude-exemple-rapport/).

## Questions fréquentes

### Faut-il utiliser le terminal pour Claude Code ?

Non. L'application de bureau de Claude contient Claude Code dans son onglet Code. Vous choisissez un dossier et vous écrivez votre demande comme dans une conversation.

### Quel abonnement faut-il pour Claude Code ?

L'application de bureau demande un abonnement Claude payant, d'après la documentation d'Anthropic consultée le 3 décembre 2026. Les offres changent souvent : vérifiez sur le site d'Anthropic le jour où vous vous abonnez.

### Claude Code peut-il casser mes fichiers ?

Il peut les modifier, c'est son rôle. Travaillez sur une copie et gardez le mode où il demande avant chaque changement. Vous voyez ce qu'il propose et vous refusez ce qui ne va pas.

### Quelle différence avec Claude dans le navigateur ?

Dans une conversation, Claude répond et vous recopiez. Claude Code agit directement sur les fichiers d'un dossier, en plusieurs étapes, et peut lancer des commandes.
