"""Storyboard v5 building blocks: daytime Earth, app tiles, the small company set, a soft exposure."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v3lib import *
from scenes import CLAIRE, CLAIRE_A, HUGO, HUGO_B, trail
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

RP = 8.0
HOME = Vector((0.0, -1.0, 1.75))
INKC, GRISC, PAPC, NUITC, ORC = (21, 21, 20), (138, 137, 132), (244, 242, 236), (14, 23, 51), (250, 187, 60)


def F(name, size):
    return ImageFont.truetype(A(name + '.ttf'), size)


def facing(p, target):
    return math.atan2(target[0] - p[0], -(target[1] - p[1]))


def pol(a, r, z=0.0):
    return Vector((r * math.cos(D(a)), r * math.sin(D(a)), z))


# ---------- exposure ----------

def tame(cap=3.0):
    """Cap every emission in the scene: nothing may burn to a flat white."""
    for m in bpy.data.materials:
        if not m.use_nodes:
            continue
        for n in m.node_tree.nodes:
            if n.type == 'EMISSION':
                s = n.inputs['Strength']
            elif n.type == 'BSDF_PRINCIPLED':
                s = n.inputs['Emission Strength']
            else:
                continue
            if not s.is_linked and s.default_value > cap:
                s.default_value = cap


def vue(nom=None):
    v = bpy.context.scene.view_settings
    v.view_transform = nom or os.environ.get('VUE', 'Khronos PBR Neutral')
    v.look = 'None'
    v.exposure = -0.3


def clipped(path, level=250):
    im = np.asarray(Image.open(path).convert('RGB'))
    return float((im.max(axis=2) > level).mean() * 100)


def finish5(path, bloom=0.2, vignette=0.2):
    from scipy.ndimage import gaussian_filter
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255
    lum = im.max(axis=2, keepdims=True)
    bright = im * np.clip((lum - 0.8) / 0.2, 0, 1) ** 1.5
    glow = np.zeros_like(im)
    for sig, wgt in [(5, 0.5), (16, 0.3), (40, 0.2)]:
        glow += wgt * np.stack([gaussian_filter(bright[..., c], sig) for c in range(3)], axis=2)
    out = 1 - (1 - im) * (1 - np.clip(glow * bloom, 0, 1))
    out = np.clip(0.5 + (out - 0.5) * 1.1 - 0.012, 0, None)
    k, span = 0.86, 0.1
    out = np.where(out > k, k + span * np.tanh((out - k) / span), out)
    h, w = out.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / math.sqrt(2)
    out *= (1 - vignette * np.clip(r, 0, 1) ** 2.4)[..., None]
    out += np.random.default_rng(1).normal(0, 0.005, out.shape[:2])[..., None]
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)


# ---------- Alco ----------

def A5(loc, look, size=1.6, nod=0, roll=0, turn=0, heart=1.1, light=1.2, name='alco', cam=None, k=0.6):
    """Alco turned towards `look`, but never edge-on: with `cam`, he keeps a share k of his face for the camera."""
    if cam is not None:
        a, b = facing(loc, look), facing(loc, cam)
        d = (a - b + math.pi) % math.tau - math.pi
        if abs(d) > math.pi / 2:
            d -= math.copysign(math.pi, d)
        turn += math.degrees(b + d * (1 - k) - a)
    return alco2(name=name, size=size, loc=tuple(loc), rot=(D(nod), D(roll), facing(loc, look) + D(turn)), heart='#FFCB6B', heart_strength=heart, light=light)


def key(p, size=1.6, e=1.0, side=1):
    p = Vector(p)
    area('alco-cle', tuple(p + Vector((-2.4 * side, -3.2, 2.2))), tuple(p), 190 * e * size, size=3.0, color='#fff1d6')
    area('alco-rim', tuple(p + Vector((1.8 * side, 2.6, 1.6))), tuple(p), 170 * e * size, size=1.6, color='#FABB3C')


# ---------- tiles and cards ----------

def slab(name, w, h, thick, radius, material, bevel=None):
    """Thick rounded tile in the XZ plane, centred, facing -Y."""
    n = 12
    pts = []
    for cx, cy, a0 in [(w / 2 - radius, h / 2 - radius, 0), (-w / 2 + radius, h / 2 - radius, 90), (-w / 2 + radius, -h / 2 + radius, 180), (w / 2 - radius, -h / 2 + radius, 270)]:
        for i in range(n + 1):
            a = D(a0 + 90 * i / n)
            pts.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
    bevel = min(thick * 0.3, radius * 0.5) if bevel is None else bevel
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts):
        p.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    cu.offset = -bevel; cu.extrude = thick / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 4
    o = link(bpy.data.objects.new(name, cu)); o.data.materials.append(material)
    o.rotation_euler = (D(90), 0, 0)
    return o


def app(name, loc, rz=0.0, size=1.1, tilt=0.0, roll=0.0, emit=0.1, logo=None):
    """An application as its own logo, unmodified, on a thick rounded tile."""
    root = link(bpy.data.objects.new('app-' + name, None)); root.location = tuple(loc); root.rotation_euler = (D(tilt), D(roll), rz)
    th = 0.17 * size
    s = slab(name + '-tuile', size, size, th, 0.23 * size, mat(name + '-tuile', srgb('#F1EFE9'), rough=0.3, coat=0.5)); s.parent = root
    p = plane(name + '-logo', size * 0.7, size * 0.7, (0, -th / 2 - 0.003, 0), image_mat(name + '-logo', A(f'logo-{logo or name}.png'), emit=emit, rough=0.35), rot=(D(90), 0, 0)); p.parent = root
    return root


def carte_mat(name, path, force=1.0):
    """A card face that shows its picture as drawn, whatever the lighting: ink stays ink, paper stays paper."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path); t.extension = 'EXTEND'
    nt.links.new(t.outputs['Color'], e.inputs['Color']); e.inputs['Strength'].default_value = force
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m


