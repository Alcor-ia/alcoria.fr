"""Assemble the v5 storyboard sheets from the previews in out5/: planche5.py [dossier de sortie]."""
import sys
from pathlib import Path
import planche

PLANS = [
    (1, 4.2, 'La Terre, en plein jour', '« En entreprise, l’IA déçoit souvent. »', 'Le globe tourne, le titre est au-dessus.'),
    (2, 4.2, 'Zoom sur la France', '« Par prudence, elle est coupée de vos données, alors elle répond à côté. »', 'Le titre reste, le point d’or s’allume.'),
    (3, 3.9, 'Le risque', '« Cette prudence a une raison. L’intelligence vient d’un modèle, »', 'Une fiche avec de vrais noms quitte l’entreprise sur l’arc.'),
    (4, 3.2, 'Chez l’éditeur', '« et les modèles les plus puissants tournent chez leur éditeur : »', 'La grande allée de serveurs, au loin.'),
    (5, 3.7, 'Le risque s’arrête', '« ce que vous leur envoyez quitte votre entreprise. »', 'À mi-chemin, la fiche s’arrête, rougit, puis revient.'),
    (6, 3.3, 'Le périmètre', '« Une bonne architecture lève ce frein. »', 'Le trait d’or se dessine autour des serveurs, des applications et du coffre.'),
    (7, 2.5, 'Alco', '« Voici un agent que nous avons installé. »', 'Gros plan : il se redresse, il s’éclaire.'),
    (8, 8.7, 'Un programme', '« C’est un programme : il reçoit la demande, va chercher les informations et fait le travail. Il tourne dans un espace que vous maîtrisez. »', 'Trois cartes : une demande, des informations, un travail fait. Le périmètre bat une fois.'),
    (9, 4.7, 'La demande', '« Une demande arrive : répondre aux dix derniers tickets du support. »', 'Teams quitte les autres et apporte le message.'),
    (10, 6.4, 'Les outils', '« L’agent va chercher ce qu’il lui faut dans vos outils : les tickets, les commandes, les factures. »', 'Slack, Shopify, Excel : de chacun sort une carte, qui suit Alco.'),
    (11, 2.5, 'Le coffre', '« Les fiches de vos clients sont confidentielles. »', 'Odoo et HubSpot sont enfermés derrière les barreaux.'),
    (12, 2.0, 'Pas d’accès', '« Il n’y a pas accès. »', 'Il se cogne à la porte, la serrure reste fermée.'),
    (13, 2.1, 'Le second agent', '« Un second agent y a accès. »', 'Le petit Alco blanc pivote et s’allume.'),
    (14, 4.7, 'Le modèle local', '« Son modèle tourne dans le même espace protégé : rien de ce qu’il lit n’en sort. »', 'Le petit serveur s’allume, relié au petit Alco. Le coffre s’ouvre, les fiches sortent, le périmètre bat.'),
    (15, 4.0, 'L’anonymisation', '« Il retire les noms et les numéros, et transmet le reste. »', '« Claire Aubrun » devient « Cliente A ». La vraie fiche rentre, le coffre se referme.'),
    (16, 4.4, 'Alco rassemble', '« Le premier agent peut alors envoyer ce contexte »', 'Les trois cartes des outils et la fiche anonymisée entrent dans la capsule.'),
    (17, 3.5, 'La traversée', '« à un modèle très puissant, à l’extérieur. »', 'La capsule traverse l’océan sans s’arrêter.'),
    (18, 3.3, 'Le modèle très puissant', '« Ce modèle ne reçoit rien de sensible, ni sur vos clients, ni sur votre entreprise. »', 'Dans l’allée, les cartes sans nom se lisent, puis entrent.'),
    (19, 2.8, 'Les dix brouillons', '« Il rédige les dix réponses. »', 'Dix brouillons sortent un par un, numérotés.'),
    (20, 1.8, 'Le retour', '« De retour dans votre espace, »', 'La capsule repasse le périmètre d’or.'),
    (21, 2.1, 'Les vrais noms', '« les vrais noms reprennent leur place, »', '« Bonjour Cliente A, » redevient « Bonjour Madame Aubrun, ».'),
    (22, 2.9, 'La remise par Teams', '« et les brouillons arrivent là où la demande est née. »', 'Alco remet les brouillons à Teams.'),
    (23, 5.2, 'Le mail, en local', '« Une demande non complexe ? Le modèle local suffit. Rien ne sort. »', 'Le trait d’or va d’Alco au petit serveur et revient, le mail est réécrit, le périmètre bat.'),
    (24, 4.8, 'Le dôme', '« La puissance des meilleurs modèles, et des données qui restent sous votre contrôle. »', 'La caméra recule, le périmètre se referme en dôme devant la Voie lactée.'),
    (25, 2.6, 'Alcoria', '(musique)', 'Le symbole se pose à côté du nom.'),
]

if __name__ == '__main__':
    ici = Path(__file__).parent
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ici / 'out5'
    out.mkdir(parents=True, exist_ok=True)
    planche.SRC, planche.PLANS = ici / 'out5', PLANS
    total = f'{sum(p[1] for p in PLANS):.0f}'
    planche.sheet(PLANS[:13], 2, out / 'planche-storyboard-1.png', f'Film de {total} secondes, v5 : plans 1 à 13')
    planche.sheet(PLANS[13:], 2, out / 'planche-storyboard-2.png', f'Film de {total} secondes, v5 : plans 14 à 25')
