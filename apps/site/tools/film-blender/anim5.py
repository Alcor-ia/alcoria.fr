"""Prévisualisation animée du storyboard v5 : un plan par appel, en très basse définition.

    python anim5.py <1..25> [première dernière]
Les images sortent dans out5/anim/<plan>/ (960 × 540 après finition). `montage5.py` assemble le film.
Les mouvements gardent leur écriture d'origine (JEU, en secondes) et s'étirent sur la durée du plan dans CUTS.
Réglages par variables : LARG (largeur du rendu, 480), ECH (échantillons, 8), FILS (fils, 2), ESSAI=1 (quatre images par plan), DOSSIER (autre dossier de sortie), IPS (images par seconde, 12), SORTIE (largeur des images gardées, 960).
"""
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v5, v5lib
from v5 import *
from mathutils import Quaternion

FPS = int(os.environ.get('IPS', 12))
CUTS = [0, 4.2, 8.4, 12.3, 15.5, 19.2, 22.5, 25.0, 33.7, 38.4, 44.8, 47.3, 49.3, 51.4, 56.1, 60.1, 64.5, 68.0, 71.3, 74.1, 75.9, 78.0, 80.9, 86.1, 90.9, 93.5]
JEU = {1: 2.4, 2: 1.7, 7: 2.2, 11: 1.6, 12: 1.7, 13: 2.6, 20: 1.3, 22: 2.7, 25: 3.0}
SORTIE = (int(os.environ.get('SORTIE', 960)), int(os.environ.get('SORTIE', 960)) * 9 // 16)

clamp = lambda x: max(0.0, min(1.0, x))
lin = lambda x: x
doux = lambda x: x * x * (3 - 2 * x)
sortie = lambda x: 1 - (1 - x) ** 3
entree = lambda x: x ** 3
rebond = lambda x: 1 + 1.9 * (x - 1) ** 3 + 0.9 * (x - 1) ** 2


def part(t, t0, t1, e=doux):
    return e(clamp((t - t0) / (t1 - t0)))


class Plan:
    def __init__(self, n):
        reel = CUTS[n] - CUTS[n - 1]
        self.n = n; self.T = JEU.get(n, reel); self.k = self.T / reel; self.N = round(reel * FPS)
        self.pistes = []; self.base = {}; self.forces = {}; self.textes = []
        cam = bpy.context.scene.camera
        self.cam = (cam.location.copy(), cam.rotation_euler.to_quaternion(), cam.data.lens)
        cam.data.dof.use_dof = False

    def obj(self, name):
        o = bpy.data.objects[name]
        if name not in self.base:
            self.base[name] = (o.location.copy(), o.rotation_euler.copy(), o.scale.copy())
        return o

    def force(self, name):
        if name not in self.forces:
            if name in bpy.data.materials:
                for nd in bpy.data.materials[name].node_tree.nodes:
                    if nd.type in ('EMISSION', 'BSDF_PRINCIPLED'):
                        s = nd.inputs['Strength' if nd.type == 'EMISSION' else 'Emission Strength']
                        self.forces[name] = [(s, 'default_value', s.default_value)]
            else:
                base = name.replace('-coeur', '-lum')
                self.forces[name] = [(o.data, 'energy', o.data.energy) for o in bpy.data.objects if o.type == 'LIGHT' and o.name.startswith(base)]
        return self.forces[name]

    def valeur(self, cle, prises, f):
        self.forces[cle] = [(p, 'default_value', p.default_value) for p in prises]
        return self.piste(lambda t: self.acc['force'].__setitem__(cle, f(t)))

    def piste(self, f):
        self.pistes.append(f); return self

    def pose(self, t):
        acc = {'loc': {}, 'rot': {}, 'ech': {}, 'cam': [Vector((0, 0, 0)), 0.0, 0.0, 0.0], 'force': {}}
        self.acc = acc
        for f in self.pistes:
            f(t)
        for name, (l, r, s) in self.base.items():
            o = bpy.data.objects[name]
            o.location = l + acc['loc'].get(name, Vector((0, 0, 0)))
            d = acc['rot'].get(name, (0, 0, 0))
            o.rotation_euler = (r.x + D(d[0]), r.y + D(d[1]), r.z + D(d[2]))
            k = acc['ech'].get(name, 1.0)
            o.scale = s * max(k, 1e-4)
        for name, prises in self.forces.items():
            for cible, attr, v in prises:
                setattr(cible, attr, v * acc['force'].get(name, 1.0))
        cam = bpy.context.scene.camera
        l, q, lens = self.cam
        dl, yaw, pitch, dz = acc['cam']
        cam.location = l + q @ dl
        cam.rotation_euler = (q @ Quaternion((0, 1, 0), D(yaw)) @ Quaternion((1, 0, 0), D(pitch))).to_euler()
        cam.data.lens = lens + dz

    # --- pistes élémentaires : tout est un écart à la pose du storyboard ---
    def dl(self, name, v):
        self.obj(name); a = self.acc['loc']; a[name] = a.get(name, Vector((0, 0, 0))) + Vector(v)

    def dr(self, name, v):
        self.obj(name); a = self.acc['rot']; p = a.get(name, (0, 0, 0)); a[name] = (p[0] + v[0], p[1] + v[1], p[2] + v[2])

    def de(self, name, k):
        self.obj(name); a = self.acc['ech']; a[name] = a.get(name, 1.0) * k

    def df(self, name, k):
        self.force(name); a = self.acc['force']; a[name] = a.get(name, 1.0) * k

    def arrive(self, name, de, t0, t1, e=sortie):
        self.obj(name); de = Vector(de)
        return self.piste(lambda t: self.dl(name, de * (1 - part(t, t0, t1, e))))

    def part_vers(self, name, vers, t0, t1, e=entree):
        self.obj(name); vers = Vector(vers)
        return self.piste(lambda t: self.dl(name, vers * part(t, t0, t1, e)))

    def surgit(self, name, t0, d=0.4, e=rebond):
        self.obj(name)
        return self.piste(lambda t: self.de(name, 0.0 if t < t0 else e(clamp((t - t0) / d))))

    def disparait(self, name, t0, d=0.3):
        self.obj(name)
        return self.piste(lambda t: self.de(name, 1 - part(t, t0, t0 + d, entree)))

    def echelle(self, name, k0, k1, t0, t1, e=doux):
        self.obj(name)
        return self.piste(lambda t: self.de(name, k0 + (k1 - k0) * part(t, t0, t1, e)))

    def tourne(self, name, de, t0, t1, e=doux, vers=(0, 0, 0)):
        self.obj(name)
        def f(t):
            k = part(t, t0, t1, e)
            self.dr(name, tuple(a + (b - a) * k for a, b in zip(de, vers)))
        return self.piste(f)

    def flotte(self, name, amp=0.05, per=2.2, ph=0.0, balance=2.0):
        self.obj(name)
        def f(t):
            a = math.tau * (t + CUTS[self.n - 1]) / per + ph
            self.dl(name, (0, 0, amp * math.sin(a))); self.dr(name, (0, balance * math.sin(a * 0.7 + 1), 0))
        return self.piste(f)

    def pulse(self, name, t0, amp=0.25, d=0.35):
        self.obj(name)
        return self.piste(lambda t: self.de(name, 1 + amp * math.sin(math.pi * clamp((t - t0) / d))))

    def lueur(self, name, f):
        self.force(name)
        return self.piste(lambda t: self.df(name, f(t)))

    def trace(self, name, t0, t1, e=doux, fin=False):
        cu = bpy.data.objects[name].data
        def f(t):
            k = part(t, t0, t1, e)
            if fin:
                cu.bevel_factor_start = min(k, 0.999)
            else:
                cu.bevel_factor_end = max(k, 0.001)
        bpy.data.objects[name].hide_render = False
        return self.piste(f)

    def camera(self, recul=0.0, droite=0.0, haut=0.0, lacet=0.0, tangage=0.0, focale=0.0, t0=0.0, t1=None, e=doux, inverse=False):
        """La caméra arrive à la pose du storyboard depuis cet écart (ou en part si inverse)."""
        t1 = self.T if t1 is None else t1
        def f(t):
            k = part(t, t0, t1, e); k = k if inverse else 1 - k
            c = self.acc['cam']; c[0] += Vector((droite, haut, recul)) * k; c[1] += lacet * k; c[2] += tangage * k; c[3] += focale * k
        return self.piste(f)

    def secousse(self, t0, amp=0.06, d=0.4):
        def f(t):
            x = (t - t0) / d
            if 0 <= x <= 1:
                c = self.acc['cam']; c[0] += Vector((math.sin(x * 40), math.cos(x * 31), 0)) * amp * (1 - x)
        return self.piste(f)

    def vie(self, alco='alco', tuiles=True, coeur=True):
        if alco in bpy.data.objects:
            self.flotte(alco, amp=0.05, per=2.4, balance=1.5)
            if coeur:
                self.lueur(alco + '-coeur', lambda t: 1 + 0.15 * math.sin(math.tau * (t + CUTS[self.n - 1]) / 1.6))
        if tuiles:
            for i, o in enumerate([o for o in bpy.data.objects if o.name.startswith('app-') and o.parent is None]):
                self.flotte(o.name, amp=0.04, per=2.6 + 0.3 * (i % 3), ph=i * 1.3, balance=1.2)
        return self

    def texte(self, fn, t0, d=0.4):
        self.textes.append((fn, t0, d)); return self


def titre(path, fn, alpha):
    if alpha <= 0:
        return
    avant = Image.open(path).convert('RGB')
    grand = os.path.splitext(path)[0] + '-g.png'
    avant.resize((1920, 1080), Image.BICUBIC).save(grand)
    fn(grand)
    apres = Image.open(grand).convert('RGB').resize(avant.size, Image.LANCZOS)
    Image.blend(avant, apres, clamp(alpha)).save(path)
    os.remove(grand)


# ---------- les vingt-cinq plans ----------

def anneaux(p, t0=0.0):
    for i, n in enumerate(['entreprise-anneau', 'entreprise-anneau2']):
        p.piste(lambda t, n=n, i=i: p.de(n, 0.0 if t < t0 else 0.55 + 0.65 * (((t - t0) * 0.9 + 0.4 * i) % 1.0)))


def perimetre(p, t0, d=1.2):
    """Le périmètre d'or bat une fois : il s'éclaire et une onde monte le long du mur. Rien ne sort."""
    f = lambda t: 1 + 2.6 * math.sin(math.pi * clamp((t - t0) / d)) ** 2
    for n in ('perim-sol', 'perim-haut', 'perim-mur'):
        p.lueur(n, f)
    onde = torus('perim-onde', v5lib.RP, 0.05, (0, 0, 0.2), emission('perim-onde', OR, 3.0), seg=256, mseg=8)
    def monte(t):
        k = clamp((t - t0) / d)
        onde.scale = (1, 1, 1) if 0 < k < 1 else (0, 0, 0)
        onde.location.z = 0.2 + 1.7 * sortie(k)
    p.piste(monte)
    p.lueur('perim-onde', lambda t: 1 - clamp((t - t0) / d) ** 2)


def arc_pt(u, height=13):
    pa, pb = ll(*v3.FR).normalized(), ll(*v3.US).normalized(); om = pa.angle(pb)
    q = (math.sin((1 - u) * om) * pa + math.sin(u * om) * pb) / math.sin(om)
    return q * (GLOBE_R + 0.25 + height * math.sin(math.pi * u) ** 0.85)


def voyage(p, u, noms):
    fin = arc_pt(1.0)
    def f(t):
        d = arc_pt(u(t)) - fin
        for n in noms:
            p.dl(n, d)
        bpy.data.objects['transit'].data.bevel_factor_end = max(u(t), 0.001)
    p.piste(f)


def etiquettes(p, *paires):
    s = bpy.context.scene
    def fn(path):
        bpy.context.view_layer.update()
        im = Image.open(path).convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size; f = v5lib.F('sora-500', 34)
        for tx, pos in paires:
            v = world_to_camera_view(s, s.camera, ll(*pos, GLOBE_R + 1))
            x, y = v.x * W, (1 - v.y) * H + 34; tw = f.getlength(tx)
            d.rounded_rectangle([x - tw / 2 - 22, y - 8, x + tw / 2 + 22, y + 50], 29, fill=v5lib.NUITC)
            d.text((x - tw / 2, y), tx, font=f, fill=(239, 237, 232))
        im.save(path)
    p.texte(fn, -1.0, 0.2)


def facades():
    return [nd.inputs[1] for m in bpy.data.materials if m.name.startswith('dc-facade') for nd in m.node_tree.nodes
            if nd.type == 'MATH' and nd.operation == 'MULTIPLY' and abs(nd.inputs[1].default_value - 2.5) < 1e-3]


def a1(p):
    p.camera(recul=85, droite=-14, lacet=-2.0, t0=0, t1=p.T, e=lambda x: x ** 1.6)
    p.camera(recul=-38, tangage=-3.0, t0=p.T - 0.5, t1=p.T, e=entree, inverse=True)
    anneaux(p)
    p.texte(v5.POST.pop('fn'), 0.3, 0.4)


def a2(p):
    p.camera(recul=70, tangage=5.0, t0=0, t1=1.0, e=sortie)
    p.camera(recul=16, droite=3, t0=0, t1=p.T, e=lin)
    p.surgit('entreprise', 0.4, 0.3)
    anneaux(p, 0.45)
    p.texte(v5.POST.pop('fn'), -1.0, 0.2)


def a3(p):
    voyage(p, lambda t: 0.02 + 0.33 * part(t, 0.5, p.T, doux), ['paquet0', 'paquet-cle'])
    p.echelle('paquet0', 0.04, 1.0, 0.35, 1.5, sortie)
    p.piste(lambda t: p.dr('paquet0', (0, 0, 5 * math.sin(t * 2.2))))
    p.camera(droite=22, recul=-34, lacet=-5, t0=0, t1=p.T, e=doux)
    anneaux(p)
    etiquettes(p, ('Votre entreprise', v3.FR), ('Un modèle très puissant', v3.US))


def a4(p):
    p.camera(recul=3.4, t0=0, t1=p.T, e=lin)
    p.valeur('facades', facades(), lambda t: 1.1 + 0.9 * part(t, 0.3, 2.4) * (0.8 + 0.2 * math.sin(t * 9)))
    for s in (-1, 1):
        p.piste(lambda t, s=s: p.dl(f'onde{s}', (0, 6 + 52 * part(t, 0.5, 2.9, lin), 0)))


def a5(p):
    arret, retour = 1.6, 2.5
    u = lambda t: 0.35 + 0.15 * part(t, 0.0, arret, sortie) - 0.47 * part(t, retour, p.T - 0.1, doux)
    voyage(p, u, ['paquet0', 'paquet-cle', 'alerte-anneau', 'alerte-halo'])
    p.piste(lambda t: p.dr('paquet0', (0, 0, 5 * math.sin((t + 3.9) * 2.2) + 9 * math.sin((t - arret) * 26) * math.exp(-(t - arret) * 5) * (t > arret))))
    for n in ('alerte-anneau', 'alerte-halo'):
        p.surgit(n, arret + 0.05, 0.35)
        p.disparait(n, p.T - 0.6, 0.4)
    p.pulse('alerte-anneau', arret + 0.5, 0.1, 0.5)
    p.echelle('paquet0', 1.0, 0.04, p.T - 0.7, p.T - 0.1, entree)
    papier = bpy.data.materials['paquet0-papier'].node_tree.nodes['Principled BSDF'].inputs
    clair = tuple(papier['Emission Color'].default_value); fond = tuple(papier['Base Color'].default_value)
    def rougit(t):
        k = part(t, arret, arret + 0.35)
        papier['Emission Color'].default_value = tuple(a + (b - a) * k for a, b in zip(clair, (1.0, 0.3, 0.24, 1)))
        papier['Base Color'].default_value = tuple(a + (b - a) * k for a, b in zip(fond, (0.35, 0.08, 0.06, 1)))
    p.piste(rougit)
    p.secousse(arret, 0.9, 0.4)
    p.camera(recul=-10, t0=0, t1=p.T, e=lin)
    anneaux(p)
    etiquettes(p, ('Votre entreprise', v3.FR), ('Un modèle très puissant', v3.US))


def eteint(p):
    """Le serveur du modèle local reste en veille tant que le second agent n'est pas entré en scène."""
    p.lueur('local-led', lambda t: 0.12); p.lueur('local-lum', lambda t: 0.12)


def endormi(p):
    p.piste(lambda t: (p.dr('alco', (24, -10, -30)), p.dl('alco', (0, 0, -0.22))))
    p.lueur('alco-coeur', lambda t: 0.25)


def a6(p):
    eteint(p)
    p.vie(alco='personne')
    endormi(p)
    p.camera(recul=8, haut=3.5, tangage=-4, t0=0, t1=p.T + 0.4, e=sortie)
    p.trace('perim-trace0', 0.3, 2.0); p.trace('perim-trace1', 0.3, 2.0)
    mur, haut = bpy.data.objects['perim-mur'], bpy.data.objects['perim-haut']
    def monte(t):
        k = part(t, 1.9, 2.9, sortie)
        mur.scale.z = max(k, 1e-3); mur.location.z = 0.2 + 0.45 * k
        haut.location.z = 0.2 + 0.9 * k; haut.scale = (1, 1, 1) if k > 0 else (0, 0, 0)
    p.piste(monte)
    p.lueur('perim-trace', lambda t: 1 + 0.8 * math.sin(math.pi * clamp((t - 1.9) / 0.9)))


def a7(p):
    eteint(p)
    p.vie()
    p.camera(recul=1.1, droite=-0.5, lacet=-3, t0=0, t1=p.T + 0.6, e=sortie)
    p.tourne('alco', (24, -10, -30), 0.15, 1.0, rebond)
    p.arrive('alco', (0, 0, -0.22), 0.15, 0.9, rebond)
    p.lueur('alco-coeur', lambda t: 0.25 + 0.75 * part(t, 0.3, 1.2))
    p.tourne('alco', (0, 0, 0), 1.25, 1.85, rebond, vers=(0, -9, 14))
    p.camera(droite=0.5, lacet=2.5, t0=0.9, t1=p.T, e=doux, inverse=True)


def a8(p):
    eteint(p)
    p.vie()
    al = Vector(v5lib.HOME)
    dem, inf, fait = ('mini-demande', 'mini-info', 'mini-fait')
    pos = {n: bpy.data.objects[n].location.copy() for n in (dem, inf, fait)}
    p.surgit(dem, 1.1, 0.4); p.flotte(dem, amp=0.03, per=1.9)
    p.tourne('alco', (0, 0, 0), 0.9, 1.5, rebond, vers=(0, 0, -22))
    p.part_vers(dem, al - pos[dem], 2.05, 2.5, entree); p.echelle(dem, 1.0, 0.0, 2.2, 2.5, entree)
    p.surgit(inf, 2.5, 0.35); p.arrive(inf, (-1.6, 6.0, 1.0), 2.5, 3.4, sortie); p.flotte(inf, amp=0.03, per=1.9, ph=1)
    p.tourne('alco', (0, 0, 0), 2.5, 3.2, rebond, vers=(0, 0, 44))
    p.part_vers(inf, al - pos[inf], 3.65, 4.1, entree); p.echelle(inf, 1.0, 0.0, 3.8, 4.1, entree)
    p.tourne('alco', (0, 0, 0), 4.0, 4.5, rebond, vers=(0, 0, -22))
    p.pulse('alco', 4.1, 0.12, 0.45)
    p.lueur('alco-coeur', lambda t: 1 + 0.9 * math.sin(math.pi * clamp((t - 3.7) / 0.9)))
    p.surgit(fait, 4.3, 0.4); p.arrive(fait, al - pos[fait], 4.3, 4.8, sortie)
    p.part_vers(fait, (-4.2, -1.0, 0.5), 5.1, 6.1, entree); p.echelle(fait, 1.0, 0.0, 5.7, 6.1, entree)
    p.camera(recul=7.0, haut=2.6, tangage=-7, t0=5.3, t1=7.0, e=doux, inverse=True)
    perimetre(p, 6.5)


def a9(p):
    eteint(p)
    p.vie()
    home = v5lib.pol(*v5lib.FREE['teams'][:3])
    t = bpy.data.objects['app-teams'].location.copy()
    p.arrive('app-teams', home - t, 0.2, 1.4, doux)
    p.tourne('app-teams', (0, -25, 30), 0.2, 1.4, sortie)
    p.trace('arrivee', 0.2, 1.3)
    p.surgit('message', 1.3, 0.45)
    p.arrive('message', (-0.9, 0.2, -1.1), 1.3, 1.8)
    p.tourne('alco', (0, 0, -28), 0.5, 1.4, rebond)
    p.camera(droite=0.9, lacet=-4, t0=0, t1=1.8, e=sortie)
    p.camera(recul=-1.7, droite=-0.55, haut=0.25, t0=1.9, t1=p.T, e=doux, inverse=True)
    p.piste(lambda t: p.dr('app-teams', (0, 5 * math.sin(t * 4) * (t > 1.4), 0)))
    p.tourne('alco', (0, 0, 0), 2.2, 3.0, doux, vers=(8, 0, 0))
    p.tourne('alco', (0, 0, 0), 3.4, 4.0, rebond, vers=(-8, 8, 0))
    p.pulse('app-teams', 1.35, 0.12, 0.4)


def a10(p):
    eteint(p)
    p.vie()
    arrets, fin = v5.ARRETS, v5.ARRETS[2]
    home = Vector(v5lib.HOME)
    etapes = [(0.2, home), (2.5, arrets[0]), (3.3, arrets[0]), (3.8, arrets[1]), (4.1, arrets[1]), (4.6, arrets[2])]
    def ou(t):
        for (t0, a), (t1, b) in zip(etapes, etapes[1:]):
            if t <= t1:
                return a + (b - a) * part(t, t0, t1, doux) - fin
        return Vector((0, 0, 0))
    p.piste(lambda t: [p.dl(n, ou(t)) for n in ('alco', 'alco-cle', 'alco-rim')])
    p.tourne('alco', (0, 0, 34), 2.3, 4.6, doux)
    sorties = [3.1, 3.9, 4.7]
    for i, (nm, _, _) in enumerate(v5.OUTILS):
        n = f'donnee{i}'; t0 = sorties[i]
        ecart = v5lib.pol(*v5lib.FREE[nm][:3]) - bpy.data.objects[n].location
        def suit(t, n=n, t0=t0, ecart=ecart):
            k = part(t, t0, t0 + 0.75, doux)
            p.dl(n, ecart * (1 - k) + ou(t) * k)
            p.de(n, 0.0 if t < t0 else 0.3 + 0.7 * part(t, t0, t0 + 0.45, sortie))
        p.piste(suit)
        p.flotte(n, amp=0.025, per=2.1, ph=i * 1.4, balance=0.8)
        p.pulse('app-' + nm, t0 - 0.1, 0.18, 0.4)
        p.piste(lambda t, t0=t0: p.dr('alco', (-9 * math.sin(math.pi * clamp((t - t0 + 0.2) / 0.5)), 0, 0)))
    p.tourne('alco', (0, 0, 0), 5.3, 6.0, rebond, vers=(6, 0, -30))
    p.camera(recul=1.4, haut=-0.3, t0=0, t1=p.T, e=sortie)


def a11(p):
    eteint(p)
    p.vie(tuiles=False)
    p.arrive('alco', v5lib.VU * 3.0 - v5lib.VT * 0.6, 0.0, 1.0, sortie)
    p.tourne('alco', (0, 0, -40), 0.2, 1.1, rebond)
    p.tourne('alco', (10, 0, 0), 1.0, 1.4, doux, vers=(0, 0, 0))
    p.camera(recul=3.4, droite=-0.8, lacet=-4, t0=0, t1=p.T + 0.4, e=sortie)
    p.lueur('coffre-serrure-or', lambda t: 1 + 0.5 * math.sin(t * 7))
    for i, n in enumerate(['app-odoo', 'app-hubspot']):
        p.flotte(n, amp=0.03, per=2.0, ph=i * 2)


def a12(p):
    eteint(p)
    choc = 0.55
    u = v5lib.VU
    def avance(t):
        if t < choc:
            p.dl('alco', u * 0.9 * (1 - entree(t / choc)))
        else:
            x = clamp((t - choc) / 0.5)
            p.dl('alco', u * 0.55 * math.sin(math.pi * min(x, 1)) * (1 - 0.4 * x) + u * 0.25 * sortie(x))
    p.piste(avance)
    p.tourne('alco', (-13, -12, 0), 0.0, 0.01, lin)
    p.tourne('alco', (0, 0, 0), choc, choc + 0.6, rebond, vers=(13, 12, 0))
    p.piste(lambda t: p.dr('alco', (0, 14 * math.sin((t - choc) * 30) * math.exp(-(t - choc) * 6) if t > choc else 0, 0)))
    p.lueur('alco-coeur', lambda t: 2.0 - 1.4 * part(t, choc, choc + 0.5))
    p.lueur('coffre-serrure-or', lambda t: 1 + 2.0 * math.exp(-max(t - choc, 0) * 5) * (t >= choc))
    p.pulse('coffre-serrure-or', choc, 0.25, 0.3)
    p.secousse(choc, 0.05, 0.35)
    p.camera(recul=0.6, t0=0, t1=p.T, e=lin)
    p.piste(lambda t: p.dl('alco', (0, 0, -0.12 * part(t, choc + 0.5, p.T))))


def a13(p):
    p.camera(recul=2.2, droite=1.4, lacet=7, t0=0, t1=p.T + 0.8, e=sortie)
    p.tourne('petit-alco', (0, 0, 140), 0.35, 1.3, rebond)
    p.lueur('petit-alco-coeur', lambda t: 0.3 + 0.7 * part(t, 0.5, 1.4) + 0.12 * math.sin(t * 5))
    p.piste(lambda t: p.dr('petit-alco', (9 * math.sin((t - 1.7) * 9) * (1.7 < t < 2.4), 0, 0)))
    for i, n in enumerate(['sent-o1', 'sent-o2']):
        p.lueur(n, lambda t, i=i: 1 + 0.6 * math.sin(t * 6 + i * 2))
    p.pulse('petit-alco', 1.25, 0.1, 0.4)
    eteint(p)


def a14(p):
    p.vie(alco='personne', tuiles=False)
    allume = lambda t: 0.12 + 0.88 * part(t, 0.2, 0.9) + 0.22 * math.sin(t * 8) * (t > 0.9)
    p.lueur('local-led', allume); p.lueur('local-lum', allume)
    p.pulse('local', 0.5, 0.06, 0.5)
    p.trace('lien-local', 0.6, 1.4)
    p.lueur('lien-local', lambda t: 1 + 1.0 * math.sin(math.pi * clamp((t - 2.7) / 0.8)) ** 2)
    p.tourne('petit-alco', (0, 0, 70), 0.3, 1.0, rebond)
    p.tourne('petit-alco', (0, 0, 0), 1.2, 1.8, rebond, vers=(0, 0, -15))
    p.tourne('coffre-porte', (0, 0, 108), 1.2, 2.0, rebond)
    p.tourne('coffre-volant0', (0, 300, 0), 1.0, 1.5, sortie)
    a = v5lib.VP + v5lib.VU * 0.3 + Z(1.7)
    for i in range(2):
        q = bpy.data.objects[f'fiche{i}'].location.copy()
        p.surgit(f'fiche{i}', 1.75 + 0.3 * i, 0.3)
        p.arrive(f'fiche{i}', a - q, 1.75 + 0.3 * i, 2.5 + 0.3 * i, sortie)
        p.flotte(f'fiche{i}', amp=0.025, per=2.0, ph=i * 2, balance=0.8)
    p.trace('sortie', 1.7, 2.4)
    p.lueur('petit-alco-coeur', lambda t: 1 + 0.2 * math.sin(t * 9))
    perimetre(p, 3.2)
    p.camera(recul=1.3, droite=0.5, t0=0, t1=p.T, e=sortie)


def echange(p, rentre):
    """La carte de gauche passe par le petit Alco et ressort à droite. rentre : la vraie fiche retourne au coffre, qui se referme."""
    h = Vector((v5lib.SENT.x, v5lib.SENT.y, 1.9))
    g = bpy.data.objects['gauche'].location.copy(); d = bpy.data.objects['droite'].location.copy()
    if rentre:
        p.arrive('gauche', (h - g) * 0.45 - v5lib.VU * 0.5, 0.0, 0.6, sortie)
    else:
        p.surgit('gauche', 0.0, 0.35)
    p.trace('rayon-gauche', 0.3, 0.75)
    p.tourne('petit-alco', (0, 0, -360), 0.6, 1.4, doux)
    p.pulse('petit-alco', 0.9, 0.12, 0.5)
    p.lueur('petit-alco-coeur', lambda t: 1 + 0.6 * math.sin(math.pi * clamp((t - 0.5) / 0.9)))
    p.surgit('droite', 1.05, 0.4)
    p.arrive('droite', h - d, 1.05, 1.55, sortie)
    p.trace('rayon-droite', 1.0, 1.45)
    p.flotte('droite', amp=0.03, per=1.8)
    p.camera(recul=1.0, t0=0, t1=p.T + 0.6, e=sortie)
    if rentre:
        coffre = v5lib.VP + v5lib.VU * 0.3 + Z(1.7)
        p.part_vers('gauche', coffre - g, 2.1, 2.9, doux); p.echelle('gauche', 1.0, 0.3, 2.1, 2.9)
        p.trace('rayon-gauche', 2.0, 2.4, fin=True)
        p.tourne('coffre-porte', (0, 0, 0), 2.8, 3.5, doux, vers=(0, 0, 108))
        p.part_vers('droite', Z(0.4) - v5lib.VT * 0.3, 2.7, p.T + 0.3, doux); p.pulse('droite', 2.7, 0.06, 0.5)
        p.trace('rayon-droite', 2.6, 3.0, fin=True)
    else:
        p.part_vers('gauche', h - g, 1.05, 1.5, entree); p.echelle('gauche', 1.0, 0.0, 1.2, 1.5, entree)
        p.trace('rayon-gauche', 1.0, 1.3, fin=True)


def a15(p):
    echange(p, True)


def a21(p):
    echange(p, False)


def a16(p):
    p.vie()
    depart = 3.3
    sent = v5lib.SENT + Z(1.8)
    q = bpy.data.objects['paquet0'].location.copy()
    p.surgit('paquet0', 0.1, 0.3); p.arrive('paquet0', sent - q, 0.1, 1.2, doux)
    p.trace('du-petit', 0.0, 1.0)
    for i in range(3):
        n = f'paquet{i + 1}'; q = bpy.data.objects[n].location.copy()
        p.arrive(n, Vector((-1.75, -1.7, 2.8 - 0.52 * i)) - q, 1.0 + 0.2 * i, 1.9 + 0.2 * i, doux)
        p.echelle(n, 1.15, 1.0, 1.0 + 0.2 * i, 1.9 + 0.2 * i)
    p.surgit('paquet-halo', 2.3, 0.45)
    for n in ['paquet0', 'paquet1', 'paquet2', 'paquet3', 'paquet-halo']:
        p.part_vers(n, (0.5, 2.0, 4.0), depart, p.T + 0.15, entree)
    p.tourne('alco', (0, 0, 35), 0.1, 0.9, rebond)
    p.tourne('alco', (0, 0, 0), depart, depart + 0.5, doux, vers=(-16, 0, 0))
    p.camera(droite=-0.4, lacet=1.5, t0=0, t1=2.2, e=sortie)
    p.camera(tangage=4, t0=depart, t1=p.T, e=entree, inverse=True)


def a17(p):
    noms = ['paquet0', 'paquet1', 'paquet2', 'paquet-halo', 'paquet-cle']
    voyage(p, lambda t: 0.04 + 0.94 * part(t, 0.0, p.T, lambda x: 0.8 * x + 0.2 * doux(x)), noms)
    p.piste(lambda t: [p.dr(f'paquet{i}', (0, 0, 10 * math.sin(t * 4 + i))) for i in range(3)])
    for n in noms[:4]:
        p.echelle(n, 1.0, 0.35, p.T - 0.7, p.T, entree)
    p.camera(droite=18, lacet=5, recul=12, t0=0, t1=p.T, e=doux)
    anneaux(p)
    etiquettes(p, ('Votre espace', v3.FR), ('Un modèle très puissant', v3.US))


def a18(p):
    p.camera(recul=0.5, t0=0, t1=p.T, e=lin)
    but = v5.LECTEUR
    p.arrive('paquet-halo', (0, -0.6, 3.4), 0.0, 0.7, sortie)
    p.echelle('paquet-halo', 1.0, 1.5, 0.7, 1.1); p.lueur('paquet-halo', lambda t: 1 - part(t, 0.7, 1.1)); p.disparait('paquet-halo', 1.1, 0.05)
    for i in range(5):
        n = f'contexte{i}'; q = bpy.data.objects[n].location.copy()
        p.arrive(n, (0, -0.6, 3.4), 0.05 * i, 0.7 + 0.05 * i, sortie)
        p.flotte(n, amp=0.025, per=2.0, ph=i * 1.7, balance=0.8)
        t0 = 1.9 + 0.17 * i
        p.part_vers(n, but - q, t0, t0 + 0.5, entree)
        p.echelle(n, 1.0, 0.0, t0 + 0.2, t0 + 0.5, entree)
        p.pulse('lecteur-voile', t0 + 0.45, 0.04, 0.2)
    p.lueur('lecteur', lambda t: 1 + 0.9 * sum(math.exp(-((t - 2.35 - 0.17 * i) / 0.09) ** 2) for i in range(5)))
    p.valeur('facades', facades(), lambda t: 1 + 1.6 * part(t, 2.3, 3.0) * (0.75 + 0.25 * math.sin(t * 14)))
    for s in (-1, 1):
        p.piste(lambda t, s=s: p.dl(f'onde{s}', (0, 12 + 40 * part(t, 2.4, 3.4, lin), 0)))


def a19(p):
    p.camera(recul=0.7, t0=0, t1=p.T, e=lin)
    p.valeur('facades', facades(), lambda t: 2.6 - 1.6 * part(t, 1.8, 2.8) + 0.5 * math.sin(t * 14) * (1 - part(t, 1.8, 2.8)))
    for s in (-1, 1):
        p.piste(lambda t, s=s: p.dl(f'onde{s}', (0, 52 - 46 * part(t, 0.0, 0.6, lin), 0)))
    source = Vector((0, 34, 5.0))
    for k in range(10):
        n = f'brouillon{k}'; q = bpy.data.objects[n].location.copy()
        t0 = 0.15 + 0.2 * k
        p.surgit(n, t0, 0.3, sortie)
        p.arrive(n, source - q, t0, t0 + 0.5, sortie)
        p.pulse(n, t0 + 0.45, 0.1, 0.25)
        p.flotte(n, amp=0.015, per=1.9, ph=k, balance=0.6)


def a20(p):
    p.vie()
    haut = Vector((-1.0, 0.5, 5.5))
    for n in ['brouillon-retour0', 'brouillon-retour1', 'brouillon-retour2', 'paquet-halo']:
        p.arrive(n, haut, 0.0, 0.85, sortie)
    p.piste(lambda t: [p.dr(f'brouillon-retour{i}', (0, 0, 14 * (1 - part(t, 0.2, 1.0, rebond)) * (i - 1))) for i in range(3)])
    p.trace('retour', 0.0, 0.6)
    p.trace('retour2', 0.75, 1.2)
    p.tourne('alco', (-18, 0, 30), 0.1, 0.9, rebond)
    p.camera(haut=0.5, tangage=4, t0=0, t1=0.9, e=sortie)
    p.camera(recul=0.4, t0=0, t1=p.T, e=lin)


def a22(p):
    p.vie()
    tm = bpy.data.objects['app-teams'].location.copy()
    home = Vector(v5lib.HOME)
    for i in range(4):
        n = f'reponse{i}'; q = bpy.data.objects[n].location.copy()
        t0 = 0.1 + 0.16 * (3 - i)
        p.surgit(n, t0, 0.3)
        p.arrive(n, home - q + Vector((-0.4, -0.3, 0.1)), t0, t0 + 0.6, sortie)
        t1 = 1.5 + 0.14 * i
        p.part_vers(n, tm - q, t1, t1 + 0.45, entree)
        p.echelle(n, 1.0, 0.0, t1 + 0.1, t1 + 0.45, entree)
        p.pulse('app-teams', t1 + 0.4, 0.1, 0.25)
    p.trace('remise', 0.0, 0.7)
    p.trace('vers-la-personne', 2.0, 2.5)
    p.tourne('alco', (0, 0, 45), 0.0, 0.7, rebond)
    p.tourne('alco', (0, 0, 0), 2.1, 2.5, rebond, vers=(0, 10, 0))
    p.pulse('app-teams', 2.15, 0.08, 0.4)
    p.camera(recul=0.6, t0=0, t1=p.T, e=sortie)


def a23(p):
    p.vie()
    m = bpy.data.objects['mail']
    v5lib.sheet('mail-avant', v5lib.ui_mail('mail-avant', v5.MAIL, done=False), 2.25, tuple(m.location + Vector((0, 0, 0.13))), rz=m.rotation_euler.z, emit=0.12)
    tm = bpy.data.objects['app-teams'].location.copy()
    recrit = 3.2
    p.arrive('app-teams', v5lib.pol(*v5lib.FREE['teams'][:3]) - tm, 0.0, 0.8, sortie)
    p.surgit('message', 0.7, 0.4)
    p.arrive('message', (-0.8, 0.2, -0.8), 0.7, 1.1)
    p.surgit('mail-avant', 1.0, 0.4)
    p.arrive('mail-avant', tm - m.location, 1.0, 1.6, sortie)
    p.tourne('alco', (0, 0, -60), 0.3, 1.0, rebond)
    p.tourne('alco', (0, 0, 0), 1.8, 2.5, rebond, vers=(0, 0, 38))
    p.tourne('alco', (0, 0, 0), 2.7, 3.3, rebond, vers=(0, 0, -38))
    allume = lambda t: 0.25 + 0.75 * part(t, 1.6, 2.0) + 0.5 * math.sin(math.pi * clamp((t - 2.2) / 1.0)) ** 2
    p.lueur('local-led', allume); p.lueur('local-lum', allume)
    p.pulse('local', 2.45, 0.07, 0.5)
    p.trace('vers-local', 1.8, 2.5)
    p.trace('retour-local', 2.55, recrit)
    p.disparait('mail-avant', recrit, 0.12)
    p.surgit('mail', recrit, 0.01)
    p.pulse('mail', recrit, 0.08, 0.4)
    p.piste(lambda t: p.dr('alco', (0, 10 * math.sin((t - recrit) * 11) * math.exp(-(t - recrit) * 2.5) if t > recrit else 0, 0)))
    p.lueur('alco-coeur', lambda t: 1 + 0.7 * math.sin(math.pi * clamp((t - 1.7) / 1.4)))
    perimetre(p, 3.45)
    p.camera(recul=1.3, droite=-0.5, t0=0, t1=3.0, e=doux)
    p.camera(recul=0.5, t0=3.6, t1=p.T, e=doux, inverse=True)


def a24(p):
    p.vie()
    p.camera(recul=-16, haut=-3.0, tangage=5, t0=0, t1=p.T, e=sortie)
    p.echelle('perim-dome', 0.02, 1.0, 0.3, 2.0, sortie)
    p.lueur('perim-dome', lambda t: 1 + 0.2 * math.sin(t * 4))
    p.tourne('alco', (0, 0, 180), 0.0, 1.4, rebond)
    p.texte(v5.POST.pop('fn'), 2.2, 0.5)


def a25(p):
    p.arrive('alco', (-6.5, -3.0, 0.4), 0.0, 1.0, sortie)
    p.tourne('alco', (0, 40, 400), 0.0, 1.15, sortie)
    p.echelle('alco', 0.55, 1.0, 0.0, 1.0, rebond)
    p.flotte('alco', amp=0.04, per=2.6, balance=1.0)
    p.lueur('alco-coeur', lambda t: 0.5 + 0.5 * part(t, 0.6, 1.3) + 0.15 * math.sin(t * 4))
    p.part_vers('voie-lactee', (1.6, 0, 0.3), 0.0, p.T, lin)
    p.camera(recul=1.2, t0=0, t1=p.T, e=sortie)
    p.texte(v5.POST.pop('fn'), 0.9, 0.6)


ANIM = {n: globals()[f'a{n}'] for n in range(1, 26)}


def construit(n):
    v5lib.fog = lambda *a, **k: None
    getattr(v5, f'p{n}')()
    tame(v5.CAP['v'])
    lisible()


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    n = int(args[0])
    larg = int(os.environ.get('LARG', 480))
    s = reset(samples=int(os.environ.get('ECH', 8)), w=larg, h=larg * 9 // 16)
    s.cycles.use_adaptive_sampling = False
    s.cycles.max_bounces = 3; s.cycles.glossy_bounces = 2; s.cycles.transmission_bounces = 3; s.cycles.transparent_max_bounces = 6
    s.render.use_persistent_data = True
    s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('FILS', 2))
    vue()
    construit(n)
    p = Plan(n)
    ANIM[n](p)
    a, b = (int(args[1]), int(args[2])) if len(args) > 2 else (1, p.N)
    out = os.path.join(os.environ.get('DOSSIER', os.path.join(v5.OUT, 'anim')), f'{n:02d}')
    os.makedirs(out, exist_ok=True)
    t0 = time.time()
    images = range(a, b + 1)
    if os.environ.get('ESSAI'):
        for f in range(1, p.N + 1):
            p.pose((f - 1) / FPS * p.k)
        images = sorted({1, p.N // 3, 2 * p.N // 3, p.N})
    for f in images:
        t = (f - 1) / FPS * p.k
        p.pose(t)
        path = os.path.join(out, f'{f:04d}.png')
        s.render.filepath = path
        bpy.ops.render.render(write_still=True)
        Image.open(path).convert('RGB').resize(SORTIE, Image.LANCZOS).save(path)
        finish5(path, bloom=0.15, vignette=0.15)
        for fn, td, d in p.textes:
            titre(path, fn, (t - td) / d)
    print(f'PLAN {n} : {b - a + 1} images en {time.time() - t0:.0f} s')
