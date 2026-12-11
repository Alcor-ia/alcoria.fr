"""Storyboard du film de 45 s : vingt plans, un par appel.

    python v4.py <1..20> apercu|final
Les images sortent dans out4/. `planche.py` les assemble.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v3lib import *
from scenes import CLAIRE, CLAIRE_A, HUGO, HUGO_B, trail
import v3
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(ROOT, 'out4')
UI = os.path.join(OUT, 'ui')
POST = {}
R = 30.0
HOME = (0, 0, 2.25)
VAULT = (0, 25, 0)
SENT = (6.3, 20.6, 0)
T_ANG = {'hubspot': 133, 'odoo': 108, 'shopify': 158, 'outlook': 72, 'teams': 47, 'excel': 22}
T_R = 8.2
NUIT, PAP, INK, GRIS, ORH = (14, 23, 51), (239, 237, 232), (21, 21, 20), (138, 137, 132), (250, 187, 60)


def F(name, size):
    return ImageFont.truetype(A(name + '.ttf'), size)


def facing(p, target):
    return math.atan2(target[0] - p[0], -(target[1] - p[1]))


def tpos(name, r=T_R):
    a = D(T_ANG[name])
    return (r * math.cos(a), r * math.sin(a))


# ---------- what the screens show ----------

def ui(name, draw, w=1200, h=880, bg=(232, 230, 224)):
    os.makedirs(UI, exist_ok=True)
    im = Image.new('RGB', (w, h), bg)
    draw(im, ImageDraw.Draw(im), w, h)
    p = os.path.join(UI, name + '.png'); im.save(p)
    return p


def header(im, d, w, logo, title, sub=None):
    d.rectangle([0, 0, w, 150], fill=(246, 245, 241))
    lg = Image.open(A(f'logo-{logo}.png')).convert('RGBA'); lg.thumbnail((104, 104))
    im.paste(lg, (36, 75 - lg.size[1] // 2), lg)
    d.text((170, 34), title, font=F('sora-600', 46), fill=INK)
    if sub:
        d.text((172, 96), sub, font=F('rht-500', 28), fill=GRIS)
    d.line([0, 150, w, 150], fill=(205, 203, 196), width=3)


TICKETS = [('4821', 'Claire Aubrun', 'J’ai été facturée deux fois.', 'Facturation'), ('4822', 'Hugo Serrat', 'Mon colis est arrivé abîmé.', 'Livraison'),
           ('4823', 'Inès Vidalenc', 'Je n’ai pas reçu ma facture.', 'Facturation'), ('4824', 'Paul Marsac', 'Ma commande est en retard.', 'Commande'),
           ('4825', 'Nadia Ferrand', 'Je voudrais changer d’adresse.', 'Compte'), ('4826', 'Louis Carmet', 'Il manque un article.', 'Commande')]


def ui_hubspot():
    def dr(im, d, w, h):
        header(im, d, w, 'hubspot', 'Support', '10 tickets ouverts')
        y = 176
        for n, who, msg, tag in TICKETS:
            d.rounded_rectangle([30, y, w - 30, y + 104], 18, fill=(250, 249, 246), outline=(214, 212, 205), width=2)
            d.text((54, y + 14), f'n° {n}', font=F('rht-500', 26), fill=GRIS)
            d.text((190, y + 10), who, font=F('sora-600', 34), fill=INK)
            d.text((190, y + 58), msg, font=F('rht-400', 28), fill=(70, 70, 66))
            tw = F('rht-500', 24).getlength(tag) + 36
            d.rounded_rectangle([w - 60 - tw, y + 32, w - 60, y + 74], 21, fill=(246, 231, 189))
            d.text((w - 42 - tw, y + 38), tag, font=F('rht-500', 24), fill=INK)
            y += 116
    return ui('hubspot', dr)


def ui_odoo():
    rows = [('7741', 'Claire Aubrun', '184,00 €', 'Facturée 2 fois'), ('7716', 'Hugo Serrat', '62,50 €', 'Livrée'), ('7702', 'Inès Vidalenc', '310,00 €', 'Payée'),
            ('7698', 'Paul Marsac', '95,90 €', 'En préparation'), ('7689', 'Nadia Ferrand', '48,00 €', 'Livrée'), ('7675', 'Louis Carmet', '129,00 €', 'Livrée')]
    def dr(im, d, w, h):
        header(im, d, w, 'odoo', 'Commandes et factures', 'Miralande Conseil')
        xs = [44, 250, 640, 860]
        for x, t in zip(xs, ['Commande', 'Client', 'Montant', 'État']):
            d.text((x, 172), t, font=F('rht-500', 26), fill=GRIS)
        y = 222
        for i, r in enumerate(rows):
            if i % 2 == 0:
                d.rectangle([24, y - 8, w - 24, y + 86], fill=(244, 243, 238))
            d.text((xs[0], y + 18), 'n° ' + r[0], font=F('rht-500', 32), fill=INK)
            d.text((xs[1], y + 16), r[1], font=F('sora-500', 32), fill=INK)
            d.text((xs[2], y + 18), r[2], font=F('rht-500', 32), fill=INK)
            warn = 'fois' in r[3]
            d.text((xs[3], y + 18), r[3], font=F('rht-500', 30), fill=(176, 68, 40) if warn else (70, 70, 66))
            y += 104
    return ui('odoo', dr)


def ui_outlook(open_mail=None):
    mails = [('Claire Aubrun', 'Double prélèvement sur ma commande', '09:12'), ('Hugo Serrat', 'Colis abîmé à la livraison', '08:47'),
             ('Service comptable', 'Relevé de novembre', 'hier'), ('Inès Vidalenc', 'Demande de facture', 'hier'), ('Paul Marsac', 'Où en est ma commande ?', 'lundi')]
    def dr(im, d, w, h):
        header(im, d, w, 'outlook', 'Messagerie', 'Boîte de réception')
        if open_mail:
            d.rounded_rectangle([30, 176, w - 30, h - 30], 20, fill=(250, 249, 246), outline=(214, 212, 205), width=2)
            d.text((60, 198), 'À : Claire Aubrun', font=F('rht-500', 28), fill=GRIS)
            d.text((60, 242), 'Objet : votre double prélèvement', font=F('sora-600', 34), fill=INK)
            d.line([60, 300, w - 60, 300], fill=(214, 212, 205), width=2)
            y = 326
            for ln in open_mail:
                d.text((60, y), ln, font=F('rht-400', 32), fill=INK); y += 50
            t = 'Mail réécrit'
            tw = F('sora-600', 30).getlength(t) + 96
            d.rounded_rectangle([w - 60 - tw, h - 120, w - 60, h - 56], 32, fill=NUIT)
            d.ellipse([w - 44 - tw, h - 106, w - 8 - tw, h - 70], fill=ORH)
            d.line([w - 36 - tw, h - 88, w - 28 - tw, h - 80, w - 16 - tw, h - 96], fill=NUIT, width=5)
            d.text((w - tw + 8, h - 108), t, font=F('sora-600', 30), fill=PAP)
            return
        y = 176
        for i, (who, sub, t) in enumerate(mails):
            d.rounded_rectangle([30, y, w - 30, y + 122], 16, fill=(250, 249, 246), outline=(214, 212, 205), width=2)
            d.ellipse([52, y + 46, 76, y + 70], fill=(0, 120, 212) if i < 2 else (205, 203, 196))
            d.text((100, y + 14), who, font=F('sora-600', 34), fill=INK)
            d.text((100, y + 66), sub, font=F('rht-400', 30), fill=(70, 70, 66))
            d.text((w - 150, y + 20), t, font=F('rht-500', 26), fill=GRIS)
            y += 136
    return ui('outlook-mail' if open_mail else 'outlook', dr)


def ui_shopify():
    prods = [('Lampe Orme', '129,00 €'), ('Chaise Lise', '184,00 €'), ('Table Sorgue', '310,00 €'), ('Vase Calan', '48,00 €'), ('Tapis Garance', '95,90 €'), ('Miroir Aube', '62,50 €')]
    def dr(im, d, w, h):
        header(im, d, w, 'shopify', 'Catalogue', 'Données publiques')
        for i, (n, p) in enumerate(prods):
            x = 36 + (i % 3) * 386; y = 180 + (i // 3) * 340
            d.rounded_rectangle([x, y, x + 356, y + 312], 20, fill=(250, 249, 246), outline=(214, 212, 205), width=2)
            d.rounded_rectangle([x + 18, y + 18, x + 338, y + 196], 14, fill=[(246, 231, 189), (214, 222, 245), (226, 224, 216)][i % 3])
            d.text((x + 22, y + 210), n, font=F('sora-600', 32), fill=INK)
            d.text((x + 22, y + 256), p, font=F('rht-500', 30), fill=(70, 70, 66))
    return ui('shopify', dr)


def ui_rows(logo, title, sub):
    def dr(im, d, w, h):
        header(im, d, w, logo, title, sub)
        y = 190
        for i in range(6):
            d.rounded_rectangle([40, y, 40 + [820, 640, 900, 560, 760, 680][i], y + 34], 12, fill=(196, 194, 187))
            d.rounded_rectangle([40, y + 50, 40 + [520, 760, 430, 690, 380, 560][i], y + 74], 10, fill=(214, 212, 205))
            y += 112
    return ui(logo, dr)


def ui_bulle(txt_lines, name, who='Nadia, service client'):
    def dr(im, d, w, h):
        d.rounded_rectangle([0, 0, w - 1, h - 1], 60, fill=(250, 249, 246))
        d.ellipse([44, 40, 116, 112], fill=NUIT)
        d.text((62, 50), who[0], font=F('sora-600', 42), fill=PAP)
        d.text((140, 54), who, font=F('rht-500', 34), fill=GRIS)
        y = 146
        for ln in txt_lines:
            d.text((48, y), ln, font=F('sora-600', 58), fill=INK); y += 78
    return ui(name, dr, w=1300, h=150 + 78 * len(txt_lines) + 40, bg=(8, 12, 30))


def ui_brouillon(k, hello='Bonjour Cliente A,', anonymous=True, body=('Nous avons annulé le second', 'prélèvement. Vous serez', 'remboursée sous cinq jours.')):
    def dr(im, d, w, h):
        d.text((50, 40), f'Brouillon {k} sur 10', font=F('rht-500', 34), fill=GRIS)
        f = F('sora-600', 66)
        if anonymous:
            a = 'Bonjour '
            x = 50 + f.getlength(a); tw = f.getlength(hello[len(a):].rstrip(','))
            d.rounded_rectangle([x - 14, 106, x + tw + 14, 196], 45, fill=(243, 213, 138))
        d.text((50, 110), hello, font=f, fill=INK)
        y = 230
        for ln in body:
            d.text((50, y), ln, font=F('rht-400', 44), fill=(60, 60, 56)); y += 64
    return ui(f'brouillon-{k}-{"a" if anonymous else "n"}-{abs(hash(hello)) % 999}', dr, w=1000, h=460, bg=(244, 242, 236))


# ---------- objects ----------

def panel(name, img, w, loc, rz=0.0, tilt=0.0, emit=0.75, roll=0.0, glass=False):
    im = Image.open(img); h = w * im.size[1] / im.size[0]
    root = link(bpy.data.objects.new(name, None)); root.location = loc; root.rotation_euler = (D(tilt), D(roll), rz)
    r = min(w, h) * 0.07
    back = rounded_card(name + '-dos', w + 0.06, h + 0.06, (0, 0.012, 0), mat(name + '-dos', srgb('#101a40'), rough=0.25, metal=0.8), radius=r, thick=0.03); back.parent = root
    p = plane(name + '-img', w, h, (0, -0.012, 0), image_mat(name + '-img', img, emit=emit), rot=(D(90), 0, 0)); p.parent = root
    if glass:
        g = rounded_card(name + '-vitre', w + 0.22, h + 0.22, (0, 0.03, 0), mat(name + '-verre', srgb('#3a52a8'), rough=0.08, trans=0.85, coat=0.5), radius=r * 1.6, thick=0.06); g.parent = root
    return root


SCREENS = {'hubspot': ui_hubspot, 'odoo': ui_odoo, 'outlook': ui_outlook, 'shopify': ui_shopify,
           'teams': lambda: ui_rows('teams', 'Équipe', 'Conversations'), 'excel': lambda: ui_rows('excel', 'Tableaux', 'Suivi des ventes')}


def tool2(name, loc, rz, w=3.0, img=None, lift=1.0):
    img = img or SCREENS[name]()
    h = w * 880 / 1200
    root = link(bpy.data.objects.new(name, None)); root.location = (loc[0], loc[1], 0); root.rotation_euler = (0, 0, rz)
    pn = panel(name + '-ecran', img, w, (0, 0, lift + h / 2), tilt=-6, emit=0.4, glass=True); pn.parent = root
    steel = mat(name + '-pied', srgb('#141d44'), rough=0.24, metal=0.95, coat=0.3)
    s = box(name + '-mat', (0.1, 0.1, lift + 0.3), (0, 0.16, (lift + 0.3) / 2), steel, bevel=0.02); s.parent = root
    b = cyl(name + '-base', 0.6, 0.07, (0, 0.16, 0.035), steel, bevel=0.02); b.parent = root
    t = torus(name + '-base-or', 0.6, 0.012, (0, 0.16, 0.075), emission(name + '-bo', ORPALE, 4)); t.parent = root
    return root


def tools(which=None, w=3.0, mail=None):
    for n in T_ANG:
        if which and n not in which:
            continue
        x, y = tpos(n)
        tool2(n, (x, y), facing((x, y), (0, 0)), w=w, img=ui_outlook(mail) if (n == 'outlook' and mail) else None)


def A_(loc, look, size=1.7, nod=0, roll=0, heart=7, light=14, turn=0, color='#FFD98A'):
    return alco2(size=size, loc=loc, rot=(D(nod), D(roll), facing(loc, look) + D(turn)), heart=color, heart_strength=heart, light=light)


def petit(look, plinth=1.5, size=1.25, heart=11, light=16, nod=0):
    s = sentinel(SENT, rot_z=facing(SENT, look), plinth=plinth, size=size, gate=False, heart_strength=heart, light=light)
    bpy.data.objects['petit-alco'].rotation_euler[0] = D(nod)
    return Vector((SENT[0], SENT[1], 0.74 + plinth + size * 0.56))


def base(strength=9.0, vault_label=True, fogd=0.002, dust=220, tools_on=True, mail=None, which=None, label=True, label_at=118):
    v3.interior(fog_density=fogd, dust=dust, R=R)
    hall(R=R, cols=28, h=15, strength=strength, label=label, label_at=label_at)
    dais()
    if tools_on:
        tools(which=which, mail=mail)
    vault(loc=VAULT, rot_z=0, label=vault_label)
    area('lune', (-25, -30, 45), (0, 8, 0), 5200, size=26, color='#9fb4ff')
    area('coffre-cle', (-9, 13, 16), (0, 25, 5), 22000, size=7, color='#9fb4ff')
    cr = area('coffre-rim', (9, 19, 13), (0, 25, 6), 9000, size=6, color='#ffe2b0'); cr.visible_volume_scatter = False


def key(p, size=1.7, e=1.0, side=1):
    p = Vector(p)
    area('alco-cle', tuple(p + Vector((-2.4 * side, -3.0, 2.2))), tuple(p), 300 * e * size, size=2.4, color='#fff1d6')
    area('alco-rim', tuple(p + Vector((1.8 * side, 2.6, 1.4))), tuple(p), 380 * e * size, size=1.4, color='#FABB3C')


def paquet(p, n=3, s=0.55, towards=(0, -100, 0)):
    """The anonymised bundle: a few cards with gold pills in a soft capsule of light."""
    p = Vector(p)
    for i in range(n):
        q = p + Vector((0.07 * i, 0.09 * i, -0.06 * i))
        fiche(f'paquet{i}', CLAIRE_A if i % 2 == 0 else HUGO_B, tuple(q), rot=(0, D(-6 + 5 * i), facing(q, towards)), w=1.75, scale=s, anonymous=True, glow=1.4)
    sph = sphere('paquet-halo', s * 1.5, tuple(p), fresnel_shell('paquet-halo', srgb('#FFE7A8'), strength=2.4, power=2.2), sub=4); sph.visible_shadow = False
    point('paquet-lum', tuple(p + Vector((0, -0.4, 0.2))), 160 * s, color='#FABB3C', radius=0.3)


# ---------- the globe ----------

def globe_shot(cam, tgt, lens, t_packet=0.42, arc_r=0.07, mark=0.32, packet=0.34, back=False):
    FR, US = v3.FR, v3.US
    v3.space()
    globe(emit=1.6)
    sun = bpy.data.lights.new('soleil', 'SUN'); sun.energy = 1.3; sun.color = srgb('#cfdcff')[:3]; sun.angle = D(3)
    so = link(bpy.data.objects.new('soleil', sun))
    so.rotation_euler = (ll(-150, 30).normalized() * -1).to_track_quat('-Z', 'Y').to_euler()
    marker('entreprise', FR, color=srgb('#FFA41F'), r=mark, ring=mark * 3, strength=60, energy=1800)
    for i, (dl, dp) in enumerate([(0, 0), (1.5, 0.6), (-1.4, 0.8), (0.6, -1.2), (-0.9, -0.9), (2.3, -0.4), (-2.5, -0.2), (1.1, 1.7), (0.2, 1.3), (-0.4, -2.0)]):
        p = ll(US[0] + dl, US[1] + dp, GLOBE_R + 0.45)
        q = p.normalized().to_track_quat('Z', 'Y').to_euler()
        box(f'centre-bloc{i}', (1.3, 0.42, 0.8), tuple(p), emission(f'cb{i}', srgb('#b9cbff'), 12), bevel=0, rot=tuple(q))
    point('centre-lum', tuple(ll(*US, GLOBE_R + 4)), 1100, color='#9db6ff', radius=2)
    if t_packet is not None:
        a, pts = arc('transit', FR, US, height=13, radius=arc_r, color=srgb('#FF9A1C'), strength=30, t0=0.0 if not back else t_packet, t1=t_packet if not back else 1.0)
        k = pts[-1] if not back else pts[0]
        arc('transit-fantome', FR, US, height=13, radius=arc_r * 0.35, color=srgb('#8ea8ff'), strength=4)
        sphere('paquet', packet, k, emission('paquet', srgb('#fff3d0'), 90), sub=3)
        point('paquet-lum', tuple(Vector(k) * 1.02), 5000, color='#FABB3C', radius=1.5)
    for i, (b, hgt) in enumerate([((-0.1, 51.5), 3), ((13.4, 52.5), 4), ((-3.7, 40.4), 3), ((12.5, 41.9), 3), ((2.35, 48.85), 2.5), ((-9.1, 38.7), 4)]):
        arc(f'lien{i}', FR, b, height=hgt, radius=arc_r * 0.3, color=srgb('#8ea8ff'), strength=5)
    camera(tuple(cam), tuple(tgt), lens=lens)


# ---------- the twenty shots ----------

def p1():
    c = ll(-42, 16).normalized()
    globe_shot(c * 300, c * 100 + Vector((0, 0, 66)), 42, t_packet=None, arc_r=0.17, mark=0.55)
    POST['fn'] = lambda p: overlay_text(p, ['Quand une IA travaille pour vous,', 'où vont vos données ?'], 150, size=66, accent={'données': ORH})


def p2():
    globe_shot(ll(-2, 30, GLOBE_R + 34), ll(1, 46.5, GLOBE_R), 34, t_packet=None, arc_r=0.035, mark=0.22)
    POST['fn'] = lambda p: overlay_text(p, ['Quand une IA travaille pour vous, où vont vos données ?'], 948, size=44, accent={'données': ORH})


def p3():
    base(fogd=0.0016)
    petit((0, 0))
    A_((0, 0, 1.75), (0, -30), heart=1.2, light=2, nod=-14, roll=10)
    torus('eveil-onde', 4.4, 0.02, (0, 0, 0.2), emission('eveil-onde', OR, 5))
    spot('alco-faisceau', (-3, -6, 20), (0, 0, 2), 2600, angle=11, blend=0.7, color='#ffe9c4', radius=0.4)
    area('outils-cle', (0, -4, 10), (0, 6, 2), 2600, size=10, color='#fff1d6')
    camera((1.5, -27, 19), (0, 5.5, 1.5), lens=24, fstop=4, focus=(0, 0, 2))


def p4():
    base()
    petit((0, 0))
    A_(HOME, (-2.4, -6, 1.6), heart=9, light=20, nod=7, roll=-8)
    trail('eveil', [(0, 0, 0.55), (0.3, -0.1, 0.95), (-0.25, 0.1, 1.3), (0, 0, 1.6)], radius=0.016, strength=14)
    torus('eveil-onde', 4.4, 0.02, (0, 0, 0.2), emission('eveil-onde', OR, 7)); torus('eveil-onde2', 5.6, 0.012, (0, 0, 0.19), emission('eveil-onde2', ORPALE, 3))
    key(HOME, e=1.3)
    camera((-2.5, -5.6, 1.35), (0.15, 0, 2.45), lens=30, fstop=2.0, focus=HOME)


def p5():
    base()
    b = (2.75, -1.1, 3.15); cam = (-1.9, -6.6, 2.0)
    panel('bulle', ui_bulle(['Prépare une réponse aux', '10 derniers tickets du support.'], 'bulle-tickets'), 3.3, b, rz=facing(b, cam), emit=0.9, roll=-2)
    A_(HOME, ((b[0] + cam[0]) / 2, (b[1] + cam[1]) / 2, 2.6), heart=8, light=18, nod=-9, roll=7)
    trail('fil-demande', [tuple(Vector(b) + Vector((-1.5, 0, -0.5))), (1.4, -0.5, 2.5), (0.6, -0.2, 2.3)], color=ORPALE, radius=0.008, strength=5)
    key(HOME, side=-1, e=0.35)
    camera(cam, (1.25, 0, 2.6), lens=32, fstop=4.0, focus=(1.2, -0.5, 2.5))


def p6():
    base(which=('hubspot', 'odoo', 'shopify'))
    h = tpos('hubspot'); o = tpos('odoo')
    al = (-1.5, 2.3, 2.0)
    A_(al, (h[0], h[1], 2), heart=8, light=22, nod=6, roll=-10)
    for i, t in enumerate((h, o)):
        trail(f'besoin{i}', [(t[0] * 0.9, t[1] * 0.9, 2.3), (t[0] * 0.7 + al[0] * 0.3, t[1] * 0.7 + al[1] * 0.3, 2.6), (al[0], al[1], 2.2)], color=ORPALE, radius=0.007, strength=4)
    key(al, e=0.9)
    area('ecrans-cle', (-1, 0, 5), (-4, 6.5, 2), 70, size=4, color='#fff1d6')
    camera((-0.5, -1.2, 2.25), (-3.9, 6.6, 2.05), lens=26, fstop=5.6, focus=(h[0], h[1], 2))


AV = (-2.4, 19.2, 1.95)


def p7():
    base(tools_on=False, fogd=0.0015, dust=0, label=False)
    motes('poussiere2', 160, ((-14, 14), (11, 25), (0.3, 16)), r=(0.006, 0.016))
    petit(AV)
    A_(AV, (0, 24, 4.9), heart=7, light=16, nod=11, roll=9, color='#e6ebff')
    key(AV, e=1.0)
    camera((-7.2, 14.4, 0.9), (0.3, 24, 5.6), lens=18, fstop=2.8, focus=AV)


def p8():
    base(tools_on=False, fogd=0.0015, dust=0, label=False)
    motes('poussiere2', 120, ((-8, 4), (16, 24), (0.3, 6)), r=(0.004, 0.012))
    A_(AV, (0, 24, 4.9), heart=3.2, light=7, nod=15, roll=13, color='#dfe6ff', turn=18)
    key(AV, e=1.4)
    torus('refus', 4.02, 0.07, (0, 24.48, 4.9), emission('refus', OR, 22), rot=(D(90), 0, 0))
    camera((-4.1, 16.2, 1.75), (-1.9, 20.2, 2.25), lens=30, fstop=1.8, focus=AV)


def p9():
    base(tools_on=False, fogd=0.0015, dust=0, label=False)
    motes('poussiere2', 120, ((0, 10), (14, 24), (0.3, 6)), r=(0.004, 0.012))
    al = (2.3, 17.3, 2.5)
    h = petit(al, heart=20, light=40, nod=8)
    A_(al, tuple(h), size=1.5, heart=6, light=10, nod=-6, roll=6)
    torus('veille', 0.95, 0.012, tuple(h + Vector((0, 0, -0.95))), emission('veille', ORPALE, 9))
    area('sent-cle', (3.0, 15.5, 5.2), tuple(h), 900, size=2.5, color='#fff1d6')
    area('sent-rim', (9, 23, 5), tuple(h), 700, size=2, color='#8fa6ff')
    camera((1.9, 14.4, 2.3), tuple(h + Vector((-0.45, 0, -0.15))), lens=36, fstop=2.8, focus=tuple(h))


def swap(name_r, name_l, tex_r, tex_l, lens=34, tight=False, flip=False):
    """The pedagogical shot: a record passes under the small Alco's beam, what was a name becomes a label."""
    base(tools_on=False, fogd=0.0026, dust=0, label=False)
    cam = Vector((3.4, 13.4, 2.75))
    h = petit(tuple(cam), heart=24, light=30, nod=10)
    d = (cam - h); d.z = 0; d.normalize()
    r = Vector((-d.y, d.x, 0))
    C = h + d * 1.9 + Vector((0, 0, -1.3))
    for nm, off, tex, glow in [(name_r, 1.0 if flip else -1.0, tex_r, 1.0), (name_l, -1.0 if flip else 1.0, tex_l, 1.5)]:
        q = C + r * off * 1.08
        if isinstance(tex, str):
            panel(nm, tex, 2.0, tuple(q), rz=facing(q, cam), emit=0.85)
        else:
            fiche(nm, tex[0], tuple(q), rot=(0, 0, facing(q, cam)), w=1.75, scale=1.12, anonymous=tex[1], glow=glow)
    top, bot = C + Vector((0, 0, 0.95)), C + Vector((0, 0, -0.95))
    box('balayage', (0.02, 0.02, 1.95), tuple(C), emission('balayage', OR, 40), bevel=0, rot=(0, 0, facing(C, cam)))
    verts = [tuple(h + d * 0.12), tuple(top), tuple(bot)]
    me = bpy.data.meshes.new('faisceau'); me.from_pydata(verts, [], [(0, 1, 2)])
    f = link(bpy.data.objects.new('faisceau', me)); f.data.materials.append(fresnel_shell('faisceau', srgb('#FFE7A8'), strength=1.6, power=0.01, base_alpha=0.22)); f.visible_shadow = False
    for i, e in enumerate((top, bot)):
        trail(f'rayon{i}', [tuple(h + d * 0.12), tuple((h + e) / 2), tuple(e)], color=ORPALE, strength=5, radius=0.006)
    point('balayage-lum', tuple(C + d * 0.3), 30, color='#FABB3C', radius=0.2)
    area('cartes-cle', tuple(cam + Vector((0, 0, 2.5))), tuple(C), 420, size=3, color='#fff1d6')
    area('sent-rim', (9, 23, 5), tuple(h), 700, size=2, color='#8fa6ff')
    tgt = C + Vector((0, 0, 0.62 if not tight else 0.5))
    camera(tuple(cam), tuple(tgt), lens=lens, fstop=8, focus=tuple(C))


