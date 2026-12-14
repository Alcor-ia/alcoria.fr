---
version: alpha
name: Alcoria
description: Conseil et formation IA près d'Avignon. Site sobre, papier et nuit, une seule touche d'or.
colors:
  primary: "#151514"
  encre: "#151514"
  papier: "#EFEDE8"
  papier-2: "#F6F5F1"
  nuit: "#0E1733"
  or: "#FABB3C"
  or-pale: "#F6E7BD"
  gris: "#6B6A64"
  gris-marque: "#8A8984"
  texte-2: "#4F4E48"
  texte-nuit: "#B9BAB9"
  trait: "rgba(21,21,20,.16)"
  trait-nuit: "rgba(239,237,232,.16)"
typography:
  marque:
    fontFamily: Sora
    fontSize: 1.35rem
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.035em
  h1:
    fontFamily: Sora
    fontSize: 7.6rem
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: -0.03em
  h2:
    fontFamily: Sora
    fontSize: 3.9rem
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: -0.03em
  h3:
    fontFamily: Sora
    fontSize: 2.1rem
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.028em
  grand:
    fontFamily: Sora
    fontSize: 1.55rem
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: -0.015em
    letterSpacing: -0.03em
  body-md:
    fontFamily: Red Hat Text
    fontSize: 1.1rem
    fontWeight: 400
    lineHeight: 1.55
  body-lg:
    fontFamily: Red Hat Text
    fontSize: 1.3rem
    fontWeight: 400
    lineHeight: 1.5
  bouton:
    fontFamily: Red Hat Text
    fontSize: 1.02rem
    fontWeight: 600
    lineHeight: 1
  note:
    fontFamily: Red Hat Text
    fontSize: 0.95rem
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: Red Hat Mono
    fontSize: 0.8rem
    fontWeight: 500
    lineHeight: 2.4
    letterSpacing: 0.1em
  italique:
    fontFamily: Red Hat Display
    fontSize: 1.5rem
    fontWeight: 500
    lineHeight: 1
rounded:
  sm: 4px
  md: 14px
  lg: 18px
  full: 999px
spacing:
  gouttiere-min: 20px
  gouttiere-max: 72px
  section-min: 60px
  section-max: 112px
  nav: 68px
  cible: 44px
  bouton: 54px
  colonne: 1600px
motion:
  ease:
    duration: 450ms
    timingFunction: cubic-bezier(.32, .72, 0, 1)
  couleur:
    duration: 250ms
    timingFunction: ease
  soulignement:
    duration: 600ms
    timingFunction: cubic-bezier(.32, .72, 0, 1)
  scene:
    duration: 800ms
    timingFunction: ease
components:
  page-papier:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.encre}"
    typography: "{typography.body-md}"
  page-papier-2:
    backgroundColor: "{colors.papier-2}"
    textColor: "{colors.texte-2}"
  page-nuit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.papier}"
  texte-secondaire:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.gris}"
    typography: "{typography.note}"
  texte-nuit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.texte-nuit}"
  button-primary:
    backgroundColor: "{colors.or}"
    textColor: "{colors.encre}"
    typography: "{typography.bouton}"
    rounded: "{rounded.full}"
    height: 54px
    padding: 0 1.6em
  button-primary-hover:
    backgroundColor: "{colors.or-pale}"
    textColor: "{colors.encre}"
  button-ligne:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.papier}"
    rounded: "{rounded.full}"
    height: 54px
  button-petit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.papier}"
    rounded: "{rounded.full}"
    height: 42px
    padding: 0 1.1em
  lockup:
    textColor: "{colors.encre}"
    typography: "{typography.marque}"
  lockup-nuit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.or}"
  lockup-papier:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.or}"
  preuve-nuit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.or}"
  numero-liste:
    textColor: "{colors.or}"
    typography: "{typography.mono}"
  champ:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.papier}"
    rounded: "{rounded.md}"
    height: 52px
  fiche:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.encre}"
    rounded: "{rounded.lg}"
  symbole-ia:
    textColor: "{colors.or}"
  symbole-pas-encore:
    textColor: "{colors.encre}"
  symbole-pas-forme:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.papier}"
  marque-grise:
    textColor: "{colors.gris-marque}"
  separateur:
    textColor: "{colors.trait}"
  separateur-nuit:
    textColor: "{colors.trait-nuit}"
---

# Alcoria

