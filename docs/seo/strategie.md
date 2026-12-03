# Stratégie SEO et AEO d'Alcoria

3 décembre 2026. À lire avec `mots-cles.md` (la carte des requêtes), `programmatique.md`, `aeo-suivi.md` et `calendrier.md`.
La technique (balises, JSON-LD, robots.txt, llms.txt, sitemap, IndexNow) est tranchée dans `/mnt/project-files/site-alcoria-final/seo/recherche-skills.md`, sections 3.1 à 3.6. Ce document ne la répète pas.
Faits, prix et interdits : `.claude/product-marketing.md`, `apps/site/site.config.json`, grille de Gabriel. Formats de contenu : `.claude/rules/contenu.md` (vérifiés par `apps/site/tools/contenu.test.js`). Aucune promesse de classement ici, seulement des paris et leur ordre.

## 1. Le terrain, en bref

Recherche du 3 décembre 2026 (sources en fin de document).

- **Les requêtes nationales sont prises.** Sur « audit IA PME », « formation IA OPCO », « IA pour artisan », « IA bureau d'études », « Mistral vs ChatGPT », « IA souveraine », « AI Act PME », les mêmes deux sites reviennent partout : Tensoria (Toulouse, des centaines d'articles, une page par métier, une page par ville dont Marseille) et The Intelligence Academy (des dizaines d'articles par requête, parfois plusieurs sur la même). Puis des agrégateurs : MaFormation (une page « formation IA [ville] », Avignon et Nîmes comprises), La Fabrique du Net (classements d'agences IA PACA et Marseille), Studeria (« top 10 formations Claude à [ville] »), Malt (profils). Un domaine neuf ne les dépasse pas sur ces têtes de requête dans les 90 jours.
- **Le local est occupé mais faible.** Autour d'Avignon, on trouve Data Lumen (Châteauneuf-du-Pape, 800 € HT/jour affichés, aucun nom de fondateur ni cas client sur la page), SAB84 (formation IA pour TPE à Avignon, inscrite sur France Num, sans prix), Barberin (agents IA, Vaucluse), Versatik (siège à Marseille, page « agence IA Avignon » générique), Vpcrazy (pages « expert IA [commune] » clonées). Côté institutions : la CMA PACA forme à Avignon (« S'initier à l'IA », 1 jour, 273 €, dates 2027 publiées), la CCI de Vaucluse fait des webinaires IA, la CPME 84 des petits-déjeuners. Personne ne signe ses pages par une personne identifiable avec une preuve vérifiable. C'est l'ouverture.
- **Les dispositifs publics captent l'intention « gratuit / financé ».** Région Sud « Mon assistant IA » (conseil 100 % pris en charge, PME d'au moins 2 actifs et plus d'un an, fiche à jour du 7 juillet 2026), Atlas « IA-tlas » (100 % pour les 1 à 49 salariés des branches Atlas, dossiers avant le 15 décembre 2026), AKTO qui a suspendu le PDC des moins de 50 salariés pour dix branches (brève du 22 septembre 2026). Ces pages officielles sont rares, sèches et mal expliquées : bon terrain pour un guide honnête.
- **Alcoria n'est pas Qualiopi** (d'après la stratégie d'octobre, il faut une première formation réalisée et environ quatre mois). Toute page sur le financement dit clairement ce qu'Alcoria peut et ne peut pas faire financer aujourd'hui.

## 2. Positionnement de recherche

