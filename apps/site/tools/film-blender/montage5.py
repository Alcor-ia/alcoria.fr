"""Assemble la prévisualisation animée : images de out5/anim/, voix, musique, sous-titres.

    python montage5.py <voix.mp3> <musique.mp3> <sortie.mp4>
"""
import sys, os, subprocess, tempfile

ROOT = os.path.dirname(os.path.abspath(__file__))
FPS = 12
DUREE = 58.5
VOIX = 0.6
SOUS_TITRES = [
    (4.91, 8.86, 'Chez vous, sur votre serveur,\\Nvit un agent que nous avons installé.'),
    (10.32, 14.27, 'Une demande arrive : répondre\\Naux dix derniers tickets du support.'),
    (15.73, 18.13, 'Les données des clients sont confidentielles.'),
    (18.86, 20.29, 'L’agent n’y a pas accès.'),
    (21.56, 25.18, 'Seul un second modèle, posté devant le coffre,\\Npeut les lire.'),
    (26.23, 28.51, 'Il retire les noms et les numéros.'),
    (28.55, 32.55, 'L’agent envoie ces données anonymisées\\Nà un modèle plus puissant,'),
    (32.59, 37.22, 'qui ne reçoit rien de sensible,\\Nni sur vos clients, ni sur votre entreprise.'),
    (38.38, 41.83, 'Les brouillons reviennent,\\Nles vrais noms reprennent leur place,'),
    (41.87, 44.69, 'et la réponse arrive là où on l’a demandée.'),
    (45.83, 47.46, 'Une demande non complexe ?'),
    (47.48, 51.14, 'L’agent peut s’en charger en local,\\Nsans sortir de chez vous.'),
    (54.23, 55.60, 'Et le travail est fait.'),
]


def horaire(s):
    s += VOIX
    return '%d:%02d:%05.2f' % (s // 3600, s % 3600 // 60, s % 60)


if __name__ == '__main__':
    voix, musique, sortie = sys.argv[1:4]
    tmp = tempfile.mkdtemp()
    anim = os.path.join(ROOT, 'out5', 'anim')
    images = [os.path.join(anim, d, f) for d in sorted(os.listdir(anim)) for f in sorted(os.listdir(os.path.join(anim, d))) if f.endswith('.png')]
    liste = os.path.join(tmp, 'images.txt')
    open(liste, 'w').write(''.join(f"file '{p}'\nduration {1 / FPS:.6f}\n" for p in images))
    ass = os.path.join(tmp, 'st.ass')
    entete = ('[Script Info]\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\n'
              'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV\n'
              'Style: D,Sora,34,&H00FFFFFF,&H00331710,&H80000000,0,1,2.5,1,2,60,60,40\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n')
    open(ass, 'w').write(entete + ''.join(f'Dialogue: 0,{horaire(a)},{horaire(b)},D,{t}\n' for a, b, t in SOUS_TITRES))
    polices = os.path.join(ROOT, 'assets')
    filtre = (f"[0:v]fps={FPS * 2},subtitles={ass}:fontsdir={polices},format=yuv420p[v];"
              f"[1:a]adelay={int(VOIX * 1000)}|{int(VOIX * 1000)},apad[vo];"
              f"[2:a]volume=0.16,afade=t=in:d=0.5,afade=t=out:st={DUREE - 2}:d=2[mu];"
              "[vo][mu]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-16:TP=-1.5[a]")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-i', voix, '-i', musique, '-filter_complex', filtre,
                    '-map', '[v]', '-map', '[a]', '-t', str(DUREE), '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-c:a', 'aac', '-b:a', '160k',
                    '-movflags', '+faststart', sortie], check=True)
    print(len(images), 'images', sortie)