def p10():
    swap('claire', 'claire-a', (CLAIRE, False), (CLAIRE_A, True))


def p11():
    base(which=('hubspot', 'odoo', 'shopify'))
    s = tpos('shopify')
    al = (-3.6, 0.9, 2.1)
    A_(al, (-0.4, -3.2, 2.2), heart=10, light=24, nod=-5, roll=-7, turn=10)
    cam = (0.4, -4.6, 2.3)
    for i, (dx, dz, tx) in enumerate([(1.55, 0.5, CLAIRE_A), (2.5, 1.05, HUGO_B), (3.5, 1.55, CLAIRE_A)]):
        q = (al[0] + dx, al[1] + 0.35 * i + 0.2, al[2] - 0.25 + dz * 0.55)
        fiche(f'recu{i}', tx, q, rot=(0, D(-5 + 4 * i), facing(q, cam)), w=1.75, scale=0.62 - 0.05 * i, anonymous=True, glow=1.3)
    trail('fil-anon', [(SENT[0], SENT[1], 3), (3, 8, 3.6), (0.5, 2.4, 2.9), (al[0] + 0.6, al[1], 2.2)], color=OR, radius=0.012, strength=10)
    trail('fil-catalogue', [(s[0] * 0.92, s[1] * 0.92, 2.4), (-5.6, 2.2, 2.9), (al[0] - 0.5, al[1] + 0.2, 2.2)], color=ORPALE, radius=0.01, strength=7)
    for i in range(3):
        q = (-5.9 + 0.75 * i, 2.35 - 0.48 * i, 2.75 - 0.18 * i)
        rounded_card(f'produit{i}', 0.42, 0.34, q, mat(f'produit{i}', PAPIER, rough=0.4, emit=PAPIER, emit_strength=0.6), radius=0.05, thick=0.012, rot=(0, 0, facing(q, cam)))
    key(al, e=1.1)
    area('shop-cle', (-3, -2, 5), (s[0], s[1], 2.2), 300, size=3, color='#fff1d6')
    camera(cam, (-3.2, 1.6, 2.35), lens=27, fstop=5.6, focus=al)


