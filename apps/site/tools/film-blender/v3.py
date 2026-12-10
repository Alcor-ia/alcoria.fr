import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v3lib import *
from scenes import CLAIRE, CLAIRE_A, HUGO, HUGO_B, trail

FR = (4.8, 43.9)       # the company, near Avignon
US = (-96.0, 41.0)     # the far data centre, North America
POST = {}


def space(stars=1400):
    world_gradient(top='#03050f', horizon='#050816', strength=0.25)
    rnd = random.Random(7)
    bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=1)
    base = bpy.context.object
    bv = [v.co.copy() for v in base.data.vertices]; bf = [tuple(p.vertices) for p in base.data.polygons]
    bpy.data.objects.remove(base)
    verts, faces = [], []
    for i in range(stars):
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() * rnd.uniform(2500, 4000)
        rr = rnd.uniform(1.2, 4.5) * (2.2 if rnd.random() < 0.04 else 1)
        k = len(verts); verts += [v + b * rr for b in bv]; faces += [tuple(k + j for j in f) for f in bf]
    me = bpy.data.meshes.new('etoiles'); me.from_pydata(verts, [], faces)
    o = link(bpy.data.objects.new('etoiles', me)); o.data.materials.append(emission('etoiles', srgb('#dfe8ff'), 6)); o.visible_shadow = False


def globe_scene(wide=True):
    space()
    globe(emit=1.6)
    sun = bpy.data.lights.new('soleil', 'SUN'); sun.energy = 1.3; sun.color = srgb('#cfdcff')[:3]; sun.angle = D(3)
    so = link(bpy.data.objects.new('soleil', sun))
    so.rotation_euler = (ll(-150, 30).normalized() * -1).to_track_quat('-Z', 'Y').to_euler()
    marker('entreprise', FR, color=srgb('#FFA41F'), r=0.3 if not wide else 0.55, ring=0.95 if not wide else 1.7, strength=60, energy=1800)
    for i, (dl, dp) in enumerate([(0, 0), (1.5, 0.6), (-1.4, 0.8), (0.6, -1.2), (-0.9, -0.9), (2.3, -0.4), (-2.5, -0.2), (1.1, 1.7), (0.2, 1.3), (-0.4, -2.0)]):
        p = ll(US[0] + dl, US[1] + dp, GLOBE_R + 0.45)
        q = p.normalized().to_track_quat('Z', 'Y').to_euler()
        box(f'centre-bloc{i}', (1.3, 0.42, 0.8), tuple(p), emission(f'cb{i}', srgb('#b9cbff'), 12), bevel=0, rot=tuple(q))
    point('centre-lum', tuple(ll(*US, GLOBE_R + 4)), 1100, color='#9db6ff', radius=2)
    a, pts = arc('transit', FR, US, height=13, radius=0.07 if not wide else 0.17, color=srgb('#FF9A1C'), strength=30)
    k = int(len(pts) * (0.42 if not wide else 0.5))
    sphere('paquet', 0.32 if not wide else 0.7, pts[k], emission('paquet', srgb('#fff3d0'), 90), sub=3)
    point('paquet-lum', tuple(Vector(pts[k]) * 1.02), 5000, color='#FABB3C', radius=1.5)
    for i, (b, hgt) in enumerate([((-0.1, 51.5), 3), ((13.4, 52.5), 4), ((-3.7, 40.4), 3), ((12.5, 41.9), 3), ((2.35, 48.85), 2.5), ((-9.1, 38.7), 4)]):
        arc(f'lien{i}', FR, b, height=hgt, radius=0.02 if not wide else 0.045, color=srgb('#8ea8ff'), strength=5)
    if wide:
        c = ll(-42, 16).normalized()
        cam = c * 300
        camera(tuple(cam), tuple(c * 100 + Vector((0, 0, 1)) * 66), lens=42)
    else:
        cam = ll(-40, 18, GLOBE_R + 80)
        camera(tuple(cam), tuple(ll(-42, 42, GLOBE_R)), lens=30)


def s1():
    """Ouverture, globe large, titre au-dessus."""
    globe_scene(wide=True)
    POST['fn'] = lambda p: overlay_text(p, ['Quand une IA travaille pour vous,', 'où vont vos données ?'], 150, size=66, accent={'données': (250, 187, 60)})


