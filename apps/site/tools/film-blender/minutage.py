"""Minutage d'une prise de voix sans transcription : les silences de la prise sont appariés aux fins de phrase du texte.

    python minutage.py <voix.mp3> <phrases.json>
Chaque phrase reçoit {ligne, debut, fin, texte}. Le début estimé d'une phrase vient de sa place dans le texte (au prorata des caractères,
sur le temps parlé), puis il se cale sur le silence le plus proche ; un silence long est préféré entre deux lignes.
"""
import sys, re, json, subprocess

TEXTE = [
    ["En entreprise, l'IA déçoit souvent.", "Par prudence, elle est coupée de vos données, alors elle répond à côté."],
    ["Cette prudence a une raison.", "L'intelligence vient d'un modèle, et les modèles les plus puissants tournent chez leur éditeur :", "ce que vous leur envoyez quitte votre entreprise."],
    ["Une bonne architecture lève ce frein."],
    ["Voici un agent que nous avons installé.", "Il tourne dans un espace que vous maîtrisez."],
    ["Une demande arrive : répondre aux dix derniers tickets du support."],
    ["L'agent va chercher ce qu'il lui faut dans vos outils : les tickets, les commandes, les factures."],
    ["Les fiches de vos clients sont confidentielles.", "Il n'y a pas accès."],
    ["Un second agent y a accès.", "Son modèle tourne dans le même espace protégé : rien de ce qu'il lit n'en sort.", "Il retire les noms et les numéros, et transmet le reste."],
    ["Le premier agent peut alors envoyer ce contexte à un modèle très puissant, à l'extérieur.", "Ce modèle ne reçoit rien de sensible, ni sur vos clients, ni sur votre entreprise."],
    ["Il rédige les dix réponses."],
    ["De retour dans votre espace, les vrais noms reprennent leur place, et les brouillons arrivent là où la demande est née."],
    ["Une demande non complexe ?", "Le modèle local suffit.", "Rien ne sort."],
    ["La puissance des meilleurs modèles, et des données qui restent sous votre contrôle."],
]


def silences(voix, seuil='-35dB', d=0.14):
    log = subprocess.run(['ffmpeg', '-v', 'info', '-i', voix, '-af', f'silencedetect=noise={seuil}:d={d}', '-f', 'null', '-'], capture_output=True, text=True).stderr
    a = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    return list(zip(a, b))


def duree(voix):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voix], capture_output=True, text=True).stdout)


def segmente(poids, a, b, blancs, prime):
    """Coupe [a, b] en len(poids) parts sur des silences : chaque part dure à peu près ce que pèse son texte, les silences longs d'abord."""
    n = len(poids)
    if n == 1:
        return []
    if len(blancs) < n - 1:
        return [(a + (b - a) * sum(poids[:i + 1]) / sum(poids),) * 2 for i in range(n - 1)]
    debit = (b - a - sum(y - x for x, y in blancs if y - x >= 0.4)) / sum(poids)
    bords = [(a, a)] + blancs + [(b, b)]
    m = len(bords)
    cout = [[1e9] * m for _ in range(n + 1)]; d_ou = [[0] * m for _ in range(n + 1)]
    cout[0][0] = 0
    for i in range(1, n + 1):
        for j in range(i, m):
            for k in range(i - 1, j):
                c = cout[i - 1][k] + (bords[j][0] - bords[k][1] - poids[i - 1] * debit) ** 2 - prime * min(bords[j][1] - bords[j][0], 1.6)
                if c < cout[i][j]:
                    cout[i][j] = c; d_ou[i][j] = k
    pris = []
    j = m - 1
    for i in range(n, 1, -1):
        j = d_ou[i][j]; pris.append(bords[j])
    return pris[::-1]


def minutage(voix):
    total = duree(voix)
    sil = [(max(a, 0), b) for a, b in silences(voix)]
    debut = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    fin = sil[-1][0] if sil and sil[-1][1] > total - 0.05 else total
    dedans = [(a, b) for a, b in sil if a > debut + 0.3 and b < fin - 0.3]
    entre = segmente([sum(len(t) + 8 for t in ligne) for ligne in TEXTE], debut, fin, [s for s in dedans if s[1] - s[0] >= 0.4], 1.0)
    out = []
    t = debut
    for k, (ligne, blanc) in enumerate(zip(TEXTE, entre + [(fin, fin)])):
        a, b = t, blanc[0]
        pris = segmente([len(x) + 8 for x in ligne], a, b, [s for s in dedans if a + 0.3 < s[0] and s[1] < b - 0.3], 0.5)
        for texte, s in zip(ligne, pris + [(b, b)]):
            out.append({'ligne': k + 1, 'debut': round(a, 2), 'fin': round(s[0], 2), 'texte': texte})
            a = s[1]
        t = blanc[1]
    return out


if __name__ == '__main__':
    res = minutage(sys.argv[1])
    json.dump(res, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for p in res:
        print(f"{p['ligne']:2d} {p['debut']:6.2f} {p['fin']:6.2f} {len(p['texte']) / max(p['fin'] - p['debut'], 0.1):5.1f} c/s  {p['texte'][:60]}")