EXIT = D(205)


def p12():
    base(strength=26, fogd=0.002, tools_on=False, label=False)
    u = Vector((math.cos(EXIT), math.sin(EXIT), 0)); t = Vector((-u.y, u.x, 0))
    pk = u * (R + 1.2) + Vector((0, 0, 2.9))
    al = u * (R - 6.2) + t * 1.5 + Vector((0, 0, 2.0))
    cam = u * (R - 10.5) - t * 1.3 + Vector((0, 0, 2.4))
    paquet(pk, towards=tuple(cam), s=1.0)
    trail('depart', [tuple(al), tuple(u * (R - 3) + Vector((0, 0, 2.5))), tuple(u * R + Vector((0, 0, 3.0))), tuple(pk)], color=OR, radius=0.014, strength=14)
    trail('depart2', [tuple(pk), tuple(u * (R + 20) + Vector((0, 0, 9))), tuple(u * (R + 70) + Vector((0, 0, 40)))], color=srgb('#FF9A1C'), radius=0.012, strength=10)
    A_(tuple(al), tuple(pk), heart=9, light=20, nod=-10, roll=8)
    key(tuple(al), e=1.1)
    plane('seuil', 0.5, 9, tuple(u * R + Vector((0, 0, 0.07))), emission('seuil', OR, 14), rot=(0, 0, EXIT))
    camera(tuple(cam), tuple(u * (R + 1) + t * 0.4 + Vector((0, 0, 2.9))), lens=24, fstop=3.2, focus=tuple(al))