def s2():
    """Globe serré, texte en dessous, l'arc de données."""
    globe_scene(wide=False)
    POST['fn'] = lambda p: overlay_text(p, ['Quand une IA travaille pour vous, où vont vos données ?'], 948, size=44, accent={'données': (250, 187, 60)})


def interior(fog_density=0.0022, dust=260, world_strength=0.5, R=22.0):
    world_gradient(strength=world_strength)
    plane('sol', 1200, 1200, (0, 0, 0), floor_mat(grid=2.0))
    motes('poussiere', dust, ((-R, R), (-R, R), (0.3, 12)), r=(0.004, 0.013))
    motes('etoiles', 700, ((-1400, 1400), (-1400, 1400), (60, 900)), r=(0.3, 0.8), color=srgb('#dfe8ff'), strength=5)
    fog(size=(120, 120, 40), loc=(0, 0, 20), density=fog_density)


def door(loc, rot_z):
    v = vault(loc=loc, rot_z=rot_z, label=True)
    return v


def s3():
    """L'entreprise : un seul lieu, ses outils, Alco s'éveille, le coffre au fond."""
    interior()
    hall(R=22, label=True, label_at=99)
    dais()
    tools_arc(center=(0, 0), radius=6.6, w=2.9, h=2.1, angles=[10, 36, 94, 118, 142, 166])
    door((11.5, 27.0, 0), D(-23))
    sentinel((5.6, 21.6, 0), rot_z=D(-30), size=0.9, gate=False)
    alco2(size=1.7, loc=(0, 0, 2.3), rot=(D(6), D(-7), D(-40)), heart_strength=5, light=4)
    trail('eveil', [(0, 0, 0.55), (0.3, -0.1, 0.95), (-0.25, 0.1, 1.3), (0, 0, 1.6)], radius=0.016, strength=14)
    torus('eveil-onde', 4.4, 0.02, (0, 0, 0.2), emission('eveil-onde', OR, 5)); torus('eveil-onde2', 5.6, 0.012, (0, 0, 0.19), emission('eveil-onde2', ORPALE, 2.5))
    spot('alco-faisceau', (-3, -6, 18), (0, 0, 2.3), 1400, angle=12, blend=0.7, color='#ffe9c4', radius=0.4)
    area('lune', (-25, -20, 40), (0, 8, 0), 4200, size=26, color='#9fb4ff')
    area('outils-cle', (-2, -3, 7), (0, 6.5, 2), 1300, size=7, color='#fff1d6')
    area('rim-coffre', (2, 16, 14), (11.5, 27, 6), 9000, size=7, color='#8fa6ff')
    camera((-4.4, -10.2, 1.7), (0.9, 4.0, 3.6), lens=23, fstop=2.2, focus=(0, 0, 2.3))


def s4():
    """Le coffre : Alco arrêté net, le petit Alco papier posté à la porte."""
    interior(fog_density=0.0016, dust=0)
    motes('poussiere2', 160, ((-14, 14), (16, 30), (0.3, 16)), r=(0.006, 0.016))
    hall(R=38, cols=28, h=16, label=False)
    vault(loc=(0, 30, 0), rot_z=0)
    sentinel((7.6, 25.2, 0), rot_z=D(-62), plinth=1.5, size=1.25, gate=False, heart_strength=11, light=16)
    alco2(size=1.5, loc=(-3.6, 24.0, 1.85), rot=(D(11), D(-9), D(-104)), heart='#e6ebff', heart_strength=7, light=16, light_color='#cfd9ff')
    tools_arc(center=(18, 6), radius=5.5, a0=60, a1=150, which=('outlook', 'hubspot', 'odoo'), labels=False)
    area('coffre-cle', (-9, 18, 16), (0, 30, 5), 26000, size=7, color='#9fb4ff')
    cr = area('coffre-rim', (9, 24, 13), (0, 30, 6), 12000, size=6, color='#ffe2b0'); cr.visible_volume_scatter = False
    area('alco-cle', (-8, 21, 4.5), (-3.6, 24, 1.85), 420, size=3, color='#dfe6ff')
    area('alco-rim', (-1.5, 27.5, 3.5), (-3.6, 24, 1.85), 500, size=1.5, color='#FABB3C')
    area('sent-cle', (2.5, 20.5, 5.5), (7.6, 25.2, 3.0), 700, size=2.5, color='#fff1d6')
    camera((-10.6, 20.9, 1.2), (0.4, 27.8, 6.0), lens=22, fstop=2.8, focus=(-3.6, 24.0, 1.85))


