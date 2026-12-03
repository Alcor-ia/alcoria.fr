---
titre: "Formation Claude Code pour développeurs et techniciens"
description: "Une journée sur Claude Code avec vos dépôts : lui confier une tâche, relire ce qu'il change, l'outiller avec CLAUDE.md, skills, hooks et MCP."
public: "Développeurs, administrateurs système, techniciens de bureau d'études qui écrivent des scripts."
niveau: avance
duree: "1 jour (7 h)"
format: "Dans vos locaux, groupe de 8 personnes au plus"
outils: [claude-code]
prerequis: "Savoir utiliser un terminal et Git. Un compte Claude payant ou un accès à l'API, et un dépôt de l'entreprise sur lequel on a le droit de travailler."
objectifs:
  - "Confier à Claude Code une tâche sur un dépôt réel et relire ses modifications avant de les accepter"
  - "Écrire un fichier CLAUDE.md qui donne les règles du projet"
  - "Créer un skill et un hook adaptés à l'équipe"
  - "Brancher un serveur MCP et régler les permissions"
  - "Décider quel code peut être envoyé à l'outil et lequel non"
offre: formation-intra
brouillon: true
---

En une journée, vos profils techniques apprennent à travailler avec Claude Code sur vos dépôts. Ils lui confient une correction, relisent ce qu'il change et lui donnent les règles du projet dans un fichier CLAUDE.md. L'après-midi, ils l'outillent pour l'équipe avec des skills, des hooks et des serveurs MCP. Chacun repart avec un dépôt configuré.

## Programme

**Matin : travailler avec l'agent.**
- Ce que fait Claude Code : il lit le code, modifie les fichiers et lance des commandes, dans le terminal ou dans votre éditeur.
- Une première tâche sur votre dépôt, un bug réel ou des tests manquants. On lit le plan qu'il propose, ses modifications, et ce qu'on refuse.
- Le fichier CLAUDE.md, écrit pour votre dépôt avec ses conventions, son architecture et ses commandes.

**Après-midi : l'outiller pour l'équipe.**
- Les skills, pour partager une procédure qui revient, comme une revue de code ou une mise en préproduction.
- Les hooks, pour lancer le formatage ou les tests après chaque modification.
- MCP, pour brancher Claude Code à un outil de l'entreprise (tickets, documentation, base de test) et régler ce qu'il a le droit d'y faire.
- Le code de l'entreprise : ce qui part chez Anthropic, et les dépôts qu'on garde hors de l'outil.

## Ce que vous repartez avec

- Un dépôt de l'entreprise avec son CLAUDE.md, un skill et un hook, versionnés.
- Un serveur MCP branché, permissions réglées.
- Des règles d'équipe pour relire ce que l'agent modifie.

## Questions fréquentes

### Combien coûte la journée ?
Le prix de groupe est dans [nos tarifs](/#prix). Les abonnements et la consommation d'API sont en plus.

### Est-ce pris en charge par un OPCO ?
Non, ni OPCO ni CPF : Alcoria n'a pas la certification Qualiopi.

### Notre code part-il chez Anthropic ?
Oui, les fichiers que Claude Code lit sont envoyés aux modèles d'Anthropic. Ses conditions commerciales lui interdisent de s'entraîner dessus. Un dépôt qui ne doit pas sortir reste hors de la journée, ou on regarde un modèle installé chez vous.

### Quel niveau faut-il ?
Écrire du code ou des scripts régulièrement, et connaître Git. Une équipe qui ne code pas sera mieux servie par la formation [Claude pour l'équipe](/formations/claude-pour-equipe/) ou [Vibe](/formations/vibe-mistral-entreprise/).

### Travaillez-vous aussi sur l'outil de code de Mistral ?
Oui. Vibe a un mode Code et une ligne de commande, et on adapte la journée si votre équipe l'a choisi.
