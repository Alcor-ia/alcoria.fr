"""Assemble la prévisualisation animée : images de out5/anim/, voix, musique, sous-titres.

    python montage5.py <voix.mp3> <phrases.json> <musique.mp3> <sortie.mp4>
phrases.json : [{debut, fin, texte}] en secondes dans le fichier de la voix (`minutage.py` le fabrique). Les sous-titres en sortent, sur deux
lignes au plus ; une phrase trop longue est coupée en deux à sa ponctuation, sur le silence le plus proche.
Chaque plan prend la durée que lui donne cette voix (decoupe.coupes) : ses images, rendues pour la voix de référence, sont jouées plus vite ou plus lentement.
"""
import sys, os, re, json, subprocess, tempfile
from decoupe import PLANS, VOIX, coupes

ROOT = os.path.dirname(os.path.abspath(__file__))
FPS = int(os.environ.get('IPS', 12))
LIGNE = 44
DEJA_A_L_ECRAN = ('sous votre contrôle',)


def silences(voix):
    log = subprocess.run(['ffmpeg', '-v', 'info', '-i', voix, '-af', 'silencedetect=noise=-32dB:d=0.06', '-f', 'null', '-'], capture_output=True, text=True).stderr
    a = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    return [(x + y) / 2 for x, y in zip(a, b)]


def coupe(texte):
    """L'indice de la ponctuation la plus proche du milieu, ou de l'espace le plus proche à défaut."""
    marques = [m.end() for m in re.finditer(r'[,:;] ', texte)] or [m.end() for m in re.finditer(r' ', texte)]
    return min(marques, key=lambda i: abs(i - len(texte) / 2))


def deux_lignes(texte):
    if len(texte) <= LIGNE:
        return texte
    i = coupe(texte)
    if max(i, len(texte) - i) > LIGNE:
        i = min((m.end() for m in re.finditer(r' ', texte)), key=lambda i: abs(i - len(texte) / 2))
    return texte[:i].rstrip() + '\\N' + texte[i:]


def sous_titres(phrases, blancs):
    out = []
    for p in phrases:
        t = p['texte'].replace("'", '’').replace(' :', ' :').replace(' ?', ' ?')
        morceaux = [(p['debut'], p['fin'], t)]
        if len(t) > 2 * LIGNE:
            i = coupe(t)
            estime = p['debut'] + (p['fin'] - p['debut']) * i / len(t)
            dedans = [s for s in blancs if p['debut'] + 0.4 < s < p['fin'] - 0.4]
            s = min(dedans, key=lambda s: abs(s - estime)) if dedans else estime
            morceaux = [(p['debut'], s, t[:i].rstrip()), (s, p['fin'], t[i:])]
        out += [(a, b, deux_lignes(x)) for a, b, x in morceaux if not any(d in x for d in DEJA_A_L_ECRAN)]
    return out


def horaire(s):
    s += VOIX
    return '%d:%02d:%05.2f' % (s // 3600, s % 3600 // 60, s % 60)


def chemin(p):
    return "'" + p.replace('\\', '/').replace(':', '\\:') + "'"


if __name__ == '__main__':
    voix, phrases, musique, sortie = sys.argv[1:5]
    phrases = json.load(open(phrases, encoding='utf-8'))
    tmp = tempfile.mkdtemp()
    anim = os.environ.get('DOSSIER', os.path.join(ROOT, 'out5', 'anim'))
    cuts = coupes(phrases)
    duree = cuts[-1]
    liste = os.path.join(tmp, 'images.txt')
    with open(liste, 'w', encoding='utf-8') as f:
        for i, n in enumerate(PLANS):
            d = os.path.join(anim, f'{n:02d}')
            images = sorted(x for x in os.listdir(d) if x.endswith('.png'))
            for x in images:
                f.write(f"file '{os.path.join(d, x).replace(chr(92), '/')}'\nduration {(cuts[i + 1] - cuts[i]) / len(images):.6f}\n")
    ass = os.path.join(tmp, 'st.ass')
    entete = ('[Script Info]\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\n'
              'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV\n'
              'Style: D,Sora,34,&H00FFFFFF,&H00331710,&H80000000,0,1,2.5,1,2,60,60,40\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n')
    lignes = sous_titres(phrases, silences(voix))
    open(ass, 'w', encoding='utf-8').write(entete + ''.join(f'Dialogue: 0,{horaire(a)},{horaire(b)},D,{t}\n' for a, b, t in lignes))
    filtre = (f"[0:v]fps={max(FPS, 24)},subtitles={chemin(ass)}:fontsdir={chemin(os.path.join(ROOT, 'assets'))},format=yuv420p[v];"
              f"[1:a]adelay={int(VOIX * 1000)}|{int(VOIX * 1000)},apad[vo];"
              f"[2:a]volume=0.145,afade=t=in:d=0.5,afade=t=out:st={duree - 2.5}:d=2.5[mu];"
              "[vo][mu]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-16:TP=-1.5[a]")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-i', voix, '-i', musique, '-filter_complex', filtre,
                    '-map', '[v]', '-map', '[a]', '-t', str(duree), '-c:v', 'libx264', '-crf', os.environ.get('CRF', '21'), '-preset', 'medium', '-c:a', 'aac', '-b:a', '160k',
                    '-movflags', '+faststart', sortie], check=True)
    for a, b, t in lignes:
        print(f'{a + VOIX:6.2f} {b + VOIX:6.2f} {t}')
    print(f'{duree:.1f} s', sortie)