### Ce qu'Alcoria peut gagner vite (0 à 90 jours)
| Terrain | Pourquoi c'est atteignable |
|---|---|
| La marque : « Alcoria », « Alcoria Avignon », « Tom Andrieu », « Gabriel Desbouis » | Aucun concurrent. Il faut que le site, LinkedIn, GBP et les annuaires disent la même chose |
| Le pack local Google et les réponses locales des IA : « formation IA Avignon », « consultant IA Avignon », « audit IA Vaucluse » | Peu de fiches GBP spécialisées, aucune avec des avis (à vérifier dans Maps), pages concurrentes sans auteur |
| La longue traîne outil + lieu : « formation Claude Code Avignon », « formation Mistral Vibe », « formation Le Chat entreprise Vaucluse », « skill Claude rapports » | Offre rare localement ; les pages nationales ne parlent pas des skills ni de Mistral Vibe en pratique |
| Le prix : « prix audit IA PME », « combien coûte une formation IA » | Presque tout le marché écrit « sur devis ». Alcoria publie une grille réelle : c'est l'information que les IA cherchent et ne trouvent pas |
| Les dispositifs de la région : « Mon assistant IA Région Sud », « financer formation IA Vaucluse » | Peu de contenu explicatif, et une vraie question de dirigeant local |

### Ce qu'Alcoria peut viser plus tard (6 à 18 mois, si les premiers paris prennent)
« audit IA PME », « formation IA entreprise », « IA pour artisans », « IA courtier assurance », « IA bureau d'études », « IA et RGPD », « Mistral ou ChatGPT en entreprise », « AI Act PME ». Il faut d'abord de l'autorité (liens, mentions, avis) et des pages métiers vérifiées. Le levier propre à Alcoria : du vécu (ateliers donnés, outils fabriqués), des pages signées, une grille publiée.

