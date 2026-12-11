import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *

D = math.radians


def common(fog_density=0.0016, stars=True, dust=True, world_strength=0.5):
    world_gradient(strength=world_strength)
    ground()
    if dust:
        motes('poussiere', 420, ((-45, 45), (-40, 45), (0.3, 18)), r=(0.004, 0.014))
    if stars:
        motes('etoiles', 900, ((-1400, 1400), (500, 1400), (-80, 900)), r=(0.25, 0.75), color=srgb('#dfe8ff'), strength=5)
    fog(size=(140, 140, 44), loc=(0, 0, 22), density=fog_density)


def trail(name, pts, color=OR, strength=10, radius=0.03):
    return stream(name, pts, radius=radius, color=color, strength=strength)


def s2():
    """Le monde."""
    common()
    perimeter(); dais(); towers(); rivers(); cloud(loc=(150, 520, 215), r=64); vault(loc=(27, 9, 0), rot_z=D(-108), label=False); guardian(loc=(18.5, 6.5, 0), rot_z=D(-108))
    alco(size=2.3, loc=(0, 0, 2.9), rot=(D(-12), D(-8), D(-20)), heart_strength=11, light=45)
    spot('alco-faisceau', (-3, -6, 20), (0, 0, 2.9), 26000, angle=12, blend=0.7, color='#ffe9c4', radius=0.4)
    trail('eveil', [(0, 0, 0.6), (0.3, -0.1, 1.1), (-0.25, 0.1, 1.6), (0, 0, 2.1)], radius=0.02, strength=14)
    torus('eveil-onde', 4.6, 0.02, (0, 0, 0.2), emission('eveil-onde', OR, 5)); torus('eveil-onde2', 6.4, 0.012, (0, 0, 0.19), emission('eveil-onde2', ORPALE, 2.5))
    # foreground: a card stream passing close to the lens
    area('lune', (-30, -20, 50), (0, 10, 0), 5000, size=30, color='#9fb4ff')
    area('rim-coffre', (14, -2, 14), (27, 9, 6), 12000, size=8, color='#8fa6ff')
    camera((-11.5, -22, 3.6), (4.5, 14, 8.2), lens=21, fstop=2.2, focus=(0, 0, 2.9))


def s3():
    """Le coffre."""
    common(fog_density=0.0016, dust=False)
    motes('poussiere', 160, ((-14, 14), (26, 45), (0.3, 16)), r=(0.006, 0.016))
    perimeter(); towers(which=('excel',), labels=False)
    vault(loc=(0, 30, 0), rot_z=0)
    guardian(loc=(8.4, 25.4, 0), rot_z=D(24), scale=1.0)
    alco(size=1.5, loc=(-3.6, 24.0, 1.85), rot=(D(13), D(-9), D(-106)), heart='#e6ebff', heart_strength=7, light=16, squash=(1.07, 1, 0.93), light_color='#cfd9ff')
    area('coffre-cle', (-9, 18, 16), (0, 30, 5), 26000, size=7, color='#9fb4ff')
    cr = area('coffre-rim', (9, 24, 13), (0, 30, 6), 12000, size=6, color='#ffe2b0'); cr.visible_volume_scatter = False
    area('alco-cle', (-8, 21, 4.5), (-3.6, 24, 1.85), 420, size=3, color='#dfe6ff')
    area('alco-rim', (-1.5, 27.5, 3.5), (-3.6, 24, 1.85), 500, size=1.5, color='#FABB3C')
    camera((-10.6, 20.9, 1.2), (0.4, 27.8, 6.0), lens=22, fstop=2.8, focus=(-3.6, 24.0, 1.85))


CLAIRE = [('Ticket n° 4821', 'entete'), ('Claire Aubrun', 'titre'), ('Cliente n° 20 318', 'champ'), ('Commande n° 7741', 'champ'), ('« J’ai été facturée deux fois. »', 'note')]
CLAIRE_A = [('Ticket A', 'entete'), ('Cliente A', 'titre'), ('N° client masqué', 'champ'), ('N° de commande masqué', 'champ'), ('« J’ai été facturée deux fois. »', 'note')]
HUGO = [('Ticket n° 4822', 'entete'), ('Hugo Serrat', 'titre'), ('Client n° 18 094', 'champ'), ('Commande n° 7716', 'champ'), ('« Mon colis est arrivé abîmé. »', 'note')]
HUGO_B = [('Ticket B', 'entete'), ('Client B', 'titre'), ('N° client masqué', 'champ'), ('N° de commande masqué', 'champ'), ('« Mon colis est arrivé abîmé. »', 'note')]