def lisible():
    """Record cards built from 3D text: paper that lighting cannot wash out, ink that stays black."""
    for m in bpy.data.materials:
        if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes:
            continue
        b = m.node_tree.nodes['Principled BSDF']
        if m.name.endswith('-papier') and not m.name.startswith(('alco', 'petit')):
            b.inputs['Base Color'].default_value = tuple(c * 0.35 for c in PAPIER[:3]) + (1,)
            b.inputs['Emission Color'].default_value = PAPIER; b.inputs['Emission Strength'].default_value = 0.55
        elif m.name.endswith(('-encre', '-gris')):
            b.inputs['Base Color'].default_value = (0.004, 0.004, 0.004, 1) if m.name.endswith('-encre') else (0.08, 0.08, 0.075, 1)
            b.inputs['Roughness'].default_value = 1.0; b.inputs['Specular IOR Level'].default_value = 0.0


def sheet(name, img, w, loc, rz=0.0, tilt=0.0, roll=0.0, emit=0.1, thick=0.035):
    im = Image.open(img); h = w * im.size[1] / im.size[0]
    root = link(bpy.data.objects.new(name, None)); root.location = tuple(loc); root.rotation_euler = (D(tilt), D(roll), rz)
    r = min(w, h) * 0.09
    s = slab(name + '-dos', w, h, thick, r, mat(name + '-dos', srgb('#F4F2EC'), rough=0.45), bevel=0.008); s.parent = root
    p = plane(name + '-img', w - r * 0.7, h - r * 0.7, (0, -thick / 2 - 0.002, 0), carte_mat(name + '-img', img), rot=(D(90), 0, 0)); p.parent = root
    return root


UI = os.path.join(ROOT, 'out5', 'ui')


def ui(name, w, h, draw):
    os.makedirs(UI, exist_ok=True)
    im = Image.new('RGB', (w, h), PAPC)
    draw(im, ImageDraw.Draw(im), w, h)
    p = os.path.join(UI, name + '.png'); im.save(p)
    return p


def ui_msg(name, lines, who='Nadia, service client', size=60):
    def dr(im, d, w, h):
        d.ellipse([44, 36, 112, 104], fill=NUITC)
        d.text((62, 44), who[0], font=F('sora-600', 42), fill=(239, 237, 232))
        d.text((136, 48), who, font=F('rht-500', 34), fill=(95, 94, 90))
        y = 136
        for ln in lines:
            d.text((48, y), ln, font=F('sora-600', size), fill=INKC); y += int(size * 1.32)
    return ui(name, 1240, 136 + int(size * 1.32) * len(lines) + 36, dr)


def ui_draft(k, hello, anonymous, body=('Nous avons annulé le second', 'prélèvement. Vous serez', 'remboursée sous cinq jours.')):
    def dr(im, d, w, h):
        d.text((50, 36), f'Brouillon {k} sur 10', font=F('rht-500', 34), fill=(95, 94, 90))
        f = F('sora-600', 66)
        if anonymous:
            x = 50 + f.getlength('Bonjour '); tw = f.getlength(hello[8:].rstrip(','))
            d.rounded_rectangle([x - 14, 102, x + tw + 14, 192], 45, fill=(243, 213, 138))
        d.text((50, 106), hello, font=f, fill=INKC)
        y = 226
        for ln in body:
            d.text((50, y), ln, font=F('rht-400', 44), fill=(60, 60, 56)); y += 64
    return ui(f'brouillon-{k}-{"a" if anonymous else "n"}', 1000, 440, dr)


