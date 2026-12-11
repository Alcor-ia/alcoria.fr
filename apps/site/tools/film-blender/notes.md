# Film d'Alco, images clés Blender, série 2 (10 décembre 2026)

Six images 1920 × 1080, Cycles (CPU, 4 cœurs, 112 échantillons, débruitage OIDN), pour validation avant toute animation.

## Refaire une image
    cd <ce dossier> && /opt/bl/bin/python v3.py <1..6> apercu|final
`apercu` : 960 × 540, 36 échantillons (10 à 60 s). `final` : 1080p. Les images sortent dans `out3/`, les temps dans `out3/temps.txt`.
Fichiers : `v3.py` (les six scènes), `v3lib.py` (logo fin, globe, salle, outils, petit Alco, centre de serveurs), `lib.py`, `world.py`, `scenes.py` (série 1, inchangés), `assets/` (logos réels des outils, polices, cartes de la Terre).

## Ce qui a changé depuis la série 1 (retours de Tom, 10 décembre)
1. Le grand modèle n'est plus une apparition : c'est une allée d'un centre de serveurs, froide, bleu-gris, sans logo.
2. Alco est le logo choisi : extrusion plate du tracé exact, fine (9 % de la largeur), biseau fin, or.
3. Les outils sont des panneaux à l'échelle d'Alco, dans une seule salle (« Chez vous »), chacun avec son vrai logo.
4. L'anonymiseur est un petit Alco blanc papier (#EFEDE8), posé sur un socle à la porte du coffre.
Le globe revient en ouverture : vraies côtes (Natural Earth), point or en France, arc vers l'Amérique du Nord.

## Temps de rendu (final)
1 globe large 108 s · 2 globe serré 193 s · 3 l'entreprise ~370 s · 4 le coffre ~385 s · 5 l'anonymisation ~450 s · 6 centre de serveurs 599 s.

## Pièges Blender 5.3 rencontrés
- `transform_apply(scale=True)` applique aussi position et rotation : les coordonnées « Object » d'un plan tourné varient en X et Z.
- Nœud Mix en mode couleur : les prises couleur sont `inputs[6]`, `inputs[7]`, `outputs[2]` ; par nom on tombe sur les prises nombre (résultat noir).
- Texture d'environnement sur une sphère vue de dehors : image à retourner gauche-droite.
- Brique : `Mortar Size` est absolu, pas relatif à la brique.
