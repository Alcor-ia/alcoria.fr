---
titre: "IA et données confidentielles : ce qui peut sortir"
description: "RGPD, offres entreprise de ChatGPT, Claude, Vibe et Copilot, modèles hébergés chez vous : une méthode simple pour savoir quoi confier à l'IA."
date: 2026-12-03
maj: 2026-12-03
auteur: tom
tags: [donnees, rgpd, souverainete]
brouillon: true
---

Sur une offre entreprise de ChatGPT, Claude, Vibe ou Copilot bien réglée, vos échanges n'entraînent pas les modèles et un contrat encadre leur traitement. La plupart des documents internes peuvent y aller. Les données de santé, les dossiers clients sensibles et les secrets de fabrication restent chez vous, dans un modèle que vous contrôlez.

**L'essentiel**

- Le RGPD ne vous interdit pas d'utiliser l'IA. La CNIL vous demande de vérifier la conformité de l'outil auprès de l'éditeur, d'encadrer la relation par un contrat et de fixer une charte d'usage interne ([CNIL, questions-réponses du 18 juillet 2024](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative)).
- Les offres gratuites et individuelles ne protègent pas vos données de la même façon que les offres d'équipe. C'est la première chose à régler.
- OpenAI, Anthropic et Microsoft sont des sociétés américaines. Mistral AI est française. L'endroit où sont stockées les données ne change pas la nationalité de l'éditeur.
- Un modèle installé sur vos serveurs, ou chez un hébergeur européen que vous choisissez, garde tout chez vous. Il demande un peu d'installation et de suivi.
- Classez vos documents en trois couleurs avant de choisir. C'est ce classement qui décide de l'outil.

## Réponses rapides

**Peut-on mettre des données clients dans ChatGPT ?** Sur une offre entreprise avec un contrat de traitement des données, c'est possible pour des données courantes (nom, adresse, contenu d'un échange), en limitant ce que vous envoyez. Pas sur un compte gratuit ou personnel. Les données sensibles au sens du RGPD demandent une analyse au cas par cas.

**La version gratuite entraîne-t-elle les modèles avec mes documents ?** Elle peut le faire. Chez Mistral, les utilisateurs de Vibe sont inclus dans l'entraînement tant qu'ils ne le coupent pas dans leurs réglages. Une offre d'équipe règle la question pour tout le monde.

**Un outil français est-il plus sûr ?** Il dépend du droit français et européen, ce qui compte pour certains secteurs. La sécurité réelle dépend surtout de l'offre choisie, des réglages et de ce que vous y mettez.

**Faut-il un modèle hébergé chez soi ?** Seulement si vous avez des documents qui ne doivent jamais sortir : données de santé, dossiers de clients identifiables, secrets industriels. Pour le reste, une offre entreprise bien réglée suffit.

## Les offres entreprise en un coup d'œil

| Offre | Vos échanges entraînent-ils les modèles ? | Où sont les données |
|---|---|---|
| ChatGPT Business, Enterprise | Non par défaut | Europe possible pour Enterprise, pas pour Business |
| Claude Team, Enterprise | Non par défaut | Europe via les clouds partenaires ; à demander pour claude.ai |
| Vibe Team, Enterprise (Mistral) | Team : oui, sauf si l'administrateur le coupe ; Enterprise : non | Prestataires de l'UE en priorité |
| Microsoft 365 Copilot | Non | Frontière de données de l'UE, hors modèles d'Anthropic |
| Modèle installé chez vous | Non | Vos serveurs ou votre hébergeur |

Les sources de chaque ligne sont dans les sections plus bas. Ces offres changent souvent : la date de vérification est en bas de page.

## Ce que dit le RGPD quand vous utilisez l'IA

Dès que vous mettez des données personnelles dans un outil d'IA, vous devez savoir qui fait quoi : vous, et l'éditeur, souvent sous-traitant. La CNIL demande d'encadrer cette relation par un contrat et d'interroger l'éditeur sur la conformité de son outil. Pour des données personnelles ou sensibles, elle juge un déploiement sur site « plus opportun et plus sécurisé ». Sur un service grand public, elle recommande de ne saisir aucune donnée personnelle ([CNIL, questions-réponses du 18 juillet 2024](https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative)).

En pratique, trois questions à se poser pour chaque usage :

- Ai-je besoin de données personnelles pour cette tâche, ou puis-je les retirer avant ?
- L'offre utilisée a-t-elle un contrat de traitement des données (souvent appelé DPA) ?
- Les personnes concernées sont-elles informées que leurs données peuvent passer par cet outil ?

