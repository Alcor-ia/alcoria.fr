"""Prévisualisation animée du storyboard v5 : un plan par appel, en très basse définition.

    python anim5.py <1..22> [première dernière]
Les images sortent dans out5/anim/<plan>/ (960 × 540 après finition). `montage5.py` assemble le film.
Les mouvements gardent leur écriture d'origine (JEU, en secondes) et s'étirent sur la durée du plan dans CUTS.
Réglages par variables : LARG (largeur du rendu, 480), ECH (échantillons, 8), FILS (fils, 2), ESSAI=1 (quatre images par plan).
"""
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v5, v5lib
from v5 import *
from mathutils import Quaternion

FPS = 12
CUTS = [0, 2.9, 5.1, 7.5, 10.4, 12.3, 14.9, 16.5, 19.3, 21.9, 25.0, 26.7, 29.4, 31.6, 33.4, 36.0, 39.0, 40.8, 42.8, 46.0, 52.4, 55.3, 58.5]
JEU = {1: 2.4, 2: 1.7, 3: 2.1, 4: 2.2, 5: 1.5, 6: 2.7, 7: 1.1, 8: 1.5, 9: 1.7, 10: 2.8, 11: 1.0, 12: 2.3, 13: 2.2, 14: 1.6, 17: 1.3, 18: 1.9, 19: 2.7, 20: 5.1, 21: 2.0, 22: 3.0}
SORTIE = (960, 540)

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


# ---------- les vingt-deux plans ----------

def a1(p):
    p.camera(recul=85, droite=-14, lacet=-2.0, t0=0, t1=p.T, e=lambda x: x ** 1.6)
    p.camera(recul=-38, tangage=-3.0, t0=p.T - 0.7, t1=p.T, e=entree, inverse=True)
    for i, n in enumerate(['entreprise-anneau', 'entreprise-anneau2']):
        p.piste(lambda t, n=n, i=i: p.de(n, 0.6 + 0.6 * ((t * 0.9 + 0.4 * i) % 1.0)))
    fn = v5.POST.pop('fn')
    p.texte(fn, 0.15, 0.5)


def a2(p):
    p.camera(recul=70, tangage=5.0, t0=0, t1=1.3, e=sortie)
    p.camera(recul=16, droite=3, t0=0, t1=p.T, e=lin)
    p.surgit('entreprise', 0.5, 0.4)
    for i, n in enumerate(['entreprise-anneau', 'entreprise-anneau2']):
        p.piste(lambda t, n=n, i=i: p.de(n, 0.0 if t < 0.6 else 0.5 + 0.7 * (((t - 0.6) * 1.1 + 0.4 * i) % 1.0)))
    fn = v5.POST.pop('fn')
    p.texte(fn, 0.1, 0.35)


def a3(p):
    p.vie()
    p.camera(recul=9, haut=3.6, droite=-2.5, lacet=-5, tangage=-7, t0=0, t1=p.T + 0.2, e=doux)
    p.tourne('alco', (0, 0, 55), 0.2, 1.3, rebond)


def a4(p):
    p.vie()
    p.camera(recul=1.1, droite=-0.5, lacet=-3, t0=0, t1=p.T + 0.6, e=sortie)
    p.tourne('alco', (24, -10, -30), 0.15, 1.0, rebond)
    p.arrive('alco', (0, 0, -0.22), 0.15, 0.9, rebond)
    p.lueur('alco-coeur', lambda t: 0.25 + 0.75 * part(t, 0.3, 1.2))
    p.tourne('alco', (0, 0, 0), 1.25, 1.85, rebond, vers=(0, -9, 14))
    p.camera(droite=0.5, lacet=2.5, t0=0.9, t1=p.T, e=doux, inverse=True)


def a5(p):
    p.vie()
    home = v5lib.pol(*v5lib.FREE['teams'][:3])
    t = bpy.data.objects['app-teams'].location.copy()
    p.arrive('app-teams', home - t, 0.0, 0.95, doux)
    p.tourne('app-teams', (0, -25, 30), 0.0, 0.95, sortie)
    p.trace('arrivee', 0.0, 0.9)
    p.surgit('message', 0.85, 0.45)
    p.arrive('message', (-0.9, 0.2, -1.1), 0.85, 1.3)
    p.tourne('alco', (0, 0, -28), 0.25, 1.0, rebond)
    p.camera(droite=0.9, lacet=-4, t0=0, t1=p.T + 0.3, e=sortie)