### Ce qu'Alcoria ne vise jamais
« ChatGPT », « IA » et toute définition générale ; « formation IA gratuite » ; « formation IA CPF » (non éligible, et la cible n'est pas le salarié qui cherche seul) ; « agence IA Paris » et autres villes hors zone ; « chatbot site internet », « SEO IA », « contenu IA » (hors cible d'après le cadrage) ; « meilleure agence IA [ville] » en auto-classement (contre-productif d'après `ai-seo`, référence citations-vs-recommendations) ; toute page « IA + commune » sans contenu propre.

## 3. Architecture cible

Arborescence plate, URL en minuscules sans accents, barre oblique finale, comme le build actuel (`/blog/<slug>/`).

```
/                                   accueil : Avignon, Vaucluse, les deux familles, l'avis
├── /audit-ia/                      service pilier : audit d'entreprise (requête « audit IA PME »)
├── /formations/                    hub formations (requête « formation IA entreprise » + Avignon)
│   └── /formations/<slug>/         une page par formation (contenu : apps/site/content/formations/)
├── /outils-sur-mesure/             service : skills, assistants, agents, modèles hébergés en Europe
│   └── /exemples/<slug>/           exemples d'outils (contenu : apps/site/content/exemples/), annoncés comme démonstrations
├── /direction-ia/                  direction IA externalisée et suivi (P2)
├── /tarifs/                        la grille, en texte, datée (« prix audit IA », « combien coûte »)
├── /ia-pour/                       hub des pages métiers, rangé par famille (manuel / dossier)
│   └── /ia-pour/<slug>/            programmatique (apps/site/content/metiers/, adresse fixée par .claude/rules/contenu.md)
├── /guides/                        pages piliers informationnelles, mises à jour, signées
│   ├── /guides/financer-formation-ia/
│   ├── /guides/ia-donnees-confidentielles/   (RGPD, souveraineté, ce qui peut sortir)
│   ├── /guides/ai-act-pme/
│   └── /guides/ia-pme-par-ou-commencer/
├── /blog/<slug>/                   articles (requêtes de traîne, comparatifs, retours d'ateliers)
├── /a-propos/                      l'entité : qui, où, quoi, depuis quand, faits vérifiables
│   ├── /auteurs/tom-andrieu/
│   └── /auteurs/gabriel-desbouis/
├── /partenaires/                   prestataires informatiques et cabinets comptables (P2)
└── /contact/
```

Règles :
- **Pas de page locale par ville au lancement.** Avignon et le Vaucluse vivent sur l'accueil, `/audit-ia/`, `/formations/`, `/a-propos/` et GBP. Une page `/ia-entreprise-nimes/` ou `/formation-ia-marseille/` n'existe que si elle passe les conditions de `programmatique.md` (gabarit « local »).
- **Les guides sont des piliers**, chacun lié à 4 à 8 articles et aux pages services. Les articles renvoient à leur pilier et à une page service dans les deux premiers paragraphes (règles de maillage : recherche-skills.md 3.5).
- **Auteurs** : chaque page de contenu est signée `tom` ou `gabriel`, avec une page auteur (bio factuelle, LinkedIn, ce qu'il a construit, ce qu'il a écrit). Jamais « L'équipe ».
- **Navigation** : Audit, Formations, Outils, Métiers (`/ia-pour/`), Tarifs, Blog, Contact. Les guides passent par le pied de page et le maillage.
- **Données structurées et fichiers pour agents** : déjà décidés (recherche-skills.md 3.2 et 3.3). Ajout : `/tarifs/` en HTML lisible, plus une version `tarifs.md` liée dans `llms.txt` (`ai-seo`, section machine-readable files), à générer depuis la même source que la page pour qu'elles ne divergent jamais.

## 4. Une requête = une page

1. Chaque requête de `mots-cles.md` a **une seule page cible**. Une nouvelle page commence par une recherche dans `mots-cles.md` et dans `apps/site/content/` (brouillons compris). Si la requête a déjà sa page, on met cette page à jour.
2. **Service contre article** : la requête commerciale (« audit IA PME », « formation Claude Code ») va à la page service ou formation. L'article traite la question voisine (« que contient un audit IA », « Claude Code pour un non-développeur ? ») et renvoie à la page service avec l'ancre exacte de sa requête.
3. **Métier contre article** : « IA pour [métier] » appartient à `/ia-pour/<slug>/`. Un article sur un cas précis de ce métier (« automatiser le rapport de sinistre ») renvoie à la page métier, et la page métier liste l'article.
4. **Formation contre outil** : « formation Claude » va à `/formations/formation-claude/`. « Claude ou ChatGPT pour une PME » est un article. « Claude Code » sans « formation » n'est pas visé.
5. **Guide contre article** : le guide couvre le sujet entier (fan-out, `ai-seo`) ; un article ne reprend jamais la requête principale d'un guide.
6. **Contrôle mensuel** : dans Search Console, toute requête où deux URL d'Alcoria reçoivent des impressions sur 28 jours est signalée. On garde la meilleure, on fusionne ou on redirige l'autre (301) et on met `mots-cles.md` à jour.
7. Les tags du blog ne génèrent pas de pages indexées (recherche-skills.md 3.5).

## 5. Plan AEO

### L'entité
- **Nom** : « Alcoria », jamais « Alcoria IA », « Alcoria Conseil » ni « Alcoria SAS » dans les textes visibles (la raison sociale complète va dans les mentions légales et le JSON-LD `legalName` une fois le SIREN connu). Les homonymes existent probablement (vérifier dans l'annuaire des entreprises dès l'immatriculation) : la description d'une phrase lève l'ambiguïté.
- **Description d'une phrase, identique partout** (reprise de `site.config.json`, champ `resume`, première phrase) : « Alcoria est une société de conseil et de formation en intelligence artificielle installée près d'Avignon (Vaucluse). » La deuxième phrase peut varier selon la plateforme, la première jamais.
- **Catégorie** : conseil et formation en IA. Zone : Vaucluse, Bouches-du-Rhône, Gard. Les mêmes trois départements partout.
- **Fondateurs** : « Tom Andrieu, directeur général » et « Gabriel Desbouis, président », mêmes intitulés sur le site, LinkedIn et les annuaires. Leur titre LinkedIn cite Alcoria et Avignon.
- **`sameAs`** de l'Organization : page LinkedIn entreprise, GBP (une fois créé), dépôt GitHub public du site (le dépôt sera ouvert : c'est une preuve que les fondateurs fabriquent), Malt si utilisé, France Num si obtenu. `sameAs` des Person : LinkedIn, GitHub, X de Tom.
- **Cohérence NAP** : nom, adresse (ou zone de service), téléphone identiques au caractère près entre pied de page, JSON-LD, GBP, Bing Places et annuaires (recherche-skills.md 3.4). Rien n'est créé avant d'avoir le SIREN et l'adresse définitive : une fiche à corriger plus tard laisse des doublons.