def p13():
    c = ll(-45, 30).normalized()
    globe_shot(c * 262, c * 100 + Vector((0, 0, 12)), 38, t_packet=0.55, arc_r=0.2, mark=0.6, packet=0.85)


def dc(cam, tgt, lens, focus, fstop=2.8):
    world_gradient(top='#04060e', horizon='#0a1024', strength=0.3)
    datacenter(rows=2, per_row=84)
    L = 84 * 1.26
    fog(size=(70, L + 40, 9.5), loc=(0, L / 2, 4.6), density=0.011, color='#9fb6e8', aniso=0.3)
    camera(tuple(cam), tuple(tgt), lens=lens, fstop=fstop, focus=tuple(focus))


def p14():
    cam = Vector((-0.55, -3.2, 1.25)); f = Vector((0.3, 0.7, 1.62))
    dc(cam, (0.25, 40, 3.0), 17, f)
    trail('arrivee', [(0.0, 90, 5.5), (0.3, 45, 4.4), (-0.3, 20, 3.4), (0.0, 9, 2.6), tuple(f + Vector((0, 0.4, 0.1)))], color=srgb('#FF9A1C'), strength=16, radius=0.014)
    for i, (off, tx, e) in enumerate([((0, 0, 0), CLAIRE_A, 10), ((-0.75, 2.6, 0.55), HUGO_B, -12), ((0.5, 6.0, 1.1), CLAIRE_A, 16)]):
        p = f + Vector(off)
        fiche(f'paquet-{i}', tx, tuple(p), rot=(D(-6), 0, facing(p, cam) + D(e)), w=1.75, scale=0.8, anonymous=True, glow=0.9 - 0.12 * i)
    area('paquet-cle', (-0.8, -1.5, 2.6), tuple(f), 60, size=1.5, color='#fff1d6')
    point('paquet-lum', tuple(f + Vector((0, 0.5, 0))), 40, color='#FABB3C', radius=0.3)


