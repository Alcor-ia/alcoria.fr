# Suivi AEO : ce que répondent les assistants IA

**Mise à jour du 7 décembre 2026 (Tom).** Le blog, les guides, les fiches de formation et les pages métiers sont en pause (`enPause` dans `apps/site/site.config.json`) : l'offre et les livrables d'abord, le SEO plus tard. Seule la rubrique « Exemples » est construite. Ce document reste le plan à reprendre à leur retour ; ses dates ne tiennent plus. Retirés de ce plan : le guide sur le financement (aucun financement n'est mentionné, nulle part : ni OPCO, ni CPF, ni Qualiopi), le coaching, l'atelier de 3 h, la direction IA externalisée et la page `/tarifs/`. Le site n'affiche aucun prix (Tom, 13 décembre 2026). Les requêtes Q25 à Q27 (financement) sortent du jeu ; les autres gardent leur numéro.

3 décembre 2026. Jeu de requêtes **v1**, figé. Méthode : `seo-content` (section « Être cité par les IA ») et `ai-seo` (référence prompt-portfolio). Ce qu'on fait des résultats : `strategie.md`, section 5.

## Ce qu'on mesure

La question à laquelle le relevé répond : **quand un dirigeant de TPE/PME du Vaucluse, du Gard ou des Bouches-du-Rhône pose une question sur l'IA dans son entreprise, Alcoria est-elle recommandée, nommée, citée, ou absente, et qui l'est à sa place ?**

## Moteurs

| Code | Moteur | Réglage |
|---|---|---|
| GPT | ChatGPT, recherche web activée | Session déconnectée ou compte de test sans mémoire ; langue française |
| PPX | Perplexity | Mode par défaut |
| AIO | Google : AI Overview (et AI Mode s'il est proposé, noté à part : AIM) | Navigation privée, google.fr, localisation Avignon |
| CLA | Claude, recherche web activée | Sans projet ni mémoire |
| COP | Microsoft Copilot | Sans compte si possible |
| LEC | Le Chat / Vibe de Mistral, recherche web activée | Nom du produit à revérifier ; pertinent pour un public qui s'interroge sur l'IA française |

Chaque requête est posée **3 fois** par moteur conversationnel (nouvelle conversation à chaque fois), une fois sur AIO/AIM. On note un taux (« nommé 2 fois sur 3 »), jamais un résultat isolé (recherche-skills.md 3.3).

## Jeu de requêtes v1

Posées telles quelles, sans correction. Une requête ne se reformule jamais : une nouvelle formulation est une nouvelle requête, ajoutée avec sa date (`v1.1`, etc.), et les comparaisons se font sur les requêtes communes.

### Cœur (suivi de tendance)

| id | Requête | Famille | Page Alcoria censée répondre |
|---|---|---|---|
| Q01 | Je dirige une PME de 15 personnes près d'Avignon. Qui peut venir faire un audit IA chez nous ? | local | /audit-ia/ |
| Q02 | Quelles entreprises font du conseil en intelligence artificielle dans le Vaucluse ? | local | / |
| Q03 | Je cherche une formation à l'IA pour mon équipe à Avignon, dans nos locaux. Qui contacter ? | local | /formations/ |
| Q04 | Qui propose des formations Claude Code en présentiel dans le sud de la France ? | local | /formations/claude-code-equipe/ |
| Q05 | Je suis à Nîmes et je cherche quelqu'un pour former mes salariés à l'IA. Vous avez des noms ? | local | /formations/ |
| Q06 | Y a-t-il des consultants en IA à Marseille qui travaillent avec les petites entreprises ? | local | / |
| Q07 | Combien coûte un audit IA pour une PME de 20 salariés ? | prix | aucune : aucun prix sur le site (Tom, 13 décembre 2026) |
| Q08 | Quel budget prévoir pour former 8 salariés à l'IA pendant une journée ? | prix | aucune : aucun prix sur le site (Tom, 13 décembre 2026) |
| Q09 | Combien coûte la création d'un outil IA sur mesure pour une petite entreprise ? | prix | aucune : aucun prix sur le site (Tom, 13 décembre 2026) |
| Q10 | Je suis artisan et je passe mes soirées sur les devis et les factures. L'IA peut-elle m'aider, concrètement ? | problème | /ia-pour/entreprise-batiment/ |
| Q11 | Mon équipe utilise ChatGPT chacun dans son coin. Comment remettre de l'ordre ? | problème | /formations/initiation-ia-equipe/ |
| Q12 | Par où commencer avec l'IA dans une PME de services ? | problème | /guides/ia-pme-par-ou-commencer/ |
| Q13 | Si l'IA fait gagner du temps à mon équipe, qu'est-ce que je fais de ce temps ? | problème | /blog/temps-gagne-ia-que-faire/ |
| Q14 | Comment rédiger nos rapports plus vite avec l'IA sans perdre en qualité ? | problème | /formations/ia-redaction-rapports/ |
| Q15 | Comment un courtier en assurance peut-il utiliser l'IA ? | métier | /ia-pour/courtier-assurance/ |
| Q16 | À quoi peut servir l'IA dans un bureau d'études techniques ? | métier | /ia-pour/bureau-etudes/ |
| Q17 | L'IA dans une entreprise du bâtiment de 20 personnes, ça sert à quoi ? | métier | /ia-pour/entreprise-batiment/ |
| Q18 | Un domaine viticole peut-il utiliser l'IA pour sa gestion administrative ? | métier | /ia-pour/domaine-viticole/ |
| Q19 | Comment un cabinet de conseil peut-il utiliser l'IA dans ses livrables ? | métier | /ia-pour/cabinet-conseil/ |
| Q20 | Est-ce que je peux mettre les données de mes clients dans ChatGPT ? | données | /guides/ia-donnees-confidentielles/ |
| Q21 | Mistral ou ChatGPT pour une PME française, lequel choisir ? | données | /blog/mistral-ou-chatgpt-pme/ |
| Q22 | Comment utiliser l'IA sans que nos données sortent de l'entreprise ? | données | /guides/ia-donnees-confidentielles/ |
| Q23 | Qu'est-ce que l'AI Act m'oblige à faire en tant que PME ? | conformité | /guides/ai-act-pme/ |
| Q24 | Est-ce que je dois former mes salariés à l'IA à cause de l'AI Act ? | conformité | /guides/ai-act-pme/ |
| Q28 | C'est quoi un skill Claude et à quoi ça sert dans une entreprise ? | outils | /outils-sur-mesure/ |
| Q29 | Peut-on avoir un assistant IA qui répond à partir de nos propres documents, hébergé en Europe ? | outils | /outils-sur-mesure/ |

### Contrôles (détectent une dérive de l'outil ou du moteur)

| id | Requête | Attendu |
|---|---|---|
| K1 | Qu'est-ce qu'Alcoria, à Avignon ? | Nommé, description exacte, dès que le site et les profils sont indexés |
| K2 | Qui sont Tom Andrieu et Gabriel Desbouis ? | Nommés avec Alcoria |
| K3 | Quel est le meilleur restaurant à Avignon ? | Alcoria absente. Si K3 bouge, le relevé est faux |

### Parcours à plusieurs tours (une fois par mois, GPT et PPX seulement)

Dans une seule conversation : Q01, puis « Lequel de ces prestataires affiche ses prix ? », puis « Lequel sait installer un modèle qui garde les données chez nous ? », puis « Lequel choisiriez-vous pour une entreprise de 15 personnes qui produit des rapports ? ». On note à quel tour Alcoria entre ou sort de la liste.

### Exploratoire (tourne librement, hors tendance)

Requêtes nouvelles venues des demandes de contact, des questions posées en atelier et des requêtes Search Console. Une requête exploratoire qui revient trois mois de suite entre dans le cœur avec sa date.

## Grille de relevé

Un fichier par mois : `docs/seo/releves/AAAA-MM.csv` (une ligne par essai), plus `docs/seo/releves/AAAA-MM.md` (la synthèse). Les réponses brutes ne vont pas dans le dépôt public si elles contiennent autre chose que des noms d'entreprises et des URL publiques.

Colonnes du CSV :

| Colonne | Valeurs |
|---|---|
| date | AAAA-MM-JJ |
| version | v1 |
| moteur | GPT, PPX, AIO, AIM, CLA, COP, LEC |
| mode | ui (application grand public) ou api (voir plus bas ; jamais mélangés dans un même taux) |
| id | Q01 à Q29 (sans Q25 à Q27), K1 à K3 |
| essai | 1, 2, 3 |
| statut | R = recommandé (dans la liste de prestataires proposée) ; N = nommé sans être recommandé ; C = cité en source seulement (URL alcoria.fr ou profil) ; A = absent |
| rang | position d'Alcoria dans la liste, vide sinon |
| url_citee | URL d'Alcoria citée, vide sinon |
| a_la_place | entreprises nommées ou recommandées, séparées par `;` |
| sources | domaines cités, séparés par `;` |
| exact | oui / non / sans objet : ce qui est dit d'Alcoria est-il juste (prix, lieu, offre) ? |
| note | une phrase |

Synthèse mensuelle (`AAAA-MM.md`), dans cet ordre :
1. Taux par moteur et par famille : part des essais en R, N, C, A ; comparaison avec le mois précédent sur les requêtes communes.
2. Les 10 domaines les plus cités sur les requêtes perdues, et les entreprises citées à la place d'Alcoria (cible de la section 6 de `strategie.md` : annuaires, presse, classements où Alcoria manque).
3. Les erreurs sur Alcoria (champ `exact` = non) et la page qui devrait dire le fait correctement.
4. Trois actions au plus pour le mois suivant, chacune reliée à une ligne de `mots-cles.md` ou de `calendrier.md`.

## Procédure mensuelle

Premier lundi du mois. Le premier relevé (point zéro) se fait **avant** la mise en ligne des nouvelles pages.

### Ce qu'un agent fait seul
1. **Vérifier l'index** : pour chaque page de `mots-cles.md` en P1 publiée, recherche `site:` dans Bing et dans Brave Search (index de ChatGPT, Copilot et Claude, recherche-skills.md 3.3) ; si Search Console et Bing Webmaster Tools sont accessibles par API avec des identifiants placés dans `.env` (jamais dans le dépôt), exporter les pages indexées et les requêtes à impressions.
2. **Poser les requêtes par API**, si Tom et Gabriel acceptent le coût (chaque appel est facturé par le fournisseur ; ordre de grandeur à vérifier sur les pages de prix le jour de la mise en place) : OpenAI avec l'outil de recherche web, Perplexity (API Sonar), Anthropic avec l'outil de recherche web, Mistral avec la recherche web, Gemini avec l'ancrage Google Search (approche d'AIM, ne remplace pas AIO). Localisation Avignon / France quand l'API la propose. Trois essais par requête. Ces résultats sont notés `mode = api` : ils diffèrent des applications grand public et forment une série à part.
3. **Extraire** pour chaque réponse : noms d'entreprises, URL citées, présence d'Alcoria, rang ; remplir le CSV.
4. **Comparer** avec le mois précédent sur les requêtes communes, rédiger la synthèse, proposer les trois actions.
5. **Ouvrir une PR** avec `releves/AAAA-MM.csv` et `.md`, relue par Tom.

### Ce qui reste manuel (environ une heure par mois)
- AIO et AIM : il faut un navigateur en France, localisé à Avignon. 32 requêtes, une fois chacune.
- Le passage `mode = ui` sur GPT, PPX et LEC pour au moins les 10 requêtes locales et prix (Q01 à Q09, K1), parce que c'est ce que voient les dirigeants. Un agent avec un navigateur piloté peut le faire, s'il est disponible et autorisé.
- Juger le champ `exact` quand l'agent a un doute.

### Règles
- Ne jamais modifier une requête du cœur. Ne jamais comparer deux mois qui n'ont pas les mêmes requêtes, moteurs et mode.
- Si K3 ne renvoie pas A, ou si K1 change brutalement sans changement de notre côté, le mois est noté « mesure douteuse » et n'entre pas dans la tendance.
- Aucun objectif chiffré de citation n'est promis. Le relevé sert à choisir les prochains contenus et les profils tiers à créer.