def s4():
    """L'anonymisation."""
    common(fog_density=0.0035, dust=False)
    motes('poussiere', 240, ((-10, 10), (-8, 14), (0.3, 8)), r=(0.004, 0.012))
    perimeter()
    guardian(loc=(0.2, 0, 0), rot_z=D(-48), scale=1.0)
    vault(loc=(17, 17, 0), rot_z=D(-135), label=False)
    towers(which=('hubspot', 'odoo'), labels=False)
    cam = (-0.4, -12.4, 2.7)
    def face(p, extra=0.0):
        return (0, 0, math.atan2(p[1] - cam[1], p[0] - cam[0]) - D(90) + extra)
    path = [(8.5, 7.5, 2.2), (5.6, 3.6, 1.3), (3.2, 1.3, 0.75), (0.2, 0, 0.7), (-2.4, -1.5, 0.75), (-2.9, -4.2, 0.9)]
    trail('fil', path, color=ORPALE, strength=4, radius=0.01)
    p = (3.3, 1.35, 2.6); fiche('claire', CLAIRE, p, rot=face(p, D(-9)), w=1.75, scale=1.45)
    p = (6.6, 5.2, 3.6); fiche('hugo', HUGO, p, rot=face(p, D(-14)), w=1.75, scale=1.45, glow=0.7)
    p = (-2.55, -1.6, 2.45); fiche('claire-a', CLAIRE_A, p, rot=face(p, D(7)), w=1.75, scale=1.45, anonymous=True, glow=1.3)
    alco(size=1.05, loc=(-2.2, -5.2, 1.55), rot=(D(-16), D(8), D(24)), heart_strength=10, light=24, squash=(0.97, 1, 1.04))
    area('cle', (-2, -9, 7), (0, 0, 2.4), 700, size=5, color='#fff1d6')
    area('contre', (5, 6, 6), (0.2, 0, 3), 3000, size=3, color='#8fa6ff')
    area('rim-coffre', (6, 7, 12), (17, 17, 6), 9000, size=8, color='#8fa6ff')
    camera(cam, (0.1, 0, 3.25), lens=35, fstop=11, focus=(0.3, 0, 2.5))