def p15():
    cam = Vector((1.25, 2.2, 3.5)); c = Vector((0, 8.0, 1.9))
    dc(cam, c + Vector((0, 0, -0.1)), 28, c, fstop=5.6)
    for k in range(10):
        col, row = k % 5, k // 5
        q = c + Vector(((col - 2) * 0.62, row * 1.5 - 0.6, (1 - row) * 0.72 + 0.05 * col))
        hello = ['Bonjour Cliente A,', 'Bonjour Client B,', 'Bonjour Cliente C,', 'Bonjour Client D,', 'Bonjour Cliente E,'][k % 5]
        body = [('Nous avons annulé le second', 'prélèvement. Vous serez', 'remboursée sous cinq jours.'), ('Votre colis est arrivé abîmé :', 'nous vous en renvoyons un', 'dès demain.')][k % 2]
        panel(f'brouillon{k}', ui_brouillon(k + 1, hello, True, body), 0.56, tuple(q), rz=facing(q, cam), tilt=14, emit=0.8 if k != 7 else 1.3)
    trail('ecriture', [(0, 40, 4.6), (0.2, 20, 3.6), tuple(c + Vector((0.3, 1.5, 0.9)))], color=srgb('#9db6ff'), strength=9, radius=0.012)
    area('brouillons-cle', tuple(cam + Vector((0, -1, 1.5))), tuple(c), 120, size=2.5, color='#fff1d6')
    point('brouillons-lum', tuple(c + Vector((0, 0.3, 0.6))), 30, color='#cfdcff', radius=0.4)


