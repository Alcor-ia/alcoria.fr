"""Storyboard v5 : vingt-cinq plans, un par appel.

    python v5.py <1..25> apercu|final
Les images sortent dans out5/, la part de pixels brûlés dans out5/mesures.txt. `planche5.py` les assemble.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5lib import *
import v3
from bpy_extras.object_utils import world_to_camera_view

OUT = os.path.join(ROOT, 'out5')
POST = {}
CAP = {'v': 3.0}
V3 = lambda x, y, z: Vector((x, y, z))
Z = lambda z: Vector((0, 0, z))


# ---------- the globe ----------

def globe_shot(cam, tgt, lens, sun_from, cartes=None, mark=0.5, arc_r=0.12, taille=5.2, halo=True, devant=0.0, alerte=False):
    """The Earth, the company near Avignon and the far data centre. cartes: [(lines, anonymous)], set at the far end of the arc."""
    FR, US = v3.FR, v3.US
    v3.space()
    ciel_monde('#03050f', '#050816', 0.25, ciel=1.3, teinte=1.0)
    globe_day(sun_from=sun_from)
    marker('entreprise', FR, color=OR, r=mark, ring=mark * 3, strength=3, energy=30)
    for i, (dl, dp) in enumerate([(0, 0), (1.6, 0.7), (-1.5, 0.9), (0.7, -1.3), (-1.0, -1.0), (2.5, -0.4), (-2.7, -0.2)]):
        p = ll(US[0] + dl, US[1] + dp, GLOBE_R + 0.5)
        box(f'centre-bloc{i}', (mark * 3.4, mark * 1.1, 1.0), tuple(p), mat(f'cb{i}', srgb('#dfe5f2'), rough=0.4, metal=0.3), bevel=0.02, rot=tuple(p.normalized().to_track_quat('Z', 'Y').to_euler()))
    torus('centre-anneau', mark * 5, mark * 0.12, tuple(ll(*US, GLOBE_R + 0.3)), emission('centre-anneau', srgb('#dfe8ff'), 2.2), rot=tuple(ll(*US).normalized().to_track_quat('Z', 'Y').to_euler()))
    camera(tuple(cam), tuple(tgt), lens=lens)
    if not cartes:
        return
    arc('transit-fantome', FR, US, height=13, radius=arc_r * 0.4, color=ORPALE, strength=1.2)
    a, pts = arc('transit', FR, US, height=13, radius=arc_r, color=OR, strength=3)
    n = (Vector(cam) - Vector(pts[-1])).normalized()
    k = Vector(pts[-1]) + n * devant
    q = n.to_track_quat('-Y', 'Z').to_euler()
    for i, (tx, anon) in enumerate(cartes):
        j = i - (len(cartes) - 1) / 2
        fiche(f'paquet{i}', tx, tuple(k + n * (0.6 * i) + V3(2.2 * j, 0, -1.6 * j)), rot=(q.x, q.y + D(8 * j), q.z), w=1.75, scale=taille, anonymous=anon, glow=0.5)
    for o in bpy.data.objects:
        if o.name.startswith('paquet'):
            o.visible_shadow = False
    if halo:
        capsule(k, taille * 1.45, strength=1.6)
    pl = area('paquet-cle', tuple(k + n * 30 + Z(10)), tuple(k), 60000, size=20, color='#fff1d6'); pl.visible_glossy = False
    if alerte:
        rouge = srgb('#ff4a3a')
        torus('alerte-anneau', taille * 1.32, taille * 0.05, tuple(k + n * 0.5), emission('alerte-anneau', rouge, 3.0), rot=tuple(n.to_track_quat('Z', 'Y').to_euler()), seg=128, mseg=12)
        s = sphere('alerte-halo', taille * 1.32, tuple(k), fresnel_shell('alerte-halo', rouge, strength=1.6, power=2.0, base_alpha=0.05), sub=4); s.visible_shadow = False


TITRE = ['L’IA peut faire beaucoup plus,', 'sans que vos données sortent.']
VUE_ARC = ll(-45, 32).normalized()


def grand_titre(p):
    overlay_text(p, TITRE, 120, size=64, accent={'données': ORC})


def p1():
    c = ll(-42, 16).normalized()
    globe_shot(c * 300, c * 100 + Z(66), 42, sun_from=(-12, 22), mark=0.7)
    POST['fn'] = grand_titre


def p2():
    globe_shot(ll(-2, 30, GLOBE_R + 34), ll(1, 46.5, GLOBE_R), 34, sun_from=(25, 30), mark=0.24)
    POST['fn'] = grand_titre


def risque(alerte):
    globe_shot(VUE_ARC * 262, VUE_ARC * 100 + Z(36), 38, sun_from=(-30, 20), cartes=[(CLAIRE, False)], mark=1.0, arc_r=0.3, taille=16, halo=False, devant=16, alerte=alerte)


def p3():
    risque(False)


def p4():
    dc5(V3(0, -2.5, 2.3), (0, 30, 2.3), 22, (0, 10, 2), fstop=8)
    onde()


def p5():
    risque(True)


# ---------- the place ----------

def demi_cercle(nom, sens, material):
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.04; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); sp.points.add(128)
    for i, pt in enumerate(sp.points):
        a = D(90 + sens * 180 * i / 128)
        pt.co = (RP * math.cos(a), RP * math.sin(a), 0.2, 1)
    o = link(bpy.data.objects.new(nom, cu)); cu.materials.append(material); o.visible_shadow = False
    return o


def p6():
    lieu()
    bpy.data.objects.remove(bpy.data.objects['perim-sol'])
    e = emission('perim-trace', OR, 2.6)
    demi_cercle('perim-trace0', 1, e); demi_cercle('perim-trace1', -1, e)
    A5(HOME, (-2.4, -6), nod=6, roll=-8, heart=1.2)
    key(HOME, e=0.9)
    camera((-7.5, -17.5, 10.0), (0.2, 0.4, 1.2), lens=34, fstop=8, focus=HOME)


def p7():
    lieu()
    A5(HOME, (-2.4, -6), nod=6, roll=-8, heart=1.2)
    key(HOME, e=1.0)
    camera((-1.5, -4.5, 1.45), (0.1, -1, 1.88), lens=42, fstop=2.8, focus=HOME)


MINIS = [('mini-demande', 'Demande', False, (-1.7, -1.8, 2.55), -4), ('mini-info', 'Informations', False, (1.85, -1.6, 2.6), 3), ('mini-fait', 'Travail fait', True, (-1.35, -2.3, 1.3), 2)]


def p8():
    lieu()
    cam = (-0.4, -6.6, 2.5)
    A5(HOME, cam, nod=-3, roll=4, heart=1.2)
    key(HOME, e=0.95)
    for nm, tx, fait, q, roll in MINIS:
        img = ui_mini(nm, tx, fait)
        sheet(nm, img, 0.6 * Image.open(img).size[0] / 244, q, rz=facing(q, cam), roll=roll, emit=0.12)
    area('minis-cle', (-0.4, -6.6, 5.0), (0, -1.6, 2.2), 300, size=3, color='#fff1d6')
    camera(cam, (0.05, -1.0, 2.0), lens=30, fstop=5.6, focus=HOME)


def demande(lines, name, cam, tgt, lens, fstop=4.0):
    lieu(skip=('teams',))
    t = V3(-3.0, -1.7, 1.95); s = V3(-1.75, -2.0, 3.3)
    app('teams', t, rz=facing(t, cam), size=1.15, tilt=-5, roll=12, emit=0.14)
    sheet('message', ui_msg(name, lines), 2.7, s, rz=facing(s, cam), roll=-2, emit=0.12)
    h = pol(*FREE['teams'][:3])
    trail('arrivee', [tuple(h), (-5.2, 0.4, 2.6), (-4.0, -1.2, 2.2), tuple(t + V3(-0.5, 0.2, 0))], color=ORPALE, radius=0.012, strength=1.6)
    A5(HOME, tuple(t), nod=-8, roll=7, cam=cam)
    key(HOME, e=0.9, side=-1)
    area('message-cle', tuple(Vector(cam) + Z(2.5)), tuple(s), 260, size=3, color='#fff1d6')
    camera(cam, tgt, lens=lens, fstop=fstop, focus=tuple(s))


MSG1 = ['Prépare une réponse aux', '10 derniers tickets du support.']


def p9():
    demande(MSG1, 'msg-tickets', (0.9, -8.2, 2.1), (-1.2, -1.4, 2.35), 35)


OUTILS = [('slack', 'Ticket', ['« J’ai été facturée', 'deux fois. »']), ('shopify', 'Commande', ['Deux articles,', 'livrés.']), ('excel', 'Facture', ['48 €,', 'prélevée deux fois.'])]
ARRETS = [pol(FREE[nm][0], 3.6, 2.05) for nm, _, _ in OUTILS]
PILE = [V3(1.8, -0.3, 0.6 - 0.72 * i) for i in range(3)]


def p10():
    lieu()
    cam = V3(-1.6, -4.6, 2.7)
    al = ARRETS[2]
    A5(al, tuple(pol(FREE['excel'][0], 6.5)), nod=-14, roll=5, heart=1.3, cam=cam, k=0.7)
    for i, (nm, tx, lignes) in enumerate(OUTILS):
        q = al + PILE[i]
        sheet(f'donnee{i}', ui_outil(nm, tx, lignes), 1.5, tuple(q), rz=facing(q, cam), roll=(-3, 2, -2)[i], emit=0.12)
    key(al, e=1.0)
    area('donnees-cle', tuple(cam + Z(3)), tuple(al + V3(1.0, 0, 0.4)), 420, size=4, color='#fff1d6')
    camera(tuple(cam), (-1.35, 4.4, 2.75), lens=33, fstop=8, focus=tuple(al))


def p11():
    lieu(inside=0.45, sent_look=tuple(VP + VU * 4))
    al = VP + VU * 2.7 - VT * 2.0 + Z(1.75)
    cam = VP + VU * 7.8 + VT * 0.2 + Z(2.0)
    A5(al, tuple(VP), nod=8, roll=7, heart=0.9, cam=cam, k=0.7)
    area('alco-rim', tuple(al - VU * 2.5 + Z(2)), tuple(al), 160, size=2, color='#FABB3C')
    area('alco-cle', tuple(cam - VT * 3 + Z(2)), tuple(al), 140, size=3, color='#fff1d6')
    camera(tuple(cam), tuple(VP + VU * 0.4 - VT * 0.1 + Z(1.8)), lens=30, fstop=5.6, focus=tuple(al))


def p12():
    lieu(inside=0.06, sent_look=tuple(VP + VU * 4), vault_label=False)
    al = VP + VU * 1.55 - VT * 0.3 + Z(1.7)
    cam = VP + VU * 4.3 - VT * 2.7 + Z(1.85)
    A5(al, tuple(VP - VT * 0.3), nod=13, roll=12, heart=0.35, light=0.3, cam=cam, k=0.45)
    area('alco-cle', tuple(cam + VT * 2 + Z(1.5)), tuple(al), 130, size=3, color='#fff1d6')
    camera(tuple(cam), tuple(VP + VU * 0.9 - VT * 0.1 + Z(1.6)), lens=31, fstop=4.0, focus=tuple(al))


def p13():
    cam = SENT + VU * 2.9 + VT * 1.1 + Z(1.95)
    h = lieu(inside=0.3, sent_look=tuple(cam), sent_heart=1.5)
    area('petit-cle', tuple(cam + Z(1.2) + VT * 1.5), tuple(h), 150, size=2, color='#fff1d6')
    area('petit-rim', tuple(h - VU * 2 + Z(1.5)), tuple(h), 110, size=1.5, color='#FABB3C')
    camera(tuple(cam), tuple(h + Z(-0.12)), lens=44, fstop=2.8, focus=tuple(h))


def lien_local(h):
    s = LOCAL + Z(1.1)
    trail('lien-local', [tuple(h + VT * 0.5), tuple((h + s) / 2 + Z(0.75)), tuple(s + Z(0.75) + VU * 0.3)], color=OR, radius=0.016, strength=2.4)


def p14():
    h = lieu(open_deg=108, inside=1.5, sent_look=tuple(VP), sent_heart=1.6)
    cam = VP + VU * 7.6 + VT * 3.0 + Z(2.3)
    for i, (tx, k) in enumerate([(CLAIRE, 0.66), (HUGO, 0.3)]):
        a = VP + VU * 0.1 + Z(1.7); q = a + (h - a) * k + Z(0.3 - 0.25 * i) + VU * 0.4
        fiche(f'fiche{i}', tx, tuple(q), rot=(0, D(-5 + 9 * i), facing(q, cam)), w=1.75, scale=0.74, glow=0.4)
    trail('sortie', [tuple(VP + VU * 0.2 + Z(1.6)), tuple(VP + VU * 1.2 + VT * 0.9 + Z(2.1)), tuple(h + Z(0.1))], color=ORPALE, radius=0.008, strength=1.6)
    lien_local(h)
    area('petit-cle', tuple(cam + Z(1.5)), tuple(h), 220, size=2.5, color='#fff1d6')
    area('local-cle', tuple(cam + VT * 2 + Z(1.5)), tuple(LOCAL + Z(1.0)), 160, size=2.5, color='#fff1d6')
    camera(tuple(cam), tuple(VP + VU * 0.8 + VT * 2.0 + Z(1.5)), lens=30, fstop=5.6, focus=tuple(h))


def swap(left, right, lens=26):
    """Left becomes right under the small Alco: left and right are fiche line lists or sheet images."""
    cam = SENT + VU * 5.3 + Z(1.95)
    h = lieu(open_deg=108, inside=1.0, sent_look=tuple(cam), sent_heart=1.7)
    for nm, side, tex, anon in [('gauche', -1, *left), ('droite', 1, *right)]:
        q = h + VT * side * 1.72 + VU * 0.55 + Z(-0.02)
        rz = facing(q, cam) + D(-9 * side)
        if isinstance(tex, str):
            sheet(nm, tex, 1.95, tuple(q), rz=rz, emit=0.1)
        else:
            fiche(nm, tex, tuple(q), rot=(0, 0, rz), w=1.75, scale=1.08, anonymous=anon, glow=0.45)
        trail('rayon-' + nm, [tuple(h + VU * 0.1), tuple(h + VT * side * 0.45 + VU * 0.4 + Z(0.45)), tuple(q - VT * side * 0.95 + Z(0.3))], color=OR if side > 0 else ORPALE, radius=0.012, strength=2.4)
    area('cartes-cle', tuple(cam + Z(2.2)), tuple(h + VU * 0.5), 520, size=4, color='#fff1d6')
    area('petit-rim', tuple(h - VU * 2 + Z(1.5)), tuple(h), 120, size=1.5, color='#FABB3C')
    camera(tuple(cam), tuple(h + Z(-0.02)), lens=lens, fstop=8, focus=tuple(h))


def p15():
    swap((CLAIRE, False), (CLAIRE_A, True))


def p16():
    lieu(sent_look=(0, -1))
    cam = (-1.6, -7.6, 2.0)
    pk = V3(1.75, -2.2, 2.0)
    A5(HOME + Vector((-0.5, 0.2, 0)), tuple(pk), nod=-5, roll=-8, heart=1.3, cam=cam)
    q = pk + V3(-0.42, 0.3, 0.1)
    fiche('paquet0', CLAIRE_A, tuple(q), rot=(0, D(-6), facing(q, cam)), w=1.75, scale=0.66, anonymous=True, glow=0.45)
    for i, (nm, tx, lignes) in enumerate(OUTILS):
        q = pk + V3(0.5 + 0.06 * i, -0.25 - 0.12 * i, 0.55 - 0.5 * i)
        sheet(f'paquet{i + 1}', ui_outil(nm, tx, lignes), 0.92, tuple(q), rz=facing(q, cam), roll=(-3, 2, -2)[i], emit=0.12)
    capsule(pk, 1.4, strength=0.8)
    trail('du-petit', [tuple(SENT + Z(1.8)), (3.6, -0.6, 2.7), tuple(pk + V3(0.8, 0.3, 0.3))], color=OR, radius=0.012, strength=2.4)
    key(HOME, e=0.9)
    area('paquet-cle', tuple(Vector(cam) + V3(2, 0, 2.5)), tuple(pk), 300, size=3, color='#fff1d6')
    camera(cam, (0.55, -1.6, 2.1), lens=33, fstop=5.6, focus=tuple(pk))


def p17():
    globe_shot(VUE_ARC * 262, VUE_ARC * 100 + Z(20), 38, sun_from=(-30, 20), cartes=[(CLAIRE_A, True), (HUGO_B, True), (CLAIRE_A, True)], mark=1.0, arc_r=0.3, taille=7.5)


# ---------- the far model ----------

LECTEUR = V3(0, 6.0, 2.0)
CONTEXTE = [('Ticket A', 'Cliente A', '« J’ai été facturée deux fois. »'), ('Commande A', 'N° masqué', 'Deux articles, livrés.'), ('Facture A', 'Montant, date', 'Prélevée deux fois.'),
            ('Ticket B', 'Client B', '« Mon colis est arrivé abîmé. »'), ('Données publiques', 'Délais de livraison', 'Conditions de retour.')]
PLACES = [(-1.07, 2.72), (0, 2.8), (1.07, 2.72), (-0.54, 2.0), (0.54, 2.0)]


def onde():
    for s in (-1, 1):
        box(f'onde{s}', (0.04, 0.5, 4.2), (s * 1.92, -6, 2.3), emission(f'onde{s}', srgb('#cfe0ff'), 2.6), bevel=0)


def p18():
    cam = V3(0, -2.5, 2.2)
    dc5(cam, (0, 6, 2.2), 21, (0, 1, 2), fstop=8)
    e = emission('lecteur', srgb('#dfe8ff'), 2.4)
    for nm, sz, off in [('h', (3.4, 0.05, 0.05), (0, 0, 1.5)), ('b', (3.4, 0.05, 0.05), (0, 0, -1.5)), ('g', (0.05, 0.05, 3.0), (-1.7, 0, 0)), ('d', (0.05, 0.05, 3.0), (1.7, 0, 0))]:
        box('lecteur-' + nm, sz, tuple(LECTEUR + Vector(off)), e, bevel=0)
    plane('lecteur-voile', 3.4, 3.0, tuple(LECTEUR), fresnel_shell('lecteur-voile', srgb('#cfe0ff'), strength=0.9, power=1.0, base_alpha=0.06), rot=(D(90), 0, 0)).visible_shadow = False
    for i, (entete, tx, note) in enumerate(CONTEXTE):
        q = V3(PLACES[i][0], 0.1, PLACES[i][1])
        sheet(f'contexte{i}', ui_contexte(i, entete, tx, note), 1.0, tuple(q), rz=facing(q, cam), tilt=3, emit=0.12)
    capsule(V3(0, 0.1, 2.4), 1.6, strength=0.7)
    onde()
    area('contexte-cle', (0, -3.5, 4.2), (0, 1.7, 2), 520, size=3, color='#fff1d6')


BONJOURS = ['Bonjour Cliente A,', 'Bonjour Client B,', 'Bonjour Cliente C,', 'Bonjour Client D,', 'Bonjour Cliente E,']


def p19():
    cam = V3(0, 2.6, 2.3); c = V3(0, 4.9, 2.3)
    dc5(cam, c, 21, c, fstop=8)
    for k in range(10):
        q = V3((k % 5 - 2) * 0.63, 4.9, 2.72 - 0.84 * (k // 5))
        sheet(f'brouillon{k}', ui_numero(k + 1, BONJOURS[k % 5]), 0.59, tuple(q), rz=facing(q, cam), emit=0.12)
    onde()
    area('brouillons-cle', tuple(cam + V3(0, -1, 1.5)), tuple(c), 220, size=3, color='#fff1d6')


# ---------- back in the place ----------

def p20():
    lieu()
    w = pol(236, RP, 2.3)
    cam = pol(238, 14.2, 1.9) + V3(3.2, 0, 0)
    pk = w + (Vector(cam) - w).normalized() * 0.3
    u = (Vector(cam) - w).normalized(); side = Vector((-u.y, u.x, 0))
    for i in range(3):
        q = pk + u * (0.24 * i - 0.24) + side * (0.13 * i - 0.13) + Z(0.36 - 0.36 * i)
        sheet(f'brouillon-retour{i}', ui_draft(i + 1, BONJOURS[i], True), 1.0, tuple(q), rz=facing(q, cam), emit=0.12)
    capsule(pk, 1.1, strength=0.7)
    trail('retour', [tuple(pk * 5 + Z(40)), tuple(pk * 2.2 + Z(9)), tuple(pk - u * 0.8 + Z(1.1))], color=ORPALE, radius=0.012, strength=1.6)
    trail('retour2', [tuple(pk), (-2.6, -3.6, 2.5), (HOME[0] - 0.7, HOME[1] - 0.5, 2.0)], color=OR, radius=0.012, strength=2.2)
    A5(HOME, tuple(pk), nod=-6, roll=6, heart=1.3, cam=cam)
    key(HOME, e=0.9)
    area('paquet-cle', tuple(cam + Z(3)), tuple(pk), 260, size=3, color='#fff1d6')
    camera(tuple(cam), (-2.9, -3.6, 2.3), lens=29, fstop=5.6, focus=tuple(pk))


def p21():
    swap((ui_draft(1, 'Bonjour Cliente A,', True), None), (ui_draft(1, 'Bonjour Madame Aubrun,', False), None))


def p22():
    lieu(skip=('teams',))
    cam = (1.0, -8.0, 2.2)
    t = V3(-3.3, -2.7, 2.05)
    app('teams', t, rz=facing(t, cam) + D(22), size=1.25, tilt=-4, roll=-8, emit=0.14)
    A5(HOME, tuple(t), nod=-6, roll=-7, heart=1.3, cam=cam)
    names = ['Bonjour Madame Aubrun,', 'Bonjour Monsieur Serrat,', 'Bonjour Madame Vidalenc,', 'Bonjour Monsieur Marsac,']
    for i in range(4):
        q = V3(-1.85 + 0.2 * i, -2.3 - 0.3 * i, 2.75 - 0.36 * i)
        sheet(f'reponse{i}', ui_draft(4 - i, names[3 - i], False), 1.6, tuple(q), rz=facing(q, cam), roll=4 - 2 * i, emit=0.12)
    trail('remise', [(HOME[0] - 0.6, HOME[1] - 0.3, 1.9), (-1.6, -2.0, 1.5), tuple(t + V3(0.7, 0, -0.2))], color=OR, radius=0.012, strength=2.2)
    trail('vers-la-personne', [tuple(t + V3(-0.6, 0, 0)), (-6.0, -3.6, 2.6), (-12, -6, 3.6)], color=ORPALE, radius=0.012, strength=1.6)
    key(HOME, e=0.9, side=-1)
    area('reponses-cle', tuple(Vector(cam) + V3(-2, 0, 2.5)), (-1.8, -2.5, 2.2), 380, size=3, color='#fff1d6')
    camera(cam, (-1.35, -1.9, 2.1), lens=38, fstop=5.6, focus=(-1.6, -2.6, 2.2))


MAIL = ['Bonjour Madame Aubrun,', '', 'Vous avez été prélevée deux fois, par erreur.', 'Nous avons annulé le second prélèvement.', 'Vous serez remboursée sous cinq jours.']


def p23():
    lieu(skip=('teams',), sent_look=(0, -1))
    cam = (-1.2, -9.4, 2.9)
    t = V3(-2.7, -2.4, 1.9); s = V3(-1.5, -3.0, 3.1); m = V3(1.05, -3.3, 1.7)
    al = HOME + Vector((-1.0, -0.2, 0))
    app('teams', t, rz=facing(t, cam), size=1.05, tilt=-5, roll=10, emit=0.14)
    sheet('message', ui_msg('msg-mail', ['Réécris ce mail.'], size=96), 2.3, s, rz=facing(s, cam), roll=-2, emit=0.12)
    sheet('mail', ui_mail('mail', MAIL, done=True), 2.25, m, rz=facing(m, cam) + D(-5), emit=0.12)
    A5(al, tuple(m), nod=-5, roll=-8, heart=1.3, cam=cam)
    srv = LOCAL + Z(1.0)
    trail('vers-local', [tuple(al + V3(0.8, 0, 0.2)), ((al.x + srv.x) / 2, (al.y + srv.y) / 2 + 0.8, 3.1), tuple(srv + V3(-0.2, -0.5, 0.35))], color=OR, radius=0.016, strength=2.4)
    trail('retour-local', [tuple(srv + V3(-0.3, -0.6, 0)), (3.4, -2.9, 1.45), tuple(m + V3(1.25, 0, 0.1))], color=OR, radius=0.016, strength=2.4)
    key(al, e=0.9)
    area('mail-cle', tuple(Vector(cam) + V3(2, 0, 2.5)), tuple(m), 380, size=3, color='#fff1d6')
    area('local-cle', (4.5, -7, 4), tuple(srv), 260, size=3, color='#fff1d6')
    camera(cam, (0.9, -1.5, 1.95), lens=29, fstop=5.6, focus=HOME)


CIEL_DOME = (24, 0, 20)


def p24():
    lieu(dome=True, amb=1.15, ciel=1.0, ciel_tourne=CIEL_DOME)
    A5(HOME, (0, -30), size=1.9, nod=-14, heart=1.3)
    key(HOME, size=1.9, e=1.0)
    camera((-12.5, -26, 16), (0, 0.5, 3.4), lens=33, fstop=5.6, focus=HOME)
    POST['fn'] = lambda p: overlay_text(p, ['Vos données restent sous votre contrôle.'], 936, size=54, accent={'sous': ORC, 'votre': ORC, 'contrôle': ORC})


def p25():
    world_gradient(top='#05070f', horizon='#05070f', strength=0.25)
    ciel = plane('voie-lactee', 46, 46 * 9 / 16, (0, 42, 1.6), image_mat('voie-lactee', A('voie-lactee-fin.png'), emit=1.6, rough=1.0), rot=(D(90), 0, 0))
    ciel.visible_shadow = False
    al = (-2.15, 0, 1.75)
    alco2(size=2.3, loc=al, rot=(D(-6), 0, D(-8)), heart='#FFCB6B', heart_strength=1.1, light=1.5)
    area('cle', (-5, -7, 6), al, 480, size=5, color='#fff1d6')
    area('rim', (2, 4, 4), al, 420, size=3, color='#FABB3C')
    camera((0, -11, 1.9), (0, 0, 1.75), lens=50)
    def fin(p):
        im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size; k = W / 1920
        f = F('sora-500', int(190 * k)); x = int(880 * k); y = int(380 * k)
        for ch in 'Alcoria':
            d.text((x, y), ch, font=f, fill=(239, 237, 232)); x += f.getlength(ch) - 0.035 * 190 * k
        d.text((int(888 * k), int(640 * k)), 'Conseil et formation IA près d’Avignon', font=F('rht-500', int(46 * k)), fill=(190, 196, 214))
        im.save(p)
    POST['fn'] = fin


NAMES = {1: 'la-terre-de-jour', 2: 'la-france', 3: 'le-risque', 4: 'chez-l-editeur', 5: 'le-risque-s-arrete', 6: 'le-perimetre', 7: 'alco', 8: 'un-programme', 9: 'la-demande',
         10: 'les-outils', 11: 'le-coffre', 12: 'pas-d-acces', 13: 'le-second-agent', 14: 'le-modele-local', 15: 'l-anonymisation', 16: 'alco-rassemble', 17: 'la-traversee',
         18: 'le-modele-puissant', 19: 'les-dix-brouillons', 20: 'le-retour', 21: 'les-vrais-noms', 22: 'la-remise-par-teams', 23: 'le-mail-en-local', 24: 'le-dome', 25: 'alcoria'}

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    n, q = int(args[0]), (args[1] if len(args) > 1 else 'apercu')
    if q == 'apercu':
        reset(samples=int(os.environ.get('ECH', 32)), w=960, h=540); bpy.context.scene.cycles.adaptive_threshold = 0.05
    else:
        reset(samples=112, w=1920, h=1080)
    bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = int(os.environ.get('FILS', 2))
    vue()
    globals()[f'p{n}']()
    tame(CAP['v'])
    lisible()
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f'{n:02d}-{NAMES[n]}.png')
    dt = render(out, post=False)
    brut = clipped(out)
    finish5(out)
    if 'fn' in POST:
        if q == 'apercu':
            Image.open(out).resize((1920, 1080), Image.LANCZOS).save(out)
        POST['fn'](out)
        if q == 'apercu':
            Image.open(out).resize((960, 540), Image.LANCZOS).save(out)
    open(os.path.join(OUT, 'mesures.txt'), 'a').write(f'{n:02d} {q} {dt:.0f}s brut {brut:.3f}% final {clipped(out):.3f}%\n')
