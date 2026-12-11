"""Remplace une coupe d'un film déjà monté par une arrivée, et refait son mixage, sans repasser par le rendu.

    python arrivee.py <film.mp4> <voix.mp3> <musique.mp3> <sortie.mp4> <coupe en s> [x y du point visé, 0.76 0.70] [musique, 0.145]
Avant la coupe, l'image plonge vers le point visé en accélérant, avec un flou de vitesse ; après, le plan suivant arrive
de près, flou, et se pose. La durée du film ne change pas : les sous-titres incrustés restent en phase. Le son est
remixé comme dans montage5.py, avec un autre niveau de musique.
"""
import os, sys, subprocess, tempfile
import numpy as np
from PIL import Image
from decoupe import VOIX

IPS, AVANT, APRES = 24, 8, 9

def vue(im, z, cx, cy):
    L, H = im.size
    l, h = L / z, H / z
    x = min(max(cx * L - l / 2, 0), L - l); y = min(max(cy * H - h / 2, 0), H - h)
    return im.resize((L, H), Image.BICUBIC, box=(x, y, x + l, y + h))

def plongee(im, z, file, cx, cy, n=10):
    """l'image grossie z fois autour du point, étirée vers lui comme par la vitesse (moyenne de n grossissements)"""
    if file < 0.004: return np.asarray(vue(im, z, cx, cy), dtype=np.float32)
    return sum(np.asarray(vue(im, z * (1 + file * k / (n - 1)), cx, cy), dtype=np.float32) for k in range(n)) / n

def images(film, coupe, x, y, dossier):
    src = os.path.join(dossier, 's%03d.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{coupe - AVANT / IPS:.4f}', '-i', film, '-frames:v', str(AVANT + APRES), src], check=True)
    lire = lambda i: Image.open(src % (i + 1)).convert('RGB')
    terre, lieu = lire(AVANT - 1), lire(AVANT)
    for i in range(AVANT + APRES):
        im = lire(i)
        if i < AVANT:
            p = (i + 1) / AVANT; e = p ** 2
            c = 0.5 + (x - 0.5) * min(1, 1.6 * p), 0.5 + (y - 0.5) * min(1, 1.6 * p)
            a = plongee(im, 1 + 2.6 * e, 0.5 * e, *c)
            m = max(0.0, (p - 0.6) / 0.4) * 0.5
            if m: a = a * (1 - m) + plongee(lieu, 1.5 - 0.2 * m, 0.3, 0.5, 0.5) * m
        else:
            q = (i - AVANT) / APRES; e = (1 - q) ** 3
            a = plongee(im, 1 + 0.3 * e, 0.3 * e, 0.5, 0.5)
            m = 0.5 * (1 - q) ** 2 if q < 0.5 else 0
            if m: a = a * (1 - m) + plongee(terre, 3.6 + 2 * q, 0.5, x, y) * m
        Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(dossier, 'a%03d.png' % i))
    return os.path.join(dossier, 'a%03d.png')

if __name__ == '__main__':
    film, voix, musique, sortie, coupe = sys.argv[1:6]
    coupe = round(float(coupe) * IPS) / IPS
    x, y = (float(sys.argv[6]), float(sys.argv[7])) if len(sys.argv) > 7 else (0.76, 0.70)
    niveau = float(sys.argv[8]) if len(sys.argv) > 8 else 0.145
    duree = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film], capture_output=True, text=True).stdout)
    with tempfile.TemporaryDirectory() as tmp:
        suite = images(film, coupe, x, y, tmp)
        debut = coupe - AVANT / IPS
        filtre = (f"[1:v]setpts=PTS+{debut:.4f}/TB[f];[0:v][f]overlay=eof_action=pass,format=yuv420p[v];"
                  f"[2:a]adelay={int(VOIX * 1000)}|{int(VOIX * 1000)},apad[vo];"
                  f"[3:a]volume={niveau},afade=t=in:d=0.5,afade=t=out:st={duree - 2.5}:d=2.5[mu];"
                  "[vo][mu]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-16:TP=-1.5[a]")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', film, '-framerate', str(IPS), '-i', suite, '-i', voix, '-i', musique,
                        '-filter_complex', filtre, '-map', '[v]', '-map', '[a]', '-t', f'{duree:.3f}', '-c:v', 'libx264', '-preset', 'slow',
                        '-crf', '17', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', sortie], check=True)
