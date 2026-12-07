---
paths:
  - "apps/site/content/**"
  - "apps/site/src/app/**"
  - "apps/site/site.config.json"
  - "docs/linkedin/**"
---
# Le texte

Règles de Tom. Elles gagnent sur toute recette SEO ou marketing.

1. Écris, puis passe le texte par `write-copy` (règle des 75 %, échelle de suppression, test du doigt), `humanizer` et `avoid-ai-writing`, dans cet ordre. Même pour une ligne.
2. Lis `docs/audience.md` avant d'écrire pour un lecteur : ses mots, ses méfiances, ce qu'on promet.
3. On vouvoie le lecteur. Phrases de 20 mots au plus, à l'actif. Un exemple concret par section (un métier, une tâche).
4. Jamais : « expert » ou « expertise » (sauf le métier « expert-comptable »), « ingénieurs IA », surtitre, sous-titre décoratif, triade, « ce n'est pas X, c'est Y », révélation après deux-points, vocabulaire gonflé, peur (« être dépassé », « ère agentique », « transformation IA »), « la seule agence ». Seule exception : la section dirigeant de l'accueil peut dire que certains concurrents s'y mettent déjà et que le retard se rattrape mal, sans mot dramatique. Raison : Tom, 6 décembre 2026, après des tests avec des proches (« les gens vont rater le coche »).
5. Promesses : on promet ce qu'Alcoria fait (nous venons, nous regardons, nous écrivons un document, nous formons, nous fabriquons). Jamais un gain chiffré, un classement, un résultat garanti. Aucun financement n'est mentionné, nulle part : ni OPCO, ni CPF, ni Qualiopi, même pour dire que nous ne le proposons pas. Raison : Tom, 7 décembre 2026 (« n'en parle même pas du tout »).
6. Faits sur les fondateurs, seuls autorisés : applications IA mises en production, modèles déployés qui gardent les données en interne, plus de 150 personnes formées, note moyenne de 4,81/5 au questionnaire de fin de formation. On ne nomme ni ne décrit l'entreprise où ces faits ont eu lieu (pas « un éditeur de logiciels de santé ») : le lecteur ne doit pas croire qu'il n'y en a eu qu'une. Raison : Tom, 4 décembre 2026.
7. Formations : groupes de 8 personnes au plus, une journée par groupe, jamais de demi-journée, dans les bureaux du client. Raison : Tom, 7 décembre 2026.
8. Texte relu par deux regards neufs en parallèle (agents `copy-cutter` et `story-reviewer`) pour une page ou un parcours entier. Tu arbitres.
9. « Un skill », au masculin (Tom, 5 décembre 2026).
10. Alcoria parle en « nous », jamais en « on » (« Nous commençons par un audit », pas « On commence »). « On » reste possible quand il veut dire « les gens » (« on comprend en se trompant »). Quand deux verbes se suivent, un seul « nous » (« nous regardons vos équipes et repérons… »). `apps/site/tools/nous.test.js` bloque les cas courants. Raison : Tom, 6 décembre 2026, après le retour de Valentine et d'amis (« on vient voir » sonnait oral et peu professionnel).
11. Phrase d'accueil : « Trouvons ensemble où l'IA vous fait gagner du temps ». Au présent : le futur (« vous fera gagner ») promettait un résultat. Raison : Tom, 6 décembre 2026.
12. Un skill n'est pas un outil sur mesure. Le skill sert aux tâches simples de tous les jours et se fabrique pendant la formation (c'est compris). L'outil sur mesure est un logiciel : un écran simple et, derrière, des agents qui font l'essentiel du travail, branché sur les autres logiciels de l'entreprise. Exemple à reprendre : l'éditeur de rapports. On ne nomme ni ne dénigre un concurrent pour le dire. Raison : Tom, 7 décembre 2026 (« les skills je les compte pas dans les outils »).
13. On n'écrit pas que nous vérifions si les priorités de la direction sont celles des équipes. On dit que nous n'imposons rien aux équipes au nom du rendement, et que nous faisons en sorte qu'elles trouvent encore leur compte dans un travail qui change. Raison : Tom, 7 décembre 2026 (« c'est assez bizarre », « on veut pas forcer les employés »).
14. Un bouton qui mène au formulaire commence par « Demander » ou « Parlons de », ou par un verbe à l'impératif. Il tient en 2 à 4 mots et nomme ce que la page vend : « Demander une formation », « Demander un audit », « Demander un devis », « Parlons de votre projet », « Parlons de vos données ». Jamais « Parler de… » ni « Discutons… ». Il ne promet pas un rendez-vous pris en ligne, puisqu'il ouvre le formulaire. Le bouton du formulaire reste « Envoyer », le bouton court de la barre du haut « Nous écrire ». Raison : Tom, 7 décembre 2026 (« ça ne trigger pas l'envie de cliquer chez le client qui lit ça », « un autre verbe ou format genre "parlons" », « "Demander une formation" », « tu peux le faire pour tous les boutons »).
15. La suite d'un audit ou d'une formation s'écrit comme acquise : « Après l'audit, nous construisons avec vous », jamais « Si vous continuez… », qui fait penser au lecteur qu'il pourrait s'arrêter là. La condition de prix de l'audit se dit « peut être déduit si des outils sur mesure suivent », sans délai (Tom, 7 décembre 2026 : « dans les 3 mois » était trop agressif). Raison : Tom, 7 décembre 2026 (« ça peut leur mettre dans la tête qu'ils vont pas continuer… faut toujours être positif »).
16. Un prix se dit « prix d'exemple » et « à partir de » : la grille donne des minimums, adaptés à la complexité. Le prix des outils sur mesure s'entend par jour et par personne qui développe ; celui de la formation ne dépend pas du nombre de formateurs. Raison : Tom, 7 décembre 2026.
17. Le suivi est le suivi des nouveautés de l'IA. La maintenance d'un outil sur mesure est autre chose : nous la faisons, à un tarif à part que le site ne détaille pas. Raison : Tom, 7 décembre 2026.