def s5():
    """Le départ vers le cloud."""
    common(fog_density=0.0012)
    perimeter(strength=16, dome=True); dais(); towers(labels=False); rivers(cards=False)
    cl = (14, 480, 122)
    cloud(loc=cl, r=46)
    vault(loc=(-25, -12, 0), rot_z=D(64), label=False)
    guardian(loc=(-16.5, -8, 0), rot_z=D(64))
    p = (-13.2, -7.2, 2.6); fiche('claire', CLAIRE, p, rot=(D(-18), 0, D(30)), w=1.75, scale=1.7, glow=1.0)
    p = (-14.9, -5.0, 4.9); fiche('hugo', HUGO, p, rot=(D(-18), 0, D(30)), w=1.75, scale=1.7, glow=0.9)
    alco(size=2.6, loc=(0, 0, 3.1), rot=(D(-30), D(-4), D(30)), heart_strength=12, light=60, squash=(0.96, 1, 1.07))
    d = Vector((cl[0], cl[1], cl[2] - 2.9)).normalized()
    # where the ray from Alco to the cloud leaves the dome (ellipsoid R, R, 0.62 R)
    t = 1.0
    for _ in range(60):
        q = Vector((0, 0, 2.9)) + d * t
        if (q.x / R) ** 2 + (q.y / R) ** 2 + (q.z / (0.62 * R)) ** 2 >= 1: break
        t += 1.0
    cross = tuple(q)
    path = [(0.2, 0.6, 3.8), tuple(Vector((0, 0, 2.9)) + d * t * 0.35 + Vector((0, 0, 1.5))), tuple(Vector((0, 0, 2.9)) + d * t * 0.7 + Vector((0, 0, 1.2))), cross]
    trail('envoi', path, color=OR, strength=14, radius=0.06)
    far = [cross, tuple(Vector(cross) + d * 60), tuple(Vector(cross) + d * 200), cl]
    trail('envoi-loin', far, color=srgb('#dfe8ff'), strength=7, radius=0.12)
    sphere('colis', 0.7, tuple(Vector(cross) + d * 4), emission('colis', srgb('#fff6dd'), 40), sub=3)
    n = Vector((cross[0] / R ** 2, cross[1] / R ** 2, cross[2] / (0.62 * R) ** 2)).normalized()
    rq = n.to_track_quat('Z', 'Y').to_euler()
    for i, r in enumerate((1.8, 3.4, 5.4, 8.0)):
        torus(f'onde{i}', r, 0.05, cross, emission(f'onde{i}', OR, 16 - i * 3.5), rot=tuple(rq))
    text('chezvous', 'Chez vous', (3, -25.5, 0.06), size=2.3, material=emission('chezvous', OR, 5.0), align='LEFT', font='sora-500', rot=(0, 0, D(30.5)))
    area('lune', (-30, -20, 60), (0, 10, 0), 9000, size=30, color='#9fb4ff')
    area('rim-coffre', (-12, -18, 16), (-25, -12, 6), 14000, size=8, color='#8fa6ff')
    spot('alco-faisceau', (4, -8, 22), (0, 0, 3), 30000, angle=14, blend=0.7, color='#ffe9c4', radius=0.4)
    camera((31, -45, 19), (-5, 16, 12), lens=24, fstop=None)


