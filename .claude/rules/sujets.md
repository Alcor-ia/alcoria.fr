---
paths:
  - "apps/site/src/app/**"
  - "apps/site/src/3d/scenes/**"
  - "apps/site/public/demo/**"
  - "apps/site/public/schema-donnees/**"
  - "apps/site/site.config.json"
  - "apps/site/build.js"
  - "apps/site/agents/**"
  - "apps/serveur/**"
  - "apps/site/tools/video-partage.js"
  - "apps/site/tools/logo-3d.js"
  - "apps/site/tools/apercus-demo.js"
  - "apps/site/src/js/agent-schema.js"
  - "apps/site/src/js/schema.js"
  - "apps/site/src/js/nav.js"
  - "apps/site/src/js/eclat.js"
  - ".claude/product-marketing.md"
---
# Un sujet, tous ses endroits

Le site redit volontairement les mêmes choses d'une page à l'autre, pour que le lecteur les retienne : l'audit parle des outils sur mesure, l'accueil présente la formation, la frise de chaque page reprend le parcours. Un changement fait à un seul de ces endroits laisse les autres en retard. Raison : Tom, 9 décembre 2026 (« des fois on modifie une section et ça met pas à jour l'autre », « il faut vraiment qu'on ne passe plus à côté de ce genre de choses »).