def a6(p):
    p.vie()
    p.echelle('message', 0.94, 1.0, 0, 0.35, rebond)
    p.camera(recul=1.6, haut=-0.25, droite=0.35, t0=0, t1=p.T, e=lin)
    p.arrive('alco', (0.7, 0.3, -0.25), 0.3, 1.2, rebond)
    p.piste(lambda t: p.dr('app-teams', (0, 6 * math.sin(t * 4), 0)))
    p.tourne('alco', (-14, 0, 0), 0.5, 1.2, doux, vers=(6, 0, 0))
    p.tourne('alco', (0, 8, 0), 1.3, 1.9, rebond)
    p.pulse('app-teams', 0.1, 0.12, 0.4)


def a7(p):
    p.vie()
    al = bpy.data.objects['alco'].location.copy()
    p.arrive('alco', (0.2, -2.6, -2.0), 0.0, 0.6, sortie)
    p.tourne('alco', (0, 0, 40), 0.0, 0.7, rebond)
    for i, nm in enumerate(['shopify', 'excel', 'sharepoint']):
        tp = bpy.data.objects['app-' + nm].location.copy()
        p.pulse('app-' + nm, 0.3 + 0.12 * i, 0.16, 0.35)
        p.trace(nm + '-fil', 0.3 + 0.12 * i, 0.8 + 0.1 * i)
        for j in range(2):
            n = f'{nm}-donnee{j}'
            q = bpy.data.objects[n].location.copy()
            p.surgit(n, 0.35 + 0.12 * i + 0.1 * j, 0.3)
            p.arrive(n, tp - q, 0.35 + 0.12 * i + 0.1 * j, 0.95 + 0.05 * i, doux)
    p.camera(recul=1.6, haut=-1.2, tangage=8, t0=0, t1=0.8, e=sortie)
    p.camera(recul=0.3, t0=0.8, t1=p.T, e=lin)


def a8(p):
    p.vie(tuiles=False)
    p.arrive('alco', v5lib.VU * 3.0 - v5lib.VT * 0.6, 0.0, 1.0, sortie)
    p.tourne('alco', (0, 0, -40), 0.2, 1.1, rebond)
    p.tourne('alco', (10, 0, 0), 1.0, 1.4, doux, vers=(0, 0, 0))
    p.camera(recul=3.4, droite=-0.8, lacet=-4, t0=0, t1=p.T + 0.4, e=sortie)
    p.lueur('coffre-serrure-or', lambda t: 1 + 0.5 * math.sin(t * 7))
    for i, n in enumerate(['app-odoo', 'app-hubspot']):
        p.flotte(n, amp=0.03, per=2.0, ph=i * 2)


def a9(p):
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


def a10(p):
    p.camera(recul=2.2, droite=1.4, lacet=7, t0=0, t1=p.T + 0.8, e=sortie)
    p.tourne('petit-alco', (0, 0, 140), 0.35, 1.3, rebond)
    p.lueur('petit-alco-coeur', lambda t: 0.3 + 0.7 * part(t, 0.5, 1.4) + 0.12 * math.sin(t * 5))
    p.piste(lambda t: p.dr('petit-alco', (9 * math.sin((t - 1.7) * 9) * (1.7 < t < 2.4), 0, 0)))
    for i, n in enumerate(['sent-o1', 'sent-o2']):
        p.lueur(n, lambda t, i=i: 1 + 0.6 * math.sin(t * 6 + i * 2))
    p.pulse('petit-alco', 1.25, 0.1, 0.4)


def a11(p):
    p.vie(tuiles=False)
    p.tourne('coffre-porte', (0, 0, 108), 0.05, 0.75, rebond)
    p.tourne('coffre-volant0', (0, 300, 0), 0.0, 0.4, sortie)
    h = Vector((v5lib.SENT.x, v5lib.SENT.y, 1.9))
    a = v5lib.VP + v5lib.VU * 0.3 + Z(1.7)
    for i in range(2):
        q = bpy.data.objects[f'fiche{i}'].location.copy()
        p.surgit(f'fiche{i}', 0.35 + 0.15 * i, 0.3)
        p.arrive(f'fiche{i}', a - q, 0.35 + 0.15 * i, 1.0 + 0.1 * i, sortie)
    p.trace('sortie', 0.3, 0.9)
    p.tourne('petit-alco', (0, 0, -60), 0.0, 0.5, rebond)
    p.camera(recul=0.3, t0=0, t1=p.T + 0.3, e=sortie)
    p.lueur('petit-alco-coeur', lambda t: 1 + 0.2 * math.sin(t * 9))


