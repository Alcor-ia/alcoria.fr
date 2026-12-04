---
titre: "IA et données confidentielles : ce qui peut sortir"
description: "RGPD, offres entreprise de ChatGPT, Claude, Vibe et Copilot, modèles hébergés chez vous : une méthode simple pour savoir quoi confier à l'IA."
date: 2026-12-03
maj: 2026-12-04
auteur: tom
tags: [donnees, rgpd, souverainete]
faits: ["base:donnees-pas-de-reponse-unique", "base:donnees-solutions-tom", "base:confidentialite-accord-gabriel", "base:copilot-avis-gabriel", "base:piles-maitrisees-gabriel", "base:fait-modeles-donnees-internes"]
brouillon: true
---

Sur une offre entreprise de ChatGPT, Claude, Vibe ou Copilot bien réglée, vos échanges n'entraînent pas les modèles. Un contrat encadre ce que l'éditeur fait de vos données. La plupart de vos documents internes peuvent donc y aller. Les données de santé et les dossiers clients sensibles restent chez vous, dans un modèle que vous contrôlez.

**L'essentiel**

- Le RGPD ne vous interdit pas l'IA. La CNIL vous demande d'interroger l'éditeur sur son outil, de signer un contrat avec lui et d'écrire une charte interne ([CNIL, questions-réponses du 18 juillet 2024](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative)).
- Les comptes gratuits ou personnels protègent moins vos données que les offres d'équipe. Réglez ce point en premier.
- OpenAI, Anthropic et Microsoft sont américains. Mistral AI est française. Stocker les données en Europe ne change pas la nationalité de l'éditeur.
- Un modèle installé sur vos serveurs, ou chez un hébergeur européen que vous choisissez, garde tout chez vous. Il faut l'installer, puis le suivre.

## Réponses rapides

