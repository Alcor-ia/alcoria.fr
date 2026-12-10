"""Assemble the v5 storyboard sheets from the previews in out5/: planche5.py [dossier de sortie]."""
import sys
from pathlib import Path
import planche

PLANS = [
    (1, 2.5, 'La Terre, en plein jour', '« Quand une IA travaille pour vous, »', 'Le globe tourne, le titre est au-dessus.'),
    (2, 2.0, 'Zoom sur la France', '« où vont vos données ? »', 'Zoom rapide, le titre passe en dessous, le point d’or s’allume.'),
    (3, 2.5, 'Chez vous', '« Chez vous, sur votre serveur, »', 'L’entreprise : ses serveurs, ses applications, son coffre, dans le périmètre d’or.'),
    (4, 2.5, 'Alco', '« vit un agent que nous avons installé. »', 'Gros plan : il se redresse, son étoile s’éclaire doucement.'),
    (5, 1.5, 'Teams apporte la demande', '« Une demande arrive : »', 'Le logo Teams quitte les autres et vient à lui avec le message.'),
    (6, 2.5, 'La demande', '« répondre aux dix derniers tickets du support. »', 'Gros plan sur le message, Alco se penche.'),
    (7, 1.5, 'Les outils libres', '(musique)', 'Il monte chercher dans Shopify, Excel, SharePoint : ils lui tendent leurs données.'),
    (8, 2.5, 'Le coffre', '« Les données des clients sont confidentielles. »', 'Odoo et HubSpot sont enfermés derrière les barreaux.'),
    (9, 2.0, 'Pas d’accès', '« L’agent n’y a pas accès. »', 'Il s’approche, la serrure reste fermée, son étoile faiblit.'),
    (10, 2.5, 'Le second modèle', '« Seul un second modèle, posté devant le coffre, »', 'Le petit Alco blanc pivote et s’allume.'),
    (11, 1.5, 'Le coffre s’ouvre', '« peut les lire. »', 'La porte s’ouvre pour lui seul, les fiches sortent vers lui.'),
    (12, 3.0, 'L’anonymisation', '« Il retire les noms et les numéros. »', '« Claire Aubrun, cliente n° 20 318 » devient « Cliente A, n° client masqué ».'),
    (13, 2.0, 'Alco reprend la main', '« L’agent envoie ces données anonymisées »', 'Il reçoit les fiches anonymisées et y joint les données libres.'),
    (14, 2.0, 'La traversée', '« à un modèle plus puissant, »', 'Dézoom : le paquet traverse l’océan, en plein jour.'),
    (15, 2.0, 'Le modèle plus puissant', '« qui ne reçoit rien de sensible, »', 'Un grand centre de serveurs : seules des fiches sans nom y entrent.'),
    (16, 2.5, 'Les brouillons', '« ni sur vos clients, ni sur votre entreprise. »', 'Dix brouillons s’écrivent, toujours sans nom.'),
    (17, 1.5, 'Le retour', '« Les brouillons reviennent, »', 'Le paquet repasse le périmètre d’or, Alco l’attend.'),
    (18, 2.5, 'Les vrais noms', '« les vrais noms reprennent leur place, »', '« Bonjour Cliente A, » redevient « Bonjour Madame Aubrun, ».'),
    (19, 2.5, 'La réponse par Teams', '« et la réponse arrive là où on l’a demandée. »', 'Alco remet les dix brouillons à Teams, qui les porte à la personne.'),
    (20, 3.5, 'Le mail', '« Une demande non complexe ? L’agent peut s’en charger en local, sans sortir de chez vous. »', 'Seconde demande par Teams : il réécrit le mail avec Outlook, sur place.'),
    (21, 3.0, 'Chez vous, fin', '« Vos données restent chez vous. Et le travail est fait. »', 'La caméra s’élève, le périmètre d’or se referme en dôme.'),
    (22, 2.0, 'Alcoria', '(musique)', 'Le symbole se pose à côté du nom, devant la Voie lactée.'),
]

if __name__ == '__main__':
    ici = Path(__file__).parent
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ici / 'out5'
    out.mkdir(parents=True, exist_ok=True)
    planche.SRC, planche.PLANS = ici / 'out5', PLANS
    total = f'{sum(p[1] for p in PLANS):.0f}'
    planche.sheet(PLANS[:11], 2, out / 'planche-storyboard-1.png', f'Film de {total} secondes, v5 : plans 1 à 11')
    planche.sheet(PLANS[11:], 2, out / 'planche-storyboard-2.png', f'Film de {total} secondes, v5 : plans 12 à 22')