def echange(p):
    h = Vector((v5lib.SENT.x, v5lib.SENT.y, 1.9))
    g = bpy.data.objects['gauche'].location.copy(); d = bpy.data.objects['droite'].location.copy()
    p.arrive('gauche', -v5lib.VT * 1.6 + v5lib.VU * 0.2, 0.0, 0.45, sortie)
    p.trace('rayon-gauche', 0.35, 0.8)
    p.tourne('petit-alco', (0, 0, -360), 0.55, 1.35, doux)
    p.pulse('petit-alco', 0.9, 0.12, 0.5)
    p.lueur('petit-alco-coeur', lambda t: 1 + 0.6 * math.sin(math.pi * clamp((t - 0.5) / 0.9)))
    p.surgit('droite', 1.0, 0.4)
    p.arrive('droite', h - d, 1.0, 1.5, sortie)
    p.trace('rayon-droite', 0.95, 1.4)
    p.echelle('gauche', 1.0, 0.8, 1.0, 1.5)
    p.part_vers('gauche', -v5lib.VU * 0.7 - v5lib.VT * 0.25, 1.0, 1.6, doux)
    p.flotte('droite', amp=0.03, per=1.8)
    p.camera(recul=1.0, t0=0, t1=p.T + 0.6, e=sortie)


a12 = echange
a18 = echange


def a13(p):
    p.vie()
    pk = bpy.data.objects['paquet-halo'].location.copy()
    sent = v5lib.SENT + Z(1.8); outils = v5lib.pol(109, 6.5, 3.5)
    for i, (src, t0) in enumerate([(sent, 0.05), (sent, 0.25), (outils, 0.45)]):
        q = bpy.data.objects[f'paquet{i}'].location.copy()
        p.surgit(f'paquet{i}', t0, 0.3)
        p.arrive(f'paquet{i}', src - q, t0, t0 + 0.75, doux)
        p.part_vers(f'paquet{i}', (0.5, 2.0, 4.0), 1.75, p.T + 0.15, entree)
    p.trace('du-petit', 0.0, 0.7); p.trace('des-outils', 0.35, 1.0)
    p.surgit('paquet-halo', 1.15, 0.4)
    p.part_vers('paquet-halo', (0.5, 2.0, 4.0), 1.75, p.T + 0.15, entree)
    p.tourne('alco', (0, 0, 35), 0.1, 0.9, rebond)
    p.tourne('alco', (0, 0, 0), 1.7, 2.1, doux, vers=(-16, 0, 0))
    p.camera(droite=-0.8, lacet=3, t0=0, t1=1.6, e=sortie)
    p.camera(tangage=4, t0=1.75, t1=p.T, e=entree, inverse=True)


def arc_pt(u, height=13):
    pa, pb = ll(*v3.FR).normalized(), ll(*v3.US).normalized(); om = pa.angle(pb)
    q = (math.sin((1 - u) * om) * pa + math.sin(u * om) * pb) / math.sin(om)
    return q * (GLOBE_R + 0.25 + height * math.sin(math.pi * u) ** 0.85)


def a14(p):
    fin = arc_pt(1.0)
    noms = ['paquet0', 'paquet1', 'paquet2', 'paquet-halo', 'paquet-cle']
    def voyage(t):
        u = 0.06 + 0.86 * part(t, 0.0, p.T, doux)
        d = arc_pt(u) - fin
        for n in noms:
            p.dl(n, d)
        bpy.data.objects['transit'].data.bevel_factor_end = u
    p.piste(voyage)
    p.piste(lambda t: [p.dr(f'paquet{i}', (0, 0, 10 * math.sin(t * 5 + i))) for i in range(3)])
    p.camera(droite=18, lacet=5, recul=12, t0=0, t1=p.T, e=doux)
    s = bpy.context.scene
    def etiquettes(path):
        cam = s.camera; bpy.context.view_layer.update()
        im = Image.open(path).convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size; f = v5lib.F('sora-500', 34)
        for tx, pos in (('Chez vous', v3.FR), ('Un modèle plus puissant', v3.US)):
            v = world_to_camera_view(s, cam, ll(*pos, GLOBE_R + 1))
            x, y = v.x * W, (1 - v.y) * H + 34; tw = f.getlength(tx)
            d.rounded_rectangle([x - tw / 2 - 22, y - 8, x + tw / 2 + 22, y + 50], 29, fill=v5lib.NUITC)
            d.text((x - tw / 2, y), tx, font=f, fill=(239, 237, 232))
        im.save(path)
    p.texte(etiquettes, -1.0, 0.2)