def s1():
    """Le seuil."""
    common(fog_density=0.0022, dust=True)
    perimeter(wall=True); dais(); towers(which=('outlook', 'hubspot', 'odoo', 'shopify'), labels=False, beams=True); rivers(which=('outlook', 'hubspot', 'odoo', 'shopify'), cards=True)
    cloud(loc=(-90, 520, 190), r=60)
    alco(size=1.7, loc=(0, 0, 2.3), rot=(D(-6), 0, D(10)), heart_strength=10, light=40)
    # the screen: an opening in a dark room, at y = -40
    Y = -40.0; cz = 4.6; W, H = 5.2, 2.95
    room = mat('piece', srgb('#0a0d18'), rough=0.6)
    alu = mat('ecran-alu', srgb('#1b1e2a'), rough=0.28, metal=1.0)
    box('mur-g', (30, 0.4, 30), (-15 - W / 2 - 0.09, Y + 0.3, cz), room, bevel=0)
    box('mur-d', (30, 0.4, 30), (15 + W / 2 + 0.09, Y + 0.3, cz), room, bevel=0)
    box('mur-h', (W + 0.2, 0.4, 30), (0, Y + 0.3, cz + H / 2 + 15 + 0.09), room, bevel=0)
    box('mur-b', (W + 0.2, 0.4, 30), (0, Y + 0.3, cz - H / 2 - 15 - 0.09), room, bevel=0)
    for nm, sz, lc in [('cadre-h', (W + 0.2, 0.18, 0.09), (0, Y, cz + H / 2 + 0.045)), ('cadre-b', (W + 0.2, 0.18, 0.14), (0, Y, cz - H / 2 - 0.07)), ('cadre-g', (0.09, 0.18, H + 0.2), (-W / 2 - 0.045, Y, cz)), ('cadre-d', (0.09, 0.18, H + 0.2), (W / 2 + 0.045, Y, cz))]:
        box(nm, sz, lc, alu, bevel=0.02)
    box('pied', (0.5, 0.3, 0.6), (0, Y + 0.25, cz - H / 2 - 0.3), alu, bevel=0.05)
    box('pied-base', (1.6, 0.5, 0.06), (0, Y + 0.15, cz - H / 2 - 0.52), alu, bevel=0.02)
    # interface on the glass
    paper = mat('ui-papier', PAPIER, rough=0.5, emit=PAPIER, emit_strength=0.5)
    ink = mat('ui-encre', ENCRE, rough=0.6)
    yb = Y - 0.06
    rounded_card('ui-saisie', 3.9, 0.46, (0, yb, cz - 0.86), paper, radius=0.2, thick=0.015)
    text('ui-demande', 'Prépare une réponse aux 10 derniers tickets du support.', (-1.56, yb - 0.012, cz - 0.905), size=0.128, material=ink, font='rht-500')
    box('ui-curseur', (0.012, 0.004, 0.17), (1.79, yb - 0.012, cz - 0.86), emission('ui-curseur', OR, 6), bevel=0)
    d = np.load(A('alco-fin.npz'))
    me = bpy.data.meshes.new('ui-symbole'); me.from_pydata((d['v'] * 0.23).tolist(), [], d['f'].tolist())
    sy = link(bpy.data.objects.new('ui-symbole', me)); sy.data.materials.append(gold_mat('ui-or')); sy.location = (-1.74, yb - 0.02, cz - 0.86); sy.rotation_euler = (D(90), 0, 0)
    for p in me.polygons: p.use_smooth = True
    text('ui-entreprise', 'Miralande Conseil', (-2.36, yb, cz + 1.12), size=0.1, material=emission('ui-t', PAPIER, 2.2), font='sora-500')
    # desk and keyboard, out of focus
    desk = mat('bureau', srgb('#0d0f18'), rough=0.2, coat=0.6)
    box('bureau', (16, 7, 0.1), (0, Y - 3.0, cz - H / 2 - 0.6), desk, bevel=0.02)
    key = mat('touche', srgb('#1d2030'), rough=0.35)
    for r in range(5):
        for c in range(14):
            box(f't{r}-{c}', (0.2, 0.2, 0.06), (-1.9 + c * 0.25 + r * 0.04, Y - 0.75 - r * 0.25, cz - H / 2 - 0.5), key, bevel=0.03, seg=3)
    box('clavier', (3.9, 1.5, 0.05), (-0.25, Y - 1.25, cz - H / 2 - 0.53), alu, bevel=0.03)
    cyl('tasse', 0.28, 0.6, (2.9, Y - 1.1, cz - H / 2 - 0.25), mat('tasse', PAPIER, rough=0.3, coat=0.6), bevel=0.04)
    el = area('ecran-lueur', (0, Y - 0.5, cz - 1.65), (0, Y - 2.6, cz - 3.45), 900, size=4.5, size_y=2.4, color='#9fb4ff'); el.visible_camera = False; el.visible_transmission = False; el.visible_glossy = False; el.visible_volume_scatter = False
    area('lune', (-30, -20, 50), (0, 10, 0), 5000, size=30, color='#9fb4ff')
    bd = spot('bord', (4.5, Y - 2.2, cz + 1.5), (1.6, Y - 1.6, cz - 2.1), 2500, angle=50, blend=0.8, color='#ffd9a0', radius=0.5); bd.visible_volume_scatter = False
    camera((-0.75, Y - 6.3, cz + 0.2), (0.05, Y, cz - 0.55), lens=32, fstop=2.8, focus=(0, Y, cz - 0.86))


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    n, q = args[0], (args[1] if len(args) > 1 else 'apercu')
    if q == 'apercu':
        reset(samples=40, w=960, h=540)
    elif q == 'anim':
        reset(samples=24, w=1920, h=1080); bpy.context.scene.cycles.adaptive_threshold = 0.08
    else:
        reset(samples=112, w=1920, h=1080); bpy.context.scene.cycles.adaptive_threshold = 0.02
    globals()['s' + n]()
    names = {'1': 'le-seuil', '2': 'le-monde', '3': 'le-coffre', '4': 'l-anonymisation', '5': 'le-depart'}
    out = f'out/{q}-{n}-{names[n]}.png' if q != 'final' else f'out/{n}-{names[n]}.png'
    dt = render(os.path.join(ROOT, out))
    open(os.path.join(ROOT, 'out', 'temps.txt'), 'a').write(f'{q} {n} {dt:.0f}s\n')
