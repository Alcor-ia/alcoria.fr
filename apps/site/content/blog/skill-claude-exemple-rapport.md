---
titre: "Un skill Claude, c'est quoi ? Un exemple sur un rapport"
description: "Un skill est un fichier d'instructions que Claude charge quand la tâche le demande. Exemple complet, fictif, sur un rapport de visite de bureau d'études."
date: 2026-12-03
auteur: tom
tags: [skills, claude, rapports]
source:
  - https://x.com/TomAndrieu96707/status/2115543688344736068
  - https://x.com/TomAndrieu96707/status/2086733605712113665
  - https://x.com/TomAndrieu96707/status/2086662855164580305
  - https://code.claude.com/docs/en/skills
brouillon: true
---

Un skill est un dossier qui contient un fichier SKILL.md. En tête, deux lignes disent à Claude ce que fait le skill et quand s'en servir. Dessous, vos consignes : le plan, les formules, les contrôles. Claude garde la description en tête et ne charge le reste que si la tâche le demande. Pour un rapport, c'est votre façon de faire, écrite une fois.

## D'où vient l'idée, chez moi

J'écris un skill dès qu'une tâche revient et que je me surprends à réexpliquer la même chose. La première fois sert à mettre au point. Les suivantes réutilisent le travail.

En octobre, j'ai construit un meuble avec du bois en trop de ma mezzanine. J'ai tout décrit à Claude : l'objectif, les photos, les mesures, mon niveau. Après plusieurs allers-retours, les plans et le pas-à-pas étaient bons. Il me restait quatre bastaings. J'en ai fait un skill pour refaire l'opération sans tout réexpliquer.

Un bon skill est précis. J'ai déjà écrit sur X qu'un vrai skill n'est pas un fichier qui dit vaguement à l'IA quoi faire. Il donne des règles qu'elle ne peut pas contourner, comme on le ferait pour un nouveau salarié.

## Comment Claude s'en sert

Claude lit la description de chaque skill installé. Quand votre demande correspond, il charge les consignes complètes et les suit. Vous pouvez aussi l'appeler par son nom.

D'après la [documentation de Claude Code sur les skills](https://code.claude.com/docs/en/skills), consultée le 3 décembre 2026, seules les descriptions sont chargées en permanence. Le contenu complet n'arrive que quand le skill sert. Vous pouvez donc en installer plusieurs sans alourdir chaque conversation.

Le format suit un standard ouvert, Agent Skills, que d'autres outils d'IA savent lire. Un skill se dépose dans Claude Code, ou s'importe dans Claude sur le web. C'est un fichier texte : il se relit, se corrige et vous appartient.

Pour un cabinet de conseil, ça veut dire qu'un collaborateur tape « prépare le compte rendu de la réunion de ce matin ». Claude reconnaît la tâche, charge le skill, et suit le plan du cabinet sans qu'on le lui rappelle.

## Un exemple complet sur un rapport de visite

L'exemple ci-dessous est fictif. Le bureau d'études, ses règles et ses rubriques sont inventés pour l'article. Il montre la forme d'un skill réel, à adapter à vos propres rapports. Ce que l'IA change dans un [bureau d'études](/ia-pour/bureau-etudes/) est détaillé à part.