Ce fichier suit le format [DESIGN.md](https://github.com/google-labs-code/design.md) (version `alpha`) : les valeurs en tête, le pourquoi dessous. Il résume le système visuel du site `apps/site/` pour un agent qui construit une page, une image ou un document Alcoria. La source qui fait foi reste le code : les variables de `apps/site/src/css/style.css` (`:root`), le cœur 3D `apps/site/src/3d/core/brand.js` et les règles de `.claude/rules/` (`site.md`, `marque.md`, `copy.md`). Si une valeur change là-bas, elle change ici dans la même PR (`apps/site/tools/design.test.js` compare les couleurs).

## Overview

Deux associés près d'Avignon qui conseillent et forment des PME à l'IA. Le site doit leur ressembler : calme, net, beaucoup d'espace, peu de texte, peu d'animation. Le papier chaud (`papier`) et le bleu de nuit (`nuit`) alternent par grandes bandes pleine largeur ; l'or (`or`) est la seule couleur vive et se garde pour ce qui compte (un bouton, un chiffre, le symbole).

La retenue fait partie de la marque. Une page qui montre tous ses effets ressemble à une démo de studio, pas à deux consultants. Le nom et le logo sont fixés : on ne les redessine pas.

## Colors

- **Encre (#151514) :** le texte et les titres sur papier, le texte des boutons or. Couleur primaire.
- **Papier (#EFEDE8) :** le fond de la page. Plus chaud qu'un blanc pur.
- **Papier 2 (#F6F5F1) :** une bande claire qui se détache du papier (audit), séparée par un trait.
- **Nuit (#0E1733) :** les bandes sombres (accueil, contact, pied de page), le fond des images de partage et des bannières.
- **Or (#FABB3C) :** le bouton principal, le symbole, les chiffres et les numéros sur nuit. Une seule teinte d'or partout (site, scènes 3D, logo 3D, bannières). Sur papier, l'or ne colore que des formes (symbole, cercles et traits des étapes, puces, étoiles) : du texte or y serait illisible (1,5:1), alors le texte reste en encre.
- **Or pâle (#F6E7BD) :** le survol du bouton or.
- **Pas d'or foncé.** Il n'existe pas d'autre or que #FABB3C : un or assombri fait marron. Raison : Tom, 8 décembre 2026 (« on devrait JAMAIS l'utiliser, c'est assez moche »).
- **Gris (#6B6A64) :** les notes et légendes sur papier (4,6:1).
- **Texte 2 (#4F4E48) :** les paragraphes sous un titre sur papier (7,1:1).
- **Texte nuit (rgba(239,237,232,.74), ≈ #B9BAB9) :** les paragraphes sur nuit.
- **Gris marque (#8A8984) :** le gris de la charte, pour les fichiers de marque. Jamais pour du texte (3:1).
- **Traits :** `rgba(21,21,20,.16)` sur papier, `rgba(239,237,232,.16)` sur nuit. Les sections et les listes se séparent par ces filets de 1 px, jamais par des cartes ni des ombres.

Le symbole porte une seule couleur, et cette couleur a un sens : **or** pour qui travaille déjà avec l'IA (nous, ou un dirigeant), **noir** pour qui ne s'y est pas encore mis, **blanc** pour une équipe pas encore formée. Pas de symbole multicolore.

## Typography

- **Sora** (variable 100 à 800, licence OFL) : le nom « Alcoria » en 500 et tous les titres en 800, serrés (-0,03 em). Fichier : `apps/site/public/f/sora-latin-wght-normal.woff2`.
- **Red Hat Text** (300 à 700) : le texte courant, 400, interligne 1,55 ; les boutons en 600.
- **Red Hat Mono** 500 : les petits numéros en capitales espacées (0,1 em).
- **Red Hat Display** italique 500 : Sora n'a pas d'italique. Deux lignes seulement en italique (le « et » entre les deux prénoms, le message du pied de page).

Les tailles du front matter sont les maximums : sur le site, chaque titre suit un `clamp()` (par exemple `h1` de 2,4 rem à 7,6 rem, `h2` de 2 rem à 3,9 rem) et le texte courant va de 16 à 19 px. Titres en `text-wrap: balance`, paragraphes en `pretty`. Polices hébergées sur le site, jamais chargées depuis Google.

## Layout

- Colonne de 1600 px au plus, gouttière de `clamp(20px, 4.5vw, 72px)` qui respecte les encoches des téléphones.
- Sections espacées de `clamp(60px, 7vw, 112px)`. Bandes pleine largeur qui alternent papier et nuit.
- Mises en page en deux colonnes (texte d'un côté, scène 3D pleine hauteur de l'autre), qui passent sur une colonne sous 900 px.
- Une section porte un titre et au plus une ligne utile, puis un schéma, une frise ou une FAQ dépliante. Elle prend toute la largeur : un texte ne s'arrête pas à côté d'une moitié vide.
- Une animation 3D a sa propre section : titre et texte à gauche, scène dans un carré net à droite, jamais dans un rond ni un fondu.
- Barre du haut de 68 px, fixe, transparente en haut de page puis teintée et floutée.
- Cibles tactiles de 44 px au moins. Testé de 320 × 568 à 2560 × 1440.

## Elevation & Depth

Aucune ombre, aucune carte. La profondeur vient des scènes 3D et de l'alternance papier et nuit. Une image s'intègre dans la mise en page (écran partagé, pleine largeur, masque en fondu) plutôt que dans une boîte arrondie. Seules exceptions : le cadre des deux démos (`demo-outil`, `demo-audit`), la fiche des mentions légales et les cartes du schéma de l'accompagnement (`.acc-carte`, reliées au trait) : à partir de l'audit, une étape n'y est faite que de cartes, son titre et son texte compris, et aucun texte n'est posé à côté d'une carte. Ces cartes sont « artisanales » : un contour tracé à la plume, qui ondule à peine comme le trait du schéma (`apps/site/src/js/cartes.js`), et une ombre en quatre couches très légères, teintée d'encre (`rgba(21,21,20,…)` de 3 à 8 %, flou croissant, étendue négative), jamais une ombre grise ou dure ; au survol, chaque carte monte de 4 px en 0,25 s (`ease-out`), son ombre s'allonge, son icône penche, la flèche de ses liens avance et l'or de sa branche fait le tour de son contour, avec une souris seulement et jamais avec « réduire les animations ». Trois d'entre elles montrent leur sujet : la bande des logiciels qui défile, celle des fournisseurs d'IA et des agents pour les outils sur mesure, un aperçu du film des données pour les données. Ce qu'une carte montre va jusqu'à son bord, sans cadre ni fond à lui : le film, sans le titre de sa miniature, occupe un côté de la carte et s'y fond sur ses quatre bords, pour que le contour de la carte se voie tout autour ; une bande de logos tient sur un rang, d'un bord à l'autre, en haut, tout contre le bord. Le titre « Différentes façons de vous accompagner » est celui de ses quatre cartes : un grand panneau (`.acc-groupe`), un peu plus foncé que le papier, sans ombre, les contient, et elles y forment une grille sans vide. Raison : Tom, 13 décembre 2026 (« des cards un peu + stylé », « des shadow selon les skills d'emil », « des bordures avec les formes de la frise genre pas hyper droite », « un peu plus "artisanales" », puis « texte ET card comme ça c'est moche, je veux que des cards », « rends la vidéo + intégrée genre sans bordure, qu'elle se fonde en bordure de card et qu'elle prenne - de place, pareil pour la frise », « sur chaque card au hover faut faire une vraie animation de hover », « soit fais une big card qui encadre les 4 »).

## Shapes

- **Le symbole :** quatre pales (quarts de disque de rayon 38, coins en 16 et 84, tournés de 14°), l'étoile creuse au centre. Tracé SVG unique dans `apps/site/src/app/Symbole.jsx` (`#alc`), repris par le favicon. Dans le lockup, il mesure 1,18 em, à gauche du nom.
- **En 3D :** le même symbole épaissi et à peine incliné, d'une seule pièce. Noir sur blanc pour l'usage courant (icônes, avatars, logo des comptes), or sur nuit pour les bannières et les endroits à part.
- **Icônes :** deux familles, jamais mélangées dans un même bloc. Pour présenter (une offre, une étape, un schéma, une page), une icône 3D faite pour Alcoria, rendue comme les logos des marques (`apps/site/tools/logos-3d.js`) ou les scènes, dans les couleurs de la marque. Pour l'interface pure (démos, menus, boutons, champs, étiquettes, petites aides de 14 à 24 px), Centralicons, dans un seul style : `@central-icons-react/round-outlined-radius-2-stroke-1.5` (trait fin, arrondi, jamais plein), en `currentColor`, de la couleur du texte qu'elle accompagne. Une icône aide à lire, elle ne décore pas : pas d'icône devant chaque ligne. Raison : Tom, 8 décembre 2026.
- **Formes de l'interface :** boutons en pilule (`full`), menus, champs et cadres de démo à 14 px (`md`), fiche à 18 px (`lg`), petits détails à 4 px (`sm`). Puces et numéros d'étape en cercle, cerclés d'or.

## Motion & Micro-interaction

- Courbe de la maison : `cubic-bezier(.32, .72, 0, 1)`. Couleurs en 250 ms, flèche d'un bouton qui avance de 4 px en 450 ms au survol, soulignement or qui se dessine en 600 ms.
- Deux à cinq scènes 3D par page, une par rôle. Elles montrent l'IA d'Alcoria comme de petits outils réels en plâtre clair (classeurs, fichier à fiches, imprimante, armoire serveur, écran), floqués du symbole or. Jamais de boîte noire, de centre unique ni d'humain.
- Sur téléphone et sans carte graphique, la scène joue en vidéo ou en boucle WebP.
- Le texte ne bouge jamais : aucun effet d'apparition au défilement. Seuls les traits or des étapes se dessinent avec le défilement. Exception : le schéma de l'accompagnement, où les bulles des questions s'ouvrent et les icônes 3D tournent avec le défilement (`.claude/rules/site.md`).
- `prefers-reduced-motion` coupe toutes les transitions.

## Voice & Content Strategy

Tout texte visible suit `.claude/rules/copy.md`. L'essentiel :

- Alcoria dit « nous », jamais « on », et vouvoie le lecteur. Phrases courtes, à l'actif.
- Phrase d'accueil : « Nous accompagnons votre entreprise à l'ère de l'IA ». Phrase courte : « Conseil et formation IA près d'Avignon ».
- Jamais « expert », jamais de surtitre ni de sous-titre décoratif, pas de triade, pas de « ce n'est pas X, c'est Y », pas de peur.
- Nous promettons ce que nous faisons, jamais un gain chiffré. Aucun prix sur le site.
- Un bouton vers le formulaire commence par « Demander » ou « Parlons de » et tient en 2 à 4 mots.
- Aucun fait inventé sur Alcoria : chaque fait vient de Tom ou de Gabriel.

## Components

- **Bouton or** (`button-primary`) : l'action principale de la section, une par écran. Pilule de 54 px, flèche à droite.
- **Bouton ligne** (`button-ligne`) : l'action secondaire sur nuit, filet `trait-nuit` qui s'éclaire au survol.
- **Petit bouton** (`button-petit`) : « Nous écrire » dans la barre du haut.
- **Lockup** (`lockup`) : symbole + « Alcoria » en Sora 500. Symbole or, sur nuit comme sur papier.
- **Preuve** (`preuve-nuit`) : à côté du bouton de l'accueil, la note et le nombre de personnes formées, chiffres en Sora 700, en or sur nuit et en encre sur papier, sans bordure ni fond.
- **Liste d'offres** : titres h3 séparés par des filets, une phrase sous chacun.
- **Frise** (`apps/site/src/app/Frise.jsx`) : numéros dans des cercles cerclés d'or, reliés par un trait or net que le défilement dessine et ne rembobine jamais. Elle peut bifurquer en Y (deux voies titrées sous l'étape d'un choix), revenir sur une étape (boucle) et finir sur une flèche vers une autre page. Le texte d'une étape reste sous son titre, à côté de son point.
- **FAQ** (`apps/site/src/app/Faq.jsx`) : questions sous un petit « + » qui se déplie, filets de 1 px, sans carte.
- **Champ** (`champ`) : sur nuit, filet `trait-nuit`, rayon 14 px, l'or au focus.
- **Lien suite** : grand lien Sora 800 vers l'offre suivante, soulignement or au survol, flèche en encre.
- **Marque citée** : quand le texte nomme un logiciel, son petit logo 3D le précède et tourne une fois au survol (`apps/site/src/app/Marque.jsx`).

## Do's and Don'ts

- Do : alterner papier et nuit par grandes bandes, et laisser de l'espace.
- Do : garder l'or pour une action ou un chiffre par écran.
- Do : sur papier, l'or pour les formes et l'encre pour le texte (chiffres, flèches, numéros, liens).
- Do : poser le symbole or seulement sur ce qu'Alcoria a refait ou intègre chez le client, jamais sur l'IA d'un fournisseur.
- Do : vérifier chaque changement visible sur ordinateur et téléphone (`bun run test:ecrans`).
- Don't : cartes, ombres, dégradés décoratifs, effets d'apparition sur le texte.
- Don't : plus de trois symboles par page (le flocage des scènes ne compte pas), ni de symbole bicolore.
- Don't : une icône d'une autre bibliothèque, un emoji à la place d'une icône, ou un second style de Centralicons.
- Don't : une police chargée depuis un service externe, ou une autre famille que Sora et Red Hat.
- Don't : reprendre l'ancienne charte v1 (Instrument Serif, Mizar et Alcor, tissage) : elle est périmée.
- Don't : changer le nom, le logo, une couleur ou une phrase de marque à un seul endroit. Tous les endroits sont listés dans `.claude/rules/marque.md`.