def s5():
    """L'anonymisation : le petit Alco au travail, avant / après, Alco reçoit."""
    interior(fog_density=0.003, dust=0)
    motes('poussiere2', 220, ((-9, 9), (-8, 12), (0.3, 7)), r=(0.004, 0.012))
    hall(R=30, cols=24, h=14, label=False)
    vault(loc=(12.5, 13.5, 0), rot_z=D(-30), label=False)
    cam = (-0.5, -10.2, 2.45)
    def face(p, extra=0.0):
        return (0, 0, math.atan2(p[1] - cam[1], p[0] - cam[0]) - D(90) + extra)
    G = Vector((0.75, 0.6, 2.25)); n = Vector((-0.75, -0.66, 0)).normalized(); t = Vector((0.66, -0.75, 0)).normalized()
    gw, gh = 3.0, 2.45
    yaw = math.atan2(n.y, n.x) + D(90)
    e = emission('cadre', ORPALE, 10)
    steel = mat('cadre-acier', srgb('#131c44'), rough=0.22, metal=0.95, coat=0.4)
    for nm, sz, off in [('h', (gw, 0.035, 0.035), (0, gh / 2)), ('b', (gw, 0.035, 0.035), (0, -gh / 2)), ('g', (0.035, 0.035, gh), (-gw / 2, 0)), ('d', (0.035, 0.035, gh), (gw / 2, 0))]:
        p = G + t * off[0] + Vector((0, 0, off[1]))
        box('cadre-' + nm, sz, tuple(p), e, bevel=0, rot=(0, 0, yaw))
    for sx in (-1, 1):
        p = G + t * sx * gw / 2
        box(f'cadre-pied{sx}', (0.16, 0.34, G.z - gh / 2 + 0.02), (p.x, p.y, (G.z - gh / 2) / 2), steel, bevel=0.03, rot=(0, 0, yaw))
    veil = plane('voile', gw, gh, tuple(G), fresnel_shell('voile', srgb('#fff3d0'), strength=0.5, power=2.5, base_alpha=0.0), rot=(D(90), 0, yaw)); veil.visible_shadow = False
    S = G + t * 2.55 + n * 0.5
    sentinel((S.x, S.y, 0), rot_z=D(8), size=1.2, gate=False, heart_strength=13, light=18)
    heart = Vector((S.x, S.y, 0.74 + 1.2 * 0.56))
    for i, c in enumerate([G + t * gw / 2 + Vector((0, 0, gh / 2)), G + t * gw / 2 + Vector((0, 0, -gh / 2)), G + t * 0.2 + Vector((0, 0, 0.1))]):
        trail(f'rayon{i}', [tuple(heart), tuple(heart.lerp(c, 0.5)), tuple(c)], color=ORPALE, strength=3.0, radius=0.006)
    before = G - n * 3.3 + Vector((0.9, 0, 0.75)); after = G + n * 2.5 + Vector((-0.55, 0, 0.05))
    path = [(10.6, 10.2, 4.9), tuple(before + Vector((1.6, 2.2, -0.6))), tuple(before + Vector((0, 0, -1.12))), tuple(G + Vector((0, 0, -0.75))), tuple(after + Vector((0, 0, -1.12))), (-1.75, -4.3, 1.75)]
    trail('fil', path, color=ORPALE, strength=4, radius=0.01)
    fiche('claire', CLAIRE, tuple(before), rot=face(before, D(-10)), w=1.75, scale=1.4)
    p = before - n * 3.2 + Vector((1.0, 0, 0.9)); fiche('hugo', HUGO, tuple(p), rot=face(p, D(-16)), w=1.75, scale=1.4, glow=0.7)
    fiche('claire-a', CLAIRE_A, tuple(after), rot=face(after, D(6)), w=1.75, scale=1.4, anonymous=True, glow=1.3)
    alco2(size=1.15, loc=(-1.8, -4.8, 1.5), rot=(D(-14), D(8), D(-34)), heart_strength=11, light=22)
    area('cle', (-2, -9, 7), (0, 0, 2.4), 900, size=5, color='#fff1d6')
    area('contre', (6, 5, 6), (1.7, 0, 2.4), 3000, size=3, color='#8fa6ff')
    area('sent-cle', (3.5, -5.5, 3.5), tuple(heart), 180, size=2, color='#fff1d6')
    area('alco-cle', (-3.4, -8.2, 3.2), (-1.8, -4.8, 1.5), 260, size=1.6, color='#fff1d6')
    area('alco-rim', (-0.3, -2.6, 2.6), (-1.8, -4.8, 1.5), 300, size=1.2, color='#FABB3C')
    area('rim-coffre', (5, 5, 12), (12.5, 13.5, 6), 9000, size=8, color='#8fa6ff')
    camera(cam, (0.75, 0, 2.3), lens=33, fstop=9, focus=(0.8, 0, 2.3))