## La consigne
1. **Tu touches un endroit d'un sujet, ou tu reçois un commentaire sur lui** (une section, une phrase, une étape de frise, une diapo, une question de FAQ) : cherche son sujet dans la carte ci-dessous, ouvre **tous** les autres endroits de ce sujet, applique-leur le même changement ou vérifie qu'il tient déjà. Un endroit peut appartenir à plusieurs sujets : fais-les tous.
2. **Un retour de Tom sur le style vaut pour tous les endroits semblables**, pas seulement pour celui qu'il a commenté : « trop de texte » sur une section de la formation se corrige aussi sur l'accueil, l'audit et les pages qui en parlent. Un retour qui vaut au-delà d'un endroit s'écrit en règle (ici, dans `.claude/rules/site.md` ou `.claude/rules/copy.md`), avec sa raison et sa date, dans le même commit.
3. **Une seule source plutôt que des copies.** Une phrase que plusieurs pages disent vit dans `apps/site/src/app/commun.js` et s'importe ; une démo vit dans `apps/site/public/demo/` et s'intègre en iframe (`DemoAudit`, `DemoOutil` d'`Offre.jsx`) ; le schéma des données vit dans `apps/site/public/schema-donnees/` (diapo de l'exemple d'audit) ; le film des données vit dans `apps/site/public/v/film-donnees.mp4` et se pose avec `FilmDonnees.jsx`. Avant de réécrire une phrase qui existe ailleurs, importe-la ; si une page doit la dire autrement, c'est une décision de Tom, notée en commentaire du code à côté de la variante.
4. **Dis-le dans le rapport et dans la PR** : la liste des endroits du sujet, chacun coché (changé), « vérifié, rien à changer » ou « sans objet ».
5. Les images et le film qui recopient du texte (`tools/video-partage.js`, `tools/logo-3d.js`, aperçus `tools/apercus-demo.js`) se refont après le changement ; s'il n'est pas possible de les refaire, dis-le dans la PR.
6. Un nouvel endroit (une section, une diapo, une page, une constante de `commun.js`) s'ajoute à la carte dans le commit qui le crée.

`apps/site/tools/sujets.test.js` fait échouer `bun test` quand la carte ment (fichier, section ou constante qui n'existe plus), quand une section d'une page d'offre, une diapo de l'exemple d'audit ou une constante de `commun.js` n'y figure pas, quand un fichier de la carte échappe aux `paths` ci-dessus, quand une phrase de `commun.js` est recopiée à la main ailleurs, quand le film ou l'image de partage ne disent plus ce que dit l'accueil, quand le lien « Suite » d'une page n'est plus un titre de l'accueil, et quand une démo ou le schéma est copié. Les écarts connus et pas encore tranchés y sont listés (`A_TRANCHER`) : le test échoue aussi quand l'un d'eux disparaît, pour qu'on le retire de la liste.

Écriture de la carte : un chemin sans dossier est dans `apps/site/src/app/` ; un chemin avec dossier part de `apps/site/`, sauf s'il commence par `apps/` ou `.claude/`. `fichier#id` désigne une section (`id` de `Bloc`, de `section`, d'une diapo) ; `fichier:NOM` une constante ou une clé.

## La carte

### L'accompagnement (ce que nous vendons)
Source : `commun.js:ACCOMPAGNEMENT` et le schéma `Accompagnement.jsx` (un seul composant, avec son titre et sa phrase, `Accompagnement.jsx:TITRE` et `Accompagnement.jsx:INTRO`) : l'IA est là, le lecteur la voit passer avec ses questions, il fait le point avec nous (l'audit, puis un plan), ce dont son entreprise a besoin en branches (formation, outils sur mesure et agents, process et moyens de production, données et sécurité), puis, une fois l'entreprise transformée, nous ne la laissons pas tomber, de deux façons au choix (nous confier toute la partie IA, ou faire évoluer ses outils lui-même).
- Le dessin : un seul trait. Il est d'encre tant que l'IA est seule (elle arrive en haut : la scène 3D `src/3d/scenes/big-bang.js`, des gribouillis d'encre, morceaux de la courbe zêta de Riemann, projetés d'un coup puis rangés sur la droite critique, ses zéros en points d'or ; les zéros quittent la droite sur des arcs très fins et s'enroulent en spirale ; la droite fleurit aussitôt et son bas reste la tige de la fleur, parcourue de pensées d'or ; le big bang part d'un coup sur toute la fenêtre, au téléphone aussi (une spirale de petits points et d'anneaux fins, `src/js/eclat.js`), puis tout reprend sa place ; le pied de la tige est le point où naît le trait de la page, qui la prolonge et rejoint la gauche par une courbe en S) ; le lecteur est un point à côté, sur le quai ; à l'audit, une courbe d'or part de lui et rejoint le trait, qui est d'or à partir de là et continue après la dernière étape. L'or ne se voit que là où nous sommes avec lui. Chaque étape est un titre (avec une ligne très courte pour les deux premières) ; l'audit, le rapport mensuel, les quatre besoins et les deux façons de rester sont une icône et un titre, sans phrase ni trait, liés en entier à leur section ou à leur page (`.claude/rules/site.md`). Le trait descend à gauche, au téléphone comme sur ordinateur ; sur ordinateur, le titre et le texte d'une étape sont à gauche et ce à quoi elle mène à droite, au téléphone l'un sous l'autre (`.claude/rules/site.md`). Les questions du lecteur sont des bulles de discussion qui s'ouvrent une à une, et chaque icône 3D tourne vers le lecteur quand le défilement l'atteint (`public/logos/tour/`, `tools/logos-3d.js --tours`) ; le symbole n'est que sur les deux rapports. Styles `.acc-*` de la feuille commune, tracé `src/js/schema.js`.
- `Accueil.jsx#offre` (le schéma, seule section de l'accueil entre le haut et le contact, ses liens vers les pages d'offre), `Accompagnement.jsx#schema` (la page `/accompagnement/`, ses liens vers les pages d'offre), `Accompagnement.jsx#ecrire`.
- Le haut de `Accueil.jsx` (le h1 « Nous accompagnons votre entreprise à l'ère de l'IA » et la ligne qui part du lecteur, `.claude/rules/copy.md` règle 11).
- `offres.js:ACCOMPAGNER` (la ligne « Notre accompagnement » du menu et du pied), `Nav.jsx` (« L'offre » mène à la page, le bouton à côté ouvre le panneau : `src/js/nav.js`), `Pied.jsx`.
- `tools/video-partage.js` (titre, premier plan et plan de la frise), `tools/logo-3d.js` (`OG.titre`, le h1 de l'accueil ; l'image `public/og/accompagnement.png`).
- Les deux façons de rester touchent l'offre : Gabriel les relit (AGENTS.md).
- Raison : Tom, 12 décembre 2026, après le test de Jean-Marie : les dirigeants voient l'IA comme un train lancé à pleine vitesse, nous les aidons à monter, puis nous ne partons pas à la fin de notre passage. Le même jour, il demande un schéma à la place de la frise en trois temps (« le commencement, c'est le choc de l'IA », des branches plutôt qu'un ordre 1-2-3-4), puis une forme moins « brut de décoffrage » et une page pour ce schéma, ouverte par « L'offre » du menu.

### Le parcours (rendez-vous, audit, rapport d'audit, formation, outil ou agent, formation à l'outil, rapport mensuel)
Source : `commun.js:PARCOURS` (les étapes, leurs titres et leurs lignes).
- `Accueil.jsx#offre` : le schéma de l'accompagnement (`commun.js:ACCOMPAGNEMENT`), qui nomme l'audit, la formation, les outils sur mesure et le rapport mensuel sans reprendre toutes les étapes. Raison : Tom, 12 décembre 2026, après le test de Jean-Marie (« ce qu'on vend vraiment, c'est un accompagnement », « on ne les laisse pas tomber à la fin de notre passage »). L'accueil ne garde que ce schéma, sans titre au-dessus : chaque étape vit sur sa page (exemple, chiffres, démo). Raison : Tom, 13 décembre 2026 (« VIRER tout ce qu'il y a en dessous, et laisser seulement cette frise, et que chaque autre section se retrouve dans leurs pages dédiées »).
- `Audit.jsx#apres` : la frise de la formation au rapport mensuel.
- `commun.js:CONSTRUCTION_OUTIL` (`Outils.jsx#construction`) et `commun.js:DEPLOIEMENT_AGENT` (`Agent.jsx#deploiement`) : les mêmes étapes, détaillées.
- `site.config.json:resume`, `site.config.json:prestations`, `apps/site/agents/fichiers.js`, `apps/serveur/agents.js:INSTRUCTIONS` : le parcours raconté aux agents IA.
- `tools/video-partage.js` : le plan « Là où vous en êtes, et comment nous vous accompagnons » (frise lue dans `PARCOURS`).
- `public/demo/audit/index.html#s-calendrier` : les travaux proposés, de la formation au rapport mensuel ; la diapo « Les quatre parties ».

### Le premier rendez-vous
Source : `commun.js:PARCOURS` (étape `rendez-vous`).
- `Audit.jsx#dirigeant`, la question sur la visio de `Audit.jsx#questions`.
- `Pages.jsx` (page Nous écrire, « Par où commencer »).
- `site.config.json:prestations` (Audit d'entreprise), `apps/site/agents/fichiers.js` (« Audit d'entreprise »), `build.js` (`llms.txt`, ligne de `/audit/`).
- `public/demo/audit/index.html`, diapo « Deux jours chez vous » (Jour 1, le matin).

### L'audit
Source : `commun.js:PARCOURS` (étape `audit`).
- `Accueil.jsx#offre`.
- `Audit.jsx` en entier : `Audit.jsx#dirigeant`, `Audit.jsx#equipes`, `Audit.jsx#document`, `Audit.jsx#apres`, `Audit.jsx#questions`.
- `offres.js:OFFRES` (ligne du menu), `Pages.jsx` (À propos, Nous écrire), `ContactForm.jsx:DEMANDES`.
- `Formation.jsx#questions` (« souvent après l'audit »), `Donnees.jsx#entreprise` (« Pendant l'audit »), `Suivi.jsx#questions` (« il commence après un audit »).
- `site.config.json:prestations`, `site.config.json:offres`, `apps/site/agents/fichiers.js`, `build.js`.
- `tools/video-partage.js` (plan « D'abord, nous passons du temps… »), `src/3d/scenes/audit-carte.js`.
- `public/demo/audit/index.html`, diapo « Deux jours chez vous ».

### Le rapport d'audit et son exemple (Miralande Conseil, inventé)
Source : la démo `public/demo/audit/` (une seule, intégrée par `Offre.jsx:DemoAudit`) ; l'annonce `commun.js:ANNONCES` ; l'étape `rapport-audit` de `commun.js:PARCOURS`.
- `Audit.jsx#document`.
- `offres.js:DEMOS`, `Pages.jsx` (À propos, « Deux exemples »), `build.js` (`llms.txt`).
- `Offre.jsx:DemoAudit` (`title` et `alt`), `public/p/demo-audit.webp` et `public/p/demo-audit-ia.webp` (refaits par `tools/apercus-demo.js`), `tools/video-partage.js` (`PLAQUES.carte`).
- Les diapos : `public/demo/audit/index.html#s-carte`, `public/demo/audit/index.html#s-temps`, `public/demo/audit/index.html#s-priorites`, `public/demo/audit/index.html#s-matrice`, `public/demo/audit/index.html#s-outil`, `public/demo/audit/index.html#s-connexions`, `public/demo/audit/index.html#s-rapport`, `public/demo/audit/index.html#s-donnees`, `public/demo/audit/index.html#s-annees`, `public/demo/audit/index.html#s-calendrier`, la couverture, « Deux jours chez vous », « Les quatre parties », la fin ; leurs données dans `public/demo/audit/js/data.js`.

### La formation
Source : `commun.js:DEFINITIONS` (`formation`) et l'étape `formation` de `commun.js:PARCOURS`.
- `Accueil.jsx#offre`, la preuve du haut de l'accueil et de `/formation-ia/` (`Offre.jsx:Preuve`, deux chiffres 4,8/5 et +150), `Formation.jsx#ia` (les IA que nous apprenons à utiliser).
- `Formation.jsx` en entier : `Formation.jsx#formation` (frise `Formation.jsx:ETAPES`), `Formation.jsx#metiers`, `Formation.jsx#questions`.
- `Audit.jsx#apres` (étape de la frise), `Donnees.jsx#questions` (« Pendant la formation »), `Agent.jsx#deploiement` et `Outils.jsx#construction` (la formation à l'outil).
- `offres.js:OFFRES`, `offres.js:RUBRIQUES` (Exemples), `Contenu.jsx` (texte du hub Exemples), `ContactForm.jsx:DEMANDES`.
- `site.config.json:resume`, `site.config.json:prestations`, `site.config.json:offres`, `apps/site/agents/fichiers.js`.
- `tools/video-partage.js` (plan « Ensuite, nous formons vos équipes » et ses deux chiffres), `src/3d/scenes/offre-formation.js`.
- `public/demo/audit/index.html#s-calendrier` (« La formation », « La formation à l'outil »).

### Le skill (ce n'est pas un outil sur mesure)
Source : `commun.js:DEFINITIONS` (`skill`).
- `Formation.jsx#skill` (dans `Formation.jsx#questions`), l'étape « L'automatiser avec nous » de `Formation.jsx:ETAPES`.
- `commun.js:BRANCHE_LEGERE` (`Outils.jsx#construction`), la première branche de `commun.js:DEPLOIEMENT_AGENT` (`Agent.jsx#deploiement`), l'étape `outils` de `commun.js:PARCOURS` (« quelques skills suffisent »).
- `offres.js:RUBRIQUES`, `Contenu.jsx` (hub Exemples), `build.js` (liens sous un exemple).
- `site.config.json:resume`, `site.config.json:prestations`, `apps/site/agents/fichiers.js`.
- `public/demo/audit/index.html#s-annees` (« avec ses skills »).
- Règles : `.claude/rules/copy.md` (règle 12), `.claude/product-marketing.md`.

### L'outil sur mesure et sa démo (l'éditeur de rapports)
Source : `commun.js:DEFINITIONS` (`outil`), `commun.js:ANNONCES`, `commun.js:CONSTRUCTION_OUTIL` ; la démo `public/demo/outil/` (une seule, intégrée par `Offre.jsx:DemoOutil` et par la diapo `public/demo/audit/index.html#s-outil`).
- `Accueil.jsx#offre`.
- `Outils.jsx` en entier : `Outils.jsx#interface`, `Outils.jsx#demo` (légendes `Outils.jsx:EDITEUR`), `Outils.jsx#construction`, `Outils.jsx#technique` (le film des données), `Outils.jsx#questions` (dont les techniques : modèles et agents), la `description` de `Outils.jsx:page`.
- `Audit.jsx#apres` (lien « Voir à quoi ressemble un outil sur mesure »), `Agent.jsx#questions` (« un outil sur mesure »), `Agent.jsx#deploiement` (la troisième voie de `commun.js:DEPLOIEMENT_AGENT`, « Et s'il faut plus qu'un agent ? », qui reprend `DEFINITIONS.outil` et part vers `/outils-sur-mesure/`), `Suivi.jsx#questions` (la maintenance), `Formation.jsx:ETAPES` (dernière étape).
- `offres.js:OFFRES`, `offres.js:DEMOS`, `Pages.jsx` (À propos : « Des outils qui vous appartiennent »), `ContactForm.jsx:DEMANDES`.
- `Offre.jsx:DemoOutil` (`title` et `alt`), `public/p/demo-outil.webp`, `public/demo/outil/index.html#bandeau`, `public/demo/outil/index.html#accueil` (fenêtre d'accueil), `public/demo/outil/agent.webp`.
- Diapos de l'exemple d'audit : `public/demo/audit/index.html#s-outil`, `public/demo/audit/index.html#s-connexions`, `public/demo/audit/index.html#s-rapport`.
- `site.config.json:resume`, `site.config.json:prestations`, `site.config.json:offres`, `apps/site/agents/fichiers.js`.
- `tools/video-partage.js` (plans « Puis nous fabriquons vos outils » et « Un éditeur de rapports »), `src/3d/scenes/offre-outils.js`.
- Règles : `.claude/rules/copy.md` (règle 12, « interface adaptée »), `.claude/product-marketing.md`.

### Vos logiciels (nous les connaissons et y intégrons l'IA)
Source : `logos.js` et `Logos.jsx` (bandes `Defile`, `Bande`).
- `Formation.jsx#ia` (bandes « Fournisseurs d'IA » et « Outils d'IA »).
- `Outils.jsx#interface` (bande `Defile`), deux cartes du schéma de l'accompagnement (`Accompagnement.jsx#schema`, `Accueil.jsx#offre` : la même bande `Defile` des logiciels en bas de « Les process et moyens de production », et une bande `Defile` des fournisseurs d'IA et des agents en haut de « Vos outils sur mesure et vos agents »), `Outils.jsx#questions` (CRM, ERP), `Agent.jsx#questions`, `Agent.jsx#marche` (`agents-connus.js:AGENTS`), `Agent.jsx#anatomie` (`AgentSchema.jsx`).
- `Pages.jsx` (À propos : « Des outils qui vous appartiennent »).
- `tools/video-partage.js` (plan des logos), `src/3d/scenes/agent-logiciels.js`.

### L'agent
Source : `commun.js:DEFINITIONS` (`agent`), `commun.js:DEPLOIEMENT_AGENT`, `commun.js:BRANCHE_LEGERE`.
- `Agent.jsx` en entier : `Agent.jsx#anatomie` (`AgentSchema.jsx`, `src/js/agent-schema.js`), `Agent.jsx#marche`, `Agent.jsx#deploiement`, `Agent.jsx#questions`.
- `Formation.jsx#ia` (bande « Outils d'IA »), `Accueil.jsx#offre`.
- `Outils.jsx#construction` (branche vers l'agent), `Outils.jsx#technique` (agents sur mesure), `Donnees.jsx#questions` (« Que peut voir un agent ? »).
- `offres.js:OFFRES`, `Pages.jsx` (Nous écrire), `ContactForm.jsx:DEMANDES`.
- `site.config.json:resume`, `site.config.json:prestations`, `site.config.json:offres`, `apps/site/agents/fichiers.js`.
- La démo de l'outil (agents et leur étiquette, `public/demo/outil/demo.js`), `public/demo/audit/index.html#s-carte` (la carte « Avec l'IA »).

### La supervision (vous validez)
- `Agent.jsx#anatomie` (« jusqu'à ce que vous la validiez »), `Agent.jsx#deploiement` (étape `validation` de `commun.js:DEPLOIEMENT_AGENT`).
- `Outils.jsx#interface` (« prendre les bonnes décisions au bon moment »).
- `site.config.json:prestations` (Agent au quotidien), la démo de l'outil (`public/demo/outil/`), `tools/video-partage.js` (premier plan).

### Le rapport mensuel et les nouveautés du mois
Source : `commun.js:DEFINITIONS` (`rapport`), l'étape `rapport-mensuel` de `commun.js:PARCOURS`, `commun.js:NOUVEAUTES` (les exemples, avec leur source et leur date).
- `Accueil.jsx#offre`.
- `Suivi.jsx` en entier : `Suivi.jsx#rapport`, `Suivi.jsx#nouveautes`, `Suivi.jsx#questions`.
- `Audit.jsx#apres`, `Outils.jsx#construction`, `Agent.jsx#deploiement` (dernière étape de chaque frise).
- `offres.js:OFFRES`, `Pages.jsx` (Nous écrire), `ContactForm.jsx:DEMANDES`.
- `site.config.json:prestations`, `site.config.json:offres`, `apps/site/agents/fichiers.js`.
- `tools/video-partage.js` (plan « Et chaque mois… »), `src/3d/scenes/offre-suivi.js`, `public/demo/audit/index.html#s-calendrier`.
- Règles : `.claude/rules/copy.md` (règle 17, le nom « rapport mensuel »), `.claude/product-marketing.md`.

### Vos données (gouvernance, hébergement, agents sécurisés)
Source : `commun.js:DEFINITIONS` (`donnees`) ; le film `public/v/film-donnees.mp4` (un seul, posé par `FilmDonnees.jsx` sur `Donnees.jsx#film`, `Outils.jsx#technique` et, en aperçu, dans la carte « La gouvernance et la sécurité de vos données » du schéma de l'accompagnement, `Accompagnement.jsx#schema` et `Accueil.jsx#offre` ; il a remplacé le schéma sur ces deux pages : Tom, 11 décembre 2026, « met le en prod à la place du schéma des données ») ; le schéma `public/schema-donnees/donnees.json` (un seul exemple en quatre étapes et la phrase qui le suit, `suite`), dessiné par `public/schema-donnees/schema.js` sur la diapo `public/demo/audit/index.html#s-donnees`. Le film raconte la même chose avec une voix : son texte est dans `apps/site/tools/film-blender/minutage.py` (`TEXTE`), validé par Tom ; le changer demande de réenregistrer la voix et de refaire le rendu. Les techniques de `/outils-sur-mesure/` (les seules confirmées par Tom) sont dans `Outils.jsx#questions`.
- `Accueil.jsx#offre` (la branche « La gouvernance et la sécurité de vos données »).
- `Donnees.jsx` en entier : `Donnees.jsx#entreprise`, `Donnees.jsx#film`, `Donnees.jsx#questions`.
- `Outils.jsx#technique` (le même film), `Accompagnement.jsx#schema` et `Accueil.jsx#offre` (le même film, en aperçu dans la carte des données), `Agent.jsx#questions` (« Où vont vos données ? »), l'étape `maintenance` de `commun.js:DEPLOIEMENT_AGENT`, `Formation.jsx#questions` (« Sur quelle IA formez-vous ? »).
- `offres.js:OFFRES`, `ContactForm.jsx:DEMANDES`, `site.config.json:prestations`, `apps/site/agents/fichiers.js`.
- `tools/video-partage.js` (plan « Vous gardez la main… »), `src/3d/scenes/modeles-locaux.js`, `src/3d/scenes/offre-donnees.js`.
- À ne pas confondre : `Legal.jsx` parle des données du site, pas de celles du client.

### Les prix
Aucun prix sur le site, nulle part (Tom, 13 décembre 2026 : « ne met jamais les prix ») : ni montant, ni grille, ni « à partir de », ni lien `#prix`, ni prix dans le JSON-LD, `llms.txt` ou les fichiers lus par les agents. `site.config.json:offres` ne garde que le nom de chaque offre. `tools/contenu.test.js` (« aucun prix nulle part ») le vérifie.

### Les fondateurs
Source : `site.config.json:auteurs`.
- `Pied.jsx`, `Pages.jsx` (À propos, Nous écrire), `Contenu.jsx` (auteur d'un contenu), `Vision.jsx`.
- `build.js` (JSON-LD `sameAs`, `llms.txt`), `apps/serveur/agents.js`, `apps/site/agents/fichiers.js`.
- Hors du dépôt : voir `.claude/rules/marque.md`.

### Les liens entre les pages et les boutons
Source : `offres.js:OFFRES`, `offres.js:DEMOS`, `offres.js:RUBRIQUES` (noms et lignes du menu, du pied, de « À voir aussi ») ; `ContactForm.jsx:DEMANDES` (la phrase qui ouvre le formulaire).
- `Nav.jsx`, `Pied.jsx`, `Pages.jsx` (404, À propos).
- « À voir aussi » (`Offre.jsx:Voisins`) : `Audit.jsx#voir-aussi`, `Formation.jsx#voir-aussi`, `Outils.jsx#voir-aussi`, `Agent.jsx#voir-aussi`, `Suivi.jsx#voir-aussi`, `Donnees.jsx#voir-aussi`.
- « Suite » (`Offre.jsx:Suite`) : son texte est le nom de l'offre suivante dans le schéma de l'accueil (`Accueil.jsx#offre`, `commun.js:ACCOMPAGNEMENT`).
- Bandeau de fin (`Offre.jsx:Fin`) : `Accompagnement.jsx#ecrire`, `Audit.jsx#ecrire`, `Formation.jsx#ecrire`, `Outils.jsx#ecrire`, `Agent.jsx#ecrire`, `Suivi.jsx#ecrire`, `Donnees.jsx#ecrire` ; le contact de l'accueil, `Accueil.jsx#contact`.
- Règle : `.claude/rules/copy.md` (règle 14, les boutons).
