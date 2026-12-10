"""Storyboard v5 : vingt-deux plans, un par appel.

    python v5.py <1..22> apercu|final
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

def globe_shot(cam, tgt, lens, sun_from, t_packet=None, back=False, mark=0.5, arc_r=0.12, labels=False):
    FR, US = v3.FR, v3.US
    v3.space()
    ciel_monde('#03050f', '#050816', 0.25, ciel=1.3, teinte=1.0)
    globe_day(sun_from=sun_from)
    marker('entreprise', FR, color=OR, r=mark, ring=mark * 3, strength=3, energy=30)
    for i, (dl, dp) in enumerate([(0, 0), (1.6, 0.7), (-1.5, 0.9), (0.7, -1.3), (-1.0, -1.0), (2.5, -0.4), (-2.7, -0.2)]):
        p = ll(US[0] + dl, US[1] + dp, GLOBE_R + 0.5)
        box(f'centre-bloc{i}', (mark * 3.4, mark * 1.1, 1.0), tuple(p), mat(f'cb{i}', srgb('#dfe5f2'), rough=0.4, metal=0.3), bevel=0.02, rot=tuple(p.normalized().to_track_quat('Z', 'Y').to_euler()))
    torus('centre-anneau', mark * 5, mark * 0.12, tuple(ll(*US, GLOBE_R + 0.3)), emission('centre-anneau', srgb('#dfe8ff'), 2.2), rot=tuple(ll(*US).normalized().to_track_quat('Z', 'Y').to_euler()))
    c = camera(tuple(cam), tuple(tgt), lens=lens)
    if t_packet is not None:
        arc('transit-fantome', FR, US, height=13, radius=arc_r * 0.4, color=ORPALE, strength=1.2)
        a, pts = arc('transit', FR, US, height=13, radius=arc_r, color=OR, strength=3, t0=t_packet if back else 0.0, t1=1.0 if back else t_packet)
        k = Vector(pts[0] if back else pts[-1])
        n = (Vector(cam) - k).normalized()
        q = n.to_track_quat('-Y', 'Z').to_euler()
        for i in range(3):
            fiche(f'paquet{i}', CLAIRE_A if i != 1 else HUGO_B, tuple(k + n * (0.6 * i) + V3(2.2 * (i - 1), 0, -1.6 * (i - 1))), rot=(q.x, q.y + D(-8 + 8 * i), q.z), w=1.75, scale=5.2, anonymous=True, glow=0.5)
        capsule(k, 7.5, strength=1.6)
        pl = area('paquet-cle', tuple(k + n * 30 + Z(10)), tuple(k), 60000, size=20, color='#fff1d6'); pl.visible_glossy = False
    if labels:
        s = bpy.context.scene; bpy.context.view_layer.update()
        pos = {n: world_to_camera_view(s, c, ll(*p, GLOBE_R + 1)) for n, p in (('Chez vous', FR), ('Un modèle plus puissant', US))}
        def lab(path):
            im = Image.open(path).convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size; f = F('sora-500', 34)
            for t, v in pos.items():
                x, y = v.x * W, (1 - v.y) * H + 34
                tw = f.getlength(t)
                d.rounded_rectangle([x - tw / 2 - 22, y - 8, x + tw / 2 + 22, y + 50], 29, fill=NUITC)
                d.text((x - tw / 2, y), t, font=f, fill=(239, 237, 232))
            im.save(path)
        POST['fn'] = lab


def p1():
    c = ll(-42, 16).normalized()
    globe_shot(c * 300, c * 100 + Z(66), 42, sun_from=(-12, 22), mark=0.7)
    POST['fn'] = lambda p: overlay_text(p, ['Quand une IA travaille pour vous,', 'où vont vos données ?'], 130, size=66, accent={'données': ORC})


def p2():
    globe_shot(ll(-2, 30, GLOBE_R + 34), ll(1, 46.5, GLOBE_R), 34, sun_from=(25, 30), mark=0.24)
    POST['fn'] = lambda p: overlay_text(p, ['Quand une IA travaille pour vous, où vont vos données ?'], 948, size=44, accent={'données': ORC})


# ---------- chez vous ----------

def p3():
    lieu()
    A5(HOME, (-2, -20), nod=-4, roll=6)
    key(HOME, e=0.9)
    camera((-0.9, -11.2, 3.6), (0.6, 0.6, 2.15), lens=25, fstop=5.6, focus=HOME)


def p4():
    lieu()
    A5(HOME, (-2.4, -6), nod=6, roll=-8, heart=1.2)
    key(HOME, e=1.0)
    camera((-1.5, -4.5, 1.45), (0.1, -1, 1.88), lens=42, fstop=2.8, focus=HOME)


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


def p5():
    demande(MSG1, 'msg-tickets', (0.9, -8.2, 2.1), (-1.2, -1.4, 2.35), 35)


def p6():
    demande(MSG1, 'msg-tickets', (-1.2, -7.4, 2.5), (-1.6, -1.9, 2.5), 38, fstop=5.6)


def p7():
    lieu(skip=('shopify', 'excel', 'sharepoint'))
    al = V3(-0.4, 2.0, 3.75); cam = (0.9, -4.2, 3.2)
    A5(al, (-2.2, 4.0), nod=5, roll=-9, heart=1.3, cam=cam, k=0.75)
    for nm, off, roll, tilt in [('shopify', (-2.0, 1.3, 0.15), 9, -8), ('excel', (0.25, 2.0, 0.75), -6, -12), ('sharepoint', (2.05, 1.1, -0.1), -11, -6)]:
        p = al + Vector(off)
        app(nm, p, rz=facing(p, al + V3(0, -3, 0)), size=1.2, tilt=tilt, roll=roll, emit=0.14)
        for j in range(2):
            q = p + (al - p) * (0.38 + 0.2 * j) + Z(-0.25 - 0.1 * j) + V3(0, -0.5, 0)
            s = slab(f'{nm}-donnee{j}', 0.46, 0.34, 0.03, 0.05, mat(f'{nm}-donnee{j}', srgb('#F4F2EC'), rough=0.45), bevel=0.006)
            s.location = tuple(q); s.rotation_euler = (D(90 - 10), D(8 * j - 4), facing(q, cam))
            for r in range(3):
                b = box(f'{nm}-ligne{j}{r}', (0.3 - 0.07 * r, 0.004, 0.028), (0, 0, 0), mat(f'{nm}-ligne{j}{r}', srgb('#8A8984'), rough=0.6), bevel=0)
                b.parent = s; b.location = (-0.035 * r, 0.085 - 0.075 * r, 0.018); b.rotation_euler = (D(90), 0, 0)
        trail(f'{nm}-fil', [tuple(p + V3(0, -0.2, -0.2)), tuple((p + al) / 2 + Z(-0.5)), tuple(al + Z(-0.3))], color=ORPALE, radius=0.008, strength=1.6)
    key(al, e=1.0)
    camera(cam, tuple(al + V3(0, 0.6, -0.1)), lens=30, fstop=5.6, focus=tuple(al))


def p8():
    lieu(inside=0.45, sent_look=tuple(VP + VU * 4))
    al = VP + VU * 2.7 - VT * 2.0 + Z(1.75)
    cam = VP + VU * 7.8 + VT * 0.2 + Z(2.0)
    A5(al, tuple(VP), nod=8, roll=7, heart=0.9, cam=cam, k=0.7)
    area('alco-rim', tuple(al - VU * 2.5 + Z(2)), tuple(al), 160, size=2, color='#FABB3C')
    area('alco-cle', tuple(cam - VT * 3 + Z(2)), tuple(al), 140, size=3, color='#fff1d6')
    camera(tuple(cam), tuple(VP + VU * 0.4 - VT * 0.1 + Z(1.8)), lens=30, fstop=5.6, focus=tuple(al))


def p9():
    lieu(inside=0.06, sent_look=tuple(VP + VU * 4), vault_label=False)
    al = VP + VU * 1.55 - VT * 0.3 + Z(1.7)
    cam = VP + VU * 4.3 - VT * 2.7 + Z(1.85)
    A5(al, tuple(VP - VT * 0.3), nod=13, roll=12, heart=0.35, light=0.3, cam=cam, k=0.45)
    area('alco-cle', tuple(cam + VT * 2 + Z(1.5)), tuple(al), 130, size=3, color='#fff1d6')
    camera(tuple(cam), tuple(VP + VU * 0.9 - VT * 0.1 + Z(1.6)), lens=31, fstop=4.0, focus=tuple(al))


def p10():
    cam = SENT + VU * 2.9 + VT * 1.1 + Z(1.95)
    h = lieu(inside=0.3, sent_look=tuple(cam), sent_heart=1.5)
    area('petit-cle', tuple(cam + Z(1.2) + VT * 1.5), tuple(h), 150, size=2, color='#fff1d6')
    area('petit-rim', tuple(h - VU * 2 + Z(1.5)), tuple(h), 110, size=1.5, color='#FABB3C')
    camera(tuple(cam), tuple(h + Z(-0.12)), lens=44, fstop=2.8, focus=tuple(h))


def p11():
    h = lieu(open_deg=108, inside=1.5, sent_look=tuple(VP), sent_heart=1.6)
    cam = VP + VU * 6.4 + VT * 1.5 + Z(2.0)
    for i, (tx, k) in enumerate([(CLAIRE, 0.62), (HUGO, 0.25)]):
        a = VP + VU * 0.1 + Z(1.7); q = a + (h - a) * k + Z(0.25 - 0.2 * i) + VU * 0.35
        fiche(f'fiche{i}', tx, tuple(q), rot=(0, D(-5 + 9 * i), facing(q, cam)), w=1.75, scale=0.6, glow=0.4)
    trail('sortie', [tuple(VP + VU * 0.2 + Z(1.6)), tuple(VP + VU * 1.2 + VT * 0.9 + Z(2.1)), tuple(h + Z(0.1))], color=ORPALE, radius=0.008, strength=1.6)
    al = V3(-1.2, -1.8, 1.75)
    A5(al, (-6, -12), nod=-4, heart=0.5, light=0.4)
    key(al, e=0.7)
    area('petit-cle', tuple(cam + Z(1.5)), tuple(h), 200, size=2.5, color='#fff1d6')
    camera(tuple(cam), tuple(VP + VU * 0.6 + VT * 0.75 + Z(1.65)), lens=31, fstop=5.6, focus=tuple(h))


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


def p12():
    swap((CLAIRE, False), (CLAIRE_A, True))


def p13():
    lieu(sent_look=(0, -1))
    cam = (-1.6, -7.6, 2.0)
    pk = V3(1.75, -2.2, 2.0)
    A5(HOME + Vector((-0.5, 0.2, 0)), tuple(pk), nod=-5, roll=-8, heart=1.3, cam=cam)
    for i, tx in enumerate([CLAIRE_A, HUGO_B, CLAIRE_A]):
        q = pk + V3(-0.28 + 0.26 * i, 0.3 - 0.28 * i, 0.22 - 0.2 * i)
        fiche(f'paquet{i}', tx, tuple(q), rot=(0, D(-7 + 6 * i), facing(q, cam)), w=1.75, scale=0.74, anonymous=True, glow=0.45)
    capsule(pk, 1.3, strength=0.8)
    trail('du-petit', [tuple(SENT + Z(1.8)), (3.6, -0.6, 2.7), tuple(pk + V3(0.8, 0.3, 0.3))], color=OR, radius=0.012, strength=2.4)
    trail('des-outils', [tuple(pol(109, 6.5, 3.5)), (-1.0, 2.0, 3.6), (0.6, -0.8, 2.9), tuple(pk + V3(-0.5, 0.4, 0.6))], color=ORPALE, radius=0.009, strength=1.6)
    key(HOME, e=0.9)
    area('paquet-cle', tuple(Vector(cam) + V3(2, 0, 2.5)), tuple(pk), 300, size=3, color='#fff1d6')
    camera(cam, (0.75, -1.6, 2.0), lens=36, fstop=5.6, focus=tuple(pk))


def p14():
    c = ll(-45, 32).normalized()
    globe_shot(c * 262, c * 100 + Z(20), 38, sun_from=(-30, 20), t_packet=0.5, mark=1.0, arc_r=0.3, labels=True)


# ---------- the far model ----------

LECTEUR = V3(0, 6.0, 2.0)
CONTEXTE = [('Ticket A', 'Cliente A', '« J’ai été facturée deux fois. »'), ('Commande A', 'N° masqué', 'Deux articles, livrés.'), ('Facture A', 'Montant, date', 'Prélevée deux fois.'),
            ('Ticket B', 'Client B', '« Mon colis est arrivé abîmé. »'), ('Données publiques', 'Délais de livraison', 'Conditions de retour.')]


def onde():
    for s in (-1, 1):
        box(f'onde{s}', (0.04, 0.5, 4.2), (s * 1.92, -6, 2.3), emission(f'onde{s}', srgb('#cfe0ff'), 2.6), bevel=0)


def p15():
    cam = V3(0, -2.5, 2.2)
    dc5(cam, (0, 6, 1.95), 21, (0, 1, 2), fstop=8)
    e = emission('lecteur', srgb('#dfe8ff'), 2.4)
    for nm, sz, off in [('h', (3.4, 0.05, 0.05), (0, 0, 1.5)), ('b', (3.4, 0.05, 0.05), (0, 0, -1.5)), ('g', (0.05, 0.05, 3.0), (-1.7, 0, 0)), ('d', (0.05, 0.05, 3.0), (1.7, 0, 0))]:
        box('lecteur-' + nm, sz, tuple(LECTEUR + Vector(off)), e, bevel=0)
    plane('lecteur-voile', 3.4, 3.0, tuple(LECTEUR), fresnel_shell('lecteur-voile', srgb('#cfe0ff'), strength=0.9, power=1.0, base_alpha=0.06), rot=(D(90), 0, 0)).visible_shadow = False
    for i, (entete, titre, note) in enumerate(CONTEXTE):
        q = V3((i - 2) * 0.55, 0.5 + 0.2 * abs(i - 2), 2.5 - 0.62 * (i % 2))
        sheet(f'contexte{i}', ui_contexte(i, entete, titre, note), 1.0, tuple(q), rz=facing(q, cam), tilt=4, emit=0.12)
    onde()
    area('contexte-cle', (0, -3.5, 4.2), (0, 1.7, 2), 520, size=3, color='#fff1d6')


def p16():
    cam = V3(0.25, 2.6, 2.75); c = V3(0, 6.4, 1.95)
    dc5(cam, c + Z(0.1), 21, c, fstop=8)
    hellos = ['Bonjour Cliente A,', 'Bonjour Client B,', 'Bonjour Cliente C,', 'Bonjour Client D,', 'Bonjour Cliente E,']
    bodies = [('Nous avons annulé le second', 'prélèvement. Vous serez', 'remboursée sous cinq jours.'), ('Votre colis est arrivé abîmé :', 'nous vous en renvoyons un', 'dès demain.')]
    for k in range(10):
        r, side = k // 2, (-1, 1)[k % 2]
        q = V3(side * 0.72, 5.6 + 1.6 * r, 1.45 + 0.66 * r + 0.05 * r * r)
        sheet(f'brouillon{k}', ui_draft(k + 1, hellos[k % 5], True, bodies[k % 2]), 1.2, tuple(q), rz=facing(q, cam), tilt=10, emit=0.12)
    onde()
    area('brouillons-cle', tuple(cam + V3(0, -1, 1.5)), tuple(c), 150, size=3, color='#fff1d6')


# ---------- back home ----------

def p17():
    lieu()
    w = pol(236, RP, 2.15)
    cam = pol(238, 14.2, 1.75) + V3(3.2, 0, 0)
    pk = w + (Vector(cam) - w).normalized() * 0.3
    u = (Vector(cam) - w).normalized(); side = Vector((-u.y, u.x, 0))
    for i in range(3):
        q = pk + u * (0.3 * i - 0.3) + side * (0.16 * i - 0.16) + Z(0.5 - 0.5 * i)
        sheet(f'brouillon-retour{i}', ui_draft(i + 1, ['Bonjour Cliente A,', 'Bonjour Client B,', 'Bonjour Cliente C,'][i], True), 1.3, tuple(q), rz=facing(q, cam), emit=0.12)
    capsule(pk, 1.5, strength=0.7)
    trail('retour', [tuple(pk * 5 + Z(40)), tuple(pk * 2.2 + Z(9)), tuple(pk - u * 0.8 + Z(1.45))], color=ORPALE, radius=0.012, strength=1.6)
    trail('retour2', [tuple(pk), (-2.6, -3.6, 2.5), (HOME[0] - 0.7, HOME[1] - 0.5, 2.0)], color=OR, radius=0.012, strength=2.2)
    A5(HOME, tuple(pk), nod=-6, roll=6, heart=1.3, cam=cam)
    key(HOME, e=0.9)
    area('paquet-cle', tuple(cam + Z(3)), tuple(pk), 260, size=3, color='#fff1d6')
    camera(tuple(cam), (-2.6, -3.4, 2.15), lens=33, fstop=5.6, focus=tuple(pk))


def p18():
    swap((ui_draft(1, 'Bonjour Cliente A,', True), None), (ui_draft(1, 'Bonjour Madame Aubrun,', False), None))


def p19():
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


def p20():
    lieu(skip=('teams', 'outlook'))
    cam = (0.1, -7.6, 2.3)
    t = V3(-2.5, -1.7, 2.85); s = V3(-1.45, -2.0, 3.72); o = V3(1.8, -1.5, 3.3); m = V3(1.15, -2.6, 1.8)
    app('teams', t, rz=facing(t, cam), size=0.95, tilt=-5, roll=10, emit=0.14)
    sheet('message', ui_msg('msg-mail', ['Réécris ce mail.'], size=96), 1.75, s, rz=facing(s, cam), roll=-2, emit=0.12)
    app('outlook', o, rz=facing(o, cam), size=1.15, tilt=-6, roll=-9, emit=0.14)
    mail = ['Bonjour Madame Aubrun,', '', 'Vous avez été prélevée deux fois, par erreur.', 'Nous avons annulé le second prélèvement.', 'Vous serez remboursée sous cinq jours.']
    sheet('mail', ui_mail('mail', mail, done=True), 1.8, m, rz=facing(m, cam) + D(-6), emit=0.12)
    A5(HOME + Vector((-0.95, 0.1, 0)), tuple(m), nod=-5, roll=-8, heart=1.3, cam=cam)
    trail('seul', [tuple(o + V3(-0.3, -0.1, -0.5)), (1.2, -1.6, 2.4), (-0.1, -1.4, 2.0)], color=OR, radius=0.01, strength=2.2)
    key(HOME, e=0.9)
    area('mail-cle', tuple(Vector(cam) + V3(2, 0, 2.5)), tuple(m), 380, size=3, color='#fff1d6')
    camera(cam, (-0.2, -1.6, 2.5), lens=31, fstop=5.6, focus=HOME)


def p21():
    lieu(dome=True, amb=1.15)
    A5(HOME, (0, -30), size=1.9, nod=-14, heart=1.3)
    key(HOME, size=1.9, e=1.0)
    camera((-12.5, -26, 16), (0, 0.5, 3.4), lens=33, fstop=5.6, focus=HOME)
    POST['fn'] = lambda p: overlay_text(p, ['Vos données restent chez vous.'], 936, size=54, accent={'chez': ORC, 'vous': ORC})


def p22():
    world_gradient(top='#05070f', horizon='#05070f', strength=0.25)
    ciel = plane('voie-lactee', 46, 46 * 9 / 16, (0, 42, 1.6), image_mat('voie-lactee', os.environ.get('VL') or A('voie-lactee-fin.png'), emit=float(os.environ.get('VLE', 1.6)), rough=1.0), rot=(D(90), 0, 0))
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


NAMES = {1: 'la-terre-de-jour', 2: 'la-france', 3: 'chez-vous', 4: 'alco', 5: 'teams-apporte-la-demande', 6: 'la-demande', 7: 'les-outils-libres', 8: 'le-coffre',
         9: 'pas-d-acces', 10: 'le-petit-modele', 11: 'le-coffre-s-ouvre', 12: 'l-anonymisation', 13: 'alco-rassemble', 14: 'la-traversee', 15: 'le-modele-plus-puissant',
         16: 'les-brouillons', 17: 'le-retour', 18: 'les-vrais-noms', 19: 'la-reponse-par-teams', 20: 'le-mail', 21: 'chez-vous-fin', 22: 'alcoria'}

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