def bake(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); o.data = me
    return o


def s6():
    """Le grand centre de serveurs : loin, froid, immense, le paquet anonymisé arrive."""
    world_gradient(top='#04060e', horizon='#0a1024', strength=0.3)
    datacenter(rows=2, per_row=84)
    L = 84 * 1.26
    fog(size=(70, L + 40, 9.5), loc=(0, L / 2, 4.6), density=0.011, color='#9fb6e8', aniso=0.3)
    cam = Vector((-0.55, -3.2, 1.25))
    tgt = Vector((0.25, 40, 3.0))
    f = Vector((0.3, 0.7, 1.62))
    path = [(0.0, 90, 5.5), (0.3, 45, 4.4), (-0.3, 20, 3.4), (0.0, 9, 2.6), tuple(f + Vector((0, 0.4, 0.1)))]
    trail('arrivee', path, color=srgb('#FF9A1C'), strength=16, radius=0.014)
    def face(p, extra=0.0):
        return (D(-6), 0, math.atan2(p[1] - cam[1], p[0] - cam[0]) - D(90) + extra)
    fiche('paquet-a', CLAIRE_A, tuple(f), rot=face(f, D(10)), w=1.75, scale=0.8, anonymous=True, glow=0.9)
    p = f + Vector((-0.75, 2.6, 0.55)); fiche('paquet-b', HUGO_B, tuple(p), rot=face(p, D(-12)), w=1.75, scale=0.8, anonymous=True, glow=0.7)
    p = f + Vector((0.5, 6.0, 1.1)); fiche('paquet-c', CLAIRE_A, tuple(p), rot=face(p, D(16)), w=1.75, scale=0.8, anonymous=True, glow=0.6)
    area('paquet-cle', (-0.8, -1.5, 2.6), tuple(f), 60, size=1.5, color='#fff1d6')
    point('paquet-lum', tuple(f + Vector((0, 0.5, 0))), 40, color='#FABB3C', radius=0.3)
    camera(tuple(cam), tuple(tgt), lens=17, fstop=2.8, focus=tuple(f))


NAMES = {'1': 'globe-large', '2': 'globe-serre', '3': 'l-entreprise', '4': 'le-coffre', '5': 'l-anonymisation', '6': 'le-centre-de-serveurs'}

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    n, q = args[0], (args[1] if len(args) > 1 else 'apercu')
    if q == 'apercu':
        reset(samples=36, w=960, h=540)
    elif q == 'anim':
        reset(samples=24, w=1920, h=1080); bpy.context.scene.cycles.adaptive_threshold = 0.08
    else:
        reset(samples=112, w=1920, h=1080); bpy.context.scene.cycles.adaptive_threshold = 0.02
    globals()['s' + n]()
    os.makedirs(os.path.join(ROOT, 'out3'), exist_ok=True)
    out = os.path.join(ROOT, 'out3', (f'{q}-' if q != 'final' else '') + f'{n}-{NAMES[n]}.png')
    dt = render(out)
    if 'fn' in POST:
        if q == 'apercu':
            from PIL import Image
            im = Image.open(out).resize((1920, 1080)); im.save(out)
        POST['fn'](out)
    open(os.path.join(ROOT, 'out3', 'temps.txt'), 'a').write(f'{q} {n} {dt:.0f}s\n')