def facades():
    return [nd.inputs[1] for m in bpy.data.materials if m.name.startswith('dc-facade') for nd in m.node_tree.nodes
            if nd.type == 'MATH' and nd.operation == 'MULTIPLY' and abs(nd.inputs[1].default_value - 2.5) < 1e-3]


def a15(p):
    p.camera(recul=0.5, t0=0, t1=p.T, e=lin)
    but = v5.LECTEUR
    for i in range(5):
        n = f'contexte{i}'; q = bpy.data.objects[n].location.copy()
        p.arrive(n, (0, -0.6, 3.2), 0.06 * i, 0.6 + 0.06 * i, sortie)
        p.flotte(n, amp=0.03, per=2.0, ph=i * 1.7, balance=1.0)
        t0 = 1.0 + 0.2 * i
        p.part_vers(n, but - q, t0, t0 + 0.55, entree)
        p.echelle(n, 1.0, 0.0, t0 + 0.25, t0 + 0.55, entree)
        p.pulse('lecteur-voile', t0 + 0.5, 0.04, 0.2)
    p.lueur('lecteur', lambda t: 1 + 0.9 * sum(math.exp(-((t - 1.5 - 0.2 * i) / 0.09) ** 2) for i in range(5)))
    p.valeur('facades', facades(), lambda t: 1 + 1.6 * part(t, 1.4, 2.1) * (0.75 + 0.25 * math.sin(t * 14)))
    for s in (-1, 1):
        p.piste(lambda t, s=s: p.dl(f'onde{s}', (0, 12 + 34 * part(t, 1.5, 2.6, lin), 0)))


def a16(p):
    p.camera(recul=1.2, t0=0, t1=p.T, e=lin)
    p.valeur('facades', facades(), lambda t: 2.6 - 1.6 * part(t, 1.6, 2.8) + 0.5 * math.sin(t * 14) * (1 - part(t, 1.6, 2.8)))
    for s in (-1, 1):
        p.piste(lambda t, s=s: p.dl(f'onde{s}', (0, 46 - 44 * part(t, 0.0, 0.7, lin), 0)))
    source = Vector((0, 34, 5.5))
    for k in range(10):
        n = f'brouillon{k}'; q = bpy.data.objects[n].location.copy()
        t0 = 0.3 + 0.2 * k
        p.surgit(n, t0, 0.3, sortie)
        p.arrive(n, source - q, t0, t0 + 0.6, sortie)
        p.flotte(n, amp=0.02, per=1.9, ph=k, balance=0.8)


def a17(p):
    p.vie()
    haut = Vector((-1.2, 0.6, 7.5))
    for n in ['brouillon-retour0', 'brouillon-retour1', 'brouillon-retour2', 'paquet-halo']:
        p.arrive(n, haut, 0.0, 0.85, sortie)
    p.piste(lambda t: [p.dr(f'brouillon-retour{i}', (0, 0, 14 * (1 - part(t, 0.2, 1.0, rebond)) * (i - 1))) for i in range(3)])
    p.trace('retour', 0.0, 0.6)
    p.trace('retour2', 0.75, 1.2)
    p.tourne('alco', (-18, 0, 30), 0.1, 0.9, rebond)
    p.camera(haut=0.7, tangage=5, t0=0, t1=0.9, e=sortie)
    p.camera(recul=0.4, t0=0, t1=p.T, e=lin)


def a19(p):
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