**Peut-on mettre des données clients dans ChatGPT ?** Oui pour des données courantes (nom, adresse, contenu d'un échange), sur une offre entreprise avec un contrat de traitement des données. Envoyez le moins possible. Jamais sur un compte gratuit ou personnel. Les données sensibles au sens du RGPD s'étudient au cas par cas.

**La version gratuite entraîne-t-elle les modèles avec mes documents ?** Elle peut le faire. Chez Mistral, les utilisateurs de Vibe entraînent les modèles tant qu'ils ne le coupent pas dans leurs réglages. Une offre d'équipe règle la question pour tout le monde.

**Faut-il un modèle hébergé chez soi ?** Seulement pour des documents qui ne doivent jamais sortir, comme des données de santé ou des secrets de fabrication. Pour le reste, une offre entreprise bien réglée suffit.

## Les offres entreprise en un coup d'œil

| Offre | Vos échanges entraînent-ils les modèles ? | Où sont les données |
|---|---|---|
| ChatGPT Business, Enterprise | Non par défaut | Europe possible pour Enterprise, pas pour Business |
| Claude Team, Enterprise | Non par défaut | Europe via les clouds partenaires ; à demander pour claude.ai |
| Vibe Team, Enterprise (Mistral) | Team : oui, sauf si l'administrateur le coupe ; Enterprise : non | Espace économique européen par défaut, avec des exceptions |
| Microsoft 365 Copilot | Non | Frontière de données de l'UE, hors modèles d'Anthropic |
| Modèle installé chez vous | Non | Vos serveurs ou votre hébergeur |

Chaque ligne est sourcée plus bas. Ces offres changent souvent : nous les avons vérifiées le 3 décembre 2026.

## Ce que dit le RGPD quand vous utilisez l'IA

Dès que des données personnelles passent dans un outil d'IA, vous êtes responsable du traitement. L'éditeur est souvent votre sous-traitant, et la CNIL demande un contrat entre vous. Pour des données personnelles ou sensibles, elle juge un déploiement sur site « plus opportun et plus sécurisé ». Sur un service grand public, elle conseille de ne saisir aucune donnée personnelle ([CNIL, questions-réponses du 18 juillet 2024](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative)).

Pour chaque usage, demandez-vous d'abord si la tâche a besoin de données personnelles, ou si vous pouvez les retirer avant. Vérifiez ensuite que l'offre a un contrat de traitement des données, souvent appelé DPA. Les personnes concernées doivent aussi savoir que leurs données passent par cet outil. Un cabinet de recrutement qui fait résumer des CV doit tout vérifier. Un bureau d'études qui fait reformuler une note de calcul sans nom de client n'a rien à vérifier.

Les données de santé ont en plus leurs propres règles d'hébergement, avec une certification appelée HDS ([Agence du numérique en santé](https://esante.gouv.fr/produits-services/hds)). Un courtier en assurance santé vérifie s'il est concerné avant de choisir un outil.

## La méthode : trois couleurs pour vos documents

Prenez les documents que votre équipe manipule chaque semaine, et donnez une couleur à chacun.

- **Vert** : il peut sortir sans réglage. Une notice publique, un modèle de courrier vide.
- **Orange** : il peut aller dans un outil professionnel bien réglé. Un devis, un compte rendu interne, un mail client courant.
- **Rouge** : il reste chez vous, ou dans un modèle que vous contrôlez. Données de santé, dossiers nominatifs sensibles, secrets de fabrication, documents qu'un accord de confidentialité interdit de confier à un tiers.

Dans une entreprise du bâtiment, presque tout est vert ou orange. Dans un cabinet de courtage en assurance, une bonne part des dossiers est rouge. Les deux n'ont pas besoin du même outil.

Relisez vos contrats clients au passage. Certains accords de confidentialité interdisent de confier les documents à un sous-traitant non nommé, et un outil d'IA en est un.

## Les offres une par une

### ChatGPT (OpenAI)

Sur ChatGPT Business, Enterprise, Edu et sur l'API, OpenAI n'entraîne pas ses modèles sur les données de l'organisation par défaut. Un contrat de traitement des données est proposé. Les clients Enterprise, Edu et API éligibles peuvent stocker leurs données en Europe. La page ne cite pas ChatGPT Business pour cette option ([OpenAI, données des entreprises](https://openai.com/en-US/business-data/)).

### Claude (Anthropic)

Sur Claude Team, Enterprise et l'API, Anthropic n'entraîne pas ses modèles sur vos échanges par défaut. Ils ne servent que si vous envoyez un retour ou l'autorisez. Les administrateurs peuvent couper les retours par pouce levé ou baissé ([Anthropic, mise à jour du 18 août 2026](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-training)).

Pour l'hébergement en Europe, la page régionale d'Anthropic cite AWS Bedrock, Google Cloud Vertex et Microsoft Foundry. Elle ne dit rien des offres Team et Enterprise de claude.ai ([Claude, conformité régionale](https://claude.com/fr/regional-compliance)). Posez la question à Anthropic avant d'y mettre des données de clients.

### Vibe (Mistral AI)

Vibe est l'assistant de Mistral qui a remplacé Le Chat en mai 2026. Par défaut, ses utilisateurs entraînent les modèles et peuvent le couper dans leurs réglages. Sur Team, l'administrateur le coupe pour toute l'organisation. Les clients Enterprise sont exclus par défaut. Le réglage de Vibe et celui de l'API sont séparés ([Mistral, centre d'aide](https://help.mistral.ai/en/articles/455207)).

Mistral garde par défaut vos données dans l'Espace économique européen, avec deux exceptions. Si vous choisissez l'API américaine, les données vont aux États-Unis. Selon les fonctions utilisées, des données peuvent aussi partir un temps hors de l'UE, chez des sous-traitants. Les clients Enterprise peuvent couper ces transferts ([Mistral, où sont stockées mes données, lu le 3 décembre 2026](https://help.mistral.ai/en/articles/347629-where-do-you-store-my-data-or-my-organization-s-data)). Pour l'API, une option sans conservation des données existe sur demande ([documentation Mistral](https://docs.mistral.ai/admin/monitor-comply/privacy-data-controls)).

### Microsoft 365 Copilot

Copilot travaille sur les données de votre Microsoft 365, avec les droits d'accès de chaque utilisateur. Microsoft indique que vos demandes, ses réponses et vos données n'entraînent pas ses modèles de base. Le trafic des clients européens reste dans sa frontière de données de l'UE. Seule exception à ce jour : les modèles d'Anthropic, que Microsoft utilise comme sous-traitant ([Microsoft, page mise à jour le 3 novembre 2026](https://learn.microsoft.com/en-us/copilot/microsoft-365/microsoft-365-copilot-privacy)).

Surveillez surtout vos partages internes. Copilot voit tout ce que l'utilisateur peut ouvrir. Un dossier partagé trop largement devient lisible par l'IA de chacun.

## Un modèle hébergé chez vous ou en Europe

Un modèle à poids ouverts s'installe sur un serveur que vous contrôlez, dans vos locaux ou chez un hébergeur européen. Les documents ne quittent pas ce serveur. Mistral, entre autres, publie des modèles de ce type.

Il convient aux documents rouges. Un bureau d'études sous accord de confidentialité peut ainsi interroger ses dossiers sans rien envoyer à un éditeur.

Chez un éditeur de logiciels de santé, Gabriel a déployé des modèles qui gardent les données en interne, avec des chaînes d'anonymisation. Tom y a construit les outils branchés sur ces modèles. Les données traitées étaient des données de santé, soumises à HDS.

Il faut un serveur ou un hébergement, une installation, puis des mises à jour. Ces modèles sont en général moins puissants que les plus gros modèles des éditeurs. Pour chercher dans des dossiers ou résumer, ils suffisent souvent.

## Ce qu'en pensent Tom et Gabriel

Pour les deux associés, il n'y a pas de réponse unique. Tout dépend de votre entreprise et de ce qu'elle juge confidentiel. Comptent aussi les lois qui s'appliquent (RGPD, HDS, ISO 27001), vos valeurs et ce que vous voulez payer. Un cabinet de courtage santé et une entreprise de paysagisme ne feront pas le même choix.

Tom liste les solutions possibles :

- une infrastructure chez vous, des documents anonymisés et des modèles installés en local ;
- Mistral, éditeur français ;
- les modèles d'Anthropic ou d'OpenAI, appelés via AWS ou Azure en Europe ;
- une offre d'équipe chez un grand éditeur, avec l'entraînement sur vos données coupé.

Gabriel ajoute deux règles de travail. Alcoria signe un accord de confidentialité dès le départ. Elle respecte ensuite la classification de vos documents (RGPD, HDS ou autre).

Gabriel, pour sa part, déconseille Copilot. Pour lui, son seul avantage tient à un choix qu'il juge mauvais, celui de laisser ses données chez Microsoft « parce que ça a toujours été comme ça ». Il pense que c'est le moment de construire sa propre souveraineté, en France. Il précise aussi qu'Alcoria connaît les outils de chaque éditeur, sauf Copilot.

Les formations sont sur la page [formations](/formations/). L'audit, qui dit ce qui peut sortir de chez vous, est décrit dans la section [audit](/#audit). Pour choisir l'outil lui-même, lisez [quel outil d'IA choisir pour une PME](/blog/quel-outil-ia-choisir-pme/).

## Les règles à donner à l'équipe

Le classement ne sert que si l'équipe le connaît. La CNIL recommande une charte interne, avec une personne à contacter. Elle reprend la liste des documents rouges et dit qui relit. Dans un cabinet comptable, la charte dit par exemple que les liasses nominatives ne vont jamais dans un compte gratuit.

Cette liste des usages vous sert aussi pour l'AI Act, qui demande de former les personnes qui utilisent l'IA : voir [ce que l'AI Act demande à une PME](/guides/ai-act-pme/).

## Comment on a vérifié

Le 3 décembre 2026, nous avons lu les pages officielles des éditeurs. OpenAI : données des entreprises. Anthropic : centre de confidentialité (mis à jour le 18 août 2026) et page régionale. Mistral : centre d'aide (entraînement, lieu de stockage) et documentation de l'API. Microsoft : documentation de Microsoft 365 Copilot (mise à jour le 3 novembre 2026). Nous avons aussi lu les questions-réponses de la CNIL. La page de l'Agence du numérique en santé sur HDS a été repérée, pas relue en détail. Vérifiez la page de l'éditeur avant de signer. Ce guide décrit des pratiques. Il ne remplace pas l'avis de votre délégué à la protection des données ou d'un avocat.

## Questions fréquentes

### Mistral est-il plus conforme au RGPD que ChatGPT ?

Mistral est une société française qui garde vos données dans l'Espace économique européen par défaut ([Mistral, centre d'aide](https://help.mistral.ai/en/articles/347629-where-do-you-store-my-data-or-my-organization-s-data)). Elle relève du droit européen, ce qui compte dans certains secteurs. La conformité dépend pourtant de votre usage : le contrat, les réglages de l'offre et les données que vous y mettez.

### Que faire si un salarié a mis un document confidentiel dans un compte gratuit ?

Supprimez la conversation. Regardez dans les réglages du compte si l'entraînement était activé. S'il s'agit de données personnelles, demandez-vous s'il y a violation au sens du RGPD. La CNIL explique sur son site quand et comment la déclarer.

### Peut-on anonymiser les documents avant de les confier à l'IA ?

Oui, et c'est souvent le plus simple pour les documents orange. Retirez noms, adresses et numéros avant l'envoi. Un document peut pourtant rester identifiable par son contexte, même sans nom.

### Un modèle hébergé chez soi coûte-t-il cher ?

Il demande un serveur ou un hébergement, une installation et un suivi. Le coût dépend du volume et du modèle choisi. Dans une PME, on le réserve aux documents qui ne doivent jamais sortir.