def ui_contexte(i, entete, titre, note):
    def dr(im, d, w, h):
        d.text((44, 30), entete, font=F('rht-500', 40), fill=(95, 94, 90))
        f = F('sora-600', 62); tw = f.getlength(titre)
        d.rounded_rectangle([34, 96, 64 + tw, 186], 45, fill=(243, 213, 138))
        d.text((48, 100), titre, font=f, fill=INKC)
        d.text((44, 220), note, font=F('rht-500', 40), fill=(60, 60, 56))
    return ui(f'contexte-{i}', 880, 310, dr)


def ui_outil(nom, titre, lignes):
    """What a free tool hands over: one word that names it, two lines of what it says. No name, no number."""
    def dr(im, d, w, h):
        d.text((48, 22), titre, font=F('sora-600', 118), fill=INKC)
        y = 186
        for ln in lignes:
            d.text((52, y), ln, font=F('rht-500', 52), fill=(60, 60, 56)); y += 70
    return ui('outil-' + nom, 820, 186 + 70 * len(lignes) + 34, dr)


def ui_mini(nom, titre, fait=False):
    def dr(im, d, w, h):
        x = 50
        if fait:
            d.ellipse([50, 72, 150, 172], fill=ORC)
            d.line([76, 124, 96, 146, 128, 100], fill=INKC, width=11, joint='curve')
            x = 186
        d.text((x, 62), titre, font=F('sora-600', 92), fill=INKC)
    return ui(nom, int((236 if fait else 100) + F('sora-600', 92).getlength(titre)), 244, dr)


def ui_numero(k, bonjour):
    """A draft seen from afar: its rank out of ten is what must be read."""
    def dr(im, d, w, h):
        d.text((40, 6), f'{k}/10', font=F('sora-600', 168), fill=INKC)
        f = F('rht-500', 50); x = 44 + f.getlength('Bonjour '); tw = f.getlength(bonjour[8:].rstrip(','))
        d.rounded_rectangle([x - 10, 226, x + tw + 10, 292], 33, fill=(243, 213, 138))
        d.text((44, 230), bonjour, font=f, fill=INKC)
        for i, lg in enumerate((500, 430, 300)):
            d.rounded_rectangle([44, 330 + 44 * i, 44 + lg, 346 + 44 * i], 8, fill=(190, 188, 180))
    return ui(f'numero-{k}', 600, 470, dr)


def ui_mail(name, lines, done=False):
    def dr(im, d, w, h):
        d.text((50, 36), 'À : Claire Aubrun', font=F('rht-500', 32), fill=(95, 94, 90))
        d.text((50, 84), 'Objet : votre double prélèvement', font=F('sora-600', 38), fill=INKC)
        d.line([50, 150, w - 50, 150], fill=(214, 212, 205), width=3)
        y = 176
        for ln in lines:
            d.text((50, y), ln, font=F('rht-400', 38), fill=INKC); y += 56
        if done:
            t = 'Mail réécrit'; tw = F('sora-600', 34).getlength(t) + 100
            d.rounded_rectangle([w - 50 - tw, h - 110, w - 50, h - 40], 35, fill=NUITC)
            d.ellipse([w - 36 - tw, h - 96, w + 6 - tw, h - 54], fill=ORC)
            d.text((w - tw + 22, h - 98), t, font=F('sora-600', 34), fill=(239, 237, 232))
    return ui(name, 1100, 176 + 56 * len(lines) + (130 if done else 30), dr)


def capsule(p, r, strength=1.3):
    s = sphere('paquet-halo', r, tuple(p), fresnel_shell('paquet-halo', srgb('#FFD27A'), strength=strength, power=2.0, base_alpha=0.03), sub=4); s.visible_shadow = False
    return s


# ---------- the company: a small place ----------

RACK_A = [80, 98, 116, 134]
FREE = {'teams': (152, 6.0, 1.7, 6), 'slack': (141, 6.6, 3.5, -7), 'outlook': (126, 6.5, 3.75, 5), 'shopify': (109, 6.5, 3.5, -6), 'excel': (92, 6.5, 3.85, 8), 'sharepoint': (75, 6.4, 3.45, -5)}
VP = pol(30, 5.4)
VU = -VP.normalized()
VT = Vector((-VU.y, VU.x, 0))
SENT = VP + VU * 1.75 + VT * 2.15
LOCAL = SENT + VT * 2.3 - VU * 0.2