def p16():
    base(strength=30, fogd=0.0012, dust=0, label=False)
    petit((0, 0))
    A_(HOME, (-40, -20, 12), heart=9, light=20, nod=-12)
    u = Vector((math.cos(EXIT), math.sin(EXIT), 0))
    pk = u * (R + 6) + Vector((0, 0, 7.5))
    cam = u * (R + 34) + Vector((14, -22, 10))
    paquet(pk, towards=tuple(cam), s=1.5)
    trail('retour', [tuple(u * (R + 130) + Vector((0, 0, 90))), tuple(u * (R + 50) + Vector((0, 0, 34))), tuple(pk)], color=srgb('#9db6ff'), radius=0.05, strength=14)
    trail('retour2', [tuple(pk), tuple(u * (R - 6) + Vector((0, 0, 4.5))), (SENT[0] - 4, SENT[1] - 6, 3.2)], color=ORPALE, radius=0.03, strength=6)
    spot('hall-lum', (0, 0, 40), (0, 4, 0), 60000, angle=70, blend=0.6, color='#ffe9c4', radius=2)
    camera(tuple(cam), (2, 4, 6.5), lens=30, fstop=4, focus=tuple(pk))


def p17():
    swap('brouillon-nom', 'brouillon-anon', ui_brouillon(1, 'Bonjour Madame Aubrun,', False), ui_brouillon(1, 'Bonjour Cliente A,', True), lens=40, tight=True, flip=True)