```markdown
---
name: rapport-visite
description: Rédige le rapport de visite technique du bureau à partir des notes de terrain, des photos et des relevés. À utiliser dès qu'on demande un rapport, un compte rendu de visite ou un constat après un passage sur site.
---

# Rapport de visite technique

## Ce que tu reçois
Les notes du technicien (texte ou dictée), les photos, les relevés de mesure, et le nom du dossier.

## Le plan, toujours dans cet ordre
1. En-tête : client, adresse du site, date de visite, technicien, numéro de dossier.
2. Objet de la visite, en deux phrases.
3. Constats, un par paragraphe, chacun avec la photo qui le montre.
4. Mesures relevées, dans un tableau : point, valeur, unité, seuil de référence.
5. Recommandations, classées : urgent, à prévoir, pour information.
6. Réserves et limites de la visite.

## Règles d'écriture
- Phrases courtes, au présent, à la voix active.
- On écrit « nous avons constaté », jamais « il semblerait ».
- Une recommandation commence par un verbe : vérifier, remplacer, surveiller.
- Pas de conclusion qui n'est pas appuyée par un constat ou une mesure.

## Ce que tu ne fais jamais
- Tu n'inventes aucune mesure, aucune date, aucun nom.
- Si une information manque, tu écris MANQUANT à sa place et tu continues.
- Tu ne classes rien en « urgent » sans constat qui le justifie.

## Contrôles avant de rendre le rapport
- Chaque constat renvoie à une photo existante.
- Chaque mesure du tableau figure dans les relevés reçus.
- Le numéro de dossier est le même partout.
- La liste des MANQUANT est rappelée en fin de rapport pour le technicien.
```

## Ce que fait chaque partie

La description décide quand le skill se déclenche. Elle reprend les mots que vos collaborateurs utilisent vraiment : « rapport », « compte rendu de visite », « constat ».

Le plan et les règles d'écriture font que tous les rapports se ressemblent, quel que soit le technicien. C'est le premier bénéfice que voit l'associé qui relit.

La section « ce que tu ne fais jamais » traite le défaut le plus dangereux de l'IA. Quand une information manque, elle en fabrique une qui a l'air juste. Le mot MANQUANT rend les trous visibles d'un coup d'œil. J'explique d'où vient cette règle dans [comment vérifier le travail d'une IA](/blog/verifier-travail-ia/).

Les contrôles finaux sont ceux qu'un relecteur ferait de toute façon. Les écrire dans le skill fait faire une partie du travail par l'IA, avant que l'humain relise et signe.

## Ce qu'un skill ne fait pas

Un skill ne remplace pas la relecture. Le technicien qui signe reste responsable de ce qui part chez le client.

Il ne connaît pas non plus vos dossiers par magie. Il faut lui donner les notes, les photos, les relevés. Et il ne suit que ce qui est écrit : si votre modèle de rapport change, le skill doit changer aussi. Si vos règles n'existent que dans la tête d'un associé, commencez par les écrire. [L'IA amplifie ce qui existe déjà dans l'entreprise](/blog/ia-amplifie-desordre-entreprise/), le clair comme le flou.

Pour un devis d'artisan, c'est pareil. Le skill suit vos prix et vos mentions si vous les lui donnez. Il ne les devine pas.

## L'écrire soi-même ou le faire écrire

Les deux se font. Un skill s'écrit en texte, sans programmer, à partir de trois exemples d'un document bien fait.

La [formation pour écrire vos propres skills](/formations/ecrire-ses-skills/) dure une journée. Vous repartez avec un skill testé sur un vrai dossier. Si vous préférez que le premier soit construit pour vous, c'est un des [outils sur mesure qu'on fabrique](/#prestations). [Un skill qui met tous les rapports au même format](/exemples/skill-rapports-meme-format/) montre le résultat attendu. Et pour la façon de rédiger les consignes elles-mêmes, voyez [comment confier une tâche à l'IA](/blog/confier-tache-ia-consignes/).

## Questions fréquentes

### Faut-il savoir coder pour écrire un skill ?

Non. Un skill est un fichier texte en Markdown, avec deux lignes d'en-tête. On peut y ajouter des scripts, mais ce n'est pas nécessaire pour un rapport.

### Quelle différence entre un skill et un projet Claude ?

Un projet regroupe des documents et des consignes pour les conversations qui s'y tiennent. Un skill est une procédure que Claude charge seulement quand la tâche le demande, dans toute conversation où il est installé.

### Un skill marche-t-il ailleurs que dans Claude ?

Le format suit un standard ouvert que d'autres outils savent lire. Il faut parfois l'ajuster, mais on ne repart pas de zéro.

### Combien de temps pour écrire un bon skill ?

Une première version s'écrit en une matinée avec de bons exemples. Elle devient bonne après quelques essais sur de vrais dossiers, en corrigeant ce qui ne va pas.