def a20(p):
    p.vie()
    m = bpy.data.objects['mail']
    lignes = ['Bonjour Madame Aubrun,', '', 'Vous avez été prélevée deux fois, par erreur.', 'Nous avons annulé le second prélèvement.', 'Vous serez remboursée sous cinq jours.']
    avant = v5lib.sheet('mail-avant', v5lib.ui_mail('mail-avant', lignes, done=False), 1.8, tuple(m.location + Vector((0, 0, 0.104))), rz=m.rotation_euler.z, emit=0.12)
    tm = bpy.data.objects['app-teams'].location.copy(); ol = bpy.data.objects['app-outlook'].location.copy()
    p.arrive('app-teams', v5lib.pol(*v5lib.FREE['teams'][:3]) - tm, 0.0, 0.6, sortie)
    p.surgit('message', 0.5, 0.4)
    p.arrive('message', (-0.8, 0.2, -0.8), 0.5, 0.9)
    p.tourne('alco', (0, 0, -70), 0.3, 1.0, rebond)
    p.tourne('alco', (0, 0, 0), 1.2, 1.9, rebond, vers=(0, 0, -45))
    p.tourne('alco', (0, 0, 0), 2.3, 3.0, rebond, vers=(0, 0, 45))
    p.arrive('app-outlook', v5lib.pol(*v5lib.FREE['outlook'][:3]) - ol, 1.2, 1.9, doux)
    p.pulse('app-outlook', 1.9, 0.12, 0.35)
    p.trace('seul', 1.8, 2.4)
    p.surgit('mail-avant', 2.3, 0.4)
    p.arrive('mail-avant', (0.2, 0.4, 1.2), 2.3, 2.8)
    p.disparait('mail-avant', 3.5, 0.12)
    p.surgit('mail', 3.5, 0.01)
    p.pulse('mail', 3.5, 0.08, 0.4)
    p.piste(lambda t: p.dr('alco', (0, 12 * math.sin((t - 3.6) * 11) * math.exp(-(t - 3.6) * 2.5) if t > 3.6 else 0, 0)))
    p.lueur('alco-coeur', lambda t: 1 + 0.9 * math.sin(math.pi * clamp((t - 2.4) / 1.2)))
    p.camera(recul=1.5, droite=-0.6, t0=0, t1=3.6, e=doux)
    p.camera(recul=0.5, t0=3.8, t1=p.T, e=doux, inverse=True)


def a21(p):
    p.vie()
    p.camera(recul=-16, haut=-3.0, tangage=5, t0=0, t1=p.T + 0.3, e=sortie)
    p.echelle('perim-dome', 0.02, 1.0, 0.15, 1.2, sortie)
    p.lueur('perim-dome', lambda t: 1 + 0.2 * math.sin(t * 4))
    p.tourne('alco', (0, 0, 180), 0.0, 1.0, rebond)
    fn = v5.POST.pop('fn')
    p.texte(fn, 0.7, 0.4)


def a22(p):
    p.arrive('alco', (-6.5, -3.0, 0.4), 0.0, 1.0, sortie)
    p.tourne('alco', (0, 40, 400), 0.0, 1.15, sortie)
    p.echelle('alco', 0.55, 1.0, 0.0, 1.0, rebond)
    p.flotte('alco', amp=0.04, per=2.6, balance=1.0)
    p.lueur('alco-coeur', lambda t: 0.5 + 0.5 * part(t, 0.6, 1.3) + 0.15 * math.sin(t * 4))
    p.part_vers('voie-lactee', (1.6, 0, 0.3), 0.0, p.T, lin)
    p.camera(recul=1.2, t0=0, t1=p.T, e=sortie)
    fn = v5.POST.pop('fn')
    p.texte(fn, 0.9, 0.6)


ANIM = {1: a1, 2: a2, 3: a3, 4: a4, 5: a5, 6: a6, 7: a7, 8: a8, 9: a9, 10: a10, 11: a11, 12: a12, 13: a13, 14: a14, 15: a15, 16: a16, 17: a17, 18: a18, 19: a19, 20: a20, 21: a21, 22: a22}


def construit(n):
    v5lib.fog = lambda *a, **k: None
    if n == 14:
        c = ll(-45, 32).normalized()
        v5.globe_shot(c * 262, c * 100 + Z(20), 38, sun_from=(-30, 20), t_packet=1.0, mark=1.0, arc_r=0.3)
    else:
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
    out = os.path.join(v5.OUT, 'anim', f'{n:02d}')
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