Un cabinet de recrutement qui fait résumer des CV doit répondre aux trois. Un bureau d'études qui fait reformuler une note de calcul sans nom de client n'en a aucune à se poser.

Certaines données ont des règles en plus. Les données de santé, par exemple, ont un régime d'hébergement propre, avec une certification dédiée appelée HDS ([Agence du numérique en santé](https://esante.gouv.fr/produits-services/hds)). Un courtier en assurance santé doit vérifier s'il est concerné avant de choisir un outil.

## La méthode : trois couleurs pour vos documents

Prenez la liste des documents que votre équipe manipule chaque semaine, et donnez une couleur à chacun.

- **Vert** : il peut sortir sans réglage particulier. Une notice publique, un modèle de courrier vide, une fiche produit déjà en ligne.
- **Orange** : il peut aller dans un outil professionnel réglé correctement. Un devis, un compte rendu interne, un mail client courant, un rapport sans données sensibles.
- **Rouge** : il reste chez vous, ou dans un modèle que vous contrôlez. Données de santé, dossiers nominatifs sensibles, secrets de fabrication, documents couverts par un accord de confidentialité qui l'interdit.

Pour une entreprise du bâtiment, presque tout est vert ou orange : devis, plannings, relances. Pour un cabinet de courtage en assurance, une bonne part des dossiers est rouge. Les deux n'ont pas besoin du même outil.

Relisez vos contrats clients au passage. Certains accords de confidentialité interdisent de confier les documents à un sous-traitant non nommé, et un outil d'IA en est un.

## Les offres une par une

### ChatGPT (OpenAI)