### Profils tiers, par ordre
| # | Profil | Quand | Ce qu'on y met | Pourquoi |
|---|---|---|---|---|
| 1 | Page LinkedIn entreprise + profils de Tom et Gabriel | Semaine 1 | Description d'une phrase, site, zone, prestations, lien vers `/tarifs/` | Perplexity cite surtout les pages entreprise, ChatGPT surtout les posts (`ai-seo`, référence linkedin-ai-citations) ; c'est le canal existant de Gabriel |
| 2 | Google Business Profile, en zone de service (adresse masquée si pas de local recevant du public) | Dès SIREN + adresse | Catégorie principale à choisir dans l'interface GBP parmi les catégories de conseil et de formation (la liste française n'a pas été vérifiée ici), services avec prix de la grille, zone = 3 départements, photos réelles, posts | Pack local, AI Overviews, Gemini |
| 3 | Bing Places (import depuis GBP) + Bing Webmaster Tools | Le même jour que GBP | Identique à GBP | Index de ChatGPT et Copilot (recherche-skills.md 3.3) |
| 4 | Apple Business Connect | Mois 1 | Identique | Plans et Siri, coût nul |
| 5 | Brave Search : soumettre l'accueil et `/tarifs/` | Au lancement | | Index de Claude |
| 6 | Annuaire des entreprises (data.gouv), Pappers, Societe.com | Automatique après immatriculation | Vérifier code NAF, adresse, dirigeants | Les IA lisent ces fiches pour vérifier une société |
| 7 | France Num, réseau des Activateurs | Mois 1 (candidature) | Fiche avec les prestations | Annuaire de l'État, lien avec CCI et CMA ; SAB84 y figure déjà. Conditions non vérifiées (page protégée contre les robots) |
| 8 | Région Sud, « Mon assistant IA » : demander à la Région comment devenir prestataire retenu | Mois 1 | | Prestation de conseil financée à 100 %, exactement l'audit d'Alcoria. Mode de sélection non publié |
| 9 | La Fabrique du Net (agences IA PACA / Marseille), Codeur.com | Mois 2 | Profil complet, prix publics | Ces pages sortent sur « agence IA Marseille » et sont lues par les IA |
| 10 | Malt (profils de Tom et Gabriel, mention d'Alcoria) | Mois 2, si les fondateurs acceptent des missions par Malt | | Malt sort sur « consultant IA Nîmes » et voisins |
| 11 | CCI de Vaucluse, CPME 84, French Tech Grande Provence, un club (CJD, BNI, Réseau Entreprendre) | Mois 1 à 3 | Adhésion ou annuaire membre | Liens locaux et interventions (section 6) |
| 12 | Déclaration d'activité de formation, puis Qualiopi, puis catalogues OPCO (campusAtlas, AKTO) | Après la première formation vendue | | Rend les formations finançables ; les catalogues OPCO sont des pages tierces de forte confiance |
| 13 | Wikidata | Pas avant une couverture de presse indépendante | | Les IA s'en servent pour l'entité ; un élément sans référence est supprimé. Jamais de page Wikipédia écrite par Alcoria |

Programme « Ambassadeurs IA » de l'État : l'appel à manifestation d'intérêt a fermé le 15 septembre 2025. Surveiller une nouvelle session (page entreprises.gouv.fr/osezlia).

### Ce que les IA doivent pouvoir lire sur le site
- Une page `/a-propos/` qui répond en texte à : qui, où, depuis quand, quoi, combien, pour qui, qui ne pas viser.
- Les prix en texte sur `/tarifs/`, datés (« grille du 1er décembre 2026 »).
- Les faits vérifiables des fondateurs, formulés comme dans `product-marketing.md`, identiques partout.
- Chaque page et chaque H2 commence par la réponse (recherche-skills.md 3.3).
- Le premier relevé AEO (`aeo-suivi.md`) sert de point zéro avant toute publication.

## 6. Liens entrants, à la mesure de deux fondateurs

Budget : environ 2 heures par semaine. Ni achat de liens ni échange de liens en masse.

| Levier | Effort | Ce qu'on vise | Note |
|---|---|---|---|
| Profils et annuaires (section 5) | Une fois | 10 à 15 liens et mentions cohérents | Base de l'entité, peu de poids seul |
| Interventions locales | 1 par mois | Page d'événement avec lien : CCI de Vaucluse (webinaires IA déjà organisés), CPME 84 (petits-déjeuners IA déjà organisés), agence CMA d'Avignon, Université d'Avignon (festival IA chaque automne), French Tech Grande Provence | Chaque intervention donne aussi un article « ce qu'on a montré » sur le blog |
| Presse locale | 1 sujet par trimestre | L'Écho du mardi (couvre les événements IA de la CCI et de la CPME), La Provence, Vaucluse Matin | Angle avec une donnée propre, pas l'annonce de création : par exemple le relevé « ce que répondent les IA à un artisan du Vaucluse » tiré d'`aeo-suivi.md`, ou le site open source |
| Relais | Continu | Une page partenaires chez le prestataire informatique et le cabinet comptable, un lien réciproque sur `/partenaires/` | Cible relais du cadrage |
| Open source | Continu | Dépôt GitHub du site, skills publiés, articles techniques de Tom | Liens de développeurs, preuve qu'ils fabriquent. Sans secret dans le dépôt (règle du projet) |
| LinkedIn de Gabriel, X de Tom | Hebdo | Mentions de marque, trafic de marque | Publier sur le site d'abord, puis une version adaptée (recherche-skills.md 3.5) |
| Fédérations de métier | 1 à 2 par semestre | Atelier ou article pour la CAPEB 84, la FFB, une chambre de courtiers | Les pages métiers s'en servent comme source et comme lien |

Ce qui ne se fait pas : communiqués sur des plateformes payantes, annuaires génériques sans trafic, commentaires de blog, articles invités achetés.

## 7. Les 90 premiers jours

Du 7 décembre 2026 au 7 mars 2027. Détail des contenus : `calendrier.md`.

**Semaines 1 et 2 : fondations**
1. Relevé AEO zéro (`aeo-suivi.md`), avant toute publication.
2. Search Console, Bing Webmaster Tools, soumission Brave, IndexNow au déploiement (recherche-skills.md).
3. LinkedIn entreprise, titres des deux profils. Description d'une phrase figée.
4. Pages `/a-propos/`, `/auteurs/…`, `/tarifs/`, `/audit-ia/`, `/formations/` et les formations déjà rédigées par l'autre agent.
5. Le validateur des pages programmatiques dans le build (`programmatique.md`) avant la première page métier.

**Semaines 3 à 6 : local et premiers piliers**
6. GBP, Bing Places, Apple dès le SIREN. Premiers avis demandés aux participants des ateliers réels, sans filtrage.
7. Guides `financer-formation-ia` et `ia-donnees-confidentielles`.
8. 4 à 6 pages métiers, celles où les fondateurs ont un vécu (famille B d'abord : la seule piste commerciale est là).
9. France Num, contact Région Sud, CCI de Vaucluse.

**Semaines 7 à 13 : élargir et mesurer**
10. Guides `ai-act-pme` et `ia-pme-par-ou-commencer`, 6 à 10 pages métiers de plus, articles de traîne.
11. Première intervention locale, premier sujet presse.
12. Deuxième relevé AEO (mois 2), troisième (mois 3). Les requêtes perdues alimentent le calendrier suivant.
13. Premier passage « un pas par jour » (`seo-content`) sur les pages qui ont des impressions en position 8 à 20.

**Ce qu'on regarde à 90 jours** : pages indexées dans Google et Bing, impressions par cluster dans Search Console, présence dans le pack local sur 3 requêtes, taux de citation par moteur dans le relevé AEO, demandes de contact par page d'entrée. Pas d'objectif chiffré de positions.

## Sources consultées le 3 décembre 2026

- Insee Première n° 2120, « Les TIC dans les entreprises en 2025 », 21 juillet 2026 : https://www.insee.fr/fr/statistiques/9025878 (18 % des entreprises de 10 salariés ou plus utilisent au moins une technologie d'IA en 2025, contre 10 % en 2024 ; 15 % chez les 10 à 49 salariés ; 10 % dans la construction ; 33 % dans les activités spécialisées, scientifiques et techniques)
- Région Sud, « Mon assistant IA », fiche Les-aides.fr à jour du 7 juillet 2026 : https://les-aides.fr/aide/dCIf3w/region-sud/mon-assistant-ia.html
- Atlas, IA-tlas, présenté par Global Knowledge : https://www.globalknowledge.com/fr-fr/france/fr/ia-tlas-offer
- AKTO, suspension du PDC pour les moins de 50 salariés de dix branches, 22 septembre 2026 : https://www.akto.fr/breve/entreprises-moins-50-salaries-suspension-financement-formations-pdc/
- Opco EP, diagnostic IA (Pays de la Loire, pour comparaison), 29 mai 2026 : https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-diag-ia-pl-opcoep.pdf
- CMA PACA, « S'initier à l'IA dans un contexte professionnel », Avignon : https://www.cmar-paca.fr/detail-offre/sinitier-a-lia-dans-un-contexte-professionnel/generate/
- DGE, fiches pratiques IA pour les artisans, 9 octobre 2026 : https://www.entreprises.gouv.fr/la-dge/publications/adoption-de-lia-fiches-pratiques-destination-des-artisans
- DGE, catalogue des offreurs de solutions souveraines d'IA pour PME/ETI, 30 juillet 2026 : https://www.entreprises.gouv.fr/espace-entreprises/appels-a-projets-et-appels-a-manifestation-d-interet/catalogue-des-offreurs-de
- DGE, Ambassadeurs IA (AMI clos le 15 septembre 2025) : https://entreprises.gouv.fr/osezlia ; DREETS PACA, mise à jour du 29 mai 2026 : https://paca.dreets.gouv.fr/ambassadeurs-ia-des-experts-de-lintelligence-artificielle-dans-votre-region
- JDN, « AI Act article 4 réécrit », 13 novembre 2026 : https://www.journaldunet.com/intelligence-artificielle/1557865-ai-act-article-4-reecrit-ce-que-les-entreprises-doivent-encore-pouvoir-montrer/
- CAPEB, formation IA d'une journée (exemple de l'Aube), 12 juin 2026 : https://www.capeb.fr/actualites/l-ia-votre-nouvel-apprenti-pour-gagner-du-temps-au-quotidien
- CNIL, fiche « Cas d'usage de l'IA dans les TPE PME », novembre 2024 : https://cnil.fr/sites/cnil/files/2025-03/tpe_pme_ficheia_2_cas_d_usage.pdf
- Concurrents locaux : https://datalumen.fr/agence-data-ia-avignon.html ; https://www.sab84-ad.com/ (modifiée le 19 octobre 2026) ; https://versatik.net/fr/solutions-ia/agence-ia-avignon-vaucluse ; https://barberin.com/intelligence-artificielle/agents-ia/ ; https://vpcrazy.com/agence-webmarketing/expert-ia-morieres-les-avignon-84310/
- Concurrents nationaux dominants : https://tensoria.fr/blog/audit-ia-pme-methode-cout-2026 ; https://tensoria.fr/agence-ia-marseille ; https://www.the-intelligence-academy.com/blog/formation-ia-opco-financement
- Événements locaux : CCI de Vaucluse, webinaire IA TPE/PME (L'Écho du mardi, 1er juillet 2025) : https://www.echodumardi.com/economie/cci-de-vaucluse-lintelligence-artificielle-au-service-des-tpe-et-pme/?print=pdf ; CPME 84 (24 juin 2024) : https://www.echodumardi.com/economie/cpme-84-rencontre-thematique-autour-de-lia/?print=pdf ; Université d'Avignon, festival IA : https://univ-avignon.fr/en/tag/ia-festival