def p18():
    mail = ['Bonjour Madame Aubrun,', '', 'Vous avez été prélevée deux fois, par erreur.', 'Nous avons annulé le second prélèvement.', 'Vous serez remboursée sous cinq jours.', '', 'Bien à vous,', 'Nadia Ferrand, Miralande Conseil']
    base(which=('outlook', 'teams'), mail=mail)
    o = tpos('outlook')
    al = (0.2, 5.4, 2.0)
    cam = (0.6, 1.2, 2.3)
    A_(al, (o[0] * 0.5 + cam[0] * 0.5 - 1.2, (o[1] + cam[1]) / 2, 2.3), size=1.5, heart=13, light=26, nod=-6, roll=-12)
    b = (0.1, 6.6, 3.75)
    panel('bulle', ui_bulle(['Réécris ce mail.'], 'bulle-mail'), 1.9, b, rz=facing(b, cam), emit=0.9, roll=3)
    trail('seul', [(o[0] * 0.92 - 0.9, o[1] * 0.92, 2.4), (1.0, 6.4, 2.7), (al[0] + 0.5, al[1], 2.2)], color=OR, radius=0.009, strength=9)
    key(al, e=1.2)
    camera(cam, (1.7, 7.4, 2.55), lens=28, fstop=6.3, focus=(o[0], o[1], 2.4))