def rack5(name, loc, rz, h=2.5, w=0.95, d=0.9):
    root = link(bpy.data.objects.new(name, None)); root.location = (loc[0], loc[1], 0); root.rotation_euler = (0, 0, rz)
    plaster = mat(name + '-corps', srgb('#E6E2D8'), rough=0.5)
    inner = mat(name + '-face', srgb('#18224c'), rough=0.3, metal=0.6)
    for o in [box(name + '-b', (w, d, h), (0, 0, h / 2), plaster, bevel=0.04, seg=3),
              box(name + '-f', (w * 0.8, 0.04, h * 0.68), (0, -d / 2, h * 0.4), inner, bevel=0.015, seg=2)]:
        o.parent = root
    rnd = random.Random(hash(name) % 97)
    for i in range(9):
        z = h * 0.1 + i * h * 0.068
        b = box(f'{name}-l{i}', (w * 0.7, 0.02, 0.022), (0, -d / 2 - 0.022, z + 0.05), mat(f'{name}-lame{i}', srgb('#2a3870'), rough=0.3, metal=0.8), bevel=0); b.parent = root
        for j in range(3):
            if rnd.random() < 0.75:
                v = box(f'{name}-v{i}{j}', (0.035, 0.02, 0.03), (-w * 0.3 + j * 0.07, -d / 2 - 0.026, z), emission(f'{name}-v{i}{j}', OR if rnd.random() < 0.7 else ORPALE, 2.2), bevel=0); v.parent = root
    a = alco2(name + '-flocage', size=0.34, loc=(0, -d / 2 - 0.012, h * 0.86), heart='#F6E7BD', heart_strength=0.15, light=0, depth=0.05); a.parent = root
    return root


def vault5(open_deg=0.0, inside=0.5, label=True, tiles=True):
    """The confidential safe, at the scale of the place: armoured glass door, the locked apps seen inside."""
    root = link(bpy.data.objects.new('coffre', None)); root.location = tuple(VP); root.rotation_euler = (0, 0, facing(VP, (0, 0)))
    steel = mat('coffre-acier', srgb('#22306a'), rough=0.3, metal=0.9, coat=0.3)
    dark = mat('coffre-fond', srgb('#101a40'), rough=0.5, metal=0.5)
    W, H, Dp, t = 3.7, 3.0, 1.9, 0.28
    parts = [box('coffre-dos', (W, t, H), (0, Dp, H / 2), dark, bevel=0.04), box('coffre-haut', (W, Dp, t), (0, Dp / 2, H - t / 2), steel, bevel=0.05),
             box('coffre-bas', (W, Dp, t), (0, Dp / 2, t / 2), steel, bevel=0.05), box('coffre-g', (t, Dp, H), (-W / 2 + t / 2, Dp / 2, H / 2), steel, bevel=0.05),
             box('coffre-d', (t, Dp, H), (W / 2 - t / 2, Dp / 2, H / 2), steel, bevel=0.05)]
    for i in range(5):
        parts.append(box(f'coffre-nerv{i}', (0.12, 0.1, H + 0.1), (-W / 2 + 0.06 + i * (W - 0.12) / 4, Dp + 0.16, H / 2), steel, bevel=0.03))
    if label:
        parts.append(box('coffre-plaque', (3.1, 0.16, 0.5), (0, 0.02, H + 0.3), dark, bevel=0.04))
        parts.append(text('coffre-titre', 'Données confidentielles', (0, -0.075, H + 0.22), size=0.215, material=emission('coffre-titre', ORPALE, 1.4), align='CENTER', font='sora-500'))
    hinge = link(bpy.data.objects.new('coffre-porte', None)); hinge.location = (-W / 2 + 0.1, -0.06, 0); hinge.rotation_euler = (0, 0, D(-open_deg)); hinge.parent = root
    dw, dh = W - 0.2, H - 0.2
    door = []
    for nm, sz, lc in [('ph', (dw, 0.16, 0.3), (dw / 2, 0, dh + 0.1 - 0.15)), ('pb', (dw, 0.16, 0.3), (dw / 2, 0, 0.1 + 0.15)), ('pg', (0.3, 0.16, dh), (0.15, 0, H / 2)), ('pd', (0.3, 0.16, dh), (dw - 0.15, 0, H / 2))]:
        door.append(box('coffre-' + nm, sz, lc, steel, bevel=0.04))
    glass = mat('coffre-vitre', srgb('#5d78c8'), rough=0.06, coat=0.6, alpha=0.07)
    door.append(box('coffre-verre', (dw - 0.5, 0.05, dh - 0.5), (dw / 2, 0, H / 2), glass, bevel=0.0))
    for i in range(5):
        door.append(cyl(f'coffre-barre{i}', 0.028, dh - 0.5, (0.25 + (dw - 0.5) * (i + 0.5) / 5, -0.05, H / 2), steel, verts=16))
    lock = (dw - 0.15, -0.14, H / 2)
    door.append(cyl('coffre-serrure', 0.3, 0.12, lock, steel, rot=(D(90), 0, 0), bevel=0.03))
    door.append(torus('coffre-serrure-or', 0.3, 0.022, (lock[0], lock[1] - 0.05, lock[2]), emission('coffre-serrure-or', OR, 2.6 if open_deg == 0 else 1.0), rot=(D(90), 0, 0)))
    for i in range(3):
        a = i / 3 * math.pi
        door.append(box(f'coffre-volant{i}', (0.52, 0.04, 0.05), (lock[0], lock[1] - 0.07, lock[2]), steel, bevel=0.015, rot=(0, a, 0)))
    for o in door:
        o.parent = hinge
    if tiles:
        for nm, x in (('odoo', -0.8), ('hubspot', 0.8)):
            a = app(nm, (x, Dp * 0.55, H / 2 + (0.12 if x < 0 else -0.1)), rz=D(8 if x < 0 else -8), size=1.15, roll=4 if x < 0 else -5, emit=0.05 + 0.1 * inside); a.parent = root
    for p in parts:
        p.parent = root
    li = bpy.data.lights.new('coffre-lum', 'AREA'); li.energy = 90 * inside; li.size = 2.0; li.color = srgb('#ffe9c8')[:3]
    lo = link(bpy.data.objects.new('coffre-lum', li)); lo.location = (0, Dp * 0.5, H - t - 0.05); lo.parent = root
    return root


