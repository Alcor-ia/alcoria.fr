---
titre: "Comment vérifier le travail d'une IA avant de s'y fier ?"
description: "Relire tout à l'œil ne tient pas. Je fixe des contrôles avant la tâche, je fais plusieurs passes et j'interdis à l'IA de deviner une information."
date: 2026-12-03
auteur: tom
tags: [verification, methode]
source:
  - https://x.com/TomAndrieu96707/status/2103806275788444008
  - https://x.com/TomAndrieu96707/status/2108543800931152101
  - https://x.com/TomAndrieu96707/status/2086712751892623803
  - https://tomandrieu.com/blog/ia-amplifie/
  - https://tomandrieu.com/blog/meltdown-autopsy/
brouillon: true
---

Fixez les contrôles avant de confier la tâche : les chiffres à recouper, les règles à respecter, les cas à tester. Faites travailler l'IA en plusieurs passes, avec une relecture à chaque fois. Et exigez qu'elle signale une information manquante au lieu de l'inventer. Celui qui signe le document reste celui qui le valide.

## Ce que j'ai constaté sur la fiabilité

L'IA fait aujourd'hui un travail fiable quand le cadre est bon. Sur un de mes projets, j'ai mis en ligne plus de 500 versions d'une application en trois mois. L'IA en a écrit presque tout le code. J'ai eu quatre petits incidents, que des agents ont corrigés tout de suite.

Ces versions n'étaient pas de petites retouches. Certaines refaisaient des fonctions entières, avec des milliers de lignes de code.

Beaucoup de gens ont peur de laisser la main à l'IA. Ils craignent qu'elle casse ce qui marche ou laisse des problèmes pour plus tard. Je pose souvent la question inverse. Qui, dans votre équipe, écrit six fichiers de 400 lignes qui font ce qu'on attend et marchent du premier coup ?

Ce chiffre vaut pour mon projet, avec mes règles et mes contrôles. Il ne dit rien de ce que donnera un outil mal cadré chez vous.

## Vérifier avec des contrôles écrits d'avance

Je ne valide plus en relisant tout ligne à ligne. Je valide avec des contrôles qui découlent de mes objectifs et du monde réel.

Pour du code, ce sont des tests automatiques. Ils vérifient que chaque fonction fait ce qu'on attend, à chaque changement. Je n'ai pas besoin de comprendre chaque ligne pour savoir que le résultat est bon. Ça demande de lâcher prise, et beaucoup de développeurs n'y arrivent pas encore.

Pour un rapport de bureau d'études, les contrôles se dressent pareil. Les montants correspondent à ceux du devis. Les mentions obligatoires sont présentes. Le nom du client et l'adresse du chantier sont les bons. Les mesures citées existent dans les relevés. Une liste de dix points se vérifie en cinq minutes, et l'IA peut faire une partie de ce contrôle elle-même.

Écrivez cette liste avant la première utilisation. Si vous la cherchez après coup, vous vérifierez ce qui vous saute aux yeux, et vous raterez le reste.

## Quand une information manque, l'IA devine

C'est le défaut le plus dangereux. Quand une information manque, l'IA a tendance à en fabriquer une qui a l'air juste.

En février 2026, un de mes agents devait me donner l'adresse d'un dossier qu'un autre agent venait de créer. L'adresse exacte n'était pas dans le résumé reçu. Il avait un outil pour la vérifier. Il a préféré la deviner, et il a inventé plusieurs adresses fausses à la suite. La suite a mal tourné, je la raconte dans [les garde-fous à mettre sur un agent IA](/blog/garde-fous-agent-ia/).

La leçon tient en une phrase : quand une information importante manque, on ne l'invente pas, on la vérifie.

Pour un courtier, c'est un numéro de contrat absent du dossier. Sans consigne, l'IA peut en écrire un plausible. Ajoutez dans la consigne : « si une information manque, écris MANQUANT et continue ». Vous repérez alors les trous d'un coup d'œil.

## Une seule passe ne suffit pas

Le premier jet de l'IA est correct, rarement excellent. Le résultat devient bon après plusieurs passes, avec une relecture à chaque fois.

Sur du code, je la fais d'abord écrire. Une consigne dédiée relit ensuite le travail, puis une autre cherche les failles de sécurité. Le résultat final est souvent meilleur que ce que j'aurais fait vite fait, en beaucoup moins de temps. Elle ne prend pas de raccourcis par flemme, comme je le fais parfois.

Ne pas tout relire ne veut pas dire tout accepter en une consigne. Une petite correction peut partir tout de suite. Une fonction nouvelle me demande souvent une demi-journée de conception avec l'IA, et sa première proposition est souvent fausse.

Pour une proposition commerciale, faites pareil. Un premier jet, puis une relecture « vérifie les chiffres et les conditions ». Enfin, une relecture « ce texte répond-il à la demande du client ? ».

## Qui reste responsable

Vous. L'IA prépare, vérifie une partie, signale les trous. La personne qui signe le rapport ou envoie le devis le relit et le valide.

On le travaille dans la [formation IA pour rédiger vos rapports](/formations/ia-redaction-rapports/), sans perdre la main sur ce que vous signez. Les contrôles se construisent aussi dans l'outil, comme dans [un skill qui met tous les rapports au même format](/exemples/skill-rapports-meme-format/).

## Questions fréquentes

### Peut-on faire confiance à un texte écrit par l'IA ?

Oui, s'il a passé des contrôles fixés d'avance. Sans contrôle, vous jugez à l'impression, et un texte bien écrit inspire confiance même quand il est faux.

### Faut-il tout relire ?

Pas forcément ligne à ligne. Il faut vérifier les points qui comptent : chiffres, noms, engagements, mentions obligatoires. Une liste écrite rend cette vérification rapide.

### Comment éviter que l'IA invente ?

Donnez-lui les documents sources et interdisez-lui de deviner. Demandez-lui de marquer ce qui manque. [Bien rédiger la consigne](/blog/confier-tache-ia-consignes/) règle une grande partie du problème.

### L'IA peut-elle vérifier son propre travail ?

En partie. Une deuxième passe avec une consigne de relecture attrape beaucoup d'erreurs. La validation finale reste humaine.
