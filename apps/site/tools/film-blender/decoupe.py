"""Le découpage du film : quels plans, et où chacun commence dans la voix.

    python decoupe.py <phrases.json>
Un plan commence sur une phrase de la voix (son rang dans minutage.TEXTE, et une part de sa durée), un peu avant qu'elle soit dite.
"""
import sys, json

VOIX = 0.6
AVANCE = 0.25
FIN = 2.8
PLANS = [1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]
ANCRES = {2: (1, 0), 3: (2, 0), 6: (5, 0), 7: (6, 0), 8: (7, 0), 9: (8, 0), 10: (9, 0), 11: (10, 0), 12: (11, 0), 13: (12, 0), 14: (13, 0), 15: (14, 0),
          16: (15, 0), 17: (15, 0.7), 18: (16, 0.12), 19: (17, 0), 20: (18, 0), 21: (18, 0.27), 22: (18, 0.58), 23: (19, 0), 24: (22, 0), 25: (22, 1.22)}
CUTS = [0, 3.24, 8.52, 18.75, 21.7, 23.69, 26.65, 30.72, 36.08, 38.3, 40.05, 41.92, 46.44, 50.15, 53.45, 55.85, 60.4, 62.71, 64.39, 66.02, 68.94, 73.52, 78.36, 81.16]


def coupes(phrases):
    out = [0.0]
    for n in PLANS[1:]:
        i, part = ANCRES[n]
        p = phrases[i]
        out.append(round(VOIX + p['debut'] + part * (p['fin'] - p['debut']) - (0 if part else AVANCE), 2))
    return out + [round(out[-1] + FIN, 2)]


def duree(n, cuts=CUTS):
    i = PLANS.index(n)
    return cuts[i + 1] - cuts[i]


if __name__ == '__main__':
    print(coupes(json.load(open(sys.argv[1], encoding='utf-8'))))