def petit(look, heart=1.2, light=1.0, nod=0, plinth=0.55, size=1.05):
    k = 0.72
    r = sentinel(tuple(SENT), rot_z=facing(SENT, look), plinth=plinth / k, size=size / k, gate=False, heart='#F6E7BD', heart_strength=heart, light=light)
    r.scale = (k, k, k)
    bpy.data.objects['petit-alco'].rotation_euler[0] = D(nod)
    return Vector((SENT.x, SENT.y, 0.74 * k + plinth + size * 0.56))


def serveur_local():
    """The local model: one small lit server beside the small Alco, inside the perimeter. It carries no symbol."""
    root = link(bpy.data.objects.new('local', None)); root.location = (LOCAL.x, LOCAL.y, 0.2); root.rotation_euler = (0, 0, facing(LOCAL, (0, -1)))
    w, d, h = 0.85, 0.75, 1.3
    sombre = mat('local-face', srgb('#18224c'), rough=0.3, metal=0.6)
    lame = mat('local-lame', srgb('#2a3870'), rough=0.3, metal=0.8)
    led = emission('local-led', OR, 2.4)
    parts = [box('local-corps', (w, d, h), (0, 0, h / 2), mat('local-corps', srgb('#E6E2D8'), rough=0.5), bevel=0.04, seg=3),
             box('local-f', (w * 0.8, 0.04, h * 0.74), (0, -d / 2, h * 0.47), sombre, bevel=0.015, seg=2),
             box('local-plaque', (1.5, 0.1, 0.36), (0, -d / 2 + 0.05, h + 0.3), sombre, bevel=0.03)]
    for i in range(6):
        z = h * 0.17 + i * h * 0.108
        parts.append(box(f'local-l{i}', (w * 0.7, 0.02, 0.022), (0, -d / 2 - 0.022, z + 0.055), lame, bevel=0))
        for j in range(4):
            parts.append(box(f'local-v{i}{j}', (0.05, 0.02, 0.036), (-w * 0.3 + j * 0.09, -d / 2 - 0.026, z), led, bevel=0))
    parts.append(text('local-titre', 'Modèle local', (0, -d / 2 - 0.01, h + 0.235), size=0.17, material=emission('local-titre', ORPALE, 1.4), align='CENTER', font='sora-500'))
    for o in parts:
        o.parent = root
    li = bpy.data.lights.new('local-lum', 'POINT'); li.energy = 26; li.color = srgb('#FFCB6B')[:3]; li.shadow_soft_size = 0.2
    lo = link(bpy.data.objects.new('local-lum', li)); lo.location = (0, -d / 2 - 0.5, h * 0.55); lo.parent = root
    return root


