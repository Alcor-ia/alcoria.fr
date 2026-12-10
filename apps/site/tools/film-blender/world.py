from lib import *

R = 46.0   # radius of the "chez vous" perimeter

TOWERS = [  # name, logo, label, angle (deg, 90 = straight ahead +Y), distance, height, width
    ('outlook', 'outlook', 'Messagerie', 121, 23, 13.0, 4.4),
    ('hubspot', 'hubspot', 'Support', 99, 26, 17.5, 5.0),
    ('odoo', 'odoo', 'Commandes et factures', 77, 24.5, 15.0, 4.8),
    ('shopify', 'shopify', 'Catalogue', 55, 23, 11.0, 4.2),
    ('teams', 'teams', None, 143, 27, 10.0, 4.0),
    ('sharepoint', 'sharepoint', None, 163, 24, 12.0, 4.0),
    ('excel', 'excel', None, 34, 27, 9.0, 3.8),
]


def tower_pos(a, d):
    return (d * math.cos(math.radians(a)), d * math.sin(math.radians(a)))


def ground():
    return plane('sol', 1200, 1200, (0, 0, 0), floor_mat())


def perimeter(strength=9.0, wall=True, dome=False):
    torus('perimetre', R, 0.09, (0, 0, 0.06), emission('perimetre', OR, strength), seg=256, mseg=12)
    torus('perimetre2', R + 0.6, 0.02, (0, 0, 0.03), emission('perimetre2', ORPALE, strength * 0.4), seg=256, mseg=8)
    if wall:
        m = bpy.data.materials.new('mur')
        m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        o = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader')
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); e = nt.nodes.new('ShaderNodeEmission')
        geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 7.0
        mr.inputs['To Min'].default_value = 0.42; mr.inputs['To Max'].default_value = 0.0
        pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2
        e.inputs['Color'].default_value = OR; e.inputs['Strength'].default_value = 3.0
        nt.links.new(geo.outputs['Position'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
        nt.links.new(mr.outputs[0], pw.inputs[0]); nt.links.new(pw.outputs[0], mix.inputs['Fac'])
        nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(e.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], o.inputs['Surface'])
        bpy.ops.mesh.primitive_cylinder_add(radius=R, depth=7, vertices=256, location=(0, 0, 3.5), end_fill_type='NOTHING')
        w = bpy.context.object; w.name = 'mur'; w.data.materials.append(m); w.visible_shadow = False
    if dome:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=128, ring_count=64, location=(0, 0, 0))
        d = bpy.context.object; d.name = 'dome'; d.scale = (1, 1, 0.62)
        d.data.materials.append(fresnel_shell('dome', OR, strength=1.6, power=5.0)); d.visible_shadow = False
        smooth(d, 180)


def dais(loc=(0, 0, 0)):
    """Alco's home: the server, a low round plinth with gold inlays and status lights."""
    x, y, z = loc
    steel = mat('socle', srgb('#0b1230'), rough=0.22, metal=0.9, coat=0.5)
    cyl('socle1', 3.4, 0.16, (x, y, 0.08), steel, bevel=0.04)
    cyl('socle2', 2.5, 0.2, (x, y, 0.26), steel, bevel=0.05)
    cyl('socle3', 1.5, 0.14, (x, y, 0.43), mat('socle-i', srgb('#101a40'), rough=0.3, metal=0.8), bevel=0.04)
    torus('socle-or', 2.5, 0.025, (x, y, 0.365), emission('socle-or', OR, 8))
    torus('socle-or2', 3.4, 0.02, (x, y, 0.165), emission('socle-or2', ORPALE, 4))
    torus('socle-or3', 1.2, 0.03, (x, y, 0.505), emission('socle-or3', OR, 12))
    for i in range(24):
        a = i / 24 * math.tau
        box(f'led{i}', (0.05, 0.14, 0.03), (x + 2.95 * math.cos(a), y + 2.95 * math.sin(a), 0.17), emission(f'led{i}', ORPALE if i % 3 else OR, 6), bevel=0, rot=(0, 0, a))


