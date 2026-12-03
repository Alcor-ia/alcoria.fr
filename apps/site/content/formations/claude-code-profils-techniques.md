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

En une journée, vos profils techniques apprennent à travailler avec Claude Code sur vos propres dépôts : lui confier une correction ou une fonction, relire ce qu'il change, lui donner les règles du projet dans un CLAUDE.md, puis l'outiller avec des skills, des hooks et des serveurs MCP. Chacun repart avec un dépôt configuré.

## Programme

**Matin : travailler avec l'agent.**
- Ce que fait Claude Code : il lit le code, modifie les fichiers, lance des commandes. Dans le terminal, dans VS Code ou JetBrains, dans l'application de bureau ou dans le navigateur.
- Une première tâche sur votre dépôt : un bug réel, des tests manquants. On regarde le plan qu'il propose, ses modifications, ce qu'on refuse.
- Le fichier CLAUDE.md : les conventions, l'architecture, les commandes du projet. On l'écrit pour votre dépôt.

**Après-midi : l'outiller pour l'équipe.**
- Les skills : empaqueter une procédure qui revient, comme une revue de code ou une mise en préproduction, en commande partagée.
- Les hooks : lancer le formatage ou les tests automatiquement après chaque modification.
- MCP : brancher Claude Code à un outil de l'entreprise (tickets, documentation, base de données de test) et régler ce qu'il a le droit de faire.
- Le code de l'entreprise : ce qui part chez Anthropic, ce que disent ses conditions commerciales, les dépôts qu'on garde hors de l'outil.

## Ce que vous repartez avec

- Un dépôt de l'entreprise avec son CLAUDE.md, un skill et un hook, versionnés.
- Un serveur MCP branché et ses permissions réglées.
- Des règles d'équipe sur la relecture des modifications faites par l'agent.

## Questions fréquentes

### Combien coûte la journée ?
Le prix est celui d'une journée pour le groupe. Il est indiqué sur la page des tarifs. Les abonnements ou la consommation d'API ne sont pas compris.

### Est-ce pris en charge par un OPCO ?
Non. Alcoria n'est pas certifiée Qualiopi, donc ses formations ne peuvent pas être financées par un OPCO, ni par le CPF.

### Notre code part-il chez Anthropic ?
Les fichiers que Claude Code lit pour répondre sont envoyés aux modèles d'Anthropic. Sous ses conditions commerciales, Anthropic ne peut pas entraîner ses modèles sur ce contenu. Si un dépôt ne doit pas sortir, on le laisse hors de la journée, ou on regarde un modèle qui tourne chez vous.

### Quel niveau faut-il ?
Il faut écrire du code ou des scripts régulièrement et connaître Git. Pour une équipe qui ne code pas, la formation sur Claude ou sur Vibe convient mieux.

### Travaillez-vous aussi sur l'outil de code de Mistral ?
Oui. Vibe a un mode Code et une ligne de commande. On adapte la journée si votre équipe l'a choisi.
