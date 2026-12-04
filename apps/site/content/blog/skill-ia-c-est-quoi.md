---
titre: "Qu'est-ce qu'un skill IA ? Définition et exemple réel"
description: "Un skill, c'est votre façon de faire une tâche, écrite pour que l'IA la refasse. L'exemple de Tom, étape par étape, et celui d'un professeur des écoles."
date: 2026-12-04
auteur: tom
tags: [skills, outils, claude]
faits: ["base:skill-definition-tom", "base:skill-exemple-search-console-tom", "base:skill-enchainement-tom", "base:metier-professeur-ecoles-tom", "base:formation-skills-partage-git-tom", "base:formation-claude-tom", "base:iterer-vite-tom"]
brouillon: true
---

Un skill est une compétence métier expliquée par écrit, pour qu'un modèle d'IA puisse la refaire. C'est la définition de Tom Andrieu. On donne à l'outil l'accès aux données, la tâche décrite telle qu'on la fait, et des exemples. On le fait jouer, on corrige, puis on l'enregistre. Toute l'équipe peut ensuite le relancer.

## À quoi ressemble un skill, concrètement ?

Chaque lundi, Tom analyse les mots-clés de sa Search Console. C'est l'outil de Google qui montre ce que les gens tapent pour arriver sur un site. Il en tire les articles à écrire dans la semaine. Cette tâche revient toutes les semaines, toujours de la même façon. Il en a fait un skill.

Le skill contient la tâche telle que Tom la fait. L'IA lit ces consignes chaque fois qu'on lui demande la tâche.

## Comment Tom fabrique un skill ?

Il suit toujours le même ordre.

1. Il donne à l'agent l'accès aux données, par une clé d'accès ou un connecteur. Ici, l'accès à la Search Console.
2. Il écrit la tâche telle qu'il la fait lui-même, sans la simplifier.
3. Il fournit des rapports déjà écrits, comme exemples du résultat attendu.
4. Il fait jouer la tâche à l'IA.
5. Il corrige jusqu'à ce que le rendu soit bon.
6. Il enregistre le skill.

Les étapes 4 et 5 se répètent autant qu'il faut. Pour Tom, on teste presque tout de suite. Cela évite de livrer, après des semaines, quelque chose qui ne convient pas.

## Peut-on enchaîner plusieurs skills ?

Oui, et Tom le fait. Après l'analyse des mots-clés, d'autres skills prennent le relais. L'un trie les idées, un autre fait les corrections rapides sur le site. Un troisième propose des articles, puis un dernier écrit ceux que Tom a choisis.

Une personne valide à chaque étape. Le travail de Tom change : il vérifie les idées de l'IA, en suggère d'autres et valide avant toute publication. L'IA ne publie rien seule.

## Un skill marche-t-il pour un métier non technique ?

Oui. Tom l'a vu avec un professeur des écoles, pour remplir les bulletins et préparer les appréciations.

Au début, le texte manquait d'humanité. Avec une formation et un skill d'écriture bâti sur ses propres appréciations, ça a très bien marché. Les exemples du professeur ont donné au skill sa façon d'écrire.

Le même principe vaut pour un cabinet qui rend des rapports. Un skill peut imposer le plan maison et les contrôles avant envoi : voir [l'exemple du skill qui met les rapports au même format](/exemples/skill-rapports-meme-format/).

## Comment partager un skill dans l'équipe ?

Par un dépôt commun, que chaque service peut lire et enrichir. Tom le conseille plutôt qu'un copier-coller de consignes dans Teams.

Dans ses formations sur Claude, chaque participant écrit un skill pour ses propres tâches. Une personne des RH peut ainsi en écrire un pour rédiger ses mails. La formation [écrire ses skills](/formations/ecrire-ses-skills/) est consacrée à ce sujet. La [formation Claude pour l'équipe](/formations/claude-pour-equipe/) en fait une partie de la journée.

Tom publie ses propres skills dans un dépôt public, [Seeyko/skills sur GitHub](https://github.com/Seeyko/skills). Vous pouvez les lire pour voir à quoi ressemble un skill écrit.

## Où tourne un skill ?

Dans l'outil d'IA que vous utilisez déjà, s'il lit ce format. Les données vont là où cet outil les envoie, ni plus ni moins.

Pour savoir ce que chaque outil fait de vos documents, lisez notre [guide IA et données confidentielles](/guides/ia-donnees-confidentielles/). Pour choisir l'outil lui-même, lisez [quel outil d'IA choisir pour une PME](/blog/quel-outil-ia-choisir-pme/).

## Questions fréquentes

### Faut-il savoir programmer pour écrire un skill ?

Non. Un skill s'écrit en français, comme on expliquerait la tâche à un nouveau collègue. L'exemple du professeur des écoles le montre.

### Quelle différence entre un skill et une simple consigne ?

Une consigne se tape à chaque fois. Un skill est enregistré, testé sur des exemples et corrigé. Toute l'équipe le relance de la même façon.

### Combien coûte un skill fait pour nous ?

Le prix d'un premier skill est affiché dans [nos tarifs](/#prix).

### L'IA publie-t-elle seule ce que le skill produit ?

Dans la méthode de Tom, non. Une personne valide à chaque étape, et rien ne part sans relecture.