def towers(which=None, labels=True, beams=True):
    for name, logo, label, a, d, h, w in TOWERS:
        if which and name not in which:
            continue
        x, y = tower_pos(a, d)
        rz = math.atan2(-y, -x) + math.radians(90)
        monolith(name, logo, (x, y, 0), w=w, d=w * 0.55, h=h, rot_z=rz, sign=w * 0.62, label=label if labels else None)
        if beams:
            spot(name + '-faisceau', (x, y, h + 0.3), (x, y, h + 60), 9000, angle=7, blend=0.9, color='#8ea8ff', radius=0.3)
            spot(name + '-pied', (x * 0.9, y * 0.9, 0.3), (x, y, h * 0.7), 1500, angle=70, blend=0.8, color='#ffe9c4')


def rivers(center=(0, 0), which=None, cards=True, seed=1):
    """Data rivers: from every software to Alco's home, low over the floor."""
    rnd = random.Random(seed)
    for k, (name, logo, label, a, d, h, w) in enumerate(TOWERS):
        if which and name not in which:
            continue
        x, y = tower_pos(a, d)
        nx, ny = -y / d, x / d
        bend = rnd.uniform(-5, 5)
        pts = [(x * 0.93, y * 0.93, 0.5), (x * 0.7 + nx * bend, y * 0.7 + ny * bend, 0.25), (x * 0.4 - nx * bend * 0.6, y * 0.4 - ny * bend * 0.6, 0.3), (center[0] + x * 0.1, center[1] + y * 0.1, 0.5)]
        for j in range(5):
            off = (j - 2) * 0.12
            stream(f'riv-{name}-{j}', [(p[0] + nx * off, p[1] + ny * off, 0.04 + 0.0 * p[2]) for p in pts], radius=0.012 if j != 2 else 0.022, color=ORPALE if j != 2 else OR, strength=5 if j != 2 else 9)
        if cards:
            card_flow(f'fl-{name}', pts, n=9, seed=k + seed, w=0.5, h=0.32, jitter=0.25)


def cloud(loc=(-60, 420, 150), r=70):
    """The big model: far outside, cold, immense, without any sign."""
    x, y, z = loc
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=160, ring_count=80, location=loc)
    shell = bpy.context.object; shell.name = 'nuage'; smooth(shell, 180)
    shell.data.materials.append(fresnel_shell('nuage', srgb('#9fb8ff'), strength=3.2, power=2.4, base_alpha=0.05)); shell.visible_shadow = False
    for i, (k, st) in enumerate([(0.42, 1.1)]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r * k, segments=96, ring_count=48, location=loc)
        s = bpy.context.object; s.name = f'nuage-couche{i}'; smooth(s, 180)
        s.data.materials.append(fresnel_shell(f'nuage-c{i}', srgb('#cfe0ff'), strength=st * 2.2, power=1.6, base_alpha=0.02 + 0.05 * i)); s.visible_shadow = False
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r * 0.16, segments=64, ring_count=32, location=loc)
    core = bpy.context.object; core.name = 'nuage-noyau'; core.data.materials.append(emission('nuage-noyau', srgb('#eaf1ff'), 7.0))
    for i, (rr, tilt, th) in enumerate([(1.32, (74, 8, 0), 0.006), (1.5, (80, -14, 30), 0.004), (1.78, (68, 20, -20), 0.008), (2.15, (77, -6, 12), 0.003), (2.6, (72, 12, -8), 0.005)]):
        torus(f'nuage-anneau{i}', r * rr, r * th, loc, emission(f'nuage-a{i}', srgb('#b9cbff'), 4.0), rot=tuple(math.radians(t) for t in tilt), seg=256, mseg=8)
    point('nuage-lum', (x, y - r * 1.6, z), 1.0e6, color='#9db6ff', radius=20)