def perimeter5(wall=0.9):
    torus('perim-sol', RP, 0.035, (0, 0, 0.2), emission('perim-sol', OR, 2.6), seg=256, mseg=8)
    torus('perim-haut', RP, 0.016, (0, 0, 0.2 + wall), emission('perim-haut', OR, 2.0), seg=256, mseg=8)
    bpy.ops.mesh.primitive_cylinder_add(radius=RP, depth=wall, vertices=192, end_fill_type='NOTHING', location=(0, 0, 0.2 + wall / 2))
    w = bpy.context.object; w.name = 'perim-mur'; smooth(w, 180); w.visible_shadow = False
    w.data.materials.append(mat('perim-mur', OR, rough=0.2, alpha=0.09, emit=OR, emit_strength=0.5))


def dome5():
    """A true hemisphere over everything already built, with meridians and parallels so that its volume reads."""
    c = Vector((0, 0, 0.2)); r = 0.0
    for o in bpy.data.objects:
        if o.type != 'MESH' or o.name in ('sol', 'estrade', 'tapis') or o.name.startswith('perim'):
            continue
        for k in o.bound_box:
            r = max(r, (o.matrix_world @ Vector(k) - c).length)
    r += 0.6
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=128, ring_count=64, location=tuple(c))
    d = bpy.context.object; d.name = 'perim-dome'; smooth(d, 180); d.visible_shadow = False
    import bmesh
    bm = bmesh.new(); bm.from_mesh(d.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
    bm.to_mesh(d.data); bm.free()
    d.data.materials.append(fresnel_shell('perim-dome', OR, strength=1.3, power=2.4, base_alpha=0.035))
    trait = emission('dome-trait', ORPALE, 0.8)
    def cercle(nom, rayon, loc, rot):
        bpy.ops.curve.primitive_bezier_circle_add(radius=rayon, location=loc, rotation=rot)
        o = bpy.context.object; o.name = nom; o.data.resolution_u = 48; o.data.bevel_depth = 0.016; o.data.bevel_resolution = 2
        o.data.materials.append(trait); o.visible_shadow = False; o.parent = d
    for i in range(6):
        cu = bpy.data.curves.new(f'dome-meridien{i}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.016; cu.bevel_resolution = 2
        sp = cu.splines.new('POLY'); sp.points.add(96)
        for k, pt in enumerate(sp.points):
            a = math.pi * k / 96
            pt.co = (r * math.cos(a), 0, r * math.sin(a), 1)
        o = link(bpy.data.objects.new(f'dome-meridien{i}', cu)); o.rotation_euler = (0, 0, D(30 * i))
        cu.materials.append(trait); o.visible_shadow = False; o.parent = d
    for i, el in enumerate((30, 60)):
        cercle(f'dome-parallele{i}', r * math.cos(D(el)), (0, 0, r * math.sin(D(el))), (0, 0, 0))
    t = torus('dome-sol', r, 0.05, (0, 0, -0.16), emission('dome-sol', OR, 2.4), seg=256, mseg=8); t.parent = d
    return r


def ciel_fond():
    out = os.path.join(UI, 'ciel-calcule.png')
    if not os.path.exists(out):
        import voie_lactee
        os.makedirs(UI, exist_ok=True)
        voie_lactee.ciel(8192).save(out)
    return out


def ciel_monde(top, horizon, strength, ciel=1.0, teinte=0.25, tourne=None):
    """The world lights the scene with the gradient; the camera sees the night sky, tinted by a share of that gradient.
    tourne: Euler angles in degrees that turn the sky, to bring the Milky Way into a given frame."""
    world_gradient(top=top, horizon=horizon, strength=strength)
    nt = bpy.context.scene.world.node_tree
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD'); bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(ciel_fond())
    if tourne:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = tuple(D(a) for a in tourne)
        nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], env.inputs['Vector'])
    b2 = nt.nodes.new('ShaderNodeBackground'); b2.inputs['Strength'].default_value = ciel; nt.links.new(env.outputs['Color'], b2.inputs['Color'])
    b3 = nt.nodes.new('ShaderNodeBackground'); b3.inputs['Strength'].default_value = strength * teinte
    nt.links.new(bg.inputs['Color'].links[0].from_socket, b3.inputs['Color'])
    add = nt.nodes.new('ShaderNodeAddShader'); nt.links.new(b2.outputs[0], add.inputs[0]); nt.links.new(b3.outputs[0], add.inputs[1])
    lp = nt.nodes.new('ShaderNodeLightPath'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs[0]); nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(add.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])


