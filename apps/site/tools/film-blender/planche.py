"""Assemble the storyboard sheets from the previews in out4/: planche.py [dossier de sortie]."""
import sys, glob, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ICI = Path(__file__).parent
SRC = ICI / 'out4'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else SRC
NUIT, PAPIER, OR, GRIS = '#0E1733', '#EFEDE8', '#FABB3C', '#8A8984'

PLANS = [
    (1, 3.0, 'Le globe, de loin', '« Quand une IA travaille pour vous, »', 'Le globe tourne, le titre est au-dessus.'),
    (2, 2.5, 'Zoom sur la France', '« où vont vos données ? »', 'Zoom rapide, le texte passe en dessous, le point d’or s’allume.'),
    (3, 2.0, 'Chez vous', '« Chez vous, sur votre serveur, »', 'La caméra plonge dans la salle, vers le socle.'),
    (4, 2.5, 'L’agent s’éveille', '« vit un agent que nous avons installé. »', 'Son étoile s’allume, il se redresse.'),
    (5, 1.5, 'La demande', '« Une demande arrive : »', 'La bulle arrive, il se tourne vers elle.'),
    (6, 2.5, 'Les outils', '« répondre aux dix derniers tickets du support. »', 'Il va aux écrans, les tickets défilent.'),
    (7, 2.5, 'Le coffre', '« Les données des clients sont confidentielles. »', 'Plan large, une seule fois : il s’arrête devant la porte.'),
    (8, 1.5, 'Pas d’accès', '« Il n’y a pas accès. »', 'Gros plan : la porte reste fermée, son étoile vacille.'),
    (9, 2.0, 'Le second modèle', '« Un second modèle, posté devant le coffre, »', 'Le petit modèle blanc pivote et s’allume.'),
    (10, 3.0, 'L’anonymisation', '« retire les noms et les numéros. »', 'La fiche passe sous son rayon : le nom devient « Cliente A ».'),
    (11, 2.0, 'Données anonymisées', '« Seules ces données anonymisées »', 'Il reçoit les fiches et y joint le catalogue public.'),
    (12, 1.5, 'Le départ', '« partent »', 'Le paquet franchit le périmètre d’or.'),
    (13, 2.0, 'L’Atlantique', '« vers un grand modèle, »', 'Dézoom : l’arc traverse l’océan.'),
    (14, 2.5, 'Le centre de serveurs', '« dans un centre de serveurs lointain. »', 'Travelling dans l’allée, le paquet arrive.'),
    (15, 1.5, 'Les brouillons', '(musique seule)', 'Dix brouillons s’écrivent, toujours sans nom.'),
    (16, 1.5, 'Le retour', '« Les brouillons reviennent, »', 'Le paquet rentre dans le périmètre.'),
    (17, 3.0, 'Les vrais noms', '« et les vrais noms reprennent leur place chez vous. »', '« Cliente A » redevient « Madame Aubrun ».'),
    (18, 3.5, 'Le mail', '« Un mail à réécrire ? L’agent s’en charge seul, rien ne sort. »', 'Seconde demande : il réécrit le mail sur place.'),
    (19, 3.0, 'Chez vous, fin', '« Vos données restent chez vous. Et le travail est fait. »', 'La caméra s’élève, le périmètre d’or se ferme.'),
    (20, 1.5, 'Alcoria', '(musique)', 'Le symbole se pose à côté du nom.'),
]


def F(n, s):
    return ImageFont.truetype(str(ICI / 'assets' / f'sora-{n}.ttf'), s)


def lines(d, text, font, width):
    out, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            out.append(cur); cur = w
    return out + [cur]


def sheet(plans, cols, path, title):
    W, G, M, CAP = 960, 36, 60, 190
    H = 540
    rows = -(-len(plans) // cols)
    im = Image.new('RGB', (2 * M + cols * W + (cols - 1) * G, 150 + M + rows * (H + CAP)), NUIT)
    d = ImageDraw.Draw(im)
    d.text((M, 50), title, font=F(600, 46), fill=PAPIER)
    t = 0.0
    starts = {}
    for n, dur, *_ in PLANS:
        starts[n] = t; t += dur
    for i, (n, dur, name, voix, geste) in enumerate(plans):
        x = M + (i % cols) * (W + G); y = 150 + (i // cols) * (H + CAP)
        f = glob.glob(str(SRC / f'{n:02d}-*.png'))[0]
        im.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y))
        head = f'{n:02d}'
        d.text((x, y + H + 14), head, font=F(600, 34), fill=OR)
        d.text((x + 64, y + H + 18), name, font=F(600, 28), fill=PAPIER)
        tm = f'{starts[n]:.1f} s · dure {dur:.1f} s'.replace('.', ',')
        d.text((x + W - d.textlength(tm, font=F(400, 22)), y + H + 22), tm, font=F(400, 22), fill=GRIS)
        yy = y + H + 64
        for l in lines(d, voix, F(500, 25), W)[:2]:
            d.text((x, yy), l, font=F(500, 25), fill=PAPIER); yy += 33
        for l in lines(d, geste, F(400, 21), W)[:2]:
            d.text((x, yy + 2), l, font=F(400, 21), fill=GRIS); yy += 28
    im.save(path)
    print(path, im.size)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    sheet(PLANS, 4, OUT / 'planche-storyboard.png', 'Film de 45 secondes : les 20 plans')
    sheet(PLANS[:10], 2, OUT / 'planche-storyboard-1.png', 'Film de 45 secondes : plans 1 à 10')
    sheet(PLANS[10:], 2, OUT / 'planche-storyboard-2.png', 'Film de 45 secondes : plans 11 à 20')