def vault(loc=(24, 16, 0), rot_z=math.radians(-125), label=True):
    """The safe of confidential data: a monumental sealed door in a massive block."""
    root = link(bpy.data.objects.new('coffre', None))
    root.location = loc; root.rotation_euler = (0, 0, rot_z)
    dark = mat('coffre-masse', srgb('#0d1638'), rough=0.38, metal=0.85)
    steel = mat('coffre-acier', srgb('#27376f'), rough=0.22, metal=1.0, coat=0.3)
    brushed = mat('coffre-porte', srgb('#1a2756'), rough=0.3, metal=1.0)
    parts = []
    parts.append(box('coffre-bloc', (15, 5, 12), (0, 2.6, 6), dark, bevel=0.3, seg=6))
    for i in range(7):
        parts.append(box(f'coffre-nervure{i}', (0.35, 0.5, 12.2), (-6.6 + i * 2.2, 0.05, 6.1), dark, bevel=0.08))
    Rv = 3.9; cz = 4.9
    rx = math.radians(90)
    parts.append(cyl('coffre-cadre', Rv + 0.8, 0.7, (0, -0.1, cz), steel, rot=(rx, 0, 0), bevel=0.12))
    parts.append(cyl('coffre-porte', Rv, 0.9, (0, -0.45, cz), brushed, rot=(rx, 0, 0), bevel=0.14))
    parts.append(cyl('coffre-porte2', Rv * 0.72, 0.3, (0, -0.95, cz), steel, rot=(rx, 0, 0), bevel=0.08))
    parts.append(cyl('coffre-moyeu', Rv * 0.2, 0.5, (0, -1.25, cz), steel, rot=(rx, 0, 0), bevel=0.08))
    parts.append(torus('coffre-joint', Rv + 0.12, 0.05, (0, -0.52, cz), emission('coffre-joint', OR, 10), rot=(rx, 0, 0)))
    parts.append(torus('coffre-joint2', Rv * 0.72 + 0.06, 0.02, (0, -1.1, cz), emission('coffre-joint2', ORPALE, 5), rot=(rx, 0, 0)))
    for i in range(16):
        a = i / 16 * math.tau
        parts.append(cyl(f'coffre-boulon{i}', 0.2, 0.35, ((Rv + 0.42) * math.cos(a), -0.5, cz + (Rv + 0.42) * math.sin(a)), steel, rot=(rx, 0, 0), verts=6, bevel=0.03))
    for i in range(6):
        a = i / 6 * math.tau + 0.2
        parts.append(box(f'coffre-rayon{i}', (Rv * 1.1, 0.14, 0.2), (Rv * 0.36 * math.cos(a), -1.3, cz + Rv * 0.36 * math.sin(a)), steel, bevel=0.05, rot=(0, -a, 0)))
        parts.append(sphere(f'coffre-pommeau{i}', 0.2, (Rv * 0.64 * math.cos(a), -1.3, cz + Rv * 0.64 * math.sin(a)), steel, sub=3))
    for i in range(4):
        parts.append(box(f'coffre-pene{i}', (1.3, 0.5, 0.55), ((Rv + 0.9) * (1 if i < 2 else -1), -0.5, cz + (1.5 if i % 2 else -1.5)), steel, bevel=0.08))
    if label:
        parts.append(box('coffre-plaque', (9.6, 0.3, 1.25), (0, -0.2, 10.42), dark, bevel=0.06))
        parts.append(text('coffre-titre', 'Données confidentielles', (0, -0.42, 10.2), size=0.62, material=emission('coffre-titre', ORPALE, 4.0), align='CENTER', font='sora-500'))
    for i in range(9):
        parts.append(box(f'coffre-voyant{i}', (0.22, 0.05, 0.08), (-1.6 + i * 0.4, -0.2, 9.6), emission(f'cv{i}', OR if i == 4 else srgb('#5d76c9'), 6), bevel=0))
    for p in parts:
        p.parent = root
    return root