def lieu(open_deg=0.0, inside=0.5, skip=(), dome=False, amb=1.0, sent_look=(0, 0), sent=True, sent_heart=1.2, vault_label=True, wall=0.9, ciel=0.6, ciel_tourne=None):
    ciel_monde('#2c4084', '#141f48', 1.25 * amb, ciel=ciel, teinte=0.04, tourne=ciel_tourne)
    cyl('estrade', RP + 0.35, 0.2, (0, 0, 0.1), mat('estrade', srgb('#1c2a5c'), rough=0.45, metal=0.1), bevel=0.04, verts=192)
    cyl('tapis', 2.3, 0.04, (0, -1.0, 0.21), mat('tapis', srgb('#1f2e64'), rough=0.55), verts=128)
    torus('tapis-or', 2.3, 0.012, (0, -1.0, 0.235), emission('tapis-or', ORPALE, 1.4), seg=128, mseg=8)
    perimeter5(wall=wall)
    for i, a in enumerate(RACK_A):
        p = pol(a, 4.7)
        rack5(f'baie{i}', p, facing(p, (0, -1)))
    for nm, (a, r, z, roll) in FREE.items():
        if nm in skip:
            continue
        p = pol(a, r, z)
        app(nm, p, rz=facing(p, (0, -3)), tilt=-6, roll=roll, size=1.25)
    vault5(open_deg=open_deg, inside=inside, label=vault_label)
    h = petit(sent_look, heart=sent_heart) if sent else None
    serveur_local()
    if dome:
        dome5()
    area('plafond', (-1, -3, 11), (0, 1.5, 0), 3400 * amb, size=11, color='#ffe9c8')
    area('appoint', (-10, -9, 5), (0, 2, 2), 1500 * amb, size=8, color='#b4c4ff')
    area('fond', (6, 9, 7), (-1, 4, 2.5), 900 * amb, size=6, color='#ffd9a0')
    area('coffre-cle', tuple(VP + VU * 5 + Vector((0, 0, 4.5))), tuple(VP + Vector((0, 0, 1.6))), 500 * amb, size=3.5, color='#dfe6ff')
    return h


# ---------- the Earth by day ----------

def earth_day(w=4096):
    out = A('terre-jour.png')
    if os.path.exists(out):
        return out
    from scipy.ndimage import gaussian_filter
    h = w // 2
    rel = Image.open(A('terre-relief.png')).transpose(Image.FLIP_LEFT_RIGHT).resize((w, h), Image.LANCZOS)
    m = np.clip((np.asarray(rel).astype(np.float32) / 255 - 0.22) / 0.2, 0, 1)
    lat = np.linspace(90, -90, h)[:, None] * np.ones((1, w), np.float32)
    lon = np.ones((h, 1), np.float32) * np.linspace(-180, 180, w)[None, :]
    def zone(l0, l1, a0, a1, k=1.0):
        return k * ((lon > l0) & (lon < l1) & (lat > a0) & (lat < a1)).astype(np.float32)
    dry = np.maximum.reduce([zone(-17, 60, 13, 34), zone(35, 75, 30, 45, 0.7), zone(113, 146, -32, -18), zone(-120, -100, 22, 40, 0.8), zone(12, 28, -30, -17, 0.7), zone(-72, -65, -50, -18, 0.6)])
    dry = gaussian_filter(dry, w / 400)
    ice = np.clip(np.maximum.reduce([zone(-60, -18, 60, 85), (lat < -62).astype(np.float32), np.clip((lat - 68) / 8, 0, 1)]), 0, 1)
    ice = gaussian_filter(ice, w / 700)
    rng = np.random.default_rng(5)
    g = gaussian_filter(rng.random((h, w)).astype(np.float32), 4); g = (g - g.min()) / (g.max() - g.min())
    g2 = gaussian_filter(rng.random((h, w)).astype(np.float32), 20); g2 = (g2 - g2.min()) / (g2.max() - g2.min())
    C = lambda r, gg, b: np.array([r, gg, b], np.float32) / 255
    cold = np.clip((np.abs(lat) - 48) / 18, 0, 1)[..., None]
    land = C(74, 116, 62) * (1 - cold) + C(104, 118, 86) * cold
    land = land * (1 - dry[..., None]) + C(196, 166, 112) * dry[..., None]
    land = land * (0.8 + 0.4 * g[..., None]) * (0.85 + 0.3 * g2[..., None])
    land = land * (1 - ice[..., None]) + C(236, 240, 244) * ice[..., None]
    shelf = np.clip(gaussian_filter(m, w / 300) * 1.6, 0, 1)[..., None]
    sea = C(18, 62, 128) * (1 - shelf) + C(46, 122, 178) * shelf
    sea = sea * (0.92 + 0.16 * g2[..., None])
    sea = sea * (1 - ice[..., None] * (np.abs(lat) > 70)[..., None]) + C(226, 234, 242) * ice[..., None] * (np.abs(lat) > 70)[..., None]
    col = sea * (1 - m[..., None]) + land * m[..., None]
    Image.fromarray((np.clip(col, 0, 1) * 255 + 0.5).astype(np.uint8)).transpose(Image.FLIP_LEFT_RIGHT).save(out)
    return out