Sur ChatGPT Business, Enterprise, Edu et sur l'API, OpenAI n'entraîne pas ses modèles sur les données de l'organisation par défaut, entrées et réponses comprises. Un contrat de traitement des données est proposé. Les clients Enterprise, Edu et API éligibles peuvent stocker leurs données en Europe ; ChatGPT Business n'est pas cité pour cette option ([OpenAI, données des entreprises](https://openai.com/en-US/business-data/)).

### Claude (Anthropic)

Sur les offres commerciales (Claude Team, Enterprise et l'API), Anthropic n'utilise pas les échanges pour entraîner ses modèles par défaut. Ils ne servent que si vous signalez un retour ou l'autorisez explicitement. Les administrateurs peuvent couper les retours par pouce levé ou baissé ([Anthropic, mise à jour du 18 août 2026](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-training)). Pour l'hébergement en Europe, la page régionale d'Anthropic cite des déploiements par pays via AWS Bedrock, Google Cloud Vertex et Microsoft Foundry. Elle ne dit rien des offres Team et Enterprise de claude.ai ([Claude, conformité régionale](https://claude.com/fr/regional-compliance)). Posez la question à Anthropic avant d'y mettre des données de clients.

### Vibe (Mistral AI)

Vibe est l'assistant de Mistral qui a remplacé Le Chat en mai 2026. Par défaut, les utilisateurs de Vibe ne sont pas exclus de l'entraînement et peuvent le couper dans leurs réglages. Sur Team, l'administrateur le coupe pour toute l'organisation. Les clients Enterprise sont exclus par défaut. Attention, le réglage de Vibe et celui de l'API sont séparés ([Mistral, centre d'aide](https://help.mistral.ai/en/articles/455207)).

Mistral est une société française. Sa politique de confidentialité, en vigueur depuis le 3 septembre 2026, dit choisir en priorité des prestataires de l'Union européenne ; quand des données en sortent, des clauses contractuelles types de la Commission les encadrent ([Mistral, politique de confidentialité](https://legal.mistral.ai/terms/privacy-policy)). Pour l'API, une option sans conservation des données existe sur demande ([documentation Mistral](https://docs.mistral.ai/admin/monitor-comply/privacy-data-controls)).

Nous formons à ces réglages dans la [formation Vibe de Mistral en entreprise](/formations/vibe-mistral-entreprise/).

### Microsoft 365 Copilot

Microsoft 365 Copilot travaille sur les données de votre environnement Microsoft 365, avec les droits d'accès que chaque utilisateur a déjà. Microsoft indique que les demandes, les réponses et vos données ne servent pas à entraîner les modèles de fondation. Le trafic des clients de l'Union européenne reste dans sa frontière de données de l'UE. Seule exception à ce jour, les modèles d'Anthropic, que Microsoft utilise comme sous-traitant ([Microsoft, page mise à jour le 3 novembre 2026](https://learn.microsoft.com/en-us/copilot/microsoft-365/microsoft-365-copilot-privacy)).

Le point à surveiller est interne. Copilot voit tout ce que l'utilisateur peut ouvrir. Un dossier partagé trop largement devient lisible par l'IA de chacun.

## Un modèle hébergé chez vous ou en Europe

Un modèle à poids ouverts s'installe sur un serveur que vous contrôlez : dans vos locaux, ou chez un hébergeur européen que vous choisissez. Les documents ne quittent jamais cet environnement. Mistral, entre autres, publie des modèles de ce type.

C'est la bonne réponse pour les documents rouges. Un cabinet qui veut interroger ses dossiers clients, ou un bureau d'études qui travaille sous accord de confidentialité, peut ainsi profiter de l'IA sans rien envoyer à un éditeur. Nous avons déployé des modèles de ce genre, qui gardent les données en interne. Voir [une IA hébergée chez vous pour vos dossiers confidentiels](/exemples/modele-ia-local-dossiers-confidentiels/) et [un assistant qui répond en citant vos documents internes](/exemples/assistant-documentaire-sources/).

Il faut un serveur ou un abonnement d'hébergement, une installation, puis des mises à jour. Les modèles installés chez soi sont aussi en général moins puissants que les plus gros modèles des éditeurs. Pour une tâche ciblée (chercher dans des dossiers, résumer, extraire), ils suffisent souvent.

## Les règles à donner à l'équipe

Le classement ne sert que si l'équipe le connaît. La CNIL recommande une charte interne qui fixe les usages autorisés et interdits, avec un point de contact. Une page suffit : l'outil autorisé et le compte à utiliser, la liste des documents rouges, qui relit avant envoi, qui appeler en cas de doute. Le guide [par où commencer avec l'IA dans une PME](/guides/ia-pme-par-ou-commencer/) en donne un modèle.

Cette liste des usages vous sert aussi pour l'AI Act, qui demande de former les personnes qui utilisent l'IA : voir [ce que l'AI Act demande à une PME](/guides/ai-act-pme/).

Si vous voulez qu'on fasse ce classement avec vous, notre [audit d'entreprise](/#audit) répond à la question « quelles données peuvent sortir » pour chaque tâche, document par document.

## Comment on a vérifié

Le 3 décembre 2026, nous avons lu les pages officielles des éditeurs. OpenAI : données des entreprises. Anthropic : centre de confidentialité (mis à jour le 18 août 2026) et page régionale. Mistral : centre d'aide, documentation et politique de confidentialité. Microsoft : documentation de Microsoft 365 Copilot (mise à jour le 3 novembre 2026). Nous avons aussi lu les questions-réponses de la CNIL. La page de l'Agence du numérique en santé sur la certification HDS a été repérée, pas relue en détail. Les offres et leurs réglages changent souvent ; vérifiez la page de l'éditeur avant de signer. Ce guide décrit des pratiques ; il ne remplace pas l'avis de votre délégué à la protection des données ou d'un avocat.

## Questions fréquentes

### Peut-on utiliser ChatGPT en respectant le RGPD ?

Oui, sur une offre entreprise avec un contrat de traitement des données, en limitant les données personnelles au nécessaire et en informant les personnes concernées. Un compte gratuit ou personnel ne permet pas d'encadrer le traitement.

### Mistral est-il plus conforme au RGPD que ChatGPT ?

Mistral est une société française qui choisit en priorité des prestataires dans l'Union européenne. Cela simplifie certaines questions. La conformité dépend pourtant de votre usage : base légale, contrat, réglages de l'offre et données que vous y mettez.

### Que faire si un salarié a mis un document confidentiel dans un compte gratuit ?

Supprimez la conversation, puis vérifiez dans les réglages du compte si l'entraînement était activé. S'il s'agit de données personnelles, demandez-vous s'il y a violation au sens du RGPD ; la CNIL explique sur son site quand et comment la notifier.

### Peut-on anonymiser les documents avant de les confier à l'IA ?

Oui, et c'est souvent la solution la plus simple pour les documents orange. Retirer noms, adresses et numéros avant l'envoi réduit le risque. Attention : un document peut rester identifiable par son contexte, même sans nom.

### Un modèle hébergé chez soi coûte-t-il cher ?

Il demande un serveur ou un hébergement, une installation et un suivi. Le coût dépend du volume et du modèle choisi. Pour une PME, on le réserve aux documents qui ne doivent jamais sortir.