def guardian(loc=(15, 9, 0), rot_z=math.radians(-125), scale=1.0, membrane=True):
    """The anonymising model: an ivory arch with a thin membrane and a floating lens. Not Alco, not a vendor."""
    root = link(bpy.data.objects.new('gardien', None))
    root.location = loc; root.rotation_euler = (0, 0, rot_z); root.scale = (scale,) * 3
    ivory = mat('gardien-ivoire', srgb('#E9E4D8'), rough=0.3, coat=0.8, sheen=0.3)
    parts = []
    W, H = 2.9, 3.3
    arc = [(-W / 2, 0.0)] + [(-W / 2, H * i / 8) for i in range(1, 9)] + [(W / 2 * -math.cos(math.radians(a)), H + W / 2 * math.sin(math.radians(a))) for a in range(4, 180, 4)] + [(W / 2, H * i / 8) for i in range(8, -1, -1)]
    for nm, off, depth, m in [('g-arche', 0.0, 0.27, ivory), ('g-filet', -0.31, 0.018, emission('g-filet', ORPALE, 8))]:
        cu = bpy.data.curves.new(nm, 'CURVE'); cu.dimensions = '3D'
        sp = cu.splines.new('POLY'); sp.points.add(len(arc) - 1)
        k = (W / 2 + off) / (W / 2)
        for p, (x, z) in zip(sp.points, arc):
            p.co = (x * k, 0, z * (k if z > H else 1) + (0 if z <= H else H * (1 - k)), 1)
        cu.bevel_depth = depth; cu.bevel_resolution = 8; cu.use_fill_caps = True
        o = link(bpy.data.objects.new(nm, cu)); o.data.materials.append(m); parts.append(o)
    dark = mat('g-seuil', srgb('#101a40'), rough=0.25, metal=0.9)
    parts.append(box('g-seuil', (W + 2.0, 1.7, 0.16), (0, 0, 0.08), dark, bevel=0.05))
    for sx in (-1, 1):
        parts.append(cyl(f'g-base{sx}', 0.42, 0.34, (sx * W / 2, 0, 0.3), ivory, bevel=0.08))
        parts.append(torus(f'g-bague{sx}', 0.3, 0.02, (sx * W / 2, 0, 1.2), emission(f'g-bague{sx}', OR, 6)))
    if membrane:
        mm = fresnel_shell('g-membrane', srgb('#fff3d0'), strength=1.6, power=1.0, base_alpha=0.07)
        cu = bpy.data.curves.new('g-membrane', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        sp = cu.splines.new('POLY'); sp.points.add(len(arc) - 1)
        for p, (x, z) in zip(sp.points, arc):
            p.co = (x * 0.93, z, 0, 1)
        sp.use_cyclic_u = True
        pm = link(bpy.data.objects.new('g-membrane', cu)); pm.rotation_euler = (math.radians(90), 0, 0); pm.data.materials.append(mm); pm.visible_shadow = False
        parts.append(pm)
    top = H + W / 2 + 1.0
    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.3, subdivisions=1, location=(0, 0, top))
    lens = bpy.context.object; lens.name = 'g-lentille'; lens.scale = (1, 1, 1.6)
    lens.data.materials.append(mat('g-lentille', srgb('#fff6dd'), rough=0.05, trans=0.6, emit=srgb('#fff0c2'), emit_strength=4.0))
    parts.append(lens)
    parts.append(torus('g-halo', 0.6, 0.012, (0, 0, top), emission('g-halo', ORPALE, 9), rot=(math.radians(72), 0, 0)))
    parts.append(torus('g-halo2', 0.8, 0.008, (0, 0, top), emission('g-halo2', ORPALE, 6), rot=(math.radians(100), math.radians(30), 0)))
    for p in parts:
        p.parent = root
    pl = point('g-lum', (0, 0, top), 300, color='#fff0c2', radius=0.3)
    pl.parent = root
    return root


def fiche(name, lines, loc, rot=(0, 0, 0), w=1.5, anonymous=False, scale=1.0, glow=1.0):
    """A record card. lines: [(text, kind)] with kind in titre, champ, note, entete. Faces -Y before rot."""
    root = link(bpy.data.objects.new(name, None))
    root.location = loc; root.rotation_euler = rot; root.scale = (scale,) * 3
    h = 0.34 + 0.2 * len(lines)
    paper = mat(name + '-papier', PAPIER, rough=0.45, emit=PAPIER, emit_strength=0.22 * glow)
    c = rounded_card(name + '-carte', w, h, (0, 0, 0), paper, radius=0.07, thick=0.02)
    c.parent = root
    ink = mat(name + '-encre', ENCRE, rough=0.6)
    grey = mat(name + '-gris', srgb('#6f6e69'), rough=0.6)
    tag = mat(name + '-etiq', srgb('#F3D58A'), rough=0.5, emit=OR, emit_strength=0.35 * glow)
    y = h / 2 - 0.24
    for i, (t, kind) in enumerate(lines):
        size = {'titre': 0.155, 'champ': 0.098, 'note': 0.08, 'entete': 0.066}[kind]
        m = grey if kind in ('entete', 'note') else ink
        if anonymous and kind in ('titre', 'champ'):
            tw = len(t) * size * 0.58 + 0.1
            pill = rounded_card(f'{name}-pastille{i}', tw, size * 1.75, (-w / 2 + 0.11 + tw / 2 - 0.05, -0.013, y + size * 0.36), tag, radius=size * 0.8, thick=0.006)
            pill.parent = root
        tx = text(f'{name}-t{i}', t, (-w / 2 + 0.11, -0.021, y), size=size, material=m, font='sora-600' if kind == 'titre' else 'rht-500')
        tx.parent = root
        y -= 0.24 if kind == 'titre' else 0.19
    return root