def p19():
    base(strength=34, fogd=0.0011, dust=0, label=True, label_at=90)
    petit((0, 0))
    A_((0, 0, 2.6), (0, -60, 30), size=2.6, heart=14, light=60, nod=-30)
    key((0, 0, 2.6), size=2.6, e=3)
    spot('hall-lum', (0, -6, 44), (0, 4, 0), 90000, angle=64, blend=0.6, color='#ffe9c4', radius=2)
    torus('perimetre-halo', R, 0.5, (0, 0, 0.3), fresnel_shell('perimetre-halo', srgb('#FABB3C'), strength=1.6, power=1.2, base_alpha=0.12), seg=256, mseg=12)
    camera((0, -62, 34), (0, 1.5, 1.0), lens=30, fstop=5.6, focus=(0, 0, 2.6))
    POST['fn'] = lambda p: overlay_text(p, ['Vos données restent chez vous.'], 930, size=54, accent={'chez': ORH, 'vous': ORH})


def p20():
    world_gradient(top='#0a1128', horizon='#0e1733', strength=0.9)
    plane('sol', 400, 400, (0, 0, 0), mat('sol-fin', srgb('#0b1230'), rough=0.2, metal=0.3))
    al = (-2.15, 0, 1.55)
    alco2(size=2.3, loc=al, rot=(D(-6), 0, D(-8)), heart_strength=6, light=14)
    area('cle', (-5, -7, 6), al, 1500, size=5, color='#fff1d6')
    area('rim', (2, 4, 4), al, 900, size=3, color='#FABB3C')
    camera((0, -11, 1.9), (0, 0, 1.75), lens=50)
    def fin(p):
        im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size; k = W / 1920
        f = F('sora-500', int(190 * k)); x = int(880 * k); y = int(380 * k)
        for ch in 'Alcoria':
            d.text((x, y), ch, font=f, fill=PAP); x += f.getlength(ch) - 0.035 * 190 * k
        d.text((int(888 * k), int(640 * k)), 'Conseil et formation IA près d’Avignon', font=F('rht-500', int(46 * k)), fill=(190, 196, 214))
        im.save(p)
    POST['fn'] = fin


NAMES = {1: 'globe-large', 2: 'globe-europe', 3: 'chez-vous', 4: 'alco-s-eveille', 5: 'la-demande', 6: 'les-outils', 7: 'le-coffre', 8: 'pas-d-acces', 9: 'le-petit-alco',
         10: 'l-anonymisation', 11: 'le-catalogue', 12: 'le-depart', 13: 'l-atlantique', 14: 'le-centre-de-serveurs', 15: 'les-brouillons', 16: 'le-retour',
         17: 'les-vrais-noms', 18: 'le-mail', 19: 'chez-vous-fin', 20: 'alcoria'}

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    n, q = int(args[0]), (args[1] if len(args) > 1 else 'apercu')
    if q == 'apercu':
        reset(samples=int(os.environ.get('ECH', 32)), w=960, h=540); bpy.context.scene.cycles.adaptive_threshold = 0.05
    else:
        reset(samples=112, w=1920, h=1080)
    bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = int(os.environ.get('FILS', 2))
    globals()[f'p{n}']()
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f'{n:02d}-{NAMES[n]}.png')
    dt = render(out)
    if 'fn' in POST:
        if q == 'apercu':
            Image.open(out).resize((1920, 1080), Image.LANCZOS).save(out)
        POST['fn'](out)
        if q == 'apercu':
            Image.open(out).resize((960, 540), Image.LANCZOS).save(out)
    open(os.path.join(OUT, 'temps.txt'), 'a').write(f'{q} {n} {dt:.0f}s\n')