def globe_day(sun_from=(-20, 25), sun=4.2, clouds=True):
    c = earth_day(); hmap = A('terre-relief.png')
    bpy.ops.mesh.primitive_uv_sphere_add(radius=GLOBE_R, segments=256, ring_count=128, location=(0, 0, 0))
    o = bpy.context.object; o.name = 'terre'; smooth(o, 180)
    m = bpy.data.materials.new('terre'); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeTexCoord')
    te = nt.nodes.new('ShaderNodeTexEnvironment'); te.image = bpy.data.images.load(c)
    th = nt.nodes.new('ShaderNodeTexEnvironment'); th.image = bpy.data.images.load(hmap); th.image.colorspace_settings.name = 'Non-Color'
    nt.links.new(geo.outputs['Object'], te.inputs['Vector']); nt.links.new(geo.outputs['Object'], th.inputs['Vector'])
    nt.links.new(te.outputs['Color'], b.inputs['Base Color'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.2; mr.inputs['From Max'].default_value = 0.4; mr.inputs['To Min'].default_value = 0.5; mr.inputs['To Max'].default_value = 0.85
    nt.links.new(th.outputs['Color'], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.35; bump.inputs['Distance'].default_value = 0.5
    nt.links.new(th.outputs['Color'], bump.inputs['Height']); nt.links.new(bump.outputs[0], b.inputs['Normal'])
    nt.links.new(te.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.03
    o.data.materials.append(m)
    if clouds:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=GLOBE_R * 1.006, segments=192, ring_count=96, location=(0, 0, 0))
        cl = bpy.context.object; cl.name = 'nuages'; smooth(cl, 180); cl.visible_shadow = False
        cm = bpy.data.materials.new('nuages'); cm.use_nodes = True
        nt = cm.node_tree; b = nt.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (0.93, 0.95, 0.97, 1); b.inputs['Roughness'].default_value = 0.9
        tc = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 2.2)
        n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 0.035; n1.inputs['Detail'].default_value = 10; n1.inputs['Roughness'].default_value = 0.62; n1.inputs['Distortion'].default_value = 1.4
        r1 = nt.nodes.new('ShaderNodeMapRange'); r1.inputs['From Min'].default_value = 0.54; r1.inputs['From Max'].default_value = 0.74; r1.inputs['To Max'].default_value = 0.8
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], n1.inputs['Vector'])
        nt.links.new(n1.outputs[0], r1.inputs['Value']); nt.links.new(r1.outputs[0], b.inputs['Alpha'])
        cl.data.materials.append(cm)
    for i, (k, col, st, pw) in enumerate([(1.012, '#8cc2ff', 1.5, 3.0), (1.04, '#6aa6f0', 0.7, 5.0)]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=GLOBE_R * k, segments=192, ring_count=96, location=(0, 0, 0))
        a = bpy.context.object; a.name = f'atmo{i}'; smooth(a, 180)
        a.data.materials.append(fresnel_shell(f'atmo{i}', srgb(col), strength=st, power=pw)); a.visible_shadow = False
    sl = bpy.data.lights.new('soleil', 'SUN'); sl.energy = sun; sl.color = srgb('#fff6e6')[:3]; sl.angle = D(2)
    so = link(bpy.data.objects.new('soleil', sl))
    so.rotation_euler = (ll(*sun_from).normalized() * -1).to_track_quat('-Z', 'Y').to_euler()
    return o


# ---------- the far data centre ----------

def dc5(cam, tgt, lens, focus, fstop=4.0):
    world_gradient(top='#070b18', horizon='#131c38', strength=0.6)
    datacenter(rows=2, per_row=60)
    for m in bpy.data.materials:
        if m.name.startswith('dc-facade'):
            for n in m.node_tree.nodes:
                if n.type == 'MATH' and n.operation == 'MULTIPLY' and abs(n.inputs[1].default_value - 9.0) < 1e-3:
                    n.inputs[1].default_value = 2.5
    L = 60 * 1.26
    fog(size=(70, L + 40, 9.5), loc=(0, L / 2, 4.6), density=0.006, color='#9fb6e8', aniso=0.3)
    camera(tuple(cam), tuple(tgt), lens=lens, fstop=fstop, focus=tuple(focus))
